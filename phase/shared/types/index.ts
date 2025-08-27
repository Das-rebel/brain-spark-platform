// Shared TypeScript types for Brain Spark Knowledge Management Platform

export interface User {
  id: string;
  email: string;
  displayName?: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
  favicon?: string;
  image?: string;
  tags: string[];
  collectionIds: string[];
  userId: string;
  isArchived: boolean;
  readingTime?: number;
  aiMetadata?: AIBookmarkMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  userId: string;
  bookmarkIds: string[];
  isPublic: boolean;
  shareCode?: string;
  aiGenerated: boolean;
  learningPath?: LearningPath;
  createdAt: Date;
  updatedAt: Date;
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number; // in minutes
  steps: LearningStep[];
  progress: number; // 0-100
}

export interface LearningStep {
  id: string;
  title: string;
  description: string;
  bookmarkIds: string[];
  completed: boolean;
  order: number;
}

export interface AIBookmarkMetadata {
  topics: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  complexity: 'simple' | 'medium' | 'complex' | 'expert';
  keyPoints: string[];
  relatedBookmarks: string[];
  suggestedTags: string[];
  readingTime: number;
  confidence: number; // 0-1
}

export interface AIConversation {
  id: string;
  userId: string;
  title: string;
  messages: AIMessage[];
  context: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AIMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  metadata?: {
    bookmarksReferenced?: string[];
    suggestedActions?: string[];
    confidence?: number;
    provider?: string;
    cost?: number;
  };
  timestamp: Date;
}

export interface Platform {
  id: string;
  name: string;
  type: 'whatsapp' | 'github' | 'discord' | 'twitter' | 'linkedin' | 'reddit' | 'medium' | 'gmail' | 'notion';
  icon: string;
  color: string;
  connected: boolean;
  userId: string;
  accessToken?: string;
  refreshToken?: string;
  lastSyncAt?: Date;
  syncEnabled: boolean;
}

export interface UserAnalytics {
  userId: string;
  totalBookmarks: number;
  totalCollections: number;
  readingTimeMinutes: number;
  aiInteractions: number;
  platformsConnected: number;
  learningProgress: number; // 0-100
  streakDays: number;
  lastActiveAt: Date;
  weeklyStats: WeeklyStats;
}

export interface WeeklyStats {
  bookmarksAdded: number;
  collectionsCreated: number;
  readingTime: number;
  aiQueries: number;
  platformActivity: number;
}

export interface SearchFilters {
  type?: 'all' | 'articles' | 'videos' | 'tweets' | 'code' | 'images';
  timeRange?: 'day' | 'week' | 'month' | 'year' | 'all';
  collections?: string[];
  tags?: string[];
  platforms?: string[];
  isBookmarked?: boolean;
}

export interface SearchResult {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  type: 'article' | 'video' | 'tweet' | 'code' | 'image';
  thumbnail?: string;
  favicon?: string;
  tags: string[];
  relevanceScore: number;
  createdAt: Date;
  isBookmarked: boolean;
}

// UI Component Props Types
export interface BrainSparkCardProps {
  title: string;
  description?: string;
  icon?: string;
  iconColor?: string;
  gradient?: 'primary' | 'sakura' | 'washi' | 'gold' | 'bamboo';
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: string | number;
  active?: boolean;
}

export interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  onClick: () => void;
}

// Theme and Design System Types
export type ColorTheme = 'light' | 'dark' | 'system';
export type JapaneseColor = 'sakura' | 'bamboo' | 'gold' | 'washi' | 'ink' | 'sealRed';
export type GradientType = 'brainSparkGradient' | 'brainSparkPinkGradient' | 'paperTexture' | 'washiGradient' | 'inkGradient' | 'sakuraGradient' | 'goldGradient';

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: 'success' | 'error';
  timestamp: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// TreeQuest AI Integration Types
export interface TreeQuestTask {
  id: string;
  prompt: string;
  complexity: 'simple' | 'medium' | 'complex' | 'expert';
  maxCost: number;
  iterations?: number;
  providers?: string[];
}

export interface TreeQuestResult {
  taskId: string;
  provider: string;
  cost: number;
  executionTime: number;
  overallScore: number;
  consensusConfidence: number;
  response: string;
  metadata?: Record<string, any>;
}

// Error Types
export interface AppError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: Date;
}

// Configuration Types
export interface AppConfig {
  apiUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  aiProviders: {
    openai?: string;
    anthropic?: string;
    google?: string;
    cerebras?: string;
  };
  features: {
    aiChat: boolean;
    platformSync: boolean;
    analytics: boolean;
    socialFeed: boolean;
  };
}

export default {
  User,
  Bookmark,
  Collection,
  LearningPath,
  AIConversation,
  Platform,
  UserAnalytics,
  SearchResult,
  BrainSparkCardProps,
  NavigationItem,
  QuickAction,
  ApiResponse,
  TreeQuestTask,
  TreeQuestResult,
  AppError,
  AppConfig
};