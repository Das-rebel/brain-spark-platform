// Global type definitions for Second Brain application

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  collection_id: string | null;
  url: string;
  title: string;
  description: string | null;
  content: string | null;
  excerpt: string | null;
  metadata: Record<string, any>; // JSONB
  tags: string[];
  source_platform: string | null;
  platform_id: string | null;
  author_name: string | null;
  author_url: string | null;
  published_at: string | null;
  scraped_at: string | null;
  last_accessed_at: string | null;
  is_archived: boolean;
  is_favorite: boolean;
  is_private: boolean;
  read_status: 'unread' | 'reading' | 'completed';
  reading_progress: number;
  reading_time_minutes: number | null;
  word_count: number | null;
  image_url: string | null;
  favicon_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Thread {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  bookmark_count: number;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface Tag {
  id: string;
  name: string;
  color?: string;
  usage_count: number;
}

export interface Collection {
  id: string;
  user_id: string;
  name: string;
  description?: string | null;
  is_public: boolean;
  bookmark_ids: string[];
  // Enhanced collection properties
  parent_id?: string | null; // For hierarchical folder structure
  is_smart: boolean; // Whether this is a smart collection with auto-rules
  smart_rules?: SmartCollectionRule[]; // Rules for auto-categorization
  icon?: string; // Collection icon (emoji or icon name)
  color?: string; // Collection color theme
  sort_order: number; // Manual ordering
  sharing_permissions: CollectionSharingPermissions;
  template_id?: string | null; // Reference to collection template
  metadata?: CollectionMetadata; // Additional metadata
  created_at: string;
  updated_at: string;
}

// Smart collection rule for auto-categorization
export interface SmartCollectionRule {
  id: string;
  type: 'url_pattern' | 'domain' | 'tag' | 'title_keyword' | 'content_analysis';
  condition: 'contains' | 'equals' | 'starts_with' | 'ends_with' | 'matches_regex';
  value: string;
  case_sensitive?: boolean;
  enabled: boolean;
  priority: number; // Higher priority rules are applied first
}

// Collection sharing and permissions
export interface CollectionSharingPermissions {
  is_public: boolean;
  allow_public_discovery: boolean; // Can be found in public collection search
  shared_with_users: CollectionUserPermission[];
  allow_comments: boolean;
  allow_suggestions: boolean;
}

export interface CollectionUserPermission {
  user_id: string;
  email?: string; // For display purposes
  permission_level: 'view' | 'edit' | 'admin';
  granted_at: string;
  granted_by: string;
}

// Collection templates for quick setup
export interface CollectionTemplate {
  id: string;
  name: string;
  description: string;
  category: 'work' | 'personal' | 'research' | 'education' | 'entertainment';
  icon: string;
  color: string;
  default_rules: Omit<SmartCollectionRule, 'id'>[];
  suggested_structure: CollectionFolderStructure[];
  is_public: boolean;
  usage_count: number;
  created_by: string;
  created_at: string;
}

export interface CollectionFolderStructure {
  name: string;
  description?: string;
  icon?: string;
  suggested_rules?: Omit<SmartCollectionRule, 'id'>[];
}

// Collection metadata for analytics and organization
export interface CollectionMetadata {
  bookmark_count: number;
  last_bookmark_added?: string; // Date
  folder_count: number; // Number of subfolders
  total_size_estimate?: number; // Estimated size in bytes
  tags: string[]; // Collection-level tags
  category?: string; // User-defined category
  is_archived: boolean;
  archived_at?: string;
}

// Advanced Search & Discovery Engine Types
export interface SearchFilters {
  query?: string;
  tags?: string[];
  date_from?: string;
  date_to?: string;
  is_thread?: boolean;
  has_content?: boolean;
  collections?: string[];
  domains?: string[];
  content_type?: SearchContentType[];
  favorite_only?: boolean;
  sort_by?: SearchSortBy;
  sort_order?: 'asc' | 'desc';
}

export type SearchContentType = 'article' | 'video' | 'image' | 'document' | 'social' | 'tool' | 'other';
export type SearchSortBy = 'relevance' | 'date' | 'title' | 'popularity' | 'last_accessed';
export type SearchViewMode = 'list' | 'grid' | 'compact';

export interface SearchQuery {
  id: string;
  query: string;
  filters: SearchFilters;
  timestamp: string;
  result_count?: number;
}

export interface SavedSearch {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  query: string;
  filters: SearchFilters;
  is_notification_enabled: boolean;
  notification_frequency?: 'daily' | 'weekly' | 'monthly';
  last_run?: string;
  created_at: string;
  updated_at: string;
}

export interface SearchResult {
  bookmark: Bookmark;
  score: number;
  highlights?: SearchHighlight[];
  snippet?: string;
}

export interface SearchHighlight {
  field: 'title' | 'description' | 'content' | 'tags';
  text: string;
  matched_indices: [number, number][];
}

export interface SearchSuggestion {
  id: string;
  type: 'recent' | 'popular' | 'tag' | 'collection' | 'domain' | 'autocomplete';
  text: string;
  count?: number;
  icon?: string;
}

export interface SearchState {
  query: string;
  filters: SearchFilters;
  results: SearchResult[];
  suggestions: SearchSuggestion[];
  history: SearchQuery[];
  savedSearches: SavedSearch[];
  isLoading: boolean;
  isSearching: boolean;
  totalResults: number;
  currentPage: number;
  hasMore: boolean;
  viewMode: SearchViewMode;
  error: string | null;
  searchPerformance?: SearchPerformanceMetrics;
}

export interface SearchPerformanceMetrics {
  query_time: number;
  result_count: number;
  search_method: 'supabase' | 'fuse' | 'hybrid';
  cache_hit: boolean;
  timestamp: string;
}

export interface SearchConfiguration {
  enable_fuzzy_search: boolean;
  fuzzy_threshold: number;
  max_results_per_page: number;
  enable_search_history: boolean;
  max_history_items: number;
  enable_suggestions: boolean;
  enable_typo_correction: boolean;
  debounce_delay: number;
  enable_analytics: boolean;
}

export interface SearchAnalytics {
  total_searches: number;
  popular_queries: Array<{ query: string; count: number }>;
  popular_filters: Array<{ filter: string; count: number }>;
  search_patterns: Array<{ pattern: string; frequency: number }>;
  performance_stats: {
    avg_query_time: number;
    avg_results_per_query: number;
    cache_hit_rate: number;
  };
  user_engagement: {
    click_through_rate: number;
    result_interaction_rate: number;
    saved_search_usage: number;
  };
  last_updated: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  total?: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface AuthState {
  user: any | null; // Made generic to support both Supabase User and AuthUser
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Enhanced auth types for the new auth system
export interface AuthConfig {
  redirectUrl: string;
  siteUrl: string;
  sessionTimeout: number;
  autoRefreshToken: boolean;
  persistSession: boolean;
  detectSessionInUrl: boolean;
  debugAuth: boolean;
}

export interface OAuthProviderConfig {
  enabled: boolean;
  clientId?: string;
  scopes: string;
}

export interface AuthFeatures {
  socialLogin: boolean;
  emailLogin: boolean;
  phoneLogin: boolean;
  magicLink: boolean;
  demoMode: boolean;
}

export interface RateLimitConfig {
  enabled: boolean;
  maxAttempts: number;
  lockoutDuration: number;
}

export interface AuthValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
  criticalErrors?: string[];
  hasWarnings?: boolean;
  hasCriticalErrors?: boolean;
}

export interface SessionStats {
  isAuthenticated: boolean;
  sessionAge: number;
  lastRefresh: number;
  refreshAttempts: number;
  hasError: boolean;
  error?: string;
}

// Auth event types for session management
export type AuthEventType = 
  | 'SIGNED_IN'
  | 'SIGNED_OUT'
  | 'TOKEN_REFRESHED'
  | 'USER_UPDATED'
  | 'PASSWORD_RECOVERY'
  | 'SESSION_EXPIRED'
  | 'AUTH_ERROR';

// OAuth provider types
export type OAuthProvider = 'google' | 'github' | 'twitter';

// Auth method types
export type AuthMethod = 'email' | 'phone' | 'magic_link' | 'google' | 'github' | 'twitter' | 'demo';

export type BookmarkView = 'grid' | 'list' | 'masonry';
export type SortOrder = 'newest' | 'oldest' | 'alphabetical' | 'most_used';
export type ThemeMode = 'light' | 'dark' | 'system';

// Collection organization types
export type CollectionView = 'tree' | 'grid' | 'list';
export type CollectionSortOrder = 'manual' | 'alphabetical' | 'newest' | 'oldest' | 'bookmark_count';

// Drag and drop types for collections
export interface DragDropResult {
  draggableId: string;
  type: 'bookmark' | 'collection' | 'folder';
  source: {
    droppableId: string;
    index: number;
  };
  destination?: {
    droppableId: string;
    index: number;
  } | null;
}

export interface CollectionDragItem {
  id: string;
  type: 'collection' | 'bookmark';
  data: Collection | Bookmark;
}

// Collection analytics and insights
export interface CollectionAnalytics {
  collection_id: string;
  bookmark_count: number;
  growth_rate: number; // Bookmarks added per week
  most_active_tags: string[];
  domain_distribution: { [domain: string]: number };
  created_bookmarks_timeline: { [date: string]: number };
  sharing_stats: {
    total_views: number;
    unique_viewers: number;
    shared_count: number;
  };
  last_updated: string;
}

// AI-powered feature types
export interface CategorySuggestion {
  id: string;
  category: string;
  confidence: number;
  reasoning?: string;
  tags?: string[];
}

export interface TagSuggestion {
  id: string;
  tag: string;
  confidence: number;
  source: 'content' | 'title' | 'url' | 'context';
  existing: boolean;
}

export interface DuplicateDetection {
  id: string;
  url: string;
  similarity: number;
  type: 'exact' | 'similar_content' | 'same_domain';
  existing_bookmark_id: string;
  recommendation: 'merge' | 'keep_separate' | 'update_existing';
}

export interface ContentSummary {
  id: string;
  summary: string;
  key_points: string[];
  word_count: number;
  reading_time_minutes: number;
  complexity_score: number;
  topics: string[];
  sentiment?: 'positive' | 'negative' | 'neutral';
}

export interface RelatedBookmark {
  id: string;
  bookmark_id: string;
  title: string;
  url: string;
  similarity_score: number;
  relationship_type: 'content' | 'tags' | 'domain' | 'temporal';
  snippet?: string;
}

// Integration and webhook types
export interface IntegrationConfig {
  id: string;
  provider: string;
  enabled: boolean;
  settings: Record<string, any>;
  last_sync?: string;
  sync_frequency?: number;
}

export interface WebhookEvent {
  id: string;
  type: string;
  payload: Record<string, any>;
  timestamp: string;
  processed: boolean;
}

export interface RSSFeed {
  id: string;
  url: string;
  title: string;
  description?: string;
  last_fetched?: string;
  item_count: number;
  enabled: boolean;
}

// Enhanced bookmark type with metadata
export interface BookmarkWithMetadata extends Bookmark {
  metadata?: {
    word_count?: number;
    reading_time?: number;
    domain?: string;
    author?: string;
    published_date?: string;
    content_type?: SearchContentType;
    language?: string;
    extracted_entities?: string[];
  };
}

// AI task complexity type
export type AITaskComplexity = 'light' | 'regular' | 'heavy';

// AI and analytics types
export interface ContentAnalytics {
  contentId: string;
  analyticsType: 'views' | 'engagement' | 'completion';
  value: number;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface ContentRecommendation {
  id: string;
  contentId: string;
  recommendationType: 'similar' | 'related' | 'trending' | 'personalized';
  confidence: number;
  reason: string;
  metadata?: Record<string, any>;
}

export interface CrossPlatformSync {
  id: string;
  userId: string;
  platform: 'web' | 'android' | 'ios';
  syncType: 'bookmarks' | 'collections' | 'preferences' | 'all';
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  lastSyncAt?: string;
  errorMessage?: string;
}

export interface ExportImportData {
  id: string;
  userId: string;
  operation: 'export' | 'import';
  format: 'json' | 'csv' | 'html' | 'markdown';
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  filePath?: string;
  errorMessage?: string;
  createdAt: string;
}

export interface LearningPath {
  id: string;
  userId: string;
  title: string;
  description?: string;
  items: LearningPathItem[];
  progress: number;
  estimatedTime: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  status: 'draft' | 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface LearningPathItem {
  id: string;
  bookmarkId: string;
  order: number;
  estimatedTime: number;
  completed: boolean;
  notes?: string;
}

export interface SmartOrganization {
  id: string;
  userId: string;
  contentId: string;
  organizationType: 'auto_tag' | 'auto_collection' | 'smart_grouping';
  confidence: number;
  appliedRules: string[];
  createdAt: string;
}

// User preferences types
export interface UserPreferences {
  id: string;
  userId: string;
  theme: 'light' | 'dark' | 'system';
  language: string;
  timezone: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  aiSuggestions: boolean;
  autoSave: boolean;
  dashboardLayout: Record<string, any>;
  bookmarkView: 'grid' | 'list' | 'card';
  itemsPerPage: number;
}

export interface AIConfiguration {
  enabled: boolean;
  model: string;
  temperature: number;
  maxTokens: number;
  features: {
    autoCategorization: boolean;
    autoTagging: boolean;
    contentSummarization: boolean;
    duplicateDetection: boolean;
    smartSearch: boolean;
    recommendations: boolean;
  };
}
