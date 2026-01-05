import { App, Plugin, PluginSettingTab, Setting, Notice, TFile, Modal } from 'obsidian';
import { AIService } from './ai-service';
import { FileOrganizer } from './file-organizer';
import { RULE_TEMPLATES, RuleTemplate, createRulesFromTemplate } from './rule-templates';

export interface FolderRule {
    id: string;
    name: string;
    path: string;
    description: string;
    keywords?: string[];
}

export interface AIFileOrganizerSettings {
    apiBaseUrl: string;
    apiKey: string;
    model: string;
    folderRules: FolderRule[];
    autoOrganize: boolean;
    excludedFolders: string[];
}

const DEFAULT_SETTINGS: AIFileOrganizerSettings = {
    apiBaseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-3.5-turbo',
    folderRules: [],
    autoOrganize: false,
    excludedFolders: ['.obsidian', '.trash']
};

export default class AIFileOrganizerPlugin extends Plugin {
    settings: AIFileOrganizerSettings;
    aiService: AIService;
    fileOrganizer: FileOrganizer;
    private processingFiles: Set<string> = new Set();
    private fileCreationTimeouts: Map<string, NodeJS.Timeout> = new Map();

    async onload() {
        await this.loadSettings();

        this.aiService = new AIService(this.settings);
        this.fileOrganizer = new FileOrganizer(this.app, this.settings, this.aiService);

        // Register file creation event
        this.registerEvent(
            this.app.vault.on('create', (file) => {
                if (file instanceof TFile && file.extension === 'md') {
                    this.handleFileCreation(file);
                }
            })
        );

        // Register file modification event (for newly created files that get content)
        this.registerEvent(
            this.app.vault.on('modify', (file) => {
                if (file instanceof TFile && file.extension === 'md') {
                    this.handleFileModification(file);
                }
            })
        );

        // Add ribbon icon
        this.addRibbonIcon('folder-tree', 'AI File Organizer', async () => {
            await this.organizeAllFiles();
        });

        // Add command to organize all files
        this.addCommand({
            id: 'organize-all-files',
            name: 'Organize all files',
            callback: async () => {
                await this.organizeAllFiles();
            }
        });

        // Add command to organize current file
        this.addCommand({
            id: 'organize-current-file',
            name: 'Organize current file',
            callback: async () => {
                await this.organizeCurrentFile();
            }
        });

        // Add command to manage folder rules
        this.addCommand({
            id: 'manage-folder-rules',
            name: 'Manage folder rules',
            callback: () => {
                new FolderRulesModal(this.app, this).open();
            }
        });

        // Add settings tab
        this.addSettingTab(new AIFileOrganizerSettingTab(this.app, this));

        console.log('AI File Organizer plugin loaded');
    }

    private handleFileCreation(file: TFile) {
        if (!this.settings.autoOrganize) {
            return;
        }

        // Clear any existing timeout for this file
        if (this.fileCreationTimeouts.has(file.path)) {
            clearTimeout(this.fileCreationTimeouts.get(file.path));
        }

        // Wait 3 seconds after creation to allow user to add content
        const timeout = setTimeout(async () => {
            this.fileCreationTimeouts.delete(file.path);
            await this.autoOrganizeFile(file);
        }, 3000);

        this.fileCreationTimeouts.set(file.path, timeout);
    }

    private handleFileModification(file: TFile) {
        if (!this.settings.autoOrganize) {
            return;
        }

        // Only process if we have a pending timeout (indicating this is a newly created file)
        if (this.fileCreationTimeouts.has(file.path)) {
            clearTimeout(this.fileCreationTimeouts.get(file.path));

            // Wait 2 seconds after last modification to ensure user is done typing
            const timeout = setTimeout(async () => {
                this.fileCreationTimeouts.delete(file.path);
                await this.autoOrganizeFile(file);
            }, 2000);

            this.fileCreationTimeouts.set(file.path, timeout);
        }
    }

    private async autoOrganizeFile(file: TFile) {
        // Skip if already processing this file
        if (this.processingFiles.has(file.path)) {
            return;
        }

        // Skip if no API key or rules configured
        if (!this.settings.apiKey || this.settings.folderRules.length === 0) {
            return;
        }

        // Skip if file is in excluded folder
        if (this.fileOrganizer.isExcluded(file.path)) {
            return;
        }

        // Check if file still exists
        const existingFile = this.app.vault.getAbstractFileByPath(file.path);
        if (!existingFile) {
            return;
        }

        // Check if file has content
        try {
            const content = await this.app.vault.read(file);
            if (!content || content.trim().length < 10) {
                // File is too short, skip auto-organization
                return;
            }
        } catch (error) {
            console.error('Error reading file for auto-organization:', error);
            return;
        }

        this.processingFiles.add(file.path);

        try {
            const result = await this.fileOrganizer.organizeFile(file, false);
            if (result) {
                new Notice(`Auto-organized: ${file.basename} → ${result}`, 3000);
            }
        } catch (error) {
            console.error('Error auto-organizing file:', error);
        } finally {
            this.processingFiles.delete(file.path);
        }
    }

    async organizeAllFiles() {
        if (!this.settings.apiKey) {
            new Notice('Please configure your API key in settings');
            return;
        }

        if (this.settings.folderRules.length === 0) {
            new Notice('Please add folder rules first');
            return;
        }

        new Notice('Starting file organization...');

        try {
            const results = await this.fileOrganizer.organizeAllFiles();
            new Notice(`Organized ${results.moved} files (${results.skipped} skipped, ${results.errors} errors)`);
        } catch (error) {
            new Notice(`Error organizing files: ${error.message}`);
            console.error(error);
        }
    }

    async organizeCurrentFile() {
        if (!this.settings.apiKey) {
            new Notice('Please configure your API key in settings');
            return;
        }

        const activeFile = this.app.workspace.getActiveFile();
        if (!activeFile) {
            new Notice('No active file');
            return;
        }

        try {
            const result = await this.fileOrganizer.organizeFile(activeFile);
            if (result) {
                new Notice(`Moved to: ${result}`);
            } else {
                new Notice('File already in the right location');
            }
        } catch (error) {
            new Notice(`Error organizing file: ${error.message}`);
            console.error(error);
        }
    }

    onunload() {
        console.log('AI File Organizer plugin unloaded');
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
        this.aiService.updateSettings(this.settings);
    }
}

class AIFileOrganizerSettingTab extends PluginSettingTab {
    plugin: AIFileOrganizerPlugin;

    constructor(app: App, plugin: AIFileOrganizerPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();

        containerEl.createEl('h2', { text: 'AI File Organizer Settings' });

        // API Configuration
        containerEl.createEl('h3', { text: 'API Configuration' });

        new Setting(containerEl)
            .setName('API Base URL')
            .setDesc('The base URL for the AI API (e.g., https://api.openai.com/v1)')
            .addText(text => text
                .setPlaceholder('https://api.openai.com/v1')
                .setValue(this.plugin.settings.apiBaseUrl)
                .onChange(async (value) => {
                    this.plugin.settings.apiBaseUrl = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('API Key')
            .setDesc('Your API key for authentication')
            .addText(text => {
                text.setPlaceholder('Enter your API key')
                    .setValue(this.plugin.settings.apiKey)
                    .onChange(async (value) => {
                        this.plugin.settings.apiKey = value;
                        await this.plugin.saveSettings();
                    });
                text.inputEl.type = 'password';
            });

        new Setting(containerEl)
            .setName('Model')
            .setDesc('The AI model to use (e.g., gpt-3.5-turbo, gpt-4)')
            .addText(text => text
                .setPlaceholder('gpt-3.5-turbo')
                .setValue(this.plugin.settings.model)
                .onChange(async (value) => {
                    this.plugin.settings.model = value;
                    await this.plugin.saveSettings();
                }));

        // Organization Settings
        containerEl.createEl('h3', { text: 'Organization Settings' });

        new Setting(containerEl)
            .setName('Auto-organize')
            .setDesc('Automatically organize files when they are created or modified')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.autoOrganize)
                .onChange(async (value) => {
                    this.plugin.settings.autoOrganize = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Excluded Folders')
            .setDesc('Comma-separated list of folder paths to exclude from organization')
            .addText(text => text
                .setPlaceholder('.obsidian, .trash')
                .setValue(this.plugin.settings.excludedFolders.join(', '))
                .onChange(async (value) => {
                    this.plugin.settings.excludedFolders = value
                        .split(',')
                        .map(f => f.trim())
                        .filter(f => f.length > 0);
                    await this.plugin.saveSettings();
                }));

        // Folder Rules Management
        containerEl.createEl('h3', { text: 'Folder Rules' });

        const rulesManagementContainer = containerEl.createDiv();
        rulesManagementContainer.style.display = 'flex';
        rulesManagementContainer.style.gap = '10px';
        rulesManagementContainer.style.marginBottom = '20px';

        new Setting(rulesManagementContainer)
            .setName('Manage Folder Rules')
            .setDesc('Define rules for organizing files into folders')
            .addButton(button => button
                .setButtonText('Manage Rules')
                .onClick(() => {
                    new FolderRulesModal(this.app, this.plugin).open();
                }))
            .addButton(button => button
                .setButtonText('Load Template')
                .setTooltip('Quickly load rules from a pre-configured template')
                .onClick(() => {
                    new TemplateSelectionModal(this.app, this.plugin, async (template) => {
                        const modal = new Modal(this.app);
                        modal.contentEl.empty();
                        modal.contentEl.createEl('h3', { text: 'Load Template' });
                        modal.contentEl.createEl('p', {
                            text: `Loading "${template.name}" with ${template.rules.length} rules.`
                        });

                        if (this.plugin.settings.folderRules.length > 0) {
                            modal.contentEl.createEl('p', {
                                text: 'Would you like to replace existing rules or add to them?'
                            });

                            const buttonContainer = modal.contentEl.createDiv();
                            buttonContainer.style.display = 'flex';
                            buttonContainer.style.gap = '10px';
                            buttonContainer.style.marginTop = '20px';

                            new Setting(buttonContainer)
                                .addButton(button => button
                                    .setButtonText('Replace')
                                    .setWarning()
                                    .onClick(async () => {
                                        this.plugin.settings.folderRules = createRulesFromTemplate(template);
                                        await this.plugin.saveSettings();
                                        new Notice(`Loaded ${template.name} template (replaced existing rules)`);
                                        this.display(); // Refresh the settings display
                                        modal.close();
                                    }))
                                .addButton(button => button
                                    .setButtonText('Add to Existing')
                                    .onClick(async () => {
                                        const newRules = createRulesFromTemplate(template);
                                        this.plugin.settings.folderRules.push(...newRules);
                                        await this.plugin.saveSettings();
                                        new Notice(`Added ${template.name} template rules`);
                                        this.display(); // Refresh the settings display
                                        modal.close();
                                    }))
                                .addButton(button => button
                                    .setButtonText('Cancel')
                                    .onClick(() => {
                                        modal.close();
                                    }));
                        } else {
                            modal.contentEl.createEl('p', {
                                text: 'This will load the template rules.'
                            });

                            const buttonContainer = modal.contentEl.createDiv();
                            buttonContainer.style.display = 'flex';
                            buttonContainer.style.gap = '10px';
                            buttonContainer.style.marginTop = '20px';

                            new Setting(buttonContainer)
                                .addButton(button => button
                                    .setButtonText('Load')
                                    .setCta()
                                    .onClick(async () => {
                                        this.plugin.settings.folderRules = createRulesFromTemplate(template);
                                        await this.plugin.saveSettings();
                                        new Notice(`Loaded ${template.name} template`);
                                        this.display(); // Refresh the settings display
                                        modal.close();
                                    }))
                                .addButton(button => button
                                    .setButtonText('Cancel')
                                    .onClick(() => {
                                        modal.close();
                                    }));
                        }

                        modal.open();
                    }).open();
                }));

        // Display current rules
        if (this.plugin.settings.folderRules.length > 0) {
            const rulesContainer = containerEl.createDiv('folder-rules-list');
            rulesContainer.createEl('h4', { text: 'Current Rules:' });

            this.plugin.settings.folderRules.forEach((rule, index) => {
                const ruleEl = rulesContainer.createDiv('folder-rule-item');
                ruleEl.createEl('strong', { text: `${index + 1}. ${rule.name}` });
                ruleEl.createEl('div', { text: `Path: ${rule.path}` });
                ruleEl.createEl('div', { text: `Description: ${rule.description}` });
            });
        }
    }
}

class TemplateSelectionModal extends Modal {
    plugin: AIFileOrganizerPlugin;
    onSelect: (template: RuleTemplate) => void;

    constructor(app: App, plugin: AIFileOrganizerPlugin, onSelect: (template: RuleTemplate) => void) {
        super(app);
        this.plugin = plugin;
        this.onSelect = onSelect;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.empty();

        contentEl.createEl('h2', { text: 'Select a Rule Template' });
        contentEl.createEl('p', {
            text: 'Choose a pre-configured rule template to quickly set up your organization system.',
            cls: 'setting-item-description'
        });

        const templatesContainer = contentEl.createDiv('templates-container');
        templatesContainer.style.marginTop = '20px';

        RULE_TEMPLATES.forEach(template => {
            const templateCard = templatesContainer.createDiv('template-card');
            templateCard.style.border = '1px solid var(--background-modifier-border)';
            templateCard.style.padding = '15px';
            templateCard.style.marginBottom = '15px';
            templateCard.style.borderRadius = '5px';
            templateCard.style.cursor = 'pointer';
            templateCard.style.transition = 'background-color 0.2s';

            templateCard.addEventListener('mouseenter', () => {
                templateCard.style.backgroundColor = 'var(--background-modifier-hover)';
            });

            templateCard.addEventListener('mouseleave', () => {
                templateCard.style.backgroundColor = '';
            });

            templateCard.addEventListener('click', () => {
                this.onSelect(template);
                this.close();
            });

            const header = templateCard.createDiv();
            header.createEl('h3', { text: template.name });

            const description = templateCard.createDiv();
            description.createEl('p', {
                text: template.description,
                cls: 'setting-item-description'
            });

            const ruleCount = templateCard.createDiv();
            ruleCount.createEl('small', {
                text: `${template.rules.length} folder rules included`,
                cls: 'setting-item-description'
            });
        });

        // Cancel button
        new Setting(contentEl)
            .addButton(button => button
                .setButtonText('Cancel')
                .onClick(() => {
                    this.close();
                }));
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}

class FolderRulesModal extends Modal {
    plugin: AIFileOrganizerPlugin;
    rules: FolderRule[];

    constructor(app: App, plugin: AIFileOrganizerPlugin) {
        super(app);
        this.plugin = plugin;
        this.rules = [...plugin.settings.folderRules];
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.empty();

        contentEl.createEl('h2', { text: 'Manage Folder Rules' });

        const rulesContainer = contentEl.createDiv('folder-rules-container');
        this.renderRules(rulesContainer);

        // Buttons container
        const buttonsContainer = contentEl.createDiv();
        buttonsContainer.style.display = 'flex';
        buttonsContainer.style.gap = '10px';
        buttonsContainer.style.marginBottom = '20px';

        // Add from template button
        new Setting(buttonsContainer)
            .addButton(button => button
                .setButtonText('Load Template')
                .setTooltip('Load rules from a pre-configured template')
                .onClick(() => {
                    new TemplateSelectionModal(this.app, this.plugin, (template) => {
                        this.loadTemplate(template, rulesContainer);
                    }).open();
                }));

        // Add new rule button
        new Setting(buttonsContainer)
            .addButton(button => button
                .setButtonText('Add New Rule')
                .setCta()
                .onClick(() => {
                    const newRule: FolderRule = {
                        id: Date.now().toString(),
                        name: 'New Rule',
                        path: '',
                        description: '',
                        keywords: []
                    };
                    this.rules.push(newRule);
                    this.renderRules(rulesContainer);
                }));

        // Save and Cancel buttons
        const buttonContainer = contentEl.createDiv('modal-button-container');
        buttonContainer.style.display = 'flex';
        buttonContainer.style.justifyContent = 'flex-end';
        buttonContainer.style.gap = '10px';
        buttonContainer.style.marginTop = '20px';

        new Setting(buttonContainer)
            .addButton(button => button
                .setButtonText('Cancel')
                .onClick(() => {
                    this.close();
                }))
            .addButton(button => button
                .setButtonText('Save')
                .setCta()
                .onClick(async () => {
                    this.plugin.settings.folderRules = this.rules;
                    await this.plugin.saveSettings();
                    new Notice('Folder rules saved');
                    this.close();
                }));
    }

    loadTemplate(template: RuleTemplate, container: HTMLElement) {
        // Ask user if they want to replace or append
        const modal = new Modal(this.app);
        modal.contentEl.empty();
        modal.contentEl.createEl('h3', { text: 'Load Template' });
        modal.contentEl.createEl('p', {
            text: `Loading "${template.name}" with ${template.rules.length} rules.`
        });
        modal.contentEl.createEl('p', {
            text: 'Would you like to replace existing rules or add to them?'
        });

        const buttonContainer = modal.contentEl.createDiv();
        buttonContainer.style.display = 'flex';
        buttonContainer.style.gap = '10px';
        buttonContainer.style.marginTop = '20px';

        new Setting(buttonContainer)
            .addButton(button => button
                .setButtonText('Replace')
                .setWarning()
                .onClick(() => {
                    this.rules = createRulesFromTemplate(template);
                    this.renderRules(container);
                    new Notice(`Loaded ${template.name} template (replaced existing rules)`);
                    modal.close();
                }))
            .addButton(button => button
                .setButtonText('Add to Existing')
                .onClick(() => {
                    const newRules = createRulesFromTemplate(template);
                    this.rules.push(...newRules);
                    this.renderRules(container);
                    new Notice(`Added ${template.name} template rules`);
                    modal.close();
                }))
            .addButton(button => button
                .setButtonText('Cancel')
                .onClick(() => {
                    modal.close();
                }));

        modal.open();
    }

    renderRules(container: HTMLElement) {
        container.empty();

        if (this.rules.length === 0) {
            container.createEl('p', { text: 'No rules defined yet. Click "Add New Rule" to create one.' });
            return;
        }

        this.rules.forEach((rule, index) => {
            const ruleContainer = container.createDiv('folder-rule-editor');
            ruleContainer.style.border = '1px solid var(--background-modifier-border)';
            ruleContainer.style.padding = '15px';
            ruleContainer.style.marginBottom = '15px';
            ruleContainer.style.borderRadius = '5px';

            // Rule header with delete button
            const header = ruleContainer.createDiv();
            header.style.display = 'flex';
            header.style.justifyContent = 'space-between';
            header.style.alignItems = 'center';
            header.style.marginBottom = '10px';

            header.createEl('h3', { text: `Rule ${index + 1}` });

            const deleteButton = header.createEl('button', { text: 'Delete' });
            deleteButton.style.backgroundColor = 'var(--interactive-accent)';
            deleteButton.style.color = 'var(--text-on-accent)';
            deleteButton.style.padding = '5px 10px';
            deleteButton.style.borderRadius = '3px';
            deleteButton.style.cursor = 'pointer';
            deleteButton.addEventListener('click', () => {
                this.rules.splice(index, 1);
                this.renderRules(container);
            });

            new Setting(ruleContainer)
                .setName('Rule Name')
                .addText(text => text
                    .setPlaceholder('e.g., Project Notes')
                    .setValue(rule.name)
                    .onChange(value => {
                        rule.name = value;
                    }));

            new Setting(ruleContainer)
                .setName('Folder Path')
                .setDesc('The target folder path (e.g., Projects/Work)')
                .addText(text => text
                    .setPlaceholder('Projects/Work')
                    .setValue(rule.path)
                    .onChange(value => {
                        rule.path = value;
                    }));

            new Setting(ruleContainer)
                .setName('Description')
                .setDesc('Describe what types of files should go in this folder')
                .addTextArea(text => {
                    text.setPlaceholder('e.g., Notes about work projects, meeting minutes, project planning documents')
                        .setValue(rule.description)
                        .onChange(value => {
                            rule.description = value;
                        });
                    text.inputEl.rows = 3;
                    text.inputEl.style.width = '100%';
                });

            new Setting(ruleContainer)
                .setName('Keywords (optional)')
                .setDesc('Comma-separated keywords that suggest this folder')
                .addText(text => text
                    .setPlaceholder('project, work, meeting, task')
                    .setValue(rule.keywords?.join(', ') || '')
                    .onChange(value => {
                        rule.keywords = value
                            .split(',')
                            .map(k => k.trim())
                            .filter(k => k.length > 0);
                    }));
        });
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}
