// OpenAI Provider Implementation for Brain Spark Platform
import { BaseAIProvider, ProviderError, RateLimitError, AuthenticationError, QuotaExceededError } from './BaseProvider';
import { AI_PROMPT_TEMPLATES, AI_SYSTEM_PROMPTS } from '../config';
/**
 * OpenAI Provider implementation with GPT-4 integration
 * Supports high-quality AI tasks with excellent reasoning capabilities
 */
export class OpenAIProvider extends BaseAIProvider {
    name = 'openai';
    displayName = 'OpenAI';
    description = 'High-quality AI models from OpenAI including GPT-4';
    costPerToken = 0.000015;
    speedRating = 7;
    accuracyRating = 9;
    maxTokens = 128000;
    models = [
        {
            id: 'gpt-4o',
            name: 'gpt-4o',
            displayName: 'GPT-4 Optimized',
            provider: 'openai',
            maxTokens: 128000,
            costPerToken: 0.000015,
            isEnabled: true,
            capabilities: ['high-accuracy', 'long-context', 'function-calling'],
            isDefault: true
        },
        {
            id: 'gpt-4o-mini',
            name: 'gpt-4o-mini',
            displayName: 'GPT-4 Mini',
            provider: 'openai',
            maxTokens: 128000,
            costPerToken: 0.000001,
            isEnabled: true,
            capabilities: ['fast-inference', 'function-calling']
        },
        {
            id: 'gpt-3.5-turbo',
            name: 'gpt-3.5-turbo',
            displayName: 'GPT-3.5 Turbo',
            provider: 'openai',
            maxTokens: 16385,
            costPerToken: 0.0000005,
            isEnabled: true,
            capabilities: ['fast-inference', 'function-calling']
        }
    ];
    supportedFeatures = [
        'text-generation',
        'content-analysis',
        'categorization',
        'tag-generation',
        'summarization',
        'natural-language-query',
        'sentiment-analysis'
    ];
    baseUrl;
    constructor(config) {
        super(config);
        this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
    }
    /**
     * Perform the actual AI task using OpenAI API
     */
    async performTask(task) {
        const model = this.selectModelForTask(task);
        const payload = this.buildRequestPayload(task);
        try {
            const response = await this.makeAPIRequest('/chat/completions', payload);
            const parsedResult = this.parseResponse(response, task.type);
            return {
                content: parsedResult,
                confidence: this.calculateConfidence(response, task.type),
                tokensUsed: response.usage?.total_tokens || 0,
                model: model.id,
                qualityScore: this.assessQualityScore(response, parsedResult)
            };
        }
        catch (error) {
            throw this.handleAPIError(error);
        }
    }
    /**
     * Perform health check using OpenAI API
     */
    async performHealthCheck() {
        try {
            const payload = {
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'user',
                        content: 'Respond with "healthy" if you can process this request.'
                    }
                ],
                max_tokens: 10,
                temperature: 0
            };
            const response = await this.makeAPIRequest('/chat/completions', payload);
            const content = response.choices[0]?.message?.content?.toLowerCase();
            return content?.includes('healthy') || false;
        }
        catch (error) {
            console.error('OpenAI health check failed:', error);
            return false;
        }
    }
    /**
     * Get authentication headers for OpenAI API
     */
    getAuthHeaders() {
        return {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
            ...(this.config.customHeaders || {})
        };
    }
    /**
     * Build OpenAI API request payload
     */
    buildRequestPayload(task) {
        const model = this.selectModelForTask(task);
        const systemPrompt = this.getSystemPrompt(task.type);
        const userPrompt = this.buildUserPrompt(task);
        const payload = {
            model: model.id,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            temperature: this.getTemperatureForTask(task.type),
            max_tokens: Math.min(model.maxTokens * 0.5, 4000), // Reserve tokens for input
            ...this.config.modelParameters
        };
        // Add function calling for structured outputs where applicable
        if (this.shouldUseFunctionCalling(task.type) && model.capabilities.includes('function-calling')) {
            payload.functions = this.getFunctionsForTask(task.type);
            payload.function_call = 'auto';
        }
        return payload;
    }
    /**
     * Parse OpenAI API response
     */
    parseResponse(response, taskType) {
        const choice = response.choices[0];
        if (!choice) {
            throw new Error('No response choices received from OpenAI');
        }
        // Handle function call responses
        if (choice.message.function_call) {
            try {
                return JSON.parse(choice.message.function_call.arguments);
            }
            catch (error) {
                console.warn('Failed to parse function call arguments, falling back to content');
            }
        }
        // Handle regular text responses
        const content = choice.message.content;
        if (!content) {
            throw new Error('Empty response content from OpenAI');
        }
        // Try to parse as JSON first for structured tasks
        if (this.expectsJSONResponse(taskType)) {
            try {
                return JSON.parse(content);
            }
            catch (error) {
                // Fall back to text processing
                return this.processTextResponse(content, taskType);
            }
        }
        return content;
    }
    /**
     * Select the best model for a given task
     */
    selectModelForTask(task) {
        const preferences = task.preferences;
        // Speed requirement - use faster models
        if (preferences?.speedRequirement === 'fast') {
            return this.models.find(m => m.id === 'gpt-4o-mini') || this.getDefaultModel();
        }
        // High accuracy requirement - use best model
        if (preferences?.requireHighAccuracy) {
            return this.models.find(m => m.id === 'gpt-4o') || this.getDefaultModel();
        }
        // Complex tasks - use more capable models
        if (task.complexity === 'complex' || task.complexity === 'expert') {
            return this.models.find(m => m.id === 'gpt-4o') || this.getDefaultModel();
        }
        // Cost-conscious tasks - use cheaper models
        if (preferences?.maxCost && preferences.maxCost < 0.01) {
            return this.models.find(m => m.id === 'gpt-3.5-turbo') || this.getDefaultModel();
        }
        return this.getDefaultModel();
    }
    /**
     * Get system prompt for task type
     */
    getSystemPrompt(taskType) {
        const basePrompt = AI_SYSTEM_PROMPTS.general;
        switch (taskType) {
            case 'categorize-bookmark':
                return `${basePrompt}\n\n${AI_SYSTEM_PROMPTS.categorization}`;
            case 'suggest-tags':
            case 'summarize-content':
            case 'analyze-content':
                return `${basePrompt}\n\n${AI_SYSTEM_PROMPTS.analysis}`;
            default:
                return basePrompt;
        }
    }
    /**
     * Build user prompt from task
     */
    buildUserPrompt(task) {
        const templates = AI_PROMPT_TEMPLATES;
        switch (task.type) {
            case 'categorize-bookmark':
                return templates.categorization
                    .replace('{bookmark}', JSON.stringify(task.input.bookmark))
                    .replace('{existingCategories}', JSON.stringify(task.input.existingCategories || []));
            case 'suggest-tags':
                return templates.tagGeneration
                    .replace('{bookmark}', JSON.stringify(task.input.bookmark))
                    .replace('{existingTags}', JSON.stringify(task.input.existingTags || []));
            case 'summarize-content':
                return templates.contentSummary
                    .replace('{content}', JSON.stringify(task.input));
            case 'detect-duplicates':
                return templates.duplicateDetection
                    .replace('{bookmark1}', JSON.stringify(task.input.bookmark1))
                    .replace('{bookmark2}', JSON.stringify(task.input.bookmark2));
            case 'find-related':
                return templates.relatedBookmarks
                    .replace('{targetBookmark}', JSON.stringify(task.input.target))
                    .replace('{candidateBookmarks}', JSON.stringify(task.input.candidates));
            case 'process-nlp-query':
                return `Parse this natural language search query and extract search intent, entities, and convert to structured search parameters.

Query: "${task.input.query}"
Available tags: ${JSON.stringify(task.input.availableTags || [])}
Available collections: ${JSON.stringify(task.input.availableCollections || [])}

Respond with JSON containing:
- intent: search intent description
- entities: array of entities with text, type, and confidence
- filters: object with tags, collections, dates
- searchQuery: processed search query
- suggestedRefinements: array of suggested query improvements`;
            default:
                return `Process this AI task: ${task.type}\nInput: ${JSON.stringify(task.input)}\n\nProvide a JSON response appropriate for the task type.`;
        }
    }
    /**
     * Get appropriate temperature for task type
     */
    getTemperatureForTask(taskType) {
        const temperatures = {
            'categorize-bookmark': 0.3,
            'suggest-tags': 0.5,
            'detect-duplicates': 0.1,
            'summarize-content': 0.4,
            'find-related': 0.6,
            'process-nlp-query': 0.2,
            'analyze-content': 0.4
        };
        return temperatures[taskType] || 0.5;
    }
    /**
     * Check if task should use function calling
     */
    shouldUseFunctionCalling(taskType) {
        const structuredTasks = [
            'categorize-bookmark',
            'suggest-tags',
            'detect-duplicates',
            'summarize-content',
            'process-nlp-query'
        ];
        return structuredTasks.includes(taskType);
    }
    /**
     * Get function definitions for OpenAI function calling
     */
    getFunctionsForTask(taskType) {
        switch (taskType) {
            case 'categorize-bookmark':
                return [{
                        name: 'categorize_bookmark',
                        description: 'Categorize a bookmark based on its content',
                        parameters: {
                            type: 'object',
                            properties: {
                                category: { type: 'string', description: 'The suggested category name' },
                                confidence: { type: 'number', description: 'Confidence score 0-1' },
                                reasoning: { type: 'string', description: 'Explanation for the categorization' },
                                isNewCategory: { type: 'boolean', description: 'Whether this is a new category' },
                                suggestedParent: { type: 'string', description: 'Parent category if hierarchical' }
                            },
                            required: ['category', 'confidence', 'reasoning', 'isNewCategory']
                        }
                    }];
            case 'suggest-tags':
                return [{
                        name: 'suggest_tags',
                        description: 'Suggest relevant tags for a bookmark',
                        parameters: {
                            type: 'object',
                            properties: {
                                tags: {
                                    type: 'array',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            tag: { type: 'string' },
                                            confidence: { type: 'number', minimum: 0, maximum: 1 },
                                            reasoning: { type: 'string' },
                                            priority: { type: 'number', minimum: 1, maximum: 5 }
                                        },
                                        required: ['tag', 'confidence', 'reasoning', 'priority']
                                    }
                                }
                            },
                            required: ['tags']
                        }
                    }];
            default:
                return [];
        }
    }
    /**
     * Check if task expects JSON response
     */
    expectsJSONResponse(taskType) {
        const jsonTasks = [
            'categorize-bookmark',
            'suggest-tags',
            'detect-duplicates',
            'summarize-content',
            'process-nlp-query'
        ];
        return jsonTasks.includes(taskType);
    }
    /**
     * Process text response for non-JSON tasks
     */
    processTextResponse(content, taskType) {
        switch (taskType) {
            case 'categorize-bookmark':
                return {
                    category: this.extractCategoryFromText(content),
                    confidence: 0.7,
                    reasoning: content,
                    isNewCategory: false
                };
            case 'suggest-tags':
                return this.extractTagsFromText(content);
            default:
                return content;
        }
    }
    /**
     * Extract category from text response
     */
    extractCategoryFromText(content) {
        const lines = content.split('\n');
        for (const line of lines) {
            const match = line.match(/category[:\s]+([^\n,]+)/i);
            if (match) {
                return match[1].trim();
            }
        }
        return 'Uncategorized';
    }
    /**
     * Extract tags from text response
     */
    extractTagsFromText(content) {
        const tags = [];
        // Look for hashtags
        const hashtagMatches = content.match(/#(\w+)/g);
        if (hashtagMatches) {
            tags.push(...hashtagMatches.map(tag => tag.slice(1)));
        }
        // Look for bullet points
        const bulletMatches = content.match(/[-*•]\s*([^\n]+)/g);
        if (bulletMatches) {
            tags.push(...bulletMatches.map(match => match.replace(/^[-*•]\s*/, '').trim()));
        }
        // Look for comma-separated tags
        const commaMatches = content.match(/tags?[:\s]+([^\n]+)/i);
        if (commaMatches) {
            const commaTags = commaMatches[1].split(',').map(tag => tag.trim());
            tags.push(...commaTags);
        }
        return tags.slice(0, 10).map((tag, index) => ({
            tag: tag.toLowerCase(),
            confidence: 0.7 - (index * 0.05),
            reasoning: 'Extracted from text response',
            priority: Math.max(1, 5 - Math.floor(index / 2))
        }));
    }
    /**
     * Calculate confidence score from response
     */
    calculateConfidence(response, taskType) {
        // Base confidence on finish reason and choice index
        const choice = response.choices[0];
        if (!choice || choice.finish_reason !== 'stop') {
            return 0.6; // Lower confidence for incomplete responses
        }
        // Adjust based on task type
        const baseConfidence = 0.85;
        const taskModifiers = {
            'categorize-bookmark': 0.05,
            'suggest-tags': 0,
            'detect-duplicates': 0.1,
            'summarize-content': 0,
            'process-nlp-query': 0.05
        };
        const modifier = taskModifiers[taskType] || 0;
        return Math.min(0.99, baseConfidence + modifier);
    }
    /**
     * Assess quality score from response
     */
    assessQualityScore(response, parsedResult) {
        let score = 0.8; // Base score
        // Bonus for structured responses
        if (typeof parsedResult === 'object' && parsedResult !== null) {
            score += 0.1;
        }
        // Bonus for complete responses
        if (response.choices[0]?.finish_reason === 'stop') {
            score += 0.05;
        }
        // Bonus for reasonable token usage
        const tokenUsage = response.usage?.total_tokens || 0;
        if (tokenUsage > 50 && tokenUsage < 2000) {
            score += 0.05;
        }
        return Math.min(0.99, score);
    }
    /**
     * Make API request to OpenAI
     */
    async makeAPIRequest(endpoint, payload) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = this.getAuthHeaders();
        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(this.config.timeout || 30000)
        });
        if (!response.ok) {
            throw await this.createErrorFromResponse(response);
        }
        return response.json();
    }
    /**
     * Handle API errors and convert to appropriate error types
     */
    handleAPIError(error) {
        if (error.name === 'AbortError') {
            return new ProviderError('Request timeout', this.name, 'network', error);
        }
        if (error instanceof ProviderError) {
            return error;
        }
        return new ProviderError(`Unexpected error: ${error.message}`, this.name, 'unknown', error);
    }
    /**
     * Create error from HTTP response
     */
    async createErrorFromResponse(response) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error?.message || `HTTP ${response.status}`;
        switch (response.status) {
            case 401:
                return new AuthenticationError(this.name, errorData);
            case 429:
                const retryAfter = response.headers.get('retry-after');
                return new RateLimitError(this.name, retryAfter ? parseInt(retryAfter) : undefined);
            case 402:
                return new QuotaExceededError(this.name, 'monthly');
            default:
                return new ProviderError(errorMessage, this.name, 'network', errorData);
        }
    }
}
