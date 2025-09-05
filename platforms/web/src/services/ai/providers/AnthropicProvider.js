// Anthropic Claude Provider Implementation for Brain Spark Platform
import { BaseAIProvider, ProviderError, RateLimitError, AuthenticationError, QuotaExceededError } from './BaseProvider';
import { AI_PROMPT_TEMPLATES, AI_SYSTEM_PROMPTS } from '../config';
/**
 * Anthropic Claude Provider implementation
 * Excellent for reasoning tasks, code understanding, and content analysis
 */
export class AnthropicProvider extends BaseAIProvider {
    name = 'anthropic';
    displayName = 'Anthropic Claude';
    description = 'Anthropic Claude models with excellent reasoning capabilities';
    costPerToken = 0.000015;
    speedRating = 6;
    accuracyRating = 10;
    maxTokens = 200000;
    models = [
        {
            id: 'claude-3-5-sonnet-20241022',
            name: 'claude-3-5-sonnet',
            displayName: 'Claude 3.5 Sonnet',
            provider: 'anthropic',
            maxTokens: 200000,
            costPerToken: 0.000015,
            isEnabled: true,
            capabilities: ['high-accuracy', 'long-context', 'code-understanding'],
            isDefault: true
        },
        {
            id: 'claude-3-5-haiku-20241022',
            name: 'claude-3-5-haiku',
            displayName: 'Claude 3.5 Haiku',
            provider: 'anthropic',
            maxTokens: 200000,
            costPerToken: 0.000001,
            isEnabled: true,
            capabilities: ['fast-inference', 'long-context']
        },
        {
            id: 'claude-3-opus-20240229',
            name: 'claude-3-opus',
            displayName: 'Claude 3 Opus',
            provider: 'anthropic',
            maxTokens: 200000,
            costPerToken: 0.000075,
            isEnabled: true,
            capabilities: ['high-accuracy', 'long-context', 'code-understanding']
        }
    ];
    supportedFeatures = [
        'text-generation',
        'content-analysis',
        'categorization',
        'tag-generation',
        'summarization',
        'duplicate-detection',
        'similarity-search',
        'natural-language-query',
        'sentiment-analysis'
    ];
    baseUrl;
    constructor(config) {
        super(config);
        this.baseUrl = config.baseUrl || 'https://api.anthropic.com/v1';
    }
    /**
     * Perform the actual AI task using Anthropic API
     */
    async performTask(task) {
        const model = this.selectModelForTask(task);
        const payload = this.buildRequestPayload(task);
        try {
            const response = await this.makeAPIRequest('/messages', payload);
            const parsedResult = this.parseResponse(response, task.type);
            return {
                content: parsedResult,
                confidence: this.calculateConfidence(response, task.type),
                tokensUsed: response.usage?.input_tokens + response.usage?.output_tokens || 0,
                model: model.id,
                qualityScore: this.assessQualityScore(response, parsedResult)
            };
        }
        catch (error) {
            throw this.handleAPIError(error);
        }
    }
    /**
     * Perform health check using Anthropic API
     */
    async performHealthCheck() {
        try {
            const payload = {
                model: 'claude-3-5-haiku-20241022',
                max_tokens: 10,
                messages: [
                    {
                        role: 'user',
                        content: 'Respond with "healthy" if you can process this request.'
                    }
                ]
            };
            const response = await this.makeAPIRequest('/messages', payload);
            const content = response.content[0]?.text?.toLowerCase();
            return content?.includes('healthy') || false;
        }
        catch (error) {
            console.error('Anthropic health check failed:', error);
            return false;
        }
    }
    /**
     * Get authentication headers for Anthropic API
     */
    getAuthHeaders() {
        return {
            'x-api-key': this.config.apiKey,
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01',
            ...(this.config.customHeaders || {})
        };
    }
    /**
     * Build Anthropic API request payload
     */
    buildRequestPayload(task) {
        const model = this.selectModelForTask(task);
        const systemPrompt = this.getSystemPrompt(task.type);
        const userPrompt = this.buildUserPrompt(task);
        const payload = {
            model: model.id,
            max_tokens: Math.min(model.maxTokens * 0.3, 4000), // Reserve tokens for input
            messages: [
                { role: 'user', content: userPrompt }
            ],
            temperature: this.getTemperatureForTask(task.type),
            ...this.config.modelParameters
        };
        // Add system message if provided
        if (systemPrompt) {
            payload.system = systemPrompt;
        }
        return payload;
    }
    /**
     * Parse Anthropic API response
     */
    parseResponse(response, taskType) {
        const content = response.content;
        if (!content || !Array.isArray(content) || content.length === 0) {
            throw new Error('No content received from Anthropic');
        }
        const textContent = content[0]?.text;
        if (!textContent) {
            throw new Error('Empty text content from Anthropic');
        }
        // Try to parse as JSON first for structured tasks
        if (this.expectsJSONResponse(taskType)) {
            try {
                // Look for JSON blocks in the response
                const jsonMatch = textContent.match(/```json\s*([\s\S]*?)\s*```/);
                if (jsonMatch) {
                    return JSON.parse(jsonMatch[1]);
                }
                // Try to parse the entire response as JSON
                return JSON.parse(textContent);
            }
            catch (error) {
                // Fall back to text processing
                return this.processTextResponse(textContent, taskType);
            }
        }
        return textContent;
    }
    /**
     * Select the best model for a given task
     */
    selectModelForTask(task) {
        const preferences = task.preferences;
        // Speed requirement - use faster models
        if (preferences?.speedRequirement === 'fast') {
            return this.models.find(m => m.id === 'claude-3-5-haiku-20241022') || this.getDefaultModel();
        }
        // High accuracy requirement - use best model
        if (preferences?.requireHighAccuracy) {
            return this.models.find(m => m.id === 'claude-3-opus-20240229') || this.getDefaultModel();
        }
        // Complex tasks - use most capable models
        if (task.complexity === 'complex' || task.complexity === 'expert') {
            return this.models.find(m => m.id === 'claude-3-opus-20240229') || this.getDefaultModel();
        }
        // Cost-conscious tasks - use cheaper models
        if (preferences?.maxCost && preferences.maxCost < 0.01) {
            return this.models.find(m => m.id === 'claude-3-5-haiku-20241022') || this.getDefaultModel();
        }
        // Default to Sonnet for balanced performance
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
            case 'detect-duplicates':
                return `${basePrompt}\n\n${AI_SYSTEM_PROMPTS.analysis}`;
            default:
                return basePrompt;
        }
    }
    /**
     * Build user prompt from task with Claude-optimized formatting
     */
    buildUserPrompt(task) {
        const templates = AI_PROMPT_TEMPLATES;
        switch (task.type) {
            case 'categorize-bookmark':
                return templates.categorization
                    .replace('{bookmark}', JSON.stringify(task.input.bookmark, null, 2))
                    .replace('{existingCategories}', JSON.stringify(task.input.existingCategories || [], null, 2));
            case 'suggest-tags':
                return templates.tagGeneration
                    .replace('{bookmark}', JSON.stringify(task.input.bookmark, null, 2))
                    .replace('{existingTags}', JSON.stringify(task.input.existingTags || [], null, 2));
            case 'summarize-content':
                return templates.contentSummary
                    .replace('{content}', JSON.stringify(task.input, null, 2));
            case 'detect-duplicates':
                return templates.duplicateDetection
                    .replace('{bookmark1}', JSON.stringify(task.input.bookmark1, null, 2))
                    .replace('{bookmark2}', JSON.stringify(task.input.bookmark2, null, 2));
            case 'find-related':
                return templates.relatedBookmarks
                    .replace('{targetBookmark}', JSON.stringify(task.input.target, null, 2))
                    .replace('{candidateBookmarks}', JSON.stringify(task.input.candidates.slice(0, 20), null, 2)); // Limit candidates for Claude
            case 'process-nlp-query':
                return `I need you to parse this natural language search query and extract structured search parameters.

<query>
${task.input.query}
</query>

<available_tags>
${JSON.stringify(task.input.availableTags || [], null, 2)}
</available_tags>

<available_collections>
${JSON.stringify(task.input.availableCollections || [], null, 2)}
</available_collections>

Please analyze the query and respond with a JSON object containing:
- intent: A description of what the user is looking for
- entities: Array of extracted entities with text, type (tag|collection|date|domain|person|topic), confidence (0-1), start, and end positions
- filters: Object with arrays for tags, collections, and date ranges
- searchQuery: A processed/cleaned version of the original query
- suggestedRefinements: Array of suggested ways to improve or refine the search

Wrap your JSON response in \`\`\`json code blocks.`;
            default:
                return `I need help with this AI task: ${task.type}

<input>
${JSON.stringify(task.input, null, 2)}
</input>

Please provide a JSON response appropriate for the task type. Wrap your JSON response in \`\`\`json code blocks.`;
        }
    }
    /**
     * Get appropriate temperature for task type
     */
    getTemperatureForTask(taskType) {
        const temperatures = {
            'categorize-bookmark': 0.2, // Lower for more consistent categorization
            'suggest-tags': 0.4,
            'detect-duplicates': 0.1, // Very low for consistent duplicate detection
            'summarize-content': 0.3,
            'find-related': 0.5,
            'process-nlp-query': 0.1, // Low for consistent parsing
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
            'process-nlp-query',
            'find-related'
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
                    confidence: 0.8,
                    reasoning: content,
                    isNewCategory: this.determineIfNewCategory(content)
                };
            case 'suggest-tags':
                return this.extractTagsFromText(content);
            case 'detect-duplicates':
                return {
                    isDuplicate: this.extractDuplicateDecision(content),
                    similarity: this.extractSimilarityScore(content),
                    matchType: 'semantic',
                    confidence: 0.8,
                    reasoning: content
                };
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
            /suggest[ed|ing]*[:\s]+"?([^"\n,]+)"?/i,
            /classified as[:\s]+"?([^"\n,]+)"?/i
        ];
        for (const pattern of categoryPatterns) {
            const match = content.match(pattern);
            if (match) {
                return match[1].trim();
            }
        }
        // Look for quoted categories
        const quotedMatch = content.match(/"([^"]+)"/);
        if (quotedMatch) {
            return quotedMatch[1];
        }
        return 'Uncategorized';
    }
    /**
     * Determine if category is new based on text analysis
     */
    determineIfNewCategory(content) {
        const newCategoryIndicators = [
            'new category',
            'create',
            'doesn\'t exist',
            'not found',
            'novel'
        ];
        const lowerContent = content.toLowerCase();
        return newCategoryIndicators.some(indicator => lowerContent.includes(indicator));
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
        // Look for bullet points or numbered lists
        const listMatches = content.match(/^[-*•\d\.]\s*([^\n]+)/gm);
        if (listMatches) {
            tags.push(...listMatches.map(match => match.replace(/^[-*•\d\.]\s*/, '').trim().replace(/[^\w\s-]/g, '').trim()));
        }
        // Look for quoted tags
        const quotedMatches = content.match(/"([^"]+)"/g);
        if (quotedMatches) {
            tags.push(...quotedMatches.map(match => match.slice(1, -1)));
        }
        return tags
            .filter(tag => tag.length > 1 && tag.length < 30)
            .slice(0, 10)
            .map((tag, index) => ({
            tag: tag.toLowerCase().replace(/\s+/g, '-'),
            confidence: Math.max(0.5, 0.9 - (index * 0.08)),
            reasoning: 'Extracted from Claude analysis',
            priority: Math.max(1, 5 - Math.floor(index / 2))
        }));
    }
    /**
     * Extract duplicate decision from text
     */
    extractDuplicateDecision(content) {
        const duplicateIndicators = [
            'duplicate',
            'same',
            'identical',
            'very similar',
            'redundant'
        ];
        const notDuplicateIndicators = [
            'not duplicate',
            'different',
            'unique',
            'distinct',
            'separate'
        ];
        const lowerContent = content.toLowerCase();
        const duplicateScore = duplicateIndicators.reduce((score, indicator) => score + (lowerContent.includes(indicator) ? 1 : 0), 0);
        const notDuplicateScore = notDuplicateIndicators.reduce((score, indicator) => score + (lowerContent.includes(indicator) ? 1 : 0), 0);
        return duplicateScore > notDuplicateScore;
    }
    /**
     * Extract similarity score from text
     */
    extractSimilarityScore(content) {
        // Look for percentages
        const percentMatch = content.match(/(\d+)%/);
        if (percentMatch) {
            return parseInt(percentMatch[1]) / 100;
        }
        // Look for decimal scores
        const decimalMatch = content.match(/(\d*\.\d+)/);
        if (decimalMatch) {
            const score = parseFloat(decimalMatch[1]);
            return score > 1 ? score / 100 : score;
        }
        // Look for descriptive similarity
        const descriptions = {
            'very high': 0.9,
            'high': 0.8,
            'moderate': 0.6,
            'low': 0.4,
            'very low': 0.2
        };
        const lowerContent = content.toLowerCase();
        for (const [desc, score] of Object.entries(descriptions)) {
            if (lowerContent.includes(desc)) {
                return score;
            }
        }
        return 0.5; // Default
    }
    /**
     * Calculate confidence score from response
     */
    calculateConfidence(response, taskType) {
        // Claude typically provides high-quality responses
        let baseConfidence = 0.88;
        // Adjust based on response completeness
        const content = response.content[0]?.text || '';
        if (content.length < 50) {
            baseConfidence -= 0.2; // Short responses might be incomplete
        }
        // Check for stop reason
        if (response.stop_reason === 'end_turn') {
            baseConfidence += 0.05;
        }
        // Task-specific adjustments
        const taskModifiers = {
            'categorize-bookmark': 0.05, // Claude excels at categorization
            'suggest-tags': 0.02,
            'detect-duplicates': 0.08, // Very good at comparison tasks
            'summarize-content': 0.03,
            'process-nlp-query': 0.06, // Excellent at language understanding
            'analyze-content': 0.04
        };
        const modifier = taskModifiers[taskType] || 0;
        return Math.min(0.99, baseConfidence + modifier);
    }
    /**
     * Assess quality score from response
     */
    assessQualityScore(response, parsedResult) {
        let score = 0.85; // Base score for Claude
        // Bonus for structured responses
        if (typeof parsedResult === 'object' && parsedResult !== null) {
            score += 0.08;
        }
        // Bonus for complete responses
        if (response.stop_reason === 'end_turn') {
            score += 0.05;
        }
        // Check token usage efficiency
        const inputTokens = response.usage?.input_tokens || 0;
        const outputTokens = response.usage?.output_tokens || 0;
        const totalTokens = inputTokens + outputTokens;
        if (outputTokens > 20 && outputTokens < 1000) {
            score += 0.02;
        }
        return Math.min(0.99, score);
    }
    /**
     * Make API request to Anthropic
     */
    async makeAPIRequest(endpoint, payload) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = this.getAuthHeaders();
        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(this.config.timeout || 45000) // Claude can be slower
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
