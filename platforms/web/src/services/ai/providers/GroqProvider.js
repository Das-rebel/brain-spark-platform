// Groq Provider Implementation for Brain Spark Platform
import { BaseAIProvider, ProviderError, RateLimitError, AuthenticationError, QuotaExceededError } from './BaseProvider';
/**
 * Groq Provider implementation with ultra-fast LPU inference
 * Optimized for speed-critical tasks and real-time applications
 */
export class GroqProvider extends BaseAIProvider {
    name = 'groq';
    displayName = 'Groq';
    description = 'Ultra-fast inference with Groq LPU technology';
    costPerToken = 0.00000027;
    speedRating = 10;
    accuracyRating = 7;
    maxTokens = 32768;
    models = [
        {
            id: 'mixtral-8x7b-32768',
            name: 'mixtral-8x7b',
            displayName: 'Mixtral 8x7B',
            provider: 'groq',
            maxTokens: 32768,
            costPerToken: 0.00000027,
            isEnabled: true,
            capabilities: ['fast-inference'],
            isDefault: true
        },
        {
            id: 'llama-3.1-70b-versatile',
            name: 'llama-3.1-70b',
            displayName: 'Llama 3.1 70B',
            provider: 'groq',
            maxTokens: 32768,
            costPerToken: 0.00000059,
            isEnabled: true,
            capabilities: ['fast-inference', 'high-accuracy']
        },
        {
            id: 'llama-3.1-8b-instant',
            name: 'llama-3.1-8b',
            displayName: 'Llama 3.1 8B Instant',
            provider: 'groq',
            maxTokens: 32768,
            costPerToken: 0.00000005,
            isEnabled: true,
            capabilities: ['fast-inference']
        },
        {
            id: 'gemma2-9b-it',
            name: 'gemma2-9b',
            displayName: 'Gemma 2 9B',
            provider: 'groq',
            maxTokens: 8192,
            costPerToken: 0.00000020,
            isEnabled: true,
            capabilities: ['fast-inference']
        }
    ];
    supportedFeatures = [
        'text-generation',
        'content-analysis',
        'categorization',
        'tag-generation',
        'natural-language-query',
        'sentiment-analysis'
    ];
    baseUrl;
    constructor(config) {
        super(config);
        this.baseUrl = config.baseUrl || 'https://api.groq.com/openai/v1';
    }
    /**
     * Perform the actual AI task using Groq API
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
     * Perform health check using Groq API
     */
    async performHealthCheck() {
        try {
            const payload = {
                model: 'llama-3.1-8b-instant',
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
            console.error('Groq health check failed:', error);
            return false;
        }
    }
    /**
     * Get authentication headers for Groq API
     */
    getAuthHeaders() {
        return {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
            ...(this.config.customHeaders || {})
        };
    }
    /**
     * Build Groq API request payload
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
            max_tokens: Math.min(model.maxTokens * 0.6, 2000), // Groq prefers shorter outputs
            ...this.config.modelParameters
        };
        // Groq benefits from streaming for speed, but we need complete responses
        // payload.stream = false; // Explicitly disable streaming for our use case
        return payload;
    }
    /**
     * Parse Groq API response
     */
    parseResponse(response, taskType) {
        const choice = response.choices[0];
        if (!choice) {
            throw new Error('No response choices received from Groq');
        }
        const content = choice.message?.content;
        if (!content) {
            throw new Error('Empty response content from Groq');
        }
        // Try to parse as JSON first for structured tasks
        if (this.expectsJSONResponse(taskType)) {
            try {
                // Look for JSON blocks first
                const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
                if (jsonMatch) {
                    return JSON.parse(jsonMatch[1]);
                }
                // Try to parse the entire response as JSON
                return JSON.parse(content);
            }
            catch (error) {
                // Fall back to text processing - Groq often needs this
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
        // Speed is Groq's primary advantage - default to fastest models
        if (preferences?.speedRequirement === 'fast' || task.priority === 'urgent') {
            return this.models.find(m => m.id === 'llama-3.1-8b-instant') || this.getDefaultModel();
        }
        // High accuracy requirement - use larger model
        if (preferences?.requireHighAccuracy || task.complexity === 'complex') {
            return this.models.find(m => m.id === 'llama-3.1-70b-versatile') || this.getDefaultModel();
        }
        // Ultra cost-conscious tasks - use smallest model
        if (preferences?.maxCost && preferences.maxCost < 0.001) {
            return this.models.find(m => m.id === 'llama-3.1-8b-instant') || this.getDefaultModel();
        }
        // Default to Mixtral for balanced performance
        return this.getDefaultModel();
    }
    /**
     * Get system prompt for task type (optimized for Groq models)
     */
    getSystemPrompt(taskType) {
        const basePrompt = 'You are a helpful AI assistant specialized in bookmark management and content analysis. Provide concise, accurate responses.';
        switch (taskType) {
            case 'categorize-bookmark':
                return `${basePrompt} You excel at categorizing content quickly and accurately. Always respond with valid JSON.`;
            case 'suggest-tags':
                return `${basePrompt} You generate relevant, specific tags for content. Always respond with valid JSON.`;
            case 'process-nlp-query':
                return `${basePrompt} You parse natural language queries into structured search parameters. Always respond with valid JSON.`;
            default:
                return basePrompt;
        }
    }
    /**
     * Build user prompt from task (optimized for Groq speed)
     */
    buildUserPrompt(task) {
        switch (task.type) {
            case 'categorize-bookmark':
                return `Categorize this bookmark quickly and accurately:

Bookmark: ${JSON.stringify(task.input.bookmark)}
Existing categories: ${JSON.stringify(task.input.existingCategories || [])}

Respond with JSON:
{
  "category": "category name",
  "confidence": 0.85,
  "reasoning": "brief explanation",
  "isNewCategory": true/false
}`;
            case 'suggest-tags':
                return `Generate 3-5 relevant tags for this bookmark:

Bookmark: ${JSON.stringify(task.input.bookmark)}
Existing tags: ${JSON.stringify(task.input.existingTags || [])}

Respond with JSON array:
[
  {
    "tag": "tag name",
    "confidence": 0.9,
    "reasoning": "why relevant",
    "priority": 1-5
  }
]`;
            case 'process-nlp-query':
                return `Parse this search query quickly:

Query: "${task.input.query}"
Available tags: ${JSON.stringify(task.input.availableTags || [])}
Available collections: ${JSON.stringify(task.input.availableCollections || [])}

Respond with JSON:
{
  "intent": "search intent",
  "entities": [{"text": "entity", "type": "tag", "confidence": 0.9}],
  "filters": {"tags": [], "collections": []},
  "searchQuery": "processed query"
}`;
            case 'analyze-content':
                return `Analyze this content quickly:

Content: ${JSON.stringify(task.input)}

Provide key insights in 2-3 sentences.`;
            default:
                return `Process this task: ${task.type}

Input: ${JSON.stringify(task.input)}

Provide a concise response.`;
        }
    }
    /**
     * Get appropriate temperature for task type (lower for consistency with Groq)
     */
    getTemperatureForTask(taskType) {
        const temperatures = {
            'categorize-bookmark': 0.1, // Very consistent categorization
            'suggest-tags': 0.3,
            'detect-duplicates': 0.0, // Maximum consistency
            'summarize-content': 0.2,
            'find-related': 0.4,
            'process-nlp-query': 0.1, // Consistent parsing
            'analyze-content': 0.2
        };
        return temperatures[taskType] || 0.3;
    }
    /**
     * Check if task expects JSON response
     */
    expectsJSONResponse(taskType) {
        const jsonTasks = [
            'categorize-bookmark',
            'suggest-tags',
            'detect-duplicates',
            'process-nlp-query'
        ];
        return jsonTasks.includes(taskType);
    }
    /**
     * Process text response for non-JSON tasks (Groq-optimized)
     */
    processTextResponse(content, taskType) {
        switch (taskType) {
            case 'categorize-bookmark':
                return this.extractCategoryFromGroqResponse(content);
            case 'suggest-tags':
                return this.extractTagsFromGroqResponse(content);
            case 'process-nlp-query':
                return this.extractNLPFromGroqResponse(content);
            default:
                return content;
        }
    }
    /**
     * Extract category from Groq text response
     */
    extractCategoryFromGroqResponse(content) {
        // Groq models often provide direct, concise answers
        const lines = content.split('\n').filter(line => line.trim());
        // Look for direct category statement
        const categoryLine = lines.find(line => line.toLowerCase().includes('category') &&
            !line.toLowerCase().includes('categories:'));
        if (categoryLine) {
            const categoryMatch = categoryLine.match(/category[:\s]*["']?([^"'\n,]+)["']?/i);
            if (categoryMatch) {
                return {
                    category: categoryMatch[1].trim(),
                    confidence: 0.75,
                    reasoning: content.slice(0, 100),
                    isNewCategory: content.toLowerCase().includes('new')
                };
            }
        }
        // Fall back to first meaningful word/phrase
        const firstLine = lines[0] || '';
        const category = firstLine.replace(/[^\w\s-]/g, '').trim() || 'Technology';
        return {
            category,
            confidence: 0.6,
            reasoning: 'Extracted from Groq response',
            isNewCategory: false
        };
    }
    /**
     * Extract tags from Groq text response
     */
    extractTagsFromGroqResponse(content) {
        const tags = [];
        // Look for lists (Groq often uses simple lists)
        const lines = content.split('\n').filter(line => line.trim());
        for (const line of lines) {
            // Numbered lists: "1. tag"
            const numberedMatch = line.match(/^\d+\.\s*([^\n,]+)/);
            if (numberedMatch) {
                tags.push(numberedMatch[1].trim());
                continue;
            }
            // Bullet lists: "- tag" or "* tag"
            const bulletMatch = line.match(/^[-*•]\s*([^\n,]+)/);
            if (bulletMatch) {
                tags.push(bulletMatch[1].trim());
                continue;
            }
            // Hashtags
            const hashtagMatches = line.match(/#(\w+)/g);
            if (hashtagMatches) {
                tags.push(...hashtagMatches.map(tag => tag.slice(1)));
            }
        }
        // If no structured tags found, look for comma-separated
        if (tags.length === 0) {
            const commaMatches = content.match(/([a-zA-Z][\w\s-]{1,20})/g);
            if (commaMatches) {
                tags.push(...commaMatches.slice(0, 5));
            }
        }
        return tags
            .filter(tag => tag && tag.length > 1 && tag.length < 25)
            .slice(0, 5)
            .map((tag, index) => ({
            tag: tag.toLowerCase().replace(/[^\w\s-]/g, '').trim(),
            confidence: Math.max(0.6, 0.85 - (index * 0.1)),
            reasoning: 'Generated by Groq',
            priority: Math.max(1, 5 - index)
        }));
    }
    /**
     * Extract NLP parsing from Groq text response
     */
    extractNLPFromGroqResponse(content) {
        // Groq often provides direct answers, try to parse structure
        const intentMatch = content.match(/intent[:\s]*([^\n]+)/i);
        const intent = intentMatch ? intentMatch[1].trim() : 'search';
        // Look for entities
        const entities = [];
        const tagMatches = content.match(/tag[s]?[:\s]*([^\n]+)/i);
        if (tagMatches) {
            const tagWords = tagMatches[1].split(/[,\s]+/).filter(w => w.length > 1);
            entities.push(...tagWords.map(tag => ({
                text: tag,
                type: 'tag',
                confidence: 0.8,
                start: 0,
                end: tag.length
            })));
        }
        return {
            intent,
            entities,
            filters: { tags: [], collections: [] },
            searchQuery: content.split('\n')[0] || '',
            suggestedRefinements: []
        };
    }
    /**
     * Calculate confidence score from response (adjusted for Groq characteristics)
     */
    calculateConfidence(response, taskType) {
        const choice = response.choices[0];
        if (!choice || choice.finish_reason !== 'stop') {
            return 0.65; // Lower confidence for incomplete responses
        }
        // Groq is very fast but sometimes less nuanced
        let baseConfidence = 0.75;
        // Task-specific adjustments
        const taskModifiers = {
            'categorize-bookmark': 0.05, // Good at categorization
            'suggest-tags': 0.1, // Excellent at tag generation
            'detect-duplicates': -0.05, // Less reliable for complex comparisons
            'process-nlp-query': 0.08, // Good at parsing
            'analyze-content': -0.02 // Less detailed analysis
        };
        const modifier = taskModifiers[taskType] || 0;
        return Math.min(0.95, baseConfidence + modifier);
    }
    /**
     * Assess quality score from response
     */
    assessQualityScore(response, parsedResult) {
        let score = 0.75; // Base score for Groq (speed over perfection)
        // Bonus for structured responses
        if (typeof parsedResult === 'object' && parsedResult !== null) {
            score += 0.1;
        }
        // Bonus for complete responses
        if (response.choices[0]?.finish_reason === 'stop') {
            score += 0.08;
        }
        // Bonus for reasonable response length (Groq can be too brief)
        const content = response.choices[0]?.message?.content || '';
        if (content.length > 20 && content.length < 1000) {
            score += 0.05;
        }
        // Bonus for speed (Groq's main advantage)
        score += 0.05; // Always give bonus for Groq's speed
        return Math.min(0.95, score);
    }
    /**
     * Make API request to Groq
     */
    async makeAPIRequest(endpoint, payload) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = this.getAuthHeaders();
        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(this.config.timeout || 15000) // Groq is fast, shorter timeout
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
            return new ProviderError('Request timeout (unusual for Groq)', this.name, 'network', error);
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
                return new QuotaExceededError(this.name, 'daily');
            default:
                return new ProviderError(errorMessage, this.name, 'network', errorData);
        }
    }
    /**
     * Override estimate task cost for Groq's ultra-low pricing
     */
    estimateTaskCost(task) {
        const inputSize = JSON.stringify(task.input).length;
        const estimatedTokens = Math.ceil(inputSize / 4);
        // Groq is extremely cost-effective
        return estimatedTokens * this.costPerToken;
    }
}
