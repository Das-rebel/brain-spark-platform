// Together AI Provider Implementation for Brain Spark Platform
import { BaseAIProvider, ProviderError, RateLimitError, AuthenticationError, QuotaExceededError } from './BaseProvider';
/**
 * Together AI Provider implementation for open-source models
 * Cost-effective access to state-of-the-art open-source models
 */
export class TogetherProvider extends BaseAIProvider {
    name = 'together';
    displayName = 'Together AI';
    description = 'Open-source models via Together AI platform';
    costPerToken = 0.0000002;
    speedRating = 8;
    accuracyRating = 7;
    maxTokens = 131072;
    models = [
        {
            id: 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo',
            name: 'llama-3.1-8b',
            displayName: 'Llama 3.1 8B Turbo',
            provider: 'together',
            maxTokens: 131072,
            costPerToken: 0.0000002,
            isEnabled: true,
            capabilities: ['fast-inference', 'long-context'],
            isDefault: true
        },
        {
            id: 'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo',
            name: 'llama-3.1-70b',
            displayName: 'Llama 3.1 70B Turbo',
            provider: 'together',
            maxTokens: 131072,
            costPerToken: 0.0000009,
            isEnabled: true,
            capabilities: ['high-accuracy', 'long-context']
        },
        {
            id: 'mistralai/Mixtral-8x7B-Instruct-v0.1',
            name: 'mixtral-8x7b',
            displayName: 'Mixtral 8x7B Instruct',
            provider: 'together',
            maxTokens: 32768,
            costPerToken: 0.0000006,
            isEnabled: true,
            capabilities: ['fast-inference', 'high-accuracy']
        },
        {
            id: 'Qwen/Qwen2.5-7B-Instruct-Turbo',
            name: 'qwen2.5-7b',
            displayName: 'Qwen 2.5 7B Turbo',
            provider: 'together',
            maxTokens: 32768,
            costPerToken: 0.0000003,
            isEnabled: true,
            capabilities: ['fast-inference']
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
        this.baseUrl = config.baseUrl || 'https://api.together.xyz/v1';
    }
    /**
     * Perform the actual AI task using Together AI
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
     * Perform health check using Together AI
     */
    async performHealthCheck() {
        try {
            const payload = {
                model: 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo',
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
            console.error('Together AI health check failed:', error);
            return false;
        }
    }
    /**
     * Get authentication headers for Together AI
     */
    getAuthHeaders() {
        return {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
            ...(this.config.customHeaders || {})
        };
    }
    /**
     * Build Together AI request payload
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
            max_tokens: Math.min(model.maxTokens * 0.4, 3000),
            ...this.config.modelParameters
        };
        // Together AI specific optimizations
        payload.top_p = 0.9;
        payload.repetition_penalty = 1.05;
        return payload;
    }
    /**
     * Parse Together AI response
     */
    parseResponse(response, taskType) {
        const choice = response.choices[0];
        if (!choice) {
            throw new Error('No response choices received from Together AI');
        }
        const content = choice.message?.content;
        if (!content) {
            throw new Error('Empty response content from Together AI');
        }
        // Try to parse as JSON first for structured tasks
        if (this.expectsJSONResponse(taskType)) {
            try {
                // Look for JSON blocks
                const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
                if (jsonMatch) {
                    return JSON.parse(jsonMatch[1]);
                }
                // Look for JSON objects in the response
                const objectMatch = content.match(/\{[\s\S]*\}/);
                if (objectMatch) {
                    return JSON.parse(objectMatch[0]);
                }
                // Try to parse the entire response as JSON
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
            return this.models.find(m => m.id === 'Qwen/Qwen2.5-7B-Instruct-Turbo') || this.getDefaultModel();
        }
        // High accuracy requirement - use larger models
        if (preferences?.requireHighAccuracy || task.complexity === 'complex') {
            return this.models.find(m => m.id === 'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo') || this.getDefaultModel();
        }
        // Cost-conscious tasks - use smallest model
        if (preferences?.maxCost && preferences.maxCost < 0.005) {
            return this.models.find(m => m.id === 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo') || this.getDefaultModel();
        }
        // Balanced tasks - use Mixtral
        if (task.complexity === 'medium') {
            return this.models.find(m => m.id === 'mistralai/Mixtral-8x7B-Instruct-v0.1') || this.getDefaultModel();
        }
        return this.getDefaultModel();
    }
    /**
     * Get system prompt for task type (optimized for open-source models)
     */
    getSystemPrompt(taskType) {
        const basePrompt = 'You are a helpful AI assistant specialized in bookmark management and content analysis. Be concise and accurate.';
        switch (taskType) {
            case 'categorize-bookmark':
                return `${basePrompt} You categorize content into meaningful categories. Always provide JSON output.`;
            case 'suggest-tags':
                return `${basePrompt} You generate relevant tags for content. Always provide JSON output.`;
            case 'summarize-content':
                return `${basePrompt} You create concise summaries of content. Always provide JSON output.`;
            case 'process-nlp-query':
                return `${basePrompt} You parse natural language into structured search parameters. Always provide JSON output.`;
            default:
                return basePrompt;
        }
    }
    /**
     * Build user prompt from task (optimized for open-source models)
     */
    buildUserPrompt(task) {
        switch (task.type) {
            case 'categorize-bookmark':
                return `Categorize this bookmark:

Title: ${task.input.bookmark?.title || 'N/A'}
URL: ${task.input.bookmark?.url || 'N/A'}
Description: ${task.input.bookmark?.description || 'N/A'}

Existing categories: ${JSON.stringify(task.input.existingCategories || [])}

Output JSON format:
{
  "category": "suggested category",
  "confidence": 0.85,
  "reasoning": "brief explanation",
  "isNewCategory": false
}`;
            case 'suggest-tags':
                return `Generate relevant tags for this bookmark:

Title: ${task.input.bookmark?.title || 'N/A'}
URL: ${task.input.bookmark?.url || 'N/A'}
Description: ${task.input.bookmark?.description || 'N/A'}

Existing tags: ${JSON.stringify(task.input.existingTags || [])}

Output JSON format:
[
  {
    "tag": "tag-name",
    "confidence": 0.9,
    "reasoning": "why relevant",
    "priority": 4
  }
]`;
            case 'summarize-content':
                return `Summarize this content:

${JSON.stringify(task.input, null, 2)}

Output JSON format:
{
  "summary": "concise summary text",
  "keyPoints": ["point 1", "point 2"],
  "contentType": "article",
  "readingTime": 5,
  "topics": ["topic1", "topic2"]
}`;
            case 'process-nlp-query':
                return `Parse this search query:

Query: "${task.input.query}"
Available tags: ${JSON.stringify(task.input.availableTags || [])}
Available collections: ${JSON.stringify(task.input.availableCollections || [])}

Output JSON format:
{
  "intent": "search intent",
  "entities": [{"text": "entity", "type": "tag", "confidence": 0.9}],
  "filters": {"tags": [], "collections": []},
  "searchQuery": "processed query"
}`;
            default:
                return `Process this task: ${task.type}

Input: ${JSON.stringify(task.input)}

Provide a helpful response.`;
        }
    }
    /**
     * Get appropriate temperature for task type
     */
    getTemperatureForTask(taskType) {
        const temperatures = {
            'categorize-bookmark': 0.2,
            'suggest-tags': 0.4,
            'detect-duplicates': 0.1,
            'summarize-content': 0.3,
            'find-related': 0.5,
            'process-nlp-query': 0.1,
            'analyze-content': 0.3
        };
        return temperatures[taskType] || 0.4;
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
                return this.extractCategoryFromText(content);
            case 'suggest-tags':
                return this.extractTagsFromText(content);
            case 'summarize-content':
                return this.extractSummaryFromText(content);
            default:
                return content;
        }
    }
    /**
     * Extract category from text response
     */
    extractCategoryFromText(content) {
        // Look for category mentions
        const categoryPatterns = [
            /category[:\s]+"?([^"\n,]+)"?/i,
            /categorize[d]?\s+as[:\s]+"?([^"\n,]+)"?/i,
            /belongs to[:\s]+"?([^"\n,]+)"?/i
        ];
        for (const pattern of categoryPatterns) {
            const match = content.match(pattern);
            if (match) {
                return {
                    category: match[1].trim(),
                    confidence: 0.7,
                    reasoning: content.slice(0, 100),
                    isNewCategory: content.toLowerCase().includes('new')
                };
            }
        }
        // Fallback to first meaningful word
        const words = content.split(/\s+/).filter(word => word.length > 3 &&
            /^[A-Z]/.test(word) &&
            !/^(The|This|That|And|But|For)$/i.test(word));
        return {
            category: words[0] || 'Technology',
            confidence: 0.6,
            reasoning: 'Extracted from Together AI response',
            isNewCategory: false
        };
    }
    /**
     * Extract tags from text response
     */
    extractTagsFromText(content) {
        const tags = [];
        // Look for structured lists
        const lines = content.split('\n').filter(line => line.trim());
        for (const line of lines) {
            // Numbered or bulleted lists
            const listMatch = line.match(/^[-*•\d\.]\s*([^\n]+)/);
            if (listMatch) {
                const tag = listMatch[1].replace(/[^\w\s-]/g, '').trim();
                if (tag.length > 1 && tag.length < 25) {
                    tags.push(tag);
                }
            }
        }
        // Look for hashtags
        const hashtagMatches = content.match(/#(\w+)/g);
        if (hashtagMatches) {
            tags.push(...hashtagMatches.map(tag => tag.slice(1)));
        }
        // Look for comma-separated tags
        const commaSection = content.match(/tags?[:\s]*([^\n]+)/i);
        if (commaSection && tags.length < 3) {
            const commaTags = commaSection[1].split(',').map(tag => tag.trim().replace(/[^\w\s-]/g, ''));
            tags.push(...commaTags);
        }
        return tags
            .filter(tag => tag && tag.length > 1 && tag.length < 25)
            .slice(0, 6)
            .map((tag, index) => ({
            tag: tag.toLowerCase().replace(/\s+/g, '-'),
            confidence: Math.max(0.6, 0.85 - (index * 0.08)),
            reasoning: 'Generated by Together AI',
            priority: Math.max(1, 5 - Math.floor(index / 1.5))
        }));
    }
    /**
     * Extract summary from text response
     */
    extractSummaryFromText(content) {
        const lines = content.split('\n').filter(line => line.trim());
        const summary = lines[0] || content.slice(0, 200);
        // Extract key points (look for bullets or numbers)
        const keyPoints = [];
        for (const line of lines) {
            const pointMatch = line.match(/^[-*•\d\.]\s*([^\n]+)/);
            if (pointMatch && keyPoints.length < 5) {
                keyPoints.push(pointMatch[1].trim());
            }
        }
        return {
            summary,
            keyPoints,
            contentType: 'article',
            readingTime: Math.ceil(content.split(' ').length / 200),
            topics: this.extractTopicsFromText(content)
        };
    }
    /**
     * Extract topics from text
     */
    extractTopicsFromText(content) {
        const commonTopics = [
            'technology', 'programming', 'ai', 'machine learning', 'web development',
            'design', 'business', 'science', 'education', 'tutorial', 'guide',
            'news', 'analysis', 'review', 'research'
        ];
        const lowerContent = content.toLowerCase();
        return commonTopics.filter(topic => lowerContent.includes(topic)).slice(0, 4);
    }
    /**
     * Calculate confidence score from response
     */
    calculateConfidence(response, taskType) {
        const choice = response.choices[0];
        if (!choice || choice.finish_reason !== 'stop') {
            return 0.65;
        }
        // Together AI models are generally reliable
        let baseConfidence = 0.78;
        // Task-specific adjustments
        const taskModifiers = {
            'categorize-bookmark': 0.05,
            'suggest-tags': 0.07,
            'detect-duplicates': -0.05,
            'summarize-content': 0.03,
            'process-nlp-query': 0.04,
            'analyze-content': 0.02
        };
        const modifier = taskModifiers[taskType] || 0;
        return Math.min(0.95, baseConfidence + modifier);
    }
    /**
     * Assess quality score from response
     */
    assessQualityScore(response, parsedResult) {
        let score = 0.77; // Base score for Together AI
        // Bonus for structured responses
        if (typeof parsedResult === 'object' && parsedResult !== null) {
            score += 0.08;
        }
        // Bonus for complete responses
        if (response.choices[0]?.finish_reason === 'stop') {
            score += 0.06;
        }
        // Check response length
        const content = response.choices[0]?.message?.content || '';
        if (content.length > 30 && content.length < 2000) {
            score += 0.04;
        }
        // Bonus for cost-effectiveness
        score += 0.05; // Together AI is very cost-effective
        return Math.min(0.95, score);
    }
    /**
     * Make API request to Together AI
     */
    async makeAPIRequest(endpoint, payload) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = this.getAuthHeaders();
        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(this.config.timeout || 25000)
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
    /**
     * Override estimate task cost for Together AI's low pricing
     */
    estimateTaskCost(task) {
        const inputSize = JSON.stringify(task.input).length;
        const estimatedTokens = Math.ceil(inputSize / 4);
        // Together AI is very cost-effective for open source models
        return estimatedTokens * this.costPerToken;
    }
}
