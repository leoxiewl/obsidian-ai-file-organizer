import { App, TFile, TFolder, Notice } from 'obsidian';
import { AIFileOrganizerSettings } from './main';
import { AIService, ClassificationResult } from './ai-service';

export interface OrganizationResult {
    moved: number;
    skipped: number;
    errors: number;
}

export class FileOrganizer {
    private app: App;
    private settings: AIFileOrganizerSettings;
    private aiService: AIService;

    constructor(app: App, settings: AIFileOrganizerSettings, aiService: AIService) {
        this.app = app;
        this.settings = settings;
        this.aiService = aiService;
    }

    async organizeAllFiles(): Promise<OrganizationResult> {
        const result: OrganizationResult = {
            moved: 0,
            skipped: 0,
            errors: 0
        };

        const files = this.app.vault.getMarkdownFiles();
        const totalFiles = files.length;

        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            // Skip if in excluded folder
            if (this.isExcluded(file.path)) {
                result.skipped++;
                continue;
            }

            try {
                const newPath = await this.organizeFile(file, false);
                if (newPath) {
                    result.moved++;
                    new Notice(`[${i + 1}/${totalFiles}] Moved: ${file.basename} → ${newPath}`);
                } else {
                    result.skipped++;
                }
            } catch (error) {
                result.errors++;
                console.error(`Error organizing file ${file.path}:`, error);
            }

            // Add a small delay to avoid rate limiting
            await this.sleep(500);
        }

        return result;
    }

    async organizeFile(file: TFile, showNotices: boolean = true): Promise<string | null> {
        // Skip if in excluded folder
        if (this.isExcluded(file.path)) {
            if (showNotices) {
                new Notice('File is in an excluded folder');
            }
            return null;
        }

        try {
            // Read file content
            const content = await this.app.vault.read(file);

            // Get AI classification
            if (showNotices) {
                new Notice('Analyzing file with AI...');
            }

            const classification = await this.aiService.classifyFile(file.basename, content);

            if (!classification) {
                if (showNotices) {
                    new Notice('Could not classify file');
                }
                return null;
            }

            // Check confidence threshold
            if (classification.confidence < 0.3) {
                if (showNotices) {
                    new Notice(`Low confidence (${(classification.confidence * 100).toFixed(0)}%): ${classification.reasoning}`);
                }
                return null;
            }

            // Calculate new path
            const targetFolder = classification.folderPath;
            const newPath = `${targetFolder}/${file.name}`;

            // Check if already in target location
            if (file.path === newPath) {
                if (showNotices) {
                    new Notice('File is already in the correct location');
                }
                return null;
            }

            // Ensure target folder exists
            await this.ensureFolderExists(targetFolder);

            // Check if file already exists at target
            const existingFile = this.app.vault.getAbstractFileByPath(newPath);
            if (existingFile) {
                if (showNotices) {
                    new Notice(`File already exists at ${newPath}`);
                }
                return null;
            }

            // Move the file
            await this.app.vault.rename(file, newPath);

            if (showNotices) {
                new Notice(`Moved to ${targetFolder} (${(classification.confidence * 100).toFixed(0)}% confidence)\nReason: ${classification.reasoning}`);
            }

            return newPath;
        } catch (error) {
            if (showNotices) {
                new Notice(`Error: ${error.message}`);
            }
            throw error;
        }
    }

    public isExcluded(path: string): boolean {
        for (const excluded of this.settings.excludedFolders) {
            if (path.startsWith(excluded + '/') || path === excluded) {
                return true;
            }
        }
        return false;
    }

    private async ensureFolderExists(folderPath: string): Promise<void> {
        const parts = folderPath.split('/');
        let currentPath = '';

        for (const part of parts) {
            if (!part) continue;

            currentPath = currentPath ? `${currentPath}/${part}` : part;

            const folder = this.app.vault.getAbstractFileByPath(currentPath);
            if (!folder) {
                await this.app.vault.createFolder(currentPath);
            }
        }
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async previewOrganization(file: TFile): Promise<ClassificationResult | null> {
        try {
            const content = await this.app.vault.read(file);
            return await this.aiService.classifyFile(file.basename, content);
        } catch (error) {
            console.error('Error previewing organization:', error);
            return null;
        }
    }
}
