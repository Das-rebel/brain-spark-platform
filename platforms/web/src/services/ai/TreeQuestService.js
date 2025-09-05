import { TREEQUEST_CONFIG, TASK_COMPLEXITY_ROUTING } from './config';
class TreeQuestService {
    isAvailable = false;
    controllerPath;
    enableMultiProvider;
    routingStrategy;
    monitoring;
    constructor() {
        this.controllerPath = TREEQUEST_CONFIG.controllerPath;
        this.enableMultiProvider = TREEQUEST_CONFIG.enableMultiProvider;
        this.routingStrategy = TREEQUEST_CONFIG.routingStrategy;
        this.monitoring = TREEQUEST_CONFIG.monitoring;
        // Check if TreeQuest controller is available
        this.checkAvailability();
    }
    async checkAvailability() {
        try {
            // In a real implementation, this would check if the TreeQuest controller is accessible
            // For now, we'll assume it's available if the file path exists
            this.isAvailable = true;
        }
        catch (error) {
            console.warn('TreeQuest controller not available:', error);
            this.isAvailable = false;
        }
    }
    getAvailability() {
        return this.isAvailable;
    }
    /**
     * Execute a task using TreeQuest multi-provider orchestration
     */
    async executeTask(task) {
        if (!this.isAvailable) {
            throw new Error('TreeQuest controller is not available');
        }
        const startTime = Date.now();
        try {
            const treeQuestTask = this.convertToTreeQuestTask(task);
            const result = await this.callTreeQuestController(treeQuestTask);
            return {
                taskId: task.id,
                success: result.success,
                result: this.parseResult(result.content, task.type),
                confidence: result.confidenceScore,
                provider: result.provider,
                model: result.provider, // TreeQuest doesn't always specify model
                cost: result.cost,
                tokensUsed: result.tokensUsed,
                executionTime: result.executionTime,
                error: result.error,
                metadata: {
                    providerResponseTime: result.executionTime,
                    fallbackUsed: result.provider !== this.getPreferredProvider(task.type),
                    cacheHit: false,
                    qualityScore: result.qualityScore,
                    validationScore: result.confidenceScore
                },
                createdAt: new Date().toISOString()
            };
        }
        catch (error) {
            const executionTime = Date.now() - startTime;
            return {
                taskId: task.id,
                success: false,
                result: null,
                confidence: 0,
                provider: 'treequest',
                model: 'unknown',
                cost: 0,
                tokensUsed: 0,
                executionTime,
                error: error instanceof Error ? error.message : 'Unknown error',
                createdAt: new Date().toISOString()
            };
        }
    }
    /**
     * Execute multiple tasks in parallel using TreeQuest
     */
    async executeBatchTasks(tasks) {
        if (!this.isAvailable) {
            throw new Error('TreeQuest controller is not available');
        }
        // Execute tasks in parallel with controlled concurrency
        const batchSize = 5;
        const results = [];
        for (let i = 0; i < tasks.length; i += batchSize) {
            const batch = tasks.slice(i, i + batchSize);
            const batchPromises = batch.map(task => this.executeTask(task));
            const batchResults = await Promise.allSettled(batchPromises);
            batchResults.forEach((result, index) => {
                if (result.status === 'fulfilled') {
                    results.push(result.value);
                }
                else {
                    // Create error result for failed task
                    const failedTask = batch[index];
                    results.push({
                        taskId: failedTask.id,
                        success: false,
                        result: null,
                        confidence: 0,
                        provider: 'treequest',
                        model: 'unknown',
                        cost: 0,
                        tokensUsed: 0,
                        executionTime: 0,
                        error: result.reason?.message || 'Batch execution failed',
                        createdAt: new Date().toISOString()
                    });
                }
            });
        }
        return results;
    }
    /**
     * Test TreeQuest connection with a simple task
     */
    async testConnection() {
        try {
            const testTask = {
                prompt: 'Respond with "TreeQuest connection successful" if you can process this request.',
                complexity: 'simple',
                priority: 'speed',
                speedRequirement: 'urgent'
            };
            const result = await this.callTreeQuestController(testTask);
            return result.success && result.content.includes('successful');
        }
        catch (error) {
            console.error('TreeQuest connection test failed:', error);
            return false;
        }
    }
    convertToTreeQuestTask(task) {
        const complexity = this.mapTaskComplexity(task.type, task.complexity);
        const priority = this.mapTaskPriority(task.priority, task.preferences?.speedRequirement);
        return {
            prompt: this.buildPrompt(task),
            context: this.buildContext(task),
            complexity,
            priority,
            maxCost: task.preferences?.maxCost,
            qualityThreshold: task.preferences?.confidenceThreshold || 0.7,
            speedRequirement: this.mapSpeedRequirement(task.preferences?.speedRequirement) || 'normal'
        };
    }
    buildPrompt(task) {
        // Build task-specific prompts
        switch (task.type) {
            case 'categorize-bookmark':
                return `Analyze this bookmark and suggest an appropriate category. 
                Consider the URL, title, description, and any existing content.
                
                Bookmark data: ${JSON.stringify(task.input)}
                
                Respond with JSON: {
                  "category": "suggested category name",  
                  "confidence": 0.85,
                  "reasoning": "explanation",
                  "isNewCategory": true/false
                }`;
            case 'suggest-tags':
                return `Generate relevant tags for this bookmark. Focus on specific, useful tags 
                that would help with future discovery and organization.
                
                Bookmark data: ${JSON.stringify(task.input)}
                
                Respond with JSON array: [{
                  "tag": "tag name",
                  "confidence": 0.9,
                  "reasoning": "why this tag is relevant",
                  "priority": 1-5
                }]`;
            case 'detect-duplicates':
                return `Compare these bookmarks and determine if they are duplicates or near-duplicates.
                Consider URL similarity, content similarity, and semantic meaning.
                
                Bookmarks to compare: ${JSON.stringify(task.input)}
                
                Respond with JSON: {
                  "isDuplicate": true/false,
                  "similarity": 0.95,
                  "matchType": "url|content|semantic|title",
                  "confidence": 0.9,
                  "reasoning": "explanation"
                }`;
            case 'summarize-content':
                return `Create a concise summary of this content, extracting key points and insights.
                
                Content: ${JSON.stringify(task.input)}
                
                Respond with JSON: {
                  "summary": "concise summary text",
                  "keyPoints": ["point 1", "point 2"],
                  "contentType": "article|video|tool|other",
                  "readingTime": 5,
                  "topics": ["topic1", "topic2"]
                }`;
            case 'find-related':
                return `Find bookmarks that are related to the target bookmark based on content,
                topics, or semantic similarity.
                
                Target bookmark: ${JSON.stringify(task.input.target)}
                Candidate bookmarks: ${JSON.stringify(task.input.candidates)}
                
                Respond with JSON array of related bookmarks with similarity scores.`;
            case 'process-nlp-query':
                return `Parse this natural language search query and extract search intent,
                entities, and convert to structured search parameters.
                
                Query: "${task.input.query}"
                Available tags: ${JSON.stringify(task.input.availableTags || [])}
                Available collections: ${JSON.stringify(task.input.availableCollections || [])}
                
                Respond with JSON: {
                  "intent": "search intent",
                  "entities": [{"text": "entity", "type": "tag|collection|date", "confidence": 0.9}],
                  "filters": {"tags": [], "collections": [], "dateFrom": "", "dateTo": ""},
                  "searchQuery": "processed search query"
                }`;
            default:
                return `Process this AI task: ${task.type}
                Input: ${JSON.stringify(task.input)}
                
                Provide a JSON response appropriate for the task type.`;
        }
    }
    buildContext(task) {
        let context = `Task Type: ${task.type}\n`;
        context += `Priority: ${task.priority}\n`;
        context += `User ID: ${task.userId}\n`;
        if (task.bookmarkId) {
            context += `Bookmark ID: ${task.bookmarkId}\n`;
        }
        if (task.collectionId) {
            context += `Collection ID: ${task.collectionId}\n`;
        }
        if (task.context) {
            context += `Additional Context: ${JSON.stringify(task.context)}\n`;
        }
        return context;
    }
    mapTaskComplexity(taskType, complexity) {
        if (complexity) {
            return complexity;
        }
        // Use default complexity mapping
        const defaultComplexity = TASK_COMPLEXITY_ROUTING[taskType];
        return defaultComplexity || 'medium';
    }
    mapTaskPriority(priority, speedRequirement) {
        if (speedRequirement === 'urgent')
            return 'speed';
        if (speedRequirement === 'quality')
            return 'accuracy';
        switch (priority) {
            case 'urgent':
            case 'high':
                return 'speed';
            case 'medium':
                return 'balance';
            case 'low':
                return 'accuracy';
            default:
                return 'balance';
        }
    }
    getPreferredProvider(taskType) {
        // Map task types to preferred providers
        const providerMap = {
            'categorize-bookmark': 'anthropic',
            'suggest-tags': 'groq',
            'detect-duplicates': 'anthropic',
            'summarize-content': 'anthropic',
            'find-related': 'openai',
            'process-nlp-query': 'openai',
            'analyze-content': 'anthropic'
        };
        return providerMap[taskType] || 'openai';
    }
    parseResult(content, taskType) {
        try {
            // Try to parse as JSON first
            const parsed = JSON.parse(content);
            return parsed;
        }
        catch (error) {
            // If JSON parsing fails, return raw content with task-specific processing
            return this.processRawContent(content, taskType);
        }
    }
    processRawContent(content, taskType) {
        // Process non-JSON responses based on task type
        switch (taskType) {
            case 'categorize-bookmark':
                return {
                    category: this.extractCategory(content),
                    confidence: 0.7,
                    reasoning: content,
                    isNewCategory: false
                };
            case 'suggest-tags':
                return this.extractTags(content);
            case 'summarize-content':
                return {
                    summary: content,
                    keyPoints: [],
                    contentType: 'other',
                    readingTime: Math.ceil(content.split(' ').length / 200),
                    topics: []
                };
            default:
                return { content, processed: false };
        }
    }
    extractCategory(content) {
        // Simple category extraction from text
        const lines = content.split('\n');
        for (const line of lines) {
            if (line.toLowerCase().includes('category')) {
                return line.split(':')[1]?.trim() || 'Uncategorized';
            }
        }
        return 'Uncategorized';
    }
    extractTags(content) {
        // Simple tag extraction from text
        const tags = [];
        const tagPattern = /#(\w+)/g;
        let match;
        while ((match = tagPattern.exec(content)) !== null) {
            tags.push(match[1]);
        }
        // If no hashtags found, try to extract from common patterns
        if (tags.length === 0) {
            const words = content.toLowerCase().split(/\s+/);
            const commonTags = ['programming', 'design', 'ai', 'machine learning', 'web development'];
            for (const word of words) {
                if (commonTags.includes(word)) {
                    tags.push(word);
                }
            }
        }
        return tags.map(tag => ({
            tag,
            confidence: 0.7,
            reasoning: 'Extracted from content',
            priority: 3
        }));
    }
    async callTreeQuestController(task) {
        // In a real implementation, this would call the Python TreeQuest controller
        // For now, we'll simulate the response
        // Simulate processing time based on complexity
        const processingTime = {
            'simple': 500,
            'medium': 1500,
            'complex': 3000,
            'expert': 5000
        };
        await new Promise(resolve => setTimeout(resolve, processingTime[task.complexity] || 1500));
        // Simulate a successful response
        return {
            content: this.simulateAIResponse(task),
            provider: this.simulateProviderSelection(task),
            cost: this.simulateCost(task),
            executionTime: processingTime[task.complexity] || 1500,
            qualityScore: 0.85,
            success: true,
            tokensUsed: Math.ceil(task.prompt.length / 4),
            confidenceScore: 0.88
        };
    }
    simulateAIResponse(task) {
        // Simulate appropriate responses based on the prompt content
        if (task.prompt.includes('categorize') || task.prompt.includes('category')) {
            return JSON.stringify({
                category: 'Technology',
                confidence: 0.85,
                reasoning: 'Based on content analysis, this appears to be technology-related content',
                isNewCategory: false
            });
        }
        if (task.prompt.includes('tags') || task.prompt.includes('tag')) {
            return JSON.stringify([
                { tag: 'programming', confidence: 0.9, reasoning: 'Code-related content detected', priority: 5 },
                { tag: 'tutorial', confidence: 0.8, reasoning: 'Educational content structure', priority: 4 },
                { tag: 'javascript', confidence: 0.85, reasoning: 'JavaScript syntax identified', priority: 4 }
            ]);
        }
        if (task.prompt.includes('duplicate')) {
            return JSON.stringify({
                isDuplicate: false,
                similarity: 0.3,
                matchType: 'semantic',
                confidence: 0.9,
                reasoning: 'Content covers different aspects of the same topic but provides unique value'
            });
        }
        if (task.prompt.includes('summary') || task.prompt.includes('summarize')) {
            return JSON.stringify({
                summary: 'This content provides valuable insights into modern development practices and emerging technologies.',
                keyPoints: [
                    'Introduction to new frameworks and methodologies',
                    'Practical implementation strategies',
                    'Performance optimization techniques'
                ],
                contentType: 'article',
                readingTime: 8,
                topics: ['development', 'technology', 'best-practices']
            });
        }
        return 'AI processing completed successfully with simulated response.';
    }
    simulateProviderSelection(task) {
        // Simulate provider selection based on task characteristics
        if (task.priority === 'speed') {
            return Math.random() > 0.5 ? 'groq' : 'together';
        }
        if (task.priority === 'accuracy') {
            return Math.random() > 0.5 ? 'anthropic' : 'openai';
        }
        // Balanced selection
        const providers = ['openai', 'anthropic', 'groq', 'together'];
        return providers[Math.floor(Math.random() * providers.length)];
    }
    simulateCost(task) {
        // Simulate cost based on provider and token usage
        const baseCost = {
            'anthropic': 0.000015,
            'openai': 0.000015,
            'groq': 0.00000027,
            'together': 0.0000002
        };
        const estimatedTokens = Math.ceil(task.prompt.length / 4);
        const providerCost = baseCost['openai']; // Default
        return estimatedTokens * providerCost;
    }
    mapSpeedRequirement(speed) {
        switch (speed) {
            case 'fast':
                return 'urgent';
            case 'balanced':
                return 'normal';
            case 'quality':
                return 'quality';
            default:
                return 'normal';
        }
    }
}
export const treeQuestService = new TreeQuestService();
export default TreeQuestService;
