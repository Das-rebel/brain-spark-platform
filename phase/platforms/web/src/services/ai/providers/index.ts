// AI Providers Export Module
export { BaseAIProvider, ProviderError, RateLimitError, AuthenticationError, QuotaExceededError } from './BaseProvider';
export { OpenAIProvider } from './OpenAIProvider';
export { AnthropicProvider } from './AnthropicProvider';
export { GroqProvider } from './GroqProvider';
export { TogetherProvider } from './TogetherProvider';
export { OllamaProvider } from './OllamaProvider';
export { ProviderFactory, providerFactory } from './ProviderFactory';

// Provider type definitions
export type { ProviderExecutionResult, ProviderHealthCheck } from './BaseProvider';

// Provider registry for dynamic instantiation
export const PROVIDER_REGISTRY = {
  openai: OpenAIProvider,
  anthropic: AnthropicProvider,
  groq: GroqProvider,
  together: TogetherProvider,
  ollama: OllamaProvider
} as const;

export type ProviderName = keyof typeof PROVIDER_REGISTRY;

// Provider utility functions
export const ProviderUtils = {
  /**
   * Get provider class by name
   */
  getProviderClass: (name: ProviderName) => {
    return PROVIDER_REGISTRY[name];
  },

  /**
   * Check if provider name is valid
   */
  isValidProviderName: (name: string): name is ProviderName => {
    return name in PROVIDER_REGISTRY;
  },

  /**
   * Get all available provider names
   */
  getAvailableProviderNames: (): ProviderName[] => {
    return Object.keys(PROVIDER_REGISTRY) as ProviderName[];
  },

  /**
   * Get provider display information
   */
  getProviderDisplayInfo: (name: ProviderName) => {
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
  getProviderCapabilities: (name: ProviderName) => {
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
  hasHealthyProviders(): boolean {
    const available = providerFactory.getAvailableProviders();
    return available.length > 0;
  },

  /**
   * Get recommended provider for task
   */
  getRecommendedProvider(taskType: string, priority: string = 'medium') {
    return providerFactory.getBestProvider(
      taskType as any, 
      priority as any
    );
  }
};

// Provider configuration management
export const ProviderConfigManager = {
  /**
   * Update provider configuration
   */
  updateConfig(providerName: ProviderName, config: any) {
    providerFactory.updateProviderConfig(providerName, config);
  },

  /**
   * Get provider configuration (without sensitive data)
   */
  getConfig(providerName: ProviderName) {
    const provider = providerFactory.getProvider(providerName);
    return provider?.getConfiguration();
  },

  /**
   * Add new provider
   */
  addProvider(providerName: ProviderName, config: any) {
    providerFactory.addProvider(providerName, config);
  },

  /**
   * Remove provider
   */
  removeProvider(providerName: ProviderName) {
    providerFactory.removeProvider(providerName);
  },

  /**
   * Set routing strategy
   */
  setRoutingStrategy(strategy: 'cost' | 'speed' | 'accuracy' | 'balanced') {
    providerFactory.setRoutingStrategy(strategy);
  },

  /**
   * Initialize all providers
   */
  async initializeAll() {
    return providerFactory.initializeProviders();
  }
};