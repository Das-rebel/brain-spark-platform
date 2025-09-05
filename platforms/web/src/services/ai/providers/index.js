// AI Providers Export Module
import { BaseAIProvider, ProviderError, RateLimitError, AuthenticationError, QuotaExceededError } from './BaseProvider';
import { OpenAIProvider } from './OpenAIProvider';
import { AnthropicProvider } from './AnthropicProvider';
import { GroqProvider } from './GroqProvider';
import { TogetherProvider } from './TogetherProvider';
import { OllamaProvider } from './OllamaProvider';
import { ProviderFactory, providerFactory } from './ProviderFactory';
export { BaseAIProvider, ProviderError, RateLimitError, AuthenticationError, QuotaExceededError };
export { OpenAIProvider };
export { AnthropicProvider };
export { GroqProvider };
export { TogetherProvider };
export { OllamaProvider };
export { ProviderFactory, providerFactory };
// Provider registry for dynamic instantiation
export const PROVIDER_REGISTRY = {
    openai: OpenAIProvider,
    anthropic: AnthropicProvider,
    groq: GroqProvider,
    together: TogetherProvider,
    ollama: OllamaProvider
};
// Provider utility functions
export const ProviderUtils = {
    /**
     * Get provider class by name
     */
    getProviderClass: (name) => {
        return PROVIDER_REGISTRY[name];
    },
    /**
     * Check if provider name is valid
     */
    isValidProviderName: (name) => {
        return name in PROVIDER_REGISTRY;
    },
    /**
     * Get all available provider names
     */
    getAvailableProviderNames: () => {
        return Object.keys(PROVIDER_REGISTRY);
    },
    /**
     * Get provider display information
     */
    getProviderDisplayInfo: (name) => {
        const displayInfo = {
            openai: {
                icon: '🤖',
                color: '#10A37F',
                description: 'High-quality AI from OpenAI'
            },
            anthropic: {
                icon: '🧠',
                color: '#CC785C',
                description: 'Excellent reasoning with Claude'
            },
            groq: {
                icon: '⚡',
                color: '#F55036',
                description: 'Ultra-fast LPU inference'
            },
            together: {
                icon: '🌟',
                color: '#4285F4',
                description: 'Open-source models at scale'
            },
            ollama: {
                icon: '🏠',
                color: '#6B7280',
                description: 'Private local AI models'
            }
        };
        return displayInfo[name] || {
            icon: '🤖',
            color: '#6B7280',
            description: 'AI Provider'
        };
    },
    /**
     * Get provider capabilities summary
     */
    getProviderCapabilities: (name) => {
        const capabilities = {
            openai: {
                strengths: ['High accuracy', 'Function calling', 'JSON mode'],
                best_for: ['Complex reasoning', 'Structured outputs', 'General tasks'],
                cost_tier: 'medium'
            },
            anthropic: {
                strengths: ['Excellent reasoning', 'Long context', 'Code understanding'],
                best_for: ['Analysis', 'Writing', 'Complex comparisons'],
                cost_tier: 'medium'
            },
            groq: {
                strengths: ['Ultra-fast speed', 'Low cost', 'Real-time tasks'],
                best_for: ['Quick categorization', 'Tag generation', 'Live features'],
                cost_tier: 'very_low'
            },
            together: {
                strengths: ['Open models', 'Cost effective', 'Good performance'],
                best_for: ['Batch processing', 'Cost-conscious tasks', 'Experimentation'],
                cost_tier: 'low'
            },
            ollama: {
                strengths: ['Complete privacy', 'No API costs', 'Offline capable'],
                best_for: ['Sensitive data', 'Offline use', 'Privacy-first scenarios'],
                cost_tier: 'free'
            }
        };
        return capabilities[name] || {
            strengths: ['General AI capabilities'],
            best_for: ['Various AI tasks'],
            cost_tier: 'unknown'
        };
    }
};
// Provider health monitoring
export const ProviderHealthMonitor = {
    /**
     * Get health status for all providers
     */
    async getHealthStatus() {
        return providerFactory.getHealthStatus();
    },
    /**
     * Perform health checks for all providers
     */
    async performHealthChecks() {
        return providerFactory.performHealthChecks();
    },
    /**
     * Get provider statistics
     */
    getProviderStats() {
        return providerFactory.getProviderStats();
    },
    /**
     * Check if any providers are available
     */
    hasHealthyProviders() {
        const available = providerFactory.getAvailableProviders();
        return available.length > 0;
    },
    /**
     * Get recommended provider for task
     */
    getRecommendedProvider(taskType, priority = 'medium') {
        return providerFactory.getBestProvider(taskType, priority);
    }
};
// Provider configuration management
export const ProviderConfigManager = {
    /**
     * Update provider configuration
     */
    updateConfig(providerName, config) {
        providerFactory.updateProviderConfig(providerName, config);
    },
    /**
     * Get provider configuration (without sensitive data)
     */
    getConfig(providerName) {
        const provider = providerFactory.getProvider(providerName);
        return provider?.getConfiguration();
    },
    /**
     * Add new provider
     */
    addProvider(providerName, config) {
        providerFactory.addProvider(providerName, config);
    },
    /**
     * Remove provider
     */
    removeProvider(providerName) {
        providerFactory.removeProvider(providerName);
    },
    /**
     * Set routing strategy
     */
    setRoutingStrategy(strategy) {
        providerFactory.setRoutingStrategy(strategy);
    },
    /**
     * Initialize all providers
     */
    async initializeAll() {
        return providerFactory.initializeProviders();
    }
};
