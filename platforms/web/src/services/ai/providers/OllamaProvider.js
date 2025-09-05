// Ollama Provider Implementation for Brain Spark Platform
import { BaseAIProvider, ProviderError } from './BaseProvider';
/**
 * Ollama Provider implementation for local AI models
 * Privacy-focused, cost-free local inference with no data sharing
 */
export class OllamaProvider extends BaseAIProvider {
    name = 'ollama';
    displayName = 'Ollama (Local)';
    description = 'Local AI models running via Ollama';
    costPerToken = 0; // Free local inference
    speedRating = 6;
    accuracyRating = 6;
    maxTokens = 128000;
    models = [
        {
            id: 'llama3.2',
            name: 'llama3.2',
            displayName: 'Llama 3.2',
            provider: 'ollama',
            maxTokens: 128000,
            costPerToken: 0,
            isEnabled: true,
            capabilities: ['fast-inference', 'long-context'],
            isDefault: true
        },
        {
            id: 'llama3.1',
            name: 'llama3.1',
            displayName: 'Llama 3.1',
            provider: 'ollama',
            maxTokens: 128000,
            costPerToken: 0,
            isEnabled: true,
            capabilities: ['high-accuracy', 'long-context']
        },
        {
            id: 'mistral',
            name: 'mistral',
            displayName: 'Mistral 7B',
            provider: 'ollama',
            maxTokens: 32768,
            costPerToken: 0,
            isEnabled: true,
            capabilities: ['fast-inference']
        },
        {
            id: 'qwen2.5',
            name: 'qwen2.5',
            displayName: 'Qwen 2.5',
            provider: 'ollama',
            maxTokens: 32768,
            costPerToken: 0,
            isEnabled: true,
            capabilities: ['fast-inference', 'code-understanding']
        },
        {
            id: 'gemma2',
            name: 'gemma2',
            displayName: 'Gemma 2',
            provider: 'ollama',
            maxTokens: 8192,
            costPerToken: 0,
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
        'natural-language-query'
    ];
    baseUrl;
    isLocallyAvailable = false;
    constructor(config) {
        super(config);
        this.baseUrl = config.baseUrl || 'http://localhost:11434';
        // Ollama doesn't require API key for local use
        this.isEnabled = true;
    }
    /**
     * Initialize Ollama provider and check for local availability
     */
    async initialize() {
        try {
            await this.checkLocalAvailability();
            this.isEnabled = this.isLocallyAvailable;
        }
        catch (error) {
            console.warn('Ollama not available locally:', error);
            this.isEnabled = false;
            this.isLocallyAvailable = false;
        }
    }
    /**
     * Perform the actual AI task using Ollama
     */
    async performTask(task) {
        if (!this.isLocallyAvailable) {
            throw new ProviderError('Ollama is not available locally', this.name, 'network');
        }
        const model = this.selectModelForTask(task);
        const payload = this.buildRequestPayload(task);
        try {
            const response = await this.makeAPIRequest('/api/chat', payload);
            const parsedResult = this.parseResponse(response, task.type);
            return {
                content: parsedResult,
                confidence: this.calculateConfidence(response, task.type),
                tokensUsed: this.estimateTokenUsage(payload, response),
                model: model.id,
                qualityScore: this.assessQualityScore(response, parsedResult)
            };
        }
        catch (error) {
            throw this.handleAPIError(error);
        }
    }
    /**
     * Perform health check using Ollama
     */
    async performHealthCheck() {
        try {
            // Check if Ollama server is running
            const response = await fetch(`${this.baseUrl}/api/tags`, {
                method: 'GET',
                signal: AbortSignal.timeout(5000)
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            this.isLocallyAvailable = true;
            // Update available models based on what's actually installed
            if (data.models && Array.isArray(data.models)) {
                this.updateAvailableModels(data.models);
            }
            return true;
        }
        catch (error) {
            console.error('Ollama health check failed:', error);
            this.isLocallyAvailable = false;
            return false;
        }
    }
    /**
     * Get authentication headers (not needed for Ollama)
     */
    getAuthHeaders() {
        return {
            'Content-Type': 'application/json',
            ...(this.config.customHeaders || {})
        };
    }
    /**
     * Build Ollama API request payload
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
            stream: false, // We need complete responses
            options: {
                temperature: this.getTemperatureForTask(task.type),
                num_predict: Math.min(model.maxTokens * 0.5, 2000),
                top_p: 0.9,
                ...this.config.modelParameters
            }
        };
        return payload;
    }
    /**
     * Parse Ollama API response
     */
    parseResponse(response, taskType) {
        if (!response.message?.content) {
            throw new Error('No content received from Ollama');
        }
        const content = response.message.content;
        // Try to parse as JSON first for structured tasks
        if (this.expectsJSONResponse(taskType)) {
            try {
                // Look for JSON blocks
                const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
                if (jsonMatch) {
                    return JSON.parse(jsonMatch[1]);
                }
                // Look for JSON objects
                const objectMatch = content.match(/\{[\s\S]*\}/);
                if (objectMatch) {
                    return JSON.parse(objectMatch[0]);
                }
                // Try to parse entire content as JSON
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
     * Check if Ollama is available locally and what models are installed
     */
    async checkLocalAvailability() {
        try {
            const response = await fetch(`${this.baseUrl}/api/tags`, {
                method: 'GET',
                signal: AbortSignal.timeout(5000)
            });
            if (response.ok) {
                const data = await response.json();
                this.isLocallyAvailable = true;
                if (data.models && Array.isArray(data.models)) {
                    this.updateAvailableModels(data.models);
                }
            }
            else {
                this.isLocallyAvailable = false;
            }
        }
        catch (error) {
            this.isLocallyAvailable = false;
            throw new Error('Ollama server is not running or not accessible');
        }
    }
    /**
     * Update available models based on what's actually installed in Ollama
     */
    updateAvailableModels(installedModels) {
        const installedNames = installedModels.map(model => model.name.split(':')[0]);
        // Update model availability based on what's actually installed
        this.models.forEach(model => {
            model.isEnabled = installedNames.includes(model.id);
        });
    }
    /**
     * Select the best model for a given task (from available models)
     */
    selectModelForTask(task) {
        const availableModels = this.models.filter(m => m.isEnabled);
        if (availableModels.length === 0) {
            throw new Error('No Ollama models are available. Please install models using: ollama pull <model-name>');
        }
        const preferences = task.preferences;
        // Speed requirement - use smaller models
        if (preferences?.speedRequirement === 'fast') {
            return availableModels.find(m => m.id === 'gemma2') ||
                availableModels.find(m => m.id === 'mistral') ||
                availableModels[0];
        }
        // High accuracy requirement - use larger models
        if (preferences?.requireHighAccuracy || task.complexity === 'complex') {
            return availableModels.find(m => m.id === 'llama3.1') ||
                availableModels.find(m => m.id === 'llama3.2') ||
                availableModels[0];
        }
        // Code-related tasks
        if (task.type.includes('analyze') || task.input?.bookmark?.url?.includes('github')) {
            return availableModels.find(m => m.id === 'qwen2.5') ||
                availableModels.find(m => m.id === 'llama3.2') ||
                availableModels[0];
        }
        // Default to first available model
        return availableModels[0];
    }
    /**
     * Get system prompt for task type (optimized for local models)
     */
    getSystemPrompt(taskType) {
        const basePrompt = 'You are a helpful AI assistant for bookmark management. Be concise and accurate.';
        switch (taskType) {
            case 'categorize-bookmark':
                return `${basePrompt} Categorize content into clear, meaningful categories. Always respond with valid JSON format.`;
            case 'suggest-tags':
                return `${basePrompt} Generate relevant, specific tags for content. Always respond with valid JSON format.`;
            case 'summarize-content':
                return `${basePrompt} Create concise, informative summaries. Always respond with valid JSON format.`;
            case 'process-nlp-query':
                return `${basePrompt} Parse natural language queries into structured search parameters. Always respond with valid JSON format.`;
            default:
                return basePrompt;
        }
    }
    /**
     * Build user prompt from task (simplified for local models)
     */
    buildUserPrompt(task) {
        switch (task.type) {
            case 'categorize-bookmark':
                return `Categorize this bookmark:

Title: ${task.input.bookmark?.title || 'N/A'}
URL: ${task.input.bookmark?.url || 'N/A'}
Description: ${task.input.bookmark?.description || 'N/A'}

Choose from existing categories or suggest a new one:
${JSON.stringify(task.input.existingCategories || [])}

Respond with JSON:
{
  "category": "category name",
  "confidence": 0.8,
  "reasoning": "why this category",
  "isNewCategory": false
}`;
            case 'suggest-tags':
                return `Generate 3-5 relevant tags for this bookmark:

Title: ${task.input.bookmark?.title || 'N/A'}
URL: ${task.input.bookmark?.url || 'N/A'}
Description: ${task.input.bookmark?.description || 'N/A'}

Existing tags: ${JSON.stringify(task.input.existingTags || [])}

Respond with JSON array:
[
  {
    "tag": "tag-name",
    "confidence": 0.8,
    "reasoning": "why relevant",
    "priority": 3
  }
]`;
            case 'summarize-content':
                return `Summarize this content briefly:

${JSON.stringify(task.input)}

Respond with JSON:
{
  "summary": "brief summary",
  "keyPoints": ["key point 1", "key point 2"],
  "contentType": "article",
  "readingTime": 5,
  "topics": ["topic1", "topic2"]
}`;
            case 'process-nlp-query':
                return `Parse this search query:

Query: "${task.input.query}"

Respond with JSON:
{
  "intent": "what user wants to find",
  "entities": [],
  "filters": {"tags": [], "collections": []},
  "searchQuery": "cleaned query"
}`;
            default:
                return `Help with this task: ${task.type}

Input: ${JSON.stringify(task.input)}

Provide a helpful response.`;
        }
    }
    /**
     * Get appropriate temperature for task type
     */
    getTemperatureForTask(taskType) {
        const temperatures = {
            'categorize-bookmark': 0.1,
            'suggest-tags': 0.3,
            'detect-duplicates': 0.0,
            'summarize-content': 0.2,
            'process-nlp-query': 0.1,
            'analyze-content': 0.2
        };
        return temperatures[taskType] || 0.3;
    }
    /**
     * Check if task expects JSON response
     */
    expectsJSONResponse(taskType) {
        return [
            'categorize-bookmark',
            'suggest-tags',
            'summarize-content',
            'process-nlp-query'
        ].includes(taskType);
    }
    /**
     * Process text response for non-JSON tasks
     */
    processTextResponse(content, taskType) {
        switch (taskType) {
            case 'categorize-bookmark':
                return this.extractSimpleCategory(content);
            case 'suggest-tags':
                return this.extractSimpleTags(content);
            case 'summarize-content':
                return this.extractSimpleSummary(content);
            default:
                return content;
        }
    }
    /**
     * Extract category from simple text response
     */
    extractSimpleCategory(content) {
        const lines = content.split('\n').filter(line => line.trim());
        // Look for the first meaningful category word
        const categoryWords = lines.join(' ').match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b/g);
        const category = categoryWords?.[0] || 'General';
        return {
            category,
            confidence: 0.7,
            reasoning: 'Generated by local Ollama model',
            isNewCategory: false
        };
    }
    /**
     * Extract tags from simple text response
     */
    extractSimpleTags(content) {
        const tags = [];
        // Simple extraction methods
        const words = content.toLowerCase().split(/\s+/);
        const meaningfulWords = words.filter(word => word.length > 3 &&
            word.length < 20 &&
            /^[a-z]/.test(word) &&
            !['this', 'that', 'with', 'from', 'they', 'were', 'been', 'have'].includes(word));
        tags.push(...meaningfulWords.slice(0, 5));
        return tags.map((tag, index) => ({
            tag: tag.replace(/[^\w-]/g, ''),
            confidence: Math.max(0.6, 0.8 - (index * 0.1)),
            reasoning: 'Generated by local Ollama model',
            priority: Math.max(1, 5 - index)
        }));
    }
    /**
     * Extract summary from simple text response
     */
    extractSimpleSummary(content) {
        const lines = content.split('\n').filter(line => line.trim());
        const summary = lines[0] || content.slice(0, 200);
        return {
            summary,
            keyPoints: lines.slice(1, 4).filter(line => line.length > 10),
            contentType: 'article',
            readingTime: Math.ceil(content.split(' ').length / 200),
            topics: ['general']
        };
    }
    /**
     * Estimate token usage (Ollama doesn't provide this)
     */
    estimateTokenUsage(payload, response) {
        const inputText = JSON.stringify(payload.messages);
        const outputText = response.message?.content || '';
        return Math.ceil((inputText.length + outputText.length) / 4);
    }
    /**
     * Calculate confidence score (adjusted for local models)
     */
    calculateConfidence(response, taskType) {
        // Local models are generally less confident but still useful
        let baseConfidence = 0.7;
        // Check if response seems complete
        const content = response.message?.content || '';
        if (content.length > 20) {
            baseConfidence += 0.05;
        }
        // Task-specific adjustments
        const taskModifiers = {
            'categorize-bookmark': 0.05,
            'suggest-tags': 0.08,
            'summarize-content': 0.03,
            'process-nlp-query': -0.02
        };
        const modifier = taskModifiers[taskType] || 0;
        return Math.min(0.9, baseConfidence + modifier);
    }
    /**
     * Assess quality score from response
     */
    assessQualityScore(response, parsedResult) {
        let score = 0.7; // Base score for local models
        // Bonus for structured responses
        if (typeof parsedResult === 'object' && parsedResult !== null) {
            score += 0.1;
        }
        // Bonus for reasonable response length
        const content = response.message?.content || '';
        if (content.length > 30 && content.length < 1500) {
            score += 0.05;
        }
        // Bonus for local privacy
        score += 0.1; // Privacy advantage of local processing
        return Math.min(0.9, score);
    }
    /**
     * Make API request to Ollama
     */
    async makeAPIRequest(endpoint, payload) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = this.getAuthHeaders();
        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(this.config.timeout || 60000) // Local models can be slower
        });
        if (!response.ok) {
            throw await this.createErrorFromResponse(response);
        }
        return response.json();
    }
    /**
     * Handle API errors
     */
    handleAPIError(error) {
        if (error.name === 'AbortError') {
            return new ProviderError('Local model request timeout', this.name, 'network', error);
        }
        if (error instanceof ProviderError) {
            return error;
        }
        return new ProviderError(`Local model error: ${error.message}`, this.name, 'unknown', error);
    }
    /**
     * Create error from HTTP response
     */
    async createErrorFromResponse(response) {
        let errorData;
        try {
            errorData = await response.json();
        }
        catch {
            errorData = { error: `HTTP ${response.status}` };
        }
        const errorMessage = errorData.error || `HTTP ${response.status}`;
        switch (response.status) {
            case 404:
                return new ProviderError('Model not found. Install with: ollama pull <model-name>', this.name, 'validation', errorData);
            case 500:
                return new ProviderError('Ollama server error. Check if models are loaded.', this.name, 'network', errorData);
            default:
                return new ProviderError(errorMessage, this.name, 'network', errorData);
        }
    }
    /**
     * Override cost estimation (always free for local models)
     */
    estimateTaskCost(task) {
        return 0; // Local models are always free
    }
    /**
     * Get installation instructions for Ollama
     */
    getInstallationInstructions() {
        return `To use Ollama provider:
1. Install Ollama: https://ollama.ai
2. Start Ollama service
3. Install models: ollama pull llama3.2
4. Recommended models: llama3.2, mistral, qwen2.5`;
    }
    /**
     * Get available local models
     */
    async getLocalModels() {
        try {
            const response = await fetch(`${this.baseUrl}/api/tags`);
            if (response.ok) {
                const data = await response.json();
                return data.models?.map((model) => model.name) || [];
            }
        }
        catch (error) {
            console.error('Failed to get local models:', error);
        }
        return [];
    }
}
