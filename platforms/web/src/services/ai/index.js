// AI Services Export Module
import { aiService } from './AIService';
import { treeQuestService } from './TreeQuestService';
export { aiService, default as AIService } from './AIService';
export { treeQuestService, default as TreeQuestService } from './TreeQuestService';
// Export configuration
export { DEFAULT_AI_PROVIDERS, DEFAULT_AI_CONFIGURATION, TREEQUEST_CONFIG, TASK_COMPLEXITY_ROUTING, FEATURE_PROVIDER_PREFERENCES, AI_PROMPT_TEMPLATES, AI_SYSTEM_PROMPTS } from './config';
// AI Feature utility functions
export const AIUtils = {
    /**
     * Check if AI features are available and configured
     */
    isAIEnabled: () => {
        try {
            return aiService.getConfiguration().features.autoCategorizationEnabled ||
                aiService.getConfiguration().features.autoTaggingEnabled ||
                aiService.getConfiguration().features.duplicateDetectionEnabled ||
                aiService.getConfiguration().features.contentSummarizationEnabled ||
                aiService.getConfiguration().features.relatedBookmarksEnabled ||
                aiService.getConfiguration().features.nlpSearchEnabled;
        }
        catch {
            return false;
        }
    },
    /**
     * Get user-friendly feature status
     */
    getFeatureStatus: () => {
        const config = aiService.getConfiguration();
        return {
            categorization: config.features.autoCategorizationEnabled,
            tagging: config.features.autoTaggingEnabled,
            duplicates: config.features.duplicateDetectionEnabled,
            summarization: config.features.contentSummarizationEnabled,
            relatedBookmarks: config.features.relatedBookmarksEnabled,
            nlpSearch: config.features.nlpSearchEnabled,
            batchProcessing: config.features.batchProcessingEnabled
        };
    },
    /**
     * Format cost for display
     */
    formatCost: (cost) => {
        if (cost < 0.001) {
            return '< $0.001';
        }
        return `$${cost.toFixed(4)}`;
    },
    /**
     * Get confidence level description
     */
    getConfidenceDescription: (confidence) => {
        if (confidence >= 0.9)
            return 'Very High';
        if (confidence >= 0.8)
            return 'High';
        if (confidence >= 0.7)
            return 'Good';
        if (confidence >= 0.6)
            return 'Moderate';
        if (confidence >= 0.5)
            return 'Low';
        return 'Very Low';
    },
    /**
     * Get provider display info
     */
    getProviderInfo: (providerName) => {
        const providers = {
            'openai': { icon: '🤖', color: 'green' },
            'anthropic': { icon: '🧠', color: 'purple' },
            'groq': { icon: '⚡', color: 'yellow' },
            'together': { icon: '🌟', color: 'blue' },
            'ollama': { icon: '🏠', color: 'gray' }
        };
        return providers[providerName] || { icon: '🤖', color: 'gray' };
    },
    /**
     * Validate AI task input
     */
    validateTaskInput: (taskType, input) => {
        const errors = [];
        switch (taskType) {
            case 'categorize-bookmark':
                if (!input.bookmark)
                    errors.push('Bookmark is required');
                if (!input.bookmark?.title && !input.bookmark?.url)
                    errors.push('Bookmark must have title or URL');
                break;
            case 'suggest-tags':
                if (!input.bookmark)
                    errors.push('Bookmark is required');
                break;
            case 'detect-duplicates':
                if (!input.bookmark1 || !input.bookmark2)
                    errors.push('Two bookmarks are required for comparison');
                break;
            case 'summarize-content':
                if (!input.content && !input.url)
                    errors.push('Content or URL is required');
                break;
            case 'process-nlp-query':
                if (!input.query || typeof input.query !== 'string')
                    errors.push('Query string is required');
                break;
        }
        return { valid: errors.length === 0, errors };
    },
    /**
     * Estimate task cost
     */
    estimateTaskCost: (taskType, inputSize) => {
        const baseCosts = {
            'categorize-bookmark': 0.001,
            'suggest-tags': 0.002,
            'detect-duplicates': 0.005,
            'summarize-content': 0.003,
            'find-related': 0.007,
            'process-nlp-query': 0.002
        };
        const baseCost = baseCosts[taskType] || 0.002;
        const sizeFactor = Math.max(1, inputSize / 1000); // Scale with input size
        return baseCost * sizeFactor;
    },
    /**
     * Get recommended batch size for task type
     */
    getRecommendedBatchSize: (taskType) => {
        const batchSizes = {
            'categorize-bookmark': 5,
            'suggest-tags': 3,
            'detect-duplicates': 2,
            'summarize-content': 2,
            'find-related': 1
        };
        return batchSizes[taskType] || 3;
    }
};
// AI Service Status
export const AIServiceStatus = {
    async checkHealth() {
        const issues = [];
        try {
            const connectionTest = await aiService.testConnection();
            if (!connectionTest) {
                issues.push('TreeQuest controller connection failed');
            }
        }
        catch (error) {
            issues.push(`Service connection error: ${error}`);
        }
        const config = aiService.getConfiguration();
        if (!config.providers || Object.keys(config.providers).length === 0) {
            issues.push('No AI providers configured');
        }
        return {
            healthy: issues.length === 0,
            issues
        };
    },
    getServiceInfo() {
        return {
            version: '1.0.0',
            features: AIUtils.getFeatureStatus(),
            providers: aiService.getAvailableProviders(),
            treeQuestEnabled: treeQuestService.getAvailability()
        };
    }
};
