import { AIFileOrganizerSettings, FolderRule } from './main';
import { requestUrl, RequestUrlParam } from 'obsidian';

export interface ClassificationResult {
    folderPath: string;
    ruleName: string;
    confidence: number;
    reasoning: string;
}

export class AIService {
    private settings: AIFileOrganizerSettings;

    constructor(settings: AIFileOrganizerSettings) {
        this.settings = settings;
    }

    updateSettings(settings: AIFileOrganizerSettings) {
        this.settings = settings;
    }

    async classifyFile(fileName: string, fileContent: string): Promise<ClassificationResult | null> {
        if (!this.settings.apiKey) {
            throw new Error('API key not configured');
        }

        if (this.settings.folderRules.length === 0) {
            throw new Error('No folder rules defined');
        }

        try {
            const prompt = this.buildPrompt(fileName, fileContent);
            const response = await this.callAI(prompt);
            return this.parseResponse(response);
        } catch (error) {
            console.error('AI classification error:', error);
            throw error;
        }
    }

    private buildPrompt(fileName: string, fileContent: string): string {
        const rulesDescription = this.settings.folderRules
            .map((rule, index) => {
                let ruleText = `${index + 1}. "${rule.name}" (Path: ${rule.path})\n   Description: ${rule.description}`;
                if (rule.keywords && rule.keywords.length > 0) {
                    ruleText += `\n   Keywords: ${rule.keywords.join(', ')}`;
                }
                return ruleText;
            })
            .join('\n\n');

        const contentPreview = fileContent.length > 2000
            ? fileContent.substring(0, 2000) + '...'
            : fileContent;

        return `You are a file organization assistant. Analyze the following file and determine which folder it should be placed in based on the defined rules.

File Name: ${fileName}

File Content:
${contentPreview}

Available Folder Rules:
${rulesDescription}

Please analyze the file content and determine which folder rule is the best match. Consider:
1. The file's topic and content
2. The descriptions and keywords of each rule
3. The context and purpose of the file

Respond in the following JSON format:
{
    "ruleIndex": <number, 0-based index of the best matching rule>,
    "confidence": <number between 0 and 1>,
    "reasoning": "<brief explanation of why this rule was chosen>"
}

If no rule matches well, set confidence to a low value (< 0.3) and explain why.`;
    }

    private async callAI(prompt: string): Promise<string> {
        const url = `${this.settings.apiBaseUrl.replace(/\/$/, '')}/chat/completions`;

        const requestParam: RequestUrlParam = {
            url: url,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.settings.apiKey}`
            },
            body: JSON.stringify({
                model: this.settings.model,
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3,
                max_tokens: 500
            })
        };

        try {
            const response = await requestUrl(requestParam);

            if (response.status !== 200) {
                throw new Error(`API request failed with status ${response.status}: ${response.text}`);
            }

            const data = response.json;

            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                throw new Error('Invalid API response format');
            }

            return data.choices[0].message.content;
        } catch (error) {
            if (error.message?.includes('API request failed')) {
                throw error;
            }
            throw new Error(`Failed to call AI API: ${error.message}`);
        }
    }

    private parseResponse(response: string): ClassificationResult | null {
        try {
            // Try to extract JSON from the response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('No JSON found in response');
            }

            const parsed = JSON.parse(jsonMatch[0]);

            if (typeof parsed.ruleIndex !== 'number' ||
                typeof parsed.confidence !== 'number' ||
                typeof parsed.reasoning !== 'string') {
                throw new Error('Invalid response format');
            }

            const ruleIndex = parsed.ruleIndex;
            if (ruleIndex < 0 || ruleIndex >= this.settings.folderRules.length) {
                throw new Error(`Invalid rule index: ${ruleIndex}`);
            }

            const rule = this.settings.folderRules[ruleIndex];

            return {
                folderPath: rule.path,
                ruleName: rule.name,
                confidence: parsed.confidence,
                reasoning: parsed.reasoning
            };
        } catch (error) {
            console.error('Failed to parse AI response:', error);
            console.error('Response was:', response);
            return null;
        }
    }

    async testConnection(): Promise<boolean> {
        try {
            const url = `${this.settings.apiBaseUrl.replace(/\/$/, '')}/models`;

            const requestParam: RequestUrlParam = {
                url: url,
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.settings.apiKey}`
                }
            };

            const response = await requestUrl(requestParam);
            return response.status === 200;
        } catch (error) {
            console.error('Connection test failed:', error);
            return false;
        }
    }
}
