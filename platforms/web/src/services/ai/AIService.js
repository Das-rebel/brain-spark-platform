import { DEFAULT_AI_CONFIGURATION } from './config';
import { treeQuestService } from './TreeQuestService';
import { v4 as uuidv4 } from 'uuid';
class AIService {
    configuration;
    eventListeners;
    taskQueue = [];
    isProcessing = false;
    costTracker;
    constructor() {
        this.configuration = { ...DEFAULT_AI_CONFIGURATION };
        this.eventListeners = new Map();
        this.costTracker = new Map();
        this.loadConfiguration();
        this.initializeCostTracking();
    }
    // Configuration Management
    getConfiguration() {
        return { ...this.configuration };
    }
    updateConfiguration(updates) {
        this.configuration = { ...this.configuration, ...updates };
        this.saveConfiguration();
        this.emitEvent('configuration-updated', { configuration: this.configuration });
    }
    async testConnection() {
        try {
            return await treeQuestService.testConnection();
        }
        catch (error) {
            console.error('AI service connection test failed:', error);
            return false;
        }
    }
    // Bookmark Categorization
    async categorizeBookmark(bookmark, existingCategories = [], userId) {
        if (!this.configuration.features.autoCategorizationEnabled) {
            throw new Error('Auto-categorization is disabled');
        }
        const task = {
            id: uuidv4(),
            type: 'categorize-bookmark',
            priority: 'medium',
            complexity: 'simple',
            input: { bookmark, existingCategories },
            userId,
            bookmarkId: bookmark.id,
            createdAt: new Date().toISOString(),
            preferences: {
                confidenceThreshold: this.configuration.features.confidenceThresholds['categorize-bookmark'],
                enableFallback: true
            }
        };
        const result = await this.executeTask(task);
        if (!result.success) {
            throw new Error(`Categorization failed: ${result.error}`);
        }
        return {
            category: result.result.category,
            confidence: result.confidence,
            reasoning: result.result.reasoning,
            suggestedParent: result.result.suggestedParent,
            isNewCategory: result.result.isNewCategory
        };
    }
    // Tag Suggestion
    async suggestTags(bookmark, existingTags = [], userId) {
        if (!this.configuration.features.autoTaggingEnabled) {
            throw new Error('Auto-tagging is disabled');
        }
        const task = {
            id: uuidv4(),
            type: 'suggest-tags',
            priority: 'medium',
            complexity: 'simple',
            input: { bookmark, existingTags },
            userId,
            bookmarkId: bookmark.id,
            createdAt: new Date().toISOString(),
            preferences: {
                confidenceThreshold: this.configuration.features.confidenceThresholds['suggest-tags'],
                enableFallback: true
            }
        };
        const result = await this.executeTask(task);
        if (!result.success) {
            throw new Error(`Tag suggestion failed: ${result.error}`);
        }
        const suggestions = Array.isArray(result.result) ? result.result : [result.result];
        return suggestions.map((tag) => ({
            tag: tag.tag,
            confidence: tag.confidence,
            reasoning: tag.reasoning,
            isExisting: existingTags.includes(tag.tag),
            relatedTags: [],
            priority: tag.priority || 3
        }));
    }
    // Duplicate Detection
    async detectDuplicates(targetBookmark, candidateBookmarks, userId) {
        if (!this.configuration.features.duplicateDetectionEnabled) {
            throw new Error('Duplicate detection is disabled');
        }
        const duplicates = [];
        // Process candidates in batches to avoid overwhelming the AI service
        const batchSize = 5;
        for (let i = 0; i < candidateBookmarks.length; i += batchSize) {
            const batch = candidateBookmarks.slice(i, i + batchSize);
            for (const candidate of batch) {
                const task = {
                    id: uuidv4(),
                    type: 'detect-duplicates',
                    priority: 'low',
                    complexity: 'complex',
                    input: { bookmark1: targetBookmark, bookmark2: candidate },
                    userId,
                    bookmarkId: targetBookmark.id,
                    createdAt: new Date().toISOString(),
                    preferences: {
                        confidenceThreshold: this.configuration.features.confidenceThresholds['detect-duplicates'],
                        enableFallback: true
                    }
                };
                try {
                    const result = await this.executeTask(task);
                    if (result.success && result.result.isDuplicate) {
                        duplicates.push({
                            bookmarkId: targetBookmark.id,
                            duplicateId: candidate.id,
                            similarity: result.result.similarity,
                            matchType: result.result.matchType,
                            confidence: result.confidence,
                            reasoning: result.result.reasoning,
                            suggestedAction: this.determineDuplicateAction(result.result.similarity)
                        });
                    }
                }
                catch (error) {
                    console.error(`Duplicate detection failed for bookmark ${candidate.id}:`, error);
                }
            }
        }
        return duplicates;
    }
    // Content Summarization
    async summarizeContent(bookmark, userId) {
        if (!this.configuration.features.contentSummarizationEnabled) {
            throw new Error('Content summarization is disabled');
        }
        const task = {
            id: uuidv4(),
            type: 'summarize-content',
            priority: 'medium',
            complexity: 'medium',
            input: {
                content: bookmark.content || bookmark.description || bookmark.title,
                url: bookmark.url,
                title: bookmark.title
            },
            userId,
            bookmarkId: bookmark.id,
            createdAt: new Date().toISOString(),
            preferences: {
                confidenceThreshold: this.configuration.features.confidenceThresholds['summarize-content'],
                enableFallback: true
            }
        };
        const result = await this.executeTask(task);
        if (!result.success) {
            throw new Error(`Content summarization failed: ${result.error}`);
        }
        return {
            summary: result.result.summary,
            keyPoints: result.result.keyPoints || [],
            tags: result.result.tags || [],
            category: result.result.category || 'general',
            confidence: result.result.confidence || result.confidence || 0.7,
            readingTime: result.result.readingTime || 5,
            difficulty: result.result.difficulty || 'intermediate',
            relatedTopics: result.result.relatedTopics || result.result.topics || []
        };
    }
    // Related Bookmarks Discovery
    async findRelatedBookmarks(targetBookmark, candidateBookmarks, userId, maxResults = 10) {
        if (!this.configuration.features.relatedBookmarksEnabled) {
            throw new Error('Related bookmarks discovery is disabled');
        }
        const task = {
            id: uuidv4(),
            type: 'find-related',
            priority: 'low',
            complexity: 'complex',
            input: {
                target: targetBookmark,
                candidates: candidateBookmarks.slice(0, 50) // Limit candidates to avoid token limits
            },
            userId,
            bookmarkId: targetBookmark.id,
            createdAt: new Date().toISOString(),
            preferences: {
                confidenceThreshold: this.configuration.features.confidenceThresholds['find-related'],
                enableFallback: true
            }
        };
        const result = await this.executeTask(task);
        if (!result.success) {
            throw new Error(`Related bookmarks discovery failed: ${result.error}`);
        }
        const related = Array.isArray(result.result) ? result.result : [];
        return related
            .filter((item) => item.similarity > 0.3) // Filter low similarity
            .slice(0, maxResults)
            .map((item) => ({
            bookmarkId: item.bookmarkId,
            similarity: item.similarity,
            relationshipType: item.relationshipType || 'semantic',
            reasoning: item.reasoning,
            sharedTopics: item.sharedTopics || [],
            confidence: item.confidence || result.confidence
        }));
    }
    // Natural Language Query Processing
    async processNaturalLanguageQuery(query, availableTags = [], availableCollections = [], userId) {
        if (!this.configuration.features.nlpSearchEnabled) {
            throw new Error('Natural language search is disabled');
        }
        const task = {
            id: uuidv4(),
            type: 'process-nlp-query',
            priority: 'high',
            complexity: 'complex',
            input: { query, availableTags, availableCollections },
            userId,
            createdAt: new Date().toISOString(),
            preferences: {
                confidenceThreshold: this.configuration.features.confidenceThresholds['process-nlp-query'],
                enableFallback: true,
                speedRequirement: 'fast'
            }
        };
        const result = await this.executeTask(task);
        if (!result.success) {
            throw new Error(`NLP query processing failed: ${result.error}`);
        }
        return {
            intent: result.result.intent,
            entities: result.result.entities || [],
            filters: result.result.filters || {},
            searchQuery: result.result.searchQuery || query,
            confidence: result.confidence,
            suggestedRefinements: result.result.suggestedRefinements || []
        };
    }
    // Batch Operations
    async batchCategorizeBookmarks(bookmarks, existingCategories = [], userId, onProgress) {
        if (!this.configuration.features.batchProcessingEnabled) {
            throw new Error('Batch processing is disabled');
        }
        const results = new Map();
        const batchSize = 3; // Process in small batches to manage costs and rate limits
        for (let i = 0; i < bookmarks.length; i += batchSize) {
            const batch = bookmarks.slice(i, i + batchSize);
            const promises = batch.map(bookmark => this.categorizeBookmark(bookmark, existingCategories, userId)
                .catch(error => {
                console.error(`Batch categorization failed for bookmark ${bookmark.id}:`, error);
                return null;
            }));
            const batchResults = await Promise.all(promises);
            batchResults.forEach((result, index) => {
                if (result) {
                    results.set(batch[index].id, result);
                }
            });
            onProgress?.(Math.min(i + batchSize, bookmarks.length), bookmarks.length);
            // Add delay between batches to be respectful of API limits
            if (i + batchSize < bookmarks.length) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        return results;
    }
    async batchSuggestTags(bookmarks, existingTags = [], userId, onProgress) {
        if (!this.configuration.features.batchProcessingEnabled) {
            throw new Error('Batch processing is disabled');
        }
        const results = new Map();
        const batchSize = 3;
        for (let i = 0; i < bookmarks.length; i += batchSize) {
            const batch = bookmarks.slice(i, i + batchSize);
            const promises = batch.map(bookmark => this.suggestTags(bookmark, existingTags, userId)
                .catch(error => {
                console.error(`Batch tag suggestion failed for bookmark ${bookmark.id}:`, error);
                return [];
            }));
            const batchResults = await Promise.all(promises);
            batchResults.forEach((result, index) => {
                results.set(batch[index].id, result);
            });
            onProgress?.(Math.min(i + batchSize, bookmarks.length), bookmarks.length);
            if (i + batchSize < bookmarks.length) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        return results;
    }
    // Event Management
    addEventListener(eventType, listener) {
        if (!this.eventListeners.has(eventType)) {
            this.eventListeners.set(eventType, []);
        }
        this.eventListeners.get(eventType).push(listener);
    }
    removeEventListener(eventType, listener) {
        const listeners = this.eventListeners.get(eventType);
        if (listeners) {
            const index = listeners.indexOf(listener);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        }
    }
    // Cost Management
    getCostSummary(userId) {
        const userCosts = this.costTracker.get(userId) || { daily: 0, monthly: 0, lastReset: new Date().toISOString() };
        this.resetCostsIfNeeded(userId, userCosts);
        return {
            daily: userCosts.daily,
            monthly: userCosts.monthly,
            limit: this.configuration.costLimits.dailyLimit
        };
    }
    getAvailableProviders() {
        return Object.keys(this.configuration.providers).filter(provider => this.configuration.providers[provider].enabled !== false);
    }
    // Private Methods
    async executeTask(task) {
        // Check cost limits before execution
        await this.checkCostLimits(task.userId, task.preferences?.maxCost || 0.01);
        this.emitEvent('task-started', { taskId: task.id, task });
        try {
            const result = await treeQuestService.executeTask(task);
            // Track costs
            this.trackCost(task.userId, result.cost);
            if (result.success) {
                this.emitEvent('task-completed', { taskId: task.id, result });
            }
            else {
                this.emitEvent('task-failed', { taskId: task.id, error: result.error });
            }
            return result;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            this.emitEvent('task-failed', { taskId: task.id, error: errorMessage });
            throw error;
        }
    }
    async checkCostLimits(userId, taskCost) {
        const costs = this.getCostSummary(userId);
        const projectedDaily = costs.daily + taskCost;
        if (projectedDaily > this.configuration.costLimits.dailyLimit * (this.configuration.costLimits.hardStopAt / 100)) {
            throw new Error('Daily cost limit exceeded');
        }
        if (projectedDaily > this.configuration.costLimits.dailyLimit * (this.configuration.costLimits.alertAt / 100)) {
            this.emitEvent('cost-limit-warning', { userId, currentCost: costs.daily, limit: this.configuration.costLimits.dailyLimit });
        }
    }
    trackCost(userId, cost) {
        const userCosts = this.costTracker.get(userId) || { daily: 0, monthly: 0, lastReset: new Date().toISOString() };
        this.resetCostsIfNeeded(userId, userCosts);
        userCosts.daily += cost;
        userCosts.monthly += cost;
        this.costTracker.set(userId, userCosts);
        this.saveCostData();
    }
    resetCostsIfNeeded(userId, userCosts) {
        const now = new Date();
        const lastReset = new Date(userCosts.lastReset);
        // Reset daily costs if it's a new day
        if (now.getDate() !== lastReset.getDate() || now.getMonth() !== lastReset.getMonth()) {
            userCosts.daily = 0;
            userCosts.lastReset = now.toISOString();
        }
        // Reset monthly costs if it's a new month
        if (now.getMonth() !== lastReset.getMonth() || now.getFullYear() !== lastReset.getFullYear()) {
            userCosts.monthly = 0;
            userCosts.lastReset = now.toISOString();
        }
    }
    determineDuplicateAction(similarity) {
        if (similarity > 0.95)
            return 'merge';
        if (similarity > 0.8)
            return 'archive-duplicate';
        return 'keep-both';
    }
    emitEvent(type, data) {
        const event = {
            type,
            data,
            timestamp: new Date().toISOString()
        };
        const listeners = this.eventListeners.get(type) || [];
        listeners.forEach(listener => {
            try {
                listener(event);
            }
            catch (error) {
                console.error(`Error in AI service event listener for ${type}:`, error);
            }
        });
    }
    loadConfiguration() {
        try {
            const saved = localStorage.getItem('brain-spark-ai-config');
            if (saved) {
                const config = JSON.parse(saved);
                this.configuration = { ...this.configuration, ...config };
            }
        }
        catch (error) {
            console.error('Failed to load AI configuration:', error);
        }
    }
    saveConfiguration() {
        try {
            localStorage.setItem('brain-spark-ai-config', JSON.stringify(this.configuration));
        }
        catch (error) {
            console.error('Failed to save AI configuration:', error);
        }
    }
    initializeCostTracking() {
        try {
            const saved = localStorage.getItem('brain-spark-ai-costs');
            if (saved) {
                const costs = JSON.parse(saved);
                this.costTracker = new Map(Object.entries(costs));
            }
        }
        catch (error) {
            console.error('Failed to load cost tracking data:', error);
        }
    }
    saveCostData() {
        try {
            const costs = Object.fromEntries(this.costTracker);
            localStorage.setItem('brain-spark-ai-costs', JSON.stringify(costs));
        }
        catch (error) {
            console.error('Failed to save cost tracking data:', error);
        }
    }
}
// Export singleton instance
export const aiService = new AIService();
export default AIService;
