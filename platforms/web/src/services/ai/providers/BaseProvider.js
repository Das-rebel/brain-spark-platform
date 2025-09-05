/**
 * Abstract base class for all AI providers
 * Defines the standardized interface that all providers must implement
 */
export class BaseAIProvider {
    config;
    get configuration() {
        return this.config;
    }
    isEnabled = false;
    healthStatus = {
        isHealthy: false,
        lastCheck: new Date(0),
        errorCount: 0,
        responseTime: 0
    };
    constructor(config) {
        this.config = config;
        this.isEnabled = config.apiKey ? true : false;
    }
    /**
     * Initialize the provider with configuration
     */
    async initialize() {
        try {
            this.validateConfiguration();
            await this.testConnection();
            this.isEnabled = true;
        }
        catch (error) {
            console.error(`Failed to initialize provider ${this.name}:`, error);
            this.isEnabled = false;
            throw error;
        }
    }
    /**
     * Execute an AI task using this provider
     */
    async executeTask(task) {
        if (!this.isEnabled) {
            throw new Error(`Provider ${this.name} is not enabled`);
        }
        if (!this.supportsTask(task.type)) {
            throw new Error(`Provider ${this.name} does not support task type: ${task.type}`);
        }
        const startTime = Date.now();
        try {
            // Pre-execution validation
            this.validateTask(task);
            // Execute the task with provider-specific implementation
            const result = await this.performTask(task);
            const executionTime = Date.now() - startTime;
            this.updateHealthStatus(true, executionTime);
            return {
                taskId: task.id,
                success: true,
                result: result.content,
                confidence: result.confidence,
                provider: this.name,
                model: result.model || this.getDefaultModel().id,
                cost: this.calculateCost(result.tokensUsed || 0),
                tokensUsed: result.tokensUsed || 0,
                executionTime,
                metadata: {
                    providerResponseTime: executionTime,
                    fallbackUsed: false,
                    cacheHit: false,
                    qualityScore: result.qualityScore || 0.8,
                    validationScore: result.confidence
                },
                createdAt: new Date().toISOString()
            };
        }
        catch (error) {
            const executionTime = Date.now() - startTime;
            this.updateHealthStatus(false, executionTime);
            throw new Error(`${this.name} task execution failed: ${error}`);
        }
    }
    /**
     * Test provider connection and availability
     */
    async testConnection() {
        try {
            const testResult = await this.performHealthCheck();
            this.updateHealthStatus(testResult, 0);
            return testResult;
        }
        catch (error) {
            this.updateHealthStatus(false, 0);
            return false;
        }
    }
    /**
     * Get provider health status
     */
    getHealthStatus() {
        return { ...this.healthStatus };
    }
    /**
     * Update provider configuration
     */
    updateConfiguration(newConfig) {
        this.config = { ...this.config, ...newConfig };
        // Re-enable if API key is provided
        if (newConfig.apiKey) {
            this.isEnabled = true;
        }
    }
    /**
     * Get current configuration (without sensitive data)
     */
    getConfiguration() {
        const { apiKey, ...safeConfig } = this.config;
        return safeConfig;
    }
    /**
     * Check if provider supports a specific task type
     */
    supportsTask(taskType) {
        const taskFeatureMap = {
            'categorize-bookmark': 'categorization',
            'suggest-tags': 'tag-generation',
            'detect-duplicates': 'duplicate-detection',
            'summarize-content': 'summarization',
            'find-related': 'similarity-search',
            'process-nlp-query': 'natural-language-query',
            'analyze-content': 'content-analysis'
        };
        const requiredFeature = taskFeatureMap[taskType];
        return requiredFeature ? this.supportedFeatures.includes(requiredFeature) : false;
    }
    /**
     * Get the default model for this provider
     */
    getDefaultModel() {
        const defaultModel = this.models.find(m => m.isDefault);
        return defaultModel || this.models[0];
    }
    /**
     * Get available models that support specific capabilities
     */
    getModelsWithCapabilities(capabilities) {
        return this.models.filter(model => capabilities.every(cap => model.capabilities.includes(cap)));
    }
    /**
     * Calculate cost for token usage
     */
    calculateCost(tokensUsed) {
        return tokensUsed * this.costPerToken;
    }
    /**
     * Validate provider configuration
     */
    validateConfiguration() {
        if (!this.config.apiKey) {
            throw new Error(`API key is required for provider ${this.name}`);
        }
        if (this.config.timeout && this.config.timeout < 1000) {
            throw new Error(`Timeout must be at least 1000ms for provider ${this.name}`);
        }
        if (this.config.maxRetries && this.config.maxRetries < 0) {
            throw new Error(`Max retries cannot be negative for provider ${this.name}`);
        }
    }
    /**
     * Validate task input for this provider
     */
    validateTask(task) {
        if (!task.input) {
            throw new Error('Task input is required');
        }
        if (!task.userId) {
            throw new Error('User ID is required for task execution');
        }
        // Check cost limits
        const estimatedCost = this.estimateTaskCost(task);
        const maxCost = task.preferences?.maxCost || 0.10;
        if (estimatedCost > maxCost) {
            throw new Error(`Estimated cost ($${estimatedCost.toFixed(4)}) exceeds limit ($${maxCost.toFixed(4)})`);
        }
    }
    /**
     * Estimate cost for a task (to be implemented by providers)
     */
    estimateTaskCost(task) {
        // Basic estimation based on input size
        const inputSize = JSON.stringify(task.input).length;
        const estimatedTokens = Math.ceil(inputSize / 4); // Rough estimation
        return this.calculateCost(estimatedTokens);
    }
    /**
     * Update health status tracking
     */
    updateHealthStatus(success, responseTime) {
        this.healthStatus.lastCheck = new Date();
        this.healthStatus.responseTime = responseTime;
        if (success) {
            this.healthStatus.isHealthy = true;
            this.healthStatus.errorCount = Math.max(0, this.healthStatus.errorCount - 1);
        }
        else {
            this.healthStatus.errorCount += 1;
            // Mark as unhealthy after 3 consecutive errors
            if (this.healthStatus.errorCount >= 3) {
                this.healthStatus.isHealthy = false;
            }
        }
    }
}
/**
 * Provider error types for better error handling
 */
export class ProviderError extends Error {
    provider;
    errorType;
    originalError;
    constructor(message, provider, errorType = 'unknown', originalError) {
        super(message);
        this.provider = provider;
        this.errorType = errorType;
        this.originalError = originalError;
        this.name = 'ProviderError';
    }
}
/**
 * Rate limiting error
 */
export class RateLimitError extends ProviderError {
    constructor(provider, retryAfter) {
        super(`Rate limit exceeded for provider ${provider}`, provider, 'rate_limit');
        this.retryAfter = retryAfter;
    }
    retryAfter;
}
/**
 * Authentication error
 */
export class AuthenticationError extends ProviderError {
    constructor(provider, originalError) {
        super(`Authentication failed for provider ${provider}`, provider, 'auth', originalError);
    }
}
/**
 * Quota exceeded error
 */
export class QuotaExceededError extends ProviderError {
    constructor(provider, quotaType = 'daily') {
        super(`${quotaType} quota exceeded for provider ${provider}`, provider, 'quota');
        this.quotaType = quotaType;
    }
    quotaType;
}
