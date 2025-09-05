import { DEFAULT_AI_CONFIGURATION } from './config';
import { providerFactory } from './providers';
import { ProviderError, RateLimitError, AuthenticationError } from './providers/BaseProvider';
import { v4 as uuidv4 } from 'uuid';
/**
 * Enhanced AI Service with multi-provider support and intelligent routing
 * Provides high-level AI operations with automatic provider selection and failover
 */
class EnhancedAIService {
    configuration;
    eventListeners;
    taskQueue = [];
    isProcessing = false;
    costTracker;
    providerFailures = new Map();
    isInitialized = false;
    constructor() {
        this.configuration = { ...DEFAULT_AI_CONFIGURATION };
        this.eventListeners = new Map();
        this.costTracker = new Map();
        this.loadConfiguration();
        this.initializeCostTracking();
    }
    /**
     * Initialize the AI service and all providers
     */
    async initialize() {
        if (this.isInitialized)
            return;
        try {
            // Initialize provider factory
            await providerFactory.initializeProviders();
            // Set up provider factory routing
            providerFactory.setRoutingStrategy(this.configuration.monitoring.enablePerformanceMonitoring ? 'balanced' : 'cost');
            this.isInitialized = true;
            this.emitEvent('service-initialized', { providersCount: providerFactory.getAvailableProviders().length });
            // Start periodic health checks
            this.startHealthCheckInterval();
            console.log('✅ Enhanced AI Service initialized successfully');
        }
        catch (error) {
            console.error('❌ Failed to initialize Enhanced AI Service:', error);
            throw error;
        }
    }
    // Configuration Management
    getConfiguration() {
        return { ...this.configuration };
    }
    updateConfiguration(updates) {
        this.configuration = { ...this.configuration, ...updates };
        this.saveConfiguration();
        // Update provider factory routing if needed
        if (updates.monitoring?.enablePerformanceMonitoring !== undefined) {
            const strategy = updates.monitoring.enablePerformanceMonitoring ? 'balanced' : 'cost';
            providerFactory.setRoutingStrategy(strategy);
        }
        this.emitEvent('configuration-updated', { configuration: this.configuration });
    }
    async testConnection() {
        if (!this.isInitialized) {
            await this.initialize();
        }
        try {
            // Test health of all available providers
            await providerFactory.performHealthChecks();
            const healthyProviders = providerFactory.getAvailableProviders();
            return healthyProviders.length > 0;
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
                enableFallback: true,
                speedRequirement: 'balanced'
            }
        };
        const result = await this.executeTaskWithFallback(task);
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
                enableFallback: true,
                speedRequirement: 'fast' // Tag suggestion can prioritize speed
            }
        };
        const result = await this.executeTaskWithFallback(task);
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
        // Process candidates in batches
        const batchSize = 3; // Smaller batches for reliability
        for (let i = 0; i < candidateBookmarks.length; i += batchSize) {
            const batch = candidateBookmarks.slice(i, i + batchSize);
            const batchPromises = batch.map(async (candidate) => {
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
                        enableFallback: true,
                        requireHighAccuracy: true // Duplicate detection needs accuracy
                    }
                };
                try {
                    const result = await this.executeTaskWithFallback(task);
                    if (result.success && result.result.isDuplicate) {
                        return {
                            bookmarkId: targetBookmark.id,
                            duplicateId: candidate.id,
                            similarity: result.result.similarity,
                            matchType: result.result.matchType,
                            confidence: result.confidence,
                            reasoning: result.result.reasoning,
                            suggestedAction: this.determineDuplicateAction(result.result.similarity)
                        };
                    }
                }
                catch (error) {
                    console.error(`Duplicate detection failed for bookmark ${candidate.id}:`, error);
                }
                return null;
            });
            const batchResults = await Promise.allSettled(batchPromises);
            batchResults.forEach(result => {
                if (result.status === 'fulfilled' && result.value) {
                    duplicates.push(result.value);
                }
            });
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
                enableFallback: true,
                requireHighAccuracy: true // Summaries should be accurate
            }
        };
        const result = await this.executeTaskWithFallback(task);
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
                candidates: candidateBookmarks.slice(0, 30) // Limit for performance
            },
            userId,
            bookmarkId: targetBookmark.id,
            createdAt: new Date().toISOString(),
            preferences: {
                confidenceThreshold: this.configuration.features.confidenceThresholds['find-related'],
                enableFallback: true,
                requireHighAccuracy: true
            }
        };
        const result = await this.executeTaskWithFallback(task);
        if (!result.success) {
            throw new Error(`Related bookmarks discovery failed: ${result.error}`);
        }
        const related = Array.isArray(result.result) ? result.result : [];
        return related
            .filter((item) => item.similarity > 0.3)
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
                speedRequirement: 'fast', // NLP should be fast for good UX
                requireHighAccuracy: true
            }
        };
        const result = await this.executeTaskWithFallback(task);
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
        const batchSize = 2; // Conservative batch size for reliability
        for (let i = 0; i < bookmarks.length; i += batchSize) {
            const batch = bookmarks.slice(i, i + batchSize);
            const promises = batch.map(async (bookmark) => {
                try {
                    const suggestion = await this.categorizeBookmark(bookmark, existingCategories, userId);
                    return { bookmarkId: bookmark.id, suggestion };
                }
                catch (error) {
                    console.error(`Batch categorization failed for bookmark ${bookmark.id}:`, error);
                    return null;
                }
            });
            const batchResults = await Promise.allSettled(promises);
            batchResults.forEach(result => {
                if (result.status === 'fulfilled' && result.value) {
                    results.set(result.value.bookmarkId, result.value.suggestion);
                }
            });
            onProgress?.(Math.min(i + batchSize, bookmarks.length), bookmarks.length);
            // Delay between batches to respect rate limits
            if (i + batchSize < bookmarks.length) {
                await new Promise(resolve => setTimeout(resolve, 1500));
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
        return providerFactory.getAvailableProviders();
    }
    getProviderStats() {
        return providerFactory.getProviderStats();
    }
    getProviderHealth() {
        return providerFactory.getHealthStatus();
    }
    // Enhanced execution with intelligent provider selection and fallback
    async executeTaskWithFallback(task) {
        await this.checkCostLimits(task.userId, task.preferences?.maxCost || 0.05);
        this.emitEvent('task-started', { taskId: task.id, task });
        const excludedProviders = [];
        let lastError = null;
        // Try up to 3 different providers
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                const provider = providerFactory.getBestProvider(task.type, task.priority, {
                    preferredProvider: task.preferences?.preferredProvider,
                    speedRequirement: task.preferences?.speedRequirement,
                    requireHighAccuracy: task.preferences?.requireHighAccuracy,
                    maxCost: task.preferences?.maxCost
                });
                if (!provider || excludedProviders.includes(provider.name)) {
                    // Try fallback provider
                    const fallbackProvider = providerFactory.getFallbackProvider(excludedProviders, task.type);
                    if (!fallbackProvider) {
                        throw new Error('No available providers for this task');
                    }
                    const result = await this.executeWithProvider(fallbackProvider, task, true);
                    return result;
                }
                const result = await this.executeWithProvider(provider, task, attempt > 0);
                return result;
            }
            catch (error) {
                lastError = error;
                // Handle specific error types
                if (error instanceof RateLimitError) {
                    console.warn(`Rate limit hit for provider, trying fallback...`);
                    excludedProviders.push(error.provider);
                    // Wait if retry-after is specified
                    if (error.retryAfter) {
                        await new Promise(resolve => setTimeout(resolve, error.retryAfter * 1000));
                    }
                }
                else if (error instanceof AuthenticationError) {
                    console.error(`Authentication failed for provider ${error.provider}`);
                    excludedProviders.push(error.provider);
                }
                else if (error instanceof ProviderError) {
                    console.warn(`Provider error: ${error.message}`);
                    excludedProviders.push(error.provider);
                }
                else {
                    console.error(`Unexpected error:`, error);
                }
                // Short delay before retry
                await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
            }
        }
        // All attempts failed
        this.emitEvent('task-failed', { taskId: task.id, error: lastError?.message || 'All providers failed' });
        throw lastError || new Error('Task execution failed after all retries');
    }
    async executeWithProvider(provider, task, isFallback = false) {
        try {
            const result = await provider.executeTask(task);
            // Track costs
            this.trackCost(task.userId, result.cost);
            // Update success metrics
            this.updateProviderSuccess(provider.name);
            if (result.success) {
                this.emitEvent('task-completed', {
                    taskId: task.id,
                    result: {
                        ...result,
                        metadata: {
                            ...result.metadata,
                            fallbackUsed: isFallback
                        }
                    }
                });
            }
            return result;
        }
        catch (error) {
            this.updateProviderFailure(provider.name);
            throw error;
        }
    }
    updateProviderSuccess(providerName) {
        const failure = this.providerFailures.get(providerName);
        if (failure && failure.count > 0) {
            this.providerFailures.set(providerName, {
                count: Math.max(0, failure.count - 1),
                lastFailure: failure.lastFailure
            });
        }
    }
    updateProviderFailure(providerName) {
        const current = this.providerFailures.get(providerName) || { count: 0, lastFailure: new Date(0) };
        this.providerFailures.set(providerName, {
            count: current.count + 1,
            lastFailure: new Date()
        });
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
        if (now.getDate() !== lastReset.getDate() || now.getMonth() !== lastReset.getMonth()) {
            userCosts.daily = 0;
            userCosts.lastReset = now.toISOString();
        }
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
    startHealthCheckInterval() {
        // Perform health checks every 5 minutes
        setInterval(async () => {
            try {
                await providerFactory.performHealthChecks();
                this.emitEvent('health-check-completed', {
                    healthyProviders: providerFactory.getAvailableProviders().length
                });
            }
            catch (error) {
                console.error('Scheduled health check failed:', error);
            }
        }, 5 * 60 * 1000);
    }
}
// Export singleton instance
export const enhancedAIService = new EnhancedAIService();
export default EnhancedAIService;
