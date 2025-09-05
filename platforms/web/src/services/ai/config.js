export const DEFAULT_AI_PROVIDERS = {
    openai: {
        name: 'openai',
        displayName: 'OpenAI',
        description: 'High-quality AI models from OpenAI including GPT-4',
        models: [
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
            }
        ],
        isEnabled: true,
        costPerToken: 0.000015,
        speedRating: 7,
        accuracyRating: 9,
        supportedFeatures: [
            'text-generation',
            'content-analysis',
            'categorization',
            'tag-generation',
            'summarization',
            'natural-language-query'
        ],
        maxTokens: 128000
    },
    anthropic: {
        name: 'anthropic',
        displayName: 'Anthropic Claude',
        description: 'Anthropic Claude models with excellent reasoning capabilities',
        models: [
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
            }
        ],
        isEnabled: true,
        costPerToken: 0.000015,
        speedRating: 6,
        accuracyRating: 10,
        supportedFeatures: [
            'text-generation',
            'content-analysis',
            'categorization',
            'tag-generation',
            'summarization',
            'duplicate-detection',
            'natural-language-query'
        ],
        maxTokens: 200000
    },
    groq: {
        name: 'groq',
        displayName: 'Groq',
        description: 'Ultra-fast inference with Groq LPU technology',
        models: [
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
            }
        ],
        isEnabled: true,
        costPerToken: 0.00000027,
        speedRating: 10,
        accuracyRating: 7,
        supportedFeatures: [
            'text-generation',
            'content-analysis',
            'categorization',
            'tag-generation',
            'natural-language-query'
        ],
        maxTokens: 32768
    },
    together: {
        name: 'together',
        displayName: 'Together AI',
        description: 'Open-source models via Together AI platform',
        models: [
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
            }
        ],
        isEnabled: true,
        costPerToken: 0.0000002,
        speedRating: 8,
        accuracyRating: 7,
        supportedFeatures: [
            'text-generation',
            'content-analysis',
            'categorization',
            'tag-generation',
            'summarization'
        ],
        maxTokens: 131072
    },
    ollama: {
        name: 'ollama',
        displayName: 'Ollama (Local)',
        description: 'Local AI models running via Ollama',
        models: [
            {
                id: 'llama3.2',
                name: 'llama3.2',
                displayName: 'Llama 3.2',
                provider: 'ollama',
                maxTokens: 128000,
                costPerToken: 0,
                isEnabled: true,
                capabilities: ['fast-inference', 'long-context']
            }
        ],
        isEnabled: false, // Disabled by default, requires local setup
        costPerToken: 0,
        speedRating: 6,
        accuracyRating: 6,
        supportedFeatures: [
            'text-generation',
            'content-analysis',
            'categorization',
            'tag-generation'
        ],
        maxTokens: 128000
    }
};
export const DEFAULT_AI_CONFIGURATION = {
    providers: {},
    defaultProvider: 'openai',
    fallbackProvider: 'groq',
    features: {
        autoCategorizationEnabled: true,
        autoTaggingEnabled: true,
        duplicateDetectionEnabled: true,
        contentSummarizationEnabled: true,
        relatedBookmarksEnabled: true,
        nlpSearchEnabled: true,
        batchProcessingEnabled: true,
        userConsentRequired: true,
        confidenceThresholds: {
            'categorize-bookmark': 0.7,
            'suggest-tags': 0.6,
            'detect-duplicates': 0.8,
            'summarize-content': 0.7,
            'find-related': 0.6,
            'analyze-content': 0.7,
            'process-nlp-query': 0.7,
            'extract-content': 0.8,
            'batch-categorize': 0.7,
            'batch-tag': 0.6,
            'batch-duplicate-scan': 0.8,
            'generate-learning-path': 0.7,
            'create-knowledge-graph': 0.8,
            'smart-content-organization': 0.7,
            'ai-powered-search': 0.7,
            'content-recommendations': 0.7,
            'collaborative-insights': 0.7,
            'cross-platform-sync': 0.8,
            'export-import-data': 0.8,
            'team-learning-paths': 0.7,
            'content-analytics': 0.7
        }
    },
    monitoring: {
        enableCostTracking: true,
        enablePerformanceMonitoring: true,
        enableErrorLogging: true,
        enableUserFeedbackCollection: true,
        retentionDays: 30,
        alertThresholds: {
            dailyCost: 10.0,
            errorRate: 0.1,
            responseTime: 30000
        }
    },
    costLimits: {
        dailyLimit: 5.0,
        monthlyLimit: 100.0,
        perTaskLimit: 0.50,
        alertAt: 80,
        hardStopAt: 95
    },
    privacy: {
        dataProcessingLocation: 'cloud',
        shareDataForImprovement: false,
        anonymizeData: true,
        retainProcessedData: false,
        dataRetentionDays: 7,
        allowPersonalization: true
    }
};
export const TREEQUEST_CONFIG = {
    controllerPath: '/Users/Subho/CascadeProjects/brain-spark-platform/enhanced_treequest_controller.py',
    enableMultiProvider: true,
    routingStrategy: 'balanced',
    fallbackChain: ['together', 'groq', 'openai', 'anthropic'],
    monitoring: true
};
// Task complexity routing matrix
export const TASK_COMPLEXITY_ROUTING = {
    'categorize-bookmark': 'simple',
    'suggest-tags': 'simple',
    'detect-duplicates': 'complex',
    'summarize-content': 'medium',
    'find-related': 'complex',
    'analyze-content': 'medium',
    'process-nlp-query': 'complex',
    'extract-content': 'simple',
    'batch-categorize': 'medium',
    'batch-tag': 'medium',
    'batch-duplicate-scan': 'complex'
};
// Feature-to-provider mapping for optimal routing
export const FEATURE_PROVIDER_PREFERENCES = {
    'categorization': ['anthropic', 'openai', 'together'],
    'tag-generation': ['groq', 'together', 'openai'],
    'summarization': ['anthropic', 'openai', 'together'],
    'duplicate-detection': ['anthropic', 'openai'],
    'similarity-search': ['anthropic', 'openai'],
    'natural-language-query': ['openai', 'anthropic', 'together'],
    'content-analysis': ['anthropic', 'openai', 'together'],
    'fast-tasks': ['groq', 'together', 'ollama']
};
// Japanese stationery design aesthetic prompts
export const AI_PROMPT_TEMPLATES = {
    categorization: `You are an expert knowledge organizer with a keen eye for categorizing information in a clean, minimal way inspired by Japanese organizational principles. 

Analyze this bookmark and suggest the most appropriate category. Consider:
- Content topic and domain
- User's existing categories (if provided)
- Semantic relationships
- Japanese aesthetic of simplicity and purposeful organization

Bookmark: {bookmark}
Existing categories: {existingCategories}

Respond with a JSON object containing:
- category: suggested category name
- confidence: confidence score (0-1)
- reasoning: brief explanation
- isNewCategory: boolean indicating if this is a new category
- suggestedParent: parent category if hierarchical`,
    tagGeneration: `You are a meticulous tag curator following Japanese minimalist principles - each tag should be purposeful and add meaningful value.

Generate thoughtful tags for this bookmark that capture its essence without redundancy. Follow these principles:
- Prioritize precision over quantity
- Use consistent terminology
- Consider both broad topics and specific details
- Ensure tags would be useful for future discovery

Bookmark: {bookmark}
Existing tags: {existingTags}

Respond with a JSON array of tag objects, each containing:
- tag: the tag name
- confidence: confidence score (0-1)
- reasoning: why this tag is valuable
- isExisting: whether the tag already exists
- priority: importance level (1-5)`,
    contentSummary: `You are a skilled content analyst who creates clean, insightful summaries in the style of Japanese technical documentation - clear, concise, and purposeful.

Analyze this content and provide a comprehensive summary that captures the key insights and practical value.

Content: {content}

Respond with a JSON object containing:
- summary: concise summary (100-200 words)
- keyPoints: array of 3-5 main takeaways
- contentType: type classification
- readingTime: estimated minutes
- difficulty: complexity level
- topics: main topics covered
- qualityScore: content quality (1-10)`,
    duplicateDetection: `You are a precision analyst specializing in identifying content similarities with the methodical attention to detail characteristic of Japanese craftsmanship.

Compare these bookmarks and determine if they are duplicates or meaningfully different content.

Bookmark 1: {bookmark1}
Bookmark 2: {bookmark2}

Respond with a JSON object containing:
- similarity: similarity score (0-1)
- matchType: type of match found
- confidence: confidence in assessment (0-1)
- reasoning: detailed explanation
- suggestedAction: recommended action`,
    relatedBookmarks: `You are a connection specialist who identifies meaningful relationships between content with the intuitive understanding of Japanese ma (間) - the space between things that creates meaning.

Find bookmarks related to the target bookmark based on semantic similarity, shared topics, or complementary insights.

Target bookmark: {targetBookmark}
Candidate bookmarks: {candidateBookmarks}

Respond with a JSON array of related bookmark objects, each containing:
- bookmarkId: the related bookmark ID
- similarity: similarity score (0-1)
- relationshipType: type of relationship
- reasoning: why they are related
- sharedTopics: common topics
- confidence: confidence score (0-1)`
};
export const AI_SYSTEM_PROMPTS = {
    general: "You are an AI assistant integrated into Brain Spark, a personal knowledge management platform with a Japanese stationery design aesthetic emphasizing clean lines, purposeful organization, and thoughtful curation. Always respond with precise, well-structured JSON when requested, and maintain the philosophical approach of quality over quantity in all recommendations.",
    categorization: "You specialize in content categorization with an appreciation for Japanese organizational principles - everything should have its proper place, categories should be intuitive and purposeful, and the system should feel natural and calming to use.",
    analysis: "You are an expert content analyst with a focus on extracting meaningful insights and presenting them in a clean, organized manner that reflects Japanese aesthetic principles of clarity and purposefulness."
};
