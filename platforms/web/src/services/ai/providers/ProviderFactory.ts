// AI Provider Factory for Dynamic Provider Management
import { BaseAIProvider } from './BaseProvider';
import { OpenAIProvider } from './OpenAIProvider';
import { AnthropicProvider } from './AnthropicProvider';
import { GroqProvider } from './GroqProvider';
import { TogetherProvider } from './TogetherProvider';
import { OllamaProvider } from './OllamaProvider';
import type { AIProvider, AIProviderConfig, AITaskType, AITaskPriority } from '../types';
import { DEFAULT_AI_PROVIDERS, FEATURE_PROVIDER_PREFERENCES } from '../config';

/**
 * Provider factory for creating and managing AI provider instances
 * Handles provider instantiation, health monitoring, and routing logic
 */
export class ProviderFactory {
  private providers: Map<string, BaseAIProvider> = new Map();
  private providerConfigs: Map<string, AIProviderConfig> = new Map();
  private healthStatus: Map<string, { isHealthy: boolean; lastCheck: Date; errorCount: number }> = new Map();
  private routingStrategy: 'cost' | 'speed' | 'accuracy' | 'balanced' = 'balanced';
  private fallbackChain: string[] = ['together', 'groq', 'openai', 'anthropic'];

  constructor() {
    this.loadProviderConfigurations();
  }

  /**
   * Initialize all configured providers
   */
  public async initializeProviders(): Promise<void> {
    const initPromises: Promise<void>[] = [];

    for (const [providerName, config] of this.providerConfigs.entries()) {
      if (config.apiKey || providerName === 'ollama') { // Ollama doesn't need API key
        const provider = this.createProvider(providerName, config);
        if (provider) {
          this.providers.set(providerName, provider);
          initPromises.push(this.initializeProvider(providerName, provider));
        }
      }
    }

    await Promise.allSettled(initPromises);
    console.log(`Initialized ${this.providers.size} AI providers`);
  }

  /**
   * Create a provider instance based on provider name
   */
  private createProvider(providerName: string, config: AIProviderConfig): BaseAIProvider | null {
    switch (providerName) {
      case 'openai':
        return new OpenAIProvider(config);
      case 'anthropic':
        return new AnthropicProvider(config);
      case 'groq':
        return new GroqProvider(config);
      case 'together':
        return new TogetherProvider(config);
      case 'ollama':
        return new OllamaProvider(config);
      default:
        console.warn(`Unknown provider: ${providerName}`);
        return null;
    }
  }

  /**
   * Initialize a single provider with error handling
   */
  private async initializeProvider(providerName: string, provider: BaseAIProvider): Promise<void> {
    try {
      await provider.initialize();
      this.updateHealthStatus(providerName, true);
      console.log(`✅ Provider ${providerName} initialized successfully`);
    } catch (error) {
      this.updateHealthStatus(providerName, false);
      console.warn(`⚠️ Provider ${providerName} initialization failed:`, error);
    }
  }

  /**
   * Get the best provider for a specific task
   */
  public getBestProvider(
    taskType: AITaskType, 
    priority: AITaskPriority,
    preferences?: {
      preferredProvider?: string;
      speedRequirement?: 'fast' | 'balanced' | 'quality';
      requireHighAccuracy?: boolean;
      maxCost?: number;
    }
  ): BaseAIProvider | null {
    // If a specific provider is preferred and available, use it
    if (preferences?.preferredProvider) {
      const preferredProvider = this.getProvider(preferences.preferredProvider);
      if (preferredProvider && this.isProviderHealthy(preferences.preferredProvider)) {
        return preferredProvider;
      }
    }

    // Get healthy providers that support the task
    const candidateProviders = this.getProvidersForTask(taskType);
    if (candidateProviders.length === 0) {
      return null;
    }

    // Apply routing strategy
    return this.selectProviderByStrategy(candidateProviders, taskType, priority, preferences);
  }

  /**
   * Get provider by name
   */
  public getProvider(providerName: string): BaseAIProvider | null {
    return this.providers.get(providerName) || null;
  }

  /**
   * Get all available providers
   */
  public getAvailableProviders(): string[] {
    return Array.from(this.providers.keys()).filter(name => 
      this.isProviderHealthy(name)
    );
  }

  /**
   * Get providers that support a specific task type
   */
  public getProvidersForTask(taskType: AITaskType): BaseAIProvider[] {
    const providers: BaseAIProvider[] = [];
    
    for (const [name, provider] of this.providers.entries()) {
      if (this.isProviderHealthy(name) && provider.supportsTask(taskType)) {
        providers.push(provider);
      }
    }

    return providers;
  }

  /**
   * Check if provider is healthy
   */
  public isProviderHealthy(providerName: string): boolean {
    const status = this.healthStatus.get(providerName);
    if (!status) return false;

    // Consider unhealthy if last check was more than 10 minutes ago
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    if (status.lastCheck < tenMinutesAgo) {
      this.performHealthCheck(providerName);
    }

    return status.isHealthy && status.errorCount < 5;
  }

  /**
   * Perform health check for all providers
   */
  public async performHealthChecks(): Promise<void> {
    const healthPromises = Array.from(this.providers.keys()).map(name => 
      this.performHealthCheck(name)
    );

    await Promise.allSettled(healthPromises);
  }

  /**
   * Perform health check for a specific provider
   */
  public async performHealthCheck(providerName: string): Promise<boolean> {
    const provider = this.providers.get(providerName);
    if (!provider) return false;

    try {
      const isHealthy = await provider.testConnection();
      this.updateHealthStatus(providerName, isHealthy);
      return isHealthy;
    } catch (error) {
      this.updateHealthStatus(providerName, false);
      console.warn(`Health check failed for ${providerName}:`, error);
      return false;
    }
  }

  /**
   * Update provider configuration
   */
  public updateProviderConfig(providerName: string, config: Partial<AIProviderConfig>): void {
    const existingConfig = this.providerConfigs.get(providerName) || {};
    const newConfig = { ...existingConfig, ...config };
    
    this.providerConfigs.set(providerName, newConfig);
    this.saveProviderConfigurations();

    // Update existing provider if it exists
    const provider = this.providers.get(providerName);
    if (provider) {
      provider.updateConfiguration(config);
    }
  }

  /**
   * Add a new provider configuration
   */
  public addProvider(providerName: string, config: AIProviderConfig): void {
    this.providerConfigs.set(providerName, config);
    this.saveProviderConfigurations();

    // Create and initialize the provider
    const provider = this.createProvider(providerName, config);
    if (provider) {
      this.providers.set(providerName, provider);
      this.initializeProvider(providerName, provider);
    }
  }

  /**
   * Remove a provider
   */
  public removeProvider(providerName: string): void {
    this.providers.delete(providerName);
    this.providerConfigs.delete(providerName);
    this.healthStatus.delete(providerName);
    this.saveProviderConfigurations();
  }

  /**
   * Set routing strategy
   */
  public setRoutingStrategy(strategy: 'cost' | 'speed' | 'accuracy' | 'balanced'): void {
    this.routingStrategy = strategy;
  }

  /**
   * Set fallback chain
   */
  public setFallbackChain(chain: string[]): void {
    this.fallbackChain = chain;
  }

  /**
   * Get provider health status
   */
  public getHealthStatus(): Record<string, { isHealthy: boolean; lastCheck: Date; errorCount: number }> {
    const status: Record<string, any> = {};
    for (const [name, health] of this.healthStatus.entries()) {
      status[name] = { ...health };
    }
    return status;
  }

  /**
   * Get provider statistics
   */
  public getProviderStats(): Record<string, {
    name: string;
    displayName: string;
    isEnabled: boolean;
    isHealthy: boolean;
    costPerToken: number;
    speedRating: number;
    accuracyRating: number;
    supportedFeatures: string[];
  }> {
    const stats: Record<string, any> = {};

    for (const [name, provider] of this.providers.entries()) {
      const isHealthy = this.isProviderHealthy(name);
      stats[name] = {
        name: provider.name,
        displayName: provider.displayName,
        isEnabled: provider.isEnabled,
        isHealthy,
        costPerToken: provider.costPerToken,
        speedRating: provider.speedRating,
        accuracyRating: provider.accuracyRating,
        supportedFeatures: provider.supportedFeatures
      };
    }

    return stats;
  }

  /**
   * Select provider based on routing strategy
   */
  private selectProviderByStrategy(
    candidates: BaseAIProvider[],
    taskType: AITaskType,
    priority: AITaskPriority,
    preferences?: any
  ): BaseAIProvider | null {
    if (candidates.length === 0) return null;
    if (candidates.length === 1) return candidates[0];

    switch (this.routingStrategy) {
      case 'cost':
        return this.selectByCost(candidates, preferences?.maxCost);
      case 'speed':
        return this.selectBySpeed(candidates, priority);
      case 'accuracy':
        return this.selectByAccuracy(candidates, taskType);
      case 'balanced':
      default:
        return this.selectBalanced(candidates, taskType, priority, preferences);
    }
  }

  /**
   * Select provider by cost (cheapest first)
   */
  private selectByCost(candidates: BaseAIProvider[], maxCost?: number): BaseAIProvider {
    let eligible = candidates;
    
    if (maxCost) {
      eligible = candidates.filter(p => p.costPerToken <= maxCost);
      if (eligible.length === 0) eligible = candidates; // Fallback if none meet cost requirement
    }

    return eligible.reduce((cheapest, current) => 
      current.costPerToken < cheapest.costPerToken ? current : cheapest
    );
  }

  /**
   * Select provider by speed (fastest first)
   */
  private selectBySpeed(candidates: BaseAIProvider[], priority: AITaskPriority): BaseAIProvider {
    if (priority === 'urgent' || priority === 'high') {
      return candidates.reduce((fastest, current) => 
        current.speedRating > fastest.speedRating ? current : fastest
      );
    }

    return candidates.reduce((fastest, current) => 
      current.speedRating > fastest.speedRating ? current : fastest
    );
  }

  /**
   * Select provider by accuracy (most accurate first)
   */
  private selectByAccuracy(candidates: BaseAIProvider[], taskType: AITaskType): BaseAIProvider {
    // Check feature preferences for this task type
    const taskFeatureMap: Record<string, string> = {
      'categorize-bookmark': 'categorization',
      'suggest-tags': 'tag-generation',
      'detect-duplicates': 'duplicate-detection',
      'summarize-content': 'summarization',
      'find-related': 'similarity-search',
      'process-nlp-query': 'natural-language-query'
    };

    const feature = taskFeatureMap[taskType];
    if (feature && FEATURE_PROVIDER_PREFERENCES[feature]) {
      const preferredProviders = FEATURE_PROVIDER_PREFERENCES[feature];
      
      for (const preferredName of preferredProviders) {
        const preferred = candidates.find(p => p.name === preferredName);
        if (preferred) return preferred;
      }
    }

    // Fallback to highest accuracy rating
    return candidates.reduce((mostAccurate, current) => 
      current.accuracyRating > mostAccurate.accuracyRating ? current : mostAccurate
    );
  }

  /**
   * Select provider using balanced approach
   */
  private selectBalanced(
    candidates: BaseAIProvider[],
    taskType: AITaskType,
    priority: AITaskPriority,
    preferences?: any
  ): BaseAIProvider {
    // Score each provider based on multiple factors
    const scores = candidates.map(provider => {
      let score = 0;

      // Base score from speed and accuracy
      score += provider.speedRating * 0.3;
      score += provider.accuracyRating * 0.4;

      // Cost factor (inverse - lower cost is better)
      score += (1 - Math.min(provider.costPerToken * 100000, 1)) * 0.2;

      // Priority adjustments
      if (priority === 'urgent' || priority === 'high') {
        score += provider.speedRating * 0.2; // Extra weight for speed
      }

      // Task-specific adjustments
      if (preferences?.requireHighAccuracy) {
        score += provider.accuracyRating * 0.3;
      }

      // Health factor
      const healthStatus = this.healthStatus.get(provider.name);
      if (healthStatus && healthStatus.errorCount > 0) {
        score -= healthStatus.errorCount * 0.1;
      }

      return { provider, score };
    });

    // Return the highest scoring provider
    scores.sort((a, b) => b.score - a.score);
    return scores[0].provider;
  }

  /**
   * Update health status for a provider
   */
  private updateHealthStatus(providerName: string, isHealthy: boolean): void {
    const current = this.healthStatus.get(providerName) || {
      isHealthy: false,
      lastCheck: new Date(0),
      errorCount: 0
    };

    const updated = {
      isHealthy,
      lastCheck: new Date(),
      errorCount: isHealthy ? Math.max(0, current.errorCount - 1) : current.errorCount + 1
    };

    this.healthStatus.set(providerName, updated);
  }

  /**
   * Load provider configurations from storage
   */
  private loadProviderConfigurations(): void {
    try {
      // Load from localStorage
      const saved = localStorage.getItem('brain-spark-ai-providers');
      if (saved) {
        const configs = JSON.parse(saved);
        for (const [name, config] of Object.entries(configs)) {
          this.providerConfigs.set(name, config as AIProviderConfig);
        }
      } else {
        // Use default configurations
        this.loadDefaultConfigurations();
      }
    } catch (error) {
      console.error('Failed to load provider configurations:', error);
      this.loadDefaultConfigurations();
    }
  }

  /**
   * Load default provider configurations
   */
  private loadDefaultConfigurations(): void {
    for (const [name, providerInfo] of Object.entries(DEFAULT_AI_PROVIDERS)) {
      const config: AIProviderConfig = {
        apiKey: this.getEnvironmentApiKey(name),
        timeout: 30000,
        maxRetries: 3
      };

      this.providerConfigs.set(name, config);
    }
  }

  /**
   * Get API key from environment variables
   */
  private getEnvironmentApiKey(providerName: string): string | undefined {
    const envKeyMap: Record<string, string> = {
      'openai': 'VITE_OPENAI_API_KEY',
      'anthropic': 'VITE_ANTHROPIC_API_KEY',
      'groq': 'VITE_GROQ_API_KEY',
      'together': 'VITE_TOGETHER_API_KEY',
      'ollama': '' // No API key needed for local Ollama
    };

    const envKey = envKeyMap[providerName];
    return envKey ? import.meta.env[envKey] : undefined;
  }

  /**
   * Save provider configurations to storage
   */
  private saveProviderConfigurations(): void {
    try {
      const configs = Object.fromEntries(this.providerConfigs);
      localStorage.setItem('brain-spark-ai-providers', JSON.stringify(configs));
    } catch (error) {
      console.error('Failed to save provider configurations:', error);
    }
  }

  /**
   * Get fallback provider for failed requests
   */
  public getFallbackProvider(
    excludeProviders: string[],
    taskType: AITaskType
  ): BaseAIProvider | null {
    for (const providerName of this.fallbackChain) {
      if (excludeProviders.includes(providerName)) continue;
      
      const provider = this.providers.get(providerName);
      if (provider && 
          this.isProviderHealthy(providerName) && 
          provider.supportsTask(taskType)) {
        return provider;
      }
    }

    return null;
  }

  /**
   * Reset all provider health status
   */
  public resetHealthStatus(): void {
    this.healthStatus.clear();
  }

  /**
   * Get configuration for a specific provider
   */
  public getProviderConfig(providerName: string): AIProviderConfig | null {
    return this.providerConfigs.get(providerName) || null;
  }
}

// Export singleton instance
export const providerFactory = new ProviderFactory();
export default ProviderFactory;