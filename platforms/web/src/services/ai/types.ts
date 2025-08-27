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
  | 'batch-duplicate-scan'
  // New competitive features to beat competitors
  | 'generate-learning-path'
  | 'create-knowledge-graph'
  | 'smart-content-organization'
  | 'ai-powered-search'
  | 'content-recommendations'
  | 'collaborative-insights'
  | 'cross-platform-sync'
  | 'export-import-data'
  | 'team-learning-paths'
  | 'content-analytics';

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
  tags: string[];
  category: string;
  confidence: number;
  readingTime: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  relatedTopics: string[];
}

// New competitive result types
export interface LearningPath {
  id: string;
  title: string;
  description: string;
  steps: LearningStep[];
  estimatedTime: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prerequisites: string[];
  outcomes: string[];
  confidence: number;
}

export interface LearningStep {
  id: string;
  title: string;
  description: string;
  bookmarks: string[]; // Bookmark IDs
  estimatedTime: number;
  order: number;
  isOptional: boolean;
}

export interface KnowledgeGraph {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  clusters: KnowledgeCluster[];
  insights: string[];
}

export interface KnowledgeNode {
  id: string;
  type: 'bookmark' | 'concept' | 'person' | 'organization' | 'topic';
  label: string;
  description: string;
  confidence: number;
  metadata: Record<string, any>;
}

export interface KnowledgeEdge {
  source: string;
  target: string;
  relationship: string;
  strength: number;
  confidence: number;
}

export interface KnowledgeCluster {
  id: string;
  name: string;
  description: string;
  nodeIds: string[];
  theme: string;
  confidence: number;
}

export interface SmartOrganization {
  collections: SmartCollection[];
  tags: SmartTag[];
  categories: SmartCategory[];
  recommendations: OrganizationRecommendation[];
}

export interface SmartCollection {
  id: string;
  name: string;
  description: string;
  bookmarks: string[];
  autoGenerated: boolean;
  confidence: number;
  theme: string;
  lastUpdated: string;
}

export interface SmartTag {
  id: string;
  name: string;
  description: string;
  usageCount: number;
  relatedTags: string[];
  confidence: number;
}

export interface SmartCategory {
  id: string;
  name: string;
  description: string;
  subcategories: string[];
  bookmarks: string[];
  confidence: number;
}

export interface OrganizationRecommendation {
  type: 'merge-collections' | 'split-collection' | 'add-tags' | 'reorganize';
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  bookmarks: string[];
}

export interface ContentRecommendation {
  id: string;
  type: 'similar-content' | 'next-step' | 'prerequisite' | 'related-topic';
  bookmarkId: string;
  reason: string;
  confidence: number;
  relevance: number;
  estimatedValue: number;
}

export interface CollaborativeInsight {
  id: string;
  type: 'team-learning' | 'shared-interest' | 'collaborative-project';
  participants: string[];
  bookmarks: string[];
  insights: string[];
  recommendations: string[];
  confidence: number;
}

export interface CrossPlatformSync {
  platforms: string[];
  lastSync: Record<string, string>;
  conflicts: SyncConflict[];
  status: 'synced' | 'pending' | 'conflict' | 'error';
}

export interface SyncConflict {
  id: string;
  platform: string;
  localVersion: any;
  remoteVersion: any;
  resolution: 'local' | 'remote' | 'merge' | 'manual';
}

export interface ExportImportData {
  format: 'json' | 'csv' | 'html' | 'markdown' | 'pocket' | 'instapaper' | 'raindrop';
  data: any;
  metadata: {
    exportedAt: string;
    totalBookmarks: number;
    collections: number;
    tags: number;
  };
}

export interface TeamLearningPath {
  id: string;
  title: string;
  description: string;
  teamMembers: string[];
  sharedBookmarks: string[];
  learningObjectives: string[];
  progress: Record<string, number>;
  estimatedCompletion: string;
}

export interface ContentAnalytics {
  readingPatterns: ReadingPattern[];
  learningProgress: LearningProgress[];
  contentInsights: ContentInsight[];
  recommendations: AnalyticsRecommendation[];
}

export interface ReadingPattern {
  timeOfDay: string;
  dayOfWeek: string;
  sessionDuration: number;
  bookmarksRead: number;
  topics: string[];
}

export interface LearningProgress {
  topic: string;
  bookmarksCompleted: number;
  totalBookmarks: number;
  timeSpent: number;
  confidence: number;
  nextSteps: string[];
}

export interface ContentInsight {
  type: 'trending-topic' | 'knowledge-gap' | 'learning-streak' | 'content-quality';
  description: string;
  data: any;
  confidence: number;
  actionable: boolean;
}

export interface AnalyticsRecommendation {
  type: 'focus-area' | 'explore-topic' | 'review-content' | 'collaborate';
  description: string;
  priority: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
  effort: 'low' | 'medium' | 'high';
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