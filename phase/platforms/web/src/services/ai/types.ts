// AI Service Type Definitions for TreeQuest Integration
import type { Bookmark } from '../../types';

export { Bookmark };

export interface AIProvider {
  name: string;
  displayName: string;
  description: string;
  models: AIModel[];
  isEnabled: boolean;
  costPerToken: number;
  speedRating: number; // 1-10
  accuracyRating: number; // 1-10
  supportedFeatures: AIFeature[];
  maxTokens: number;
  configuration: AIProviderConfig;
}

export interface AIModel {
  id: string;
  name: string;
  displayName: string;
  provider: string;
  maxTokens: number;
  costPerToken: number;
  isEnabled: boolean;
  capabilities: AICapability[];
  isDefault?: boolean;
}

export interface AIProviderConfig {
  apiKey?: string;
  baseUrl?: string;
  timeout?: number;
  maxRetries?: number;
  customHeaders?: Record<string, string>;
  modelParameters?: Record<string, any>;
}

export type AIFeature = 
  | 'text-generation'
  | 'content-analysis' 
  | 'categorization'
  | 'tag-generation'
  | 'summarization'
  | 'duplicate-detection'
  | 'similarity-search'
  | 'natural-language-query'
  | 'content-extraction'
  | 'sentiment-analysis';

export type AICapability = 
  | 'fast-inference'
  | 'high-accuracy'
  | 'long-context'
  | 'function-calling'
  | 'embeddings'
  | 'vision'
  | 'code-understanding';

export interface AITask {
  id: string;
  type: AITaskType;
  priority: AITaskPriority;
  complexity: AITaskComplexity;
  input: any;
  context?: any;
  userId: string;
  bookmarkId?: string;
  collectionId?: string;
  preferences?: AITaskPreferences;
  createdAt: string;
  scheduledAt?: string;
}

export type AITaskType =
  | 'categorize-bookmark'
  | 'suggest-tags'
  | 'detect-duplicates'
  | 'summarize-content'
  | 'find-related'
  | 'analyze-content'
  | 'process-nlp-query'
  | 'extract-content'
  | 'batch-categorize'
  | 'batch-tag'
  | 'batch-duplicate-scan';

export type AITaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type AITaskComplexity = 'simple' | 'medium' | 'complex' | 'expert';

export interface AITaskPreferences {
  preferredProvider?: string;
  maxCost?: number;
  requireHighAccuracy?: boolean;
  speedRequirement?: 'fast' | 'balanced' | 'quality';
  enableFallback?: boolean;
  confidenceThreshold?: number;
}

export interface AITaskResult {
  taskId: string;
  success: boolean;
  result: any;
  confidence: number;
  provider: string;
  model: string;
  cost: number;
  tokensUsed: number;
  executionTime: number;
  error?: string;
  metadata?: AIResultMetadata;
  createdAt: string;
}

export interface AIResultMetadata {
  providerResponseTime?: number;
  fallbackUsed?: boolean;
  cacheHit?: boolean;
  qualityScore?: number;
  alternativeResults?: any[];
  validationScore?: number;
  userFeedback?: AIUserFeedback;
}

export interface AIUserFeedback {
  helpful: boolean;
  accuracy: number; // 1-5
  suggestions?: string;
  feedbackType: 'positive' | 'negative' | 'mixed';
  timestamp: string;
}

// Specific AI feature types
export interface CategorySuggestion {
  category: string;
  confidence: number;
  reasoning: string;
  suggestedParent?: string;
  isNewCategory: boolean;
}

export interface TagSuggestion {
  tag: string;
  confidence: number;
  reasoning: string;
  isExisting: boolean;
  relatedTags: string[];
  priority: number;
}

export interface DuplicateDetection {
  bookmarkId: string;
  duplicateId: string;
  similarity: number;
  matchType: 'url' | 'content' | 'semantic' | 'title';
  confidence: number;
  reasoning: string;
  suggestedAction: 'merge' | 'keep-both' | 'archive-duplicate';
}

export interface ContentSummary {
  summary: string;
  keyPoints: string[];
  contentType: 'article' | 'video' | 'tool' | 'social' | 'document' | 'other';
  readingTime: number; // minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  topics: string[];
  sentiment: 'positive' | 'negative' | 'neutral' | 'mixed';
  qualityScore: number; // 1-10
}

export interface RelatedBookmark {
  bookmarkId: string;
  similarity: number;
  relationshipType: 'semantic' | 'topical' | 'categorical' | 'temporal';
  reasoning: string;
  sharedTopics: string[];
  confidence: number;
}

export interface NLPQueryResult {
  intent: string;
  entities: NLPEntity[];
  filters: any;
  searchQuery: string;
  confidence: number;
  suggestedRefinements: string[];
}

export interface NLPEntity {
  text: string;
  type: 'tag' | 'collection' | 'date' | 'domain' | 'person' | 'topic';
  confidence: number;
  start: number;
  end: number;
}

// AI Configuration and Settings
export interface AIConfiguration {
  providers: Record<string, AIProviderConfig>;
  defaultProvider: string;
  fallbackProvider: string;
  features: AIFeatureConfig;
  monitoring: AIMonitoringConfig;
  costLimits: AICostLimits;
  privacy: AIPrivacySettings;
}

export interface AIFeatureConfig {
  autoCategorizationEnabled: boolean;
  autoTaggingEnabled: boolean;
  duplicateDetectionEnabled: boolean;
  contentSummarizationEnabled: boolean;
  relatedBookmarksEnabled: boolean;
  nlpSearchEnabled: boolean;
  batchProcessingEnabled: boolean;
  userConsentRequired: boolean;
  confidenceThresholds: Record<AITaskType, number>;
}

export interface AIMonitoringConfig {
  enableCostTracking: boolean;
  enablePerformanceMonitoring: boolean;
  enableErrorLogging: boolean;
  enableUserFeedbackCollection: boolean;
  retentionDays: number;
  alertThresholds: {
    dailyCost: number;
    errorRate: number;
    responseTime: number;
  };
}

export interface AICostLimits {
  dailyLimit: number;
  monthlyLimit: number;
  perTaskLimit: number;
  alertAt: number; // percentage of limit
  hardStopAt: number; // percentage of limit
}

export interface AIPrivacySettings {
  dataProcessingLocation: 'local' | 'cloud' | 'hybrid';
  shareDataForImprovement: boolean;
  anonymizeData: boolean;
  retainProcessedData: boolean;
  dataRetentionDays: number;
  allowPersonalization: boolean;
}

// AI Service Events
export interface AIServiceEvent {
  type: AIServiceEventType;
  taskId?: string;
  userId?: string;
  data: any;
  timestamp: string;
}

export type AIServiceEventType =
  | 'task-started'
  | 'task-completed'
  | 'task-failed'
  | 'provider-switched'
  | 'cost-limit-warning'
  | 'cost-limit-exceeded'
  | 'feedback-received'
  | 'configuration-updated';

// TreeQuest Integration Types
export interface TreeQuestConfig {
  controllerPath: string;
  enableMultiProvider: boolean;
  routingStrategy: 'cost' | 'speed' | 'accuracy' | 'balanced';
  fallbackChain: string[];
  monitoring: boolean;
}

export interface TreeQuestTask {
  prompt: string;
  context?: string;
  complexity: 'simple' | 'medium' | 'complex' | 'expert';
  priority: 'speed' | 'balance' | 'accuracy';
  maxCost?: number;
  qualityThreshold?: number;
  speedRequirement?: 'urgent' | 'normal' | 'quality';
}

export interface TreeQuestResult {
  content: string;
  provider: string;
  cost: number;
  executionTime: number;
  qualityScore: number;
  success: boolean;
  tokensUsed: number;
  error?: string;
  confidenceScore: number;
}