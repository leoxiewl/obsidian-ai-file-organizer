import { FolderRule } from './main';

export interface RuleTemplate {
    id: string;
    name: string;
    description: string;
    rules: Omit<FolderRule, 'id'>[];
}

export const RULE_TEMPLATES: RuleTemplate[] = [
    {
        id: 'para',
        name: 'PARA Method',
        description: 'Projects, Areas, Resources, Archives - A productivity system by Tiago Forte',
        rules: [
            {
                name: 'Projects',
                path: '1-Projects',
                description: 'Short-term efforts with a specific goal and deadline. Active projects you\'re currently working on, such as "Launch new website", "Plan vacation", or "Complete course".',
                keywords: ['project', 'goal', 'deadline', 'task', 'milestone', 'sprint', 'initiative']
            },
            {
                name: 'Areas',
                path: '2-Areas',
                description: 'Long-term responsibilities you want to maintain over time. Ongoing areas of focus like "Health", "Finance", "Career", "Relationships", "Personal Development".',
                keywords: ['responsibility', 'maintenance', 'routine', 'habit', 'standard', 'continuous', 'ongoing']
            },
            {
                name: 'Resources',
                path: '3-Resources',
                description: 'Topics or interests that may be useful in the future. Reference materials, learning resources, articles, books, courses, tools, templates, and guides you want to keep.',
                keywords: ['reference', 'learning', 'article', 'guide', 'tutorial', 'research', 'documentation', 'resource', 'tool', 'template']
            },
            {
                name: 'Archives',
                path: '4-Archives',
                description: 'Inactive items from the other three categories. Completed projects, inactive areas, or outdated resources that you want to keep for reference.',
                keywords: ['completed', 'inactive', 'old', 'archived', 'finished', 'historical', 'past', 'deprecated']
            }
        ]
    },
    {
        id: 'gtd',
        name: 'Getting Things Done (GTD)',
        description: 'David Allen\'s productivity methodology',
        rules: [
            {
                name: 'Inbox',
                path: 'GTD/Inbox',
                description: 'Unprocessed items and quick capture notes that need to be reviewed and organized later.',
                keywords: ['capture', 'unprocessed', 'review', 'inbox', 'quick note', 'draft']
            },
            {
                name: 'Next Actions',
                path: 'GTD/Next-Actions',
                description: 'Specific, concrete tasks that can be completed in one sitting. The very next physical actions you need to take.',
                keywords: ['action', 'task', 'todo', 'next step', 'immediate', 'actionable']
            },
            {
                name: 'Projects',
                path: 'GTD/Projects',
                description: 'Any outcome requiring more than one action step. Planning and tracking multi-step initiatives.',
                keywords: ['project', 'multi-step', 'initiative', 'goal', 'plan']
            },
            {
                name: 'Waiting For',
                path: 'GTD/Waiting-For',
                description: 'Items you\'re waiting on from others. Delegated tasks and things blocked by external dependencies.',
                keywords: ['waiting', 'blocked', 'delegated', 'pending', 'follow-up', 'dependency']
            },
            {
                name: 'Someday Maybe',
                path: 'GTD/Someday-Maybe',
                description: 'Ideas and possibilities you may want to pursue in the future but not right now.',
                keywords: ['someday', 'maybe', 'future', 'idea', 'wishlist', 'potential', 'consider']
            },
            {
                name: 'Reference',
                path: 'GTD/Reference',
                description: 'Information you want to keep for reference. No actions needed, just useful to have.',
                keywords: ['reference', 'information', 'documentation', 'guide', 'knowledge', 'resource']
            }
        ]
    },
    {
        id: 'zettelkasten',
        name: 'Zettelkasten',
        description: 'A note-taking and knowledge management system',
        rules: [
            {
                name: 'Fleeting Notes',
                path: 'Zettelkasten/Fleeting',
                description: 'Quick, temporary notes and ideas captured on the go. These are raw thoughts that need to be processed later.',
                keywords: ['quick', 'temporary', 'capture', 'raw', 'draft', 'idea']
            },
            {
                name: 'Literature Notes',
                path: 'Zettelkasten/Literature',
                description: 'Notes from reading materials like books, articles, papers, or videos. Summary and insights from external sources.',
                keywords: ['reading', 'book', 'article', 'paper', 'source', 'summary', 'excerpt', 'quote']
            },
            {
                name: 'Permanent Notes',
                path: 'Zettelkasten/Permanent',
                description: 'Refined, atomic ideas in your own words. Permanent knowledge developed from fleeting and literature notes.',
                keywords: ['knowledge', 'insight', 'concept', 'idea', 'understanding', 'synthesis', 'atomic']
            },
            {
                name: 'Index',
                path: 'Zettelkasten/Index',
                description: 'Entry points and maps of content. Index notes that organize and provide access to related permanent notes.',
                keywords: ['index', 'map', 'overview', 'structure', 'table of contents', 'entry point']
            }
        ]
    },
    {
        id: 'johnny-decimal',
        name: 'Johnny.Decimal',
        description: 'A system for organizing files and information using decimal numbering',
        rules: [
            {
                name: 'Administration',
                path: '10-19 Administration',
                description: 'Administrative tasks, finances, legal documents, and general management.',
                keywords: ['admin', 'finance', 'legal', 'management', 'contract', 'invoice', 'budget']
            },
            {
                name: 'Projects',
                path: '20-29 Projects',
                description: 'Active projects and initiatives you\'re working on.',
                keywords: ['project', 'initiative', 'work', 'task', 'deliverable']
            },
            {
                name: 'Knowledge',
                path: '30-39 Knowledge',
                description: 'Learning materials, research, documentation, and reference information.',
                keywords: ['learning', 'research', 'documentation', 'reference', 'study', 'knowledge']
            },
            {
                name: 'Personal',
                path: '40-49 Personal',
                description: 'Personal life, health, hobbies, and interests.',
                keywords: ['personal', 'health', 'hobby', 'interest', 'life', 'wellness']
            }
        ]
    },
    {
        id: 'simple',
        name: 'Simple Organization',
        description: 'Basic folder structure for general note-taking',
        rules: [
            {
                name: 'Work',
                path: 'Work',
                description: 'Work-related notes, meetings, projects, and professional development.',
                keywords: ['work', 'job', 'career', 'meeting', 'professional', 'business', 'office']
            },
            {
                name: 'Personal',
                path: 'Personal',
                description: 'Personal notes, journal entries, thoughts, and daily logs.',
                keywords: ['personal', 'journal', 'diary', 'thoughts', 'daily', 'private', 'reflection']
            },
            {
                name: 'Learning',
                path: 'Learning',
                description: 'Educational materials, courses, tutorials, and study notes.',
                keywords: ['learning', 'study', 'course', 'tutorial', 'education', 'lesson', 'training']
            },
            {
                name: 'Projects',
                path: 'Projects',
                description: 'Project notes, planning documents, and project-related materials.',
                keywords: ['project', 'plan', 'initiative', 'goal', 'objective']
            },
            {
                name: 'Reference',
                path: 'Reference',
                description: 'Reference materials, guides, documentation, and resources.',
                keywords: ['reference', 'guide', 'documentation', 'resource', 'manual', 'handbook']
            }
        ]
    }
];

export function getTemplateById(id: string): RuleTemplate | undefined {
    return RULE_TEMPLATES.find(t => t.id === id);
}

export function createRulesFromTemplate(template: RuleTemplate): FolderRule[] {
    return template.rules.map((rule, index) => ({
        id: `${template.id}-${Date.now()}-${index}`,
        ...rule
    }));
}
