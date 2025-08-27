/**
 * Brain Spark Database Types
 * TypeScript type definitions for the complete database schema
 */

// =====================================================
// BASE TYPES
// =====================================================

export interface TimestampFields {
  created_at: string;
  updated_at: string;
}

export interface OptionalTimestampFields {
  created_at?: string;
  updated_at?: string;
}

export type SubscriptionTier = 'free' | 'pro' | 'enterprise';
export type Theme = 'light' | 'dark' | 'system';
export type BookmarkView = 'grid' | 'list' | 'card';
export type ReadStatus = 'unread' | 'reading' | 'completed';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export type CollaboratorRole = 'viewer' | 'editor' | 'admin';
export type CollaboratorStatus = 'pending' | 'accepted' | 'declined';
export type AnalysisType = 'summary' | 'sentiment' | 'categories' | 'keywords' | 'topics' | 'quality_score';
export type LearningPathStatus = 'draft' | 'active' | 'completed' | 'archived';
export type LearningItemType = 'bookmark' | 'note' | 'quiz' | 'assignment';
export type CompletionStatus = 'pending' | 'in_progress' | 'completed' | 'skipped';
export type SearchType = 'general' | 'bookmark' | 'collection' | 'tag';

// =====================================================
// USER MANAGEMENT TYPES
// =====================================================

export interface User extends TimestampFields {
  id: string; // UUID, references auth.users
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  github_username: string | null;
  google_id: string | null;
  subscription_tier: SubscriptionTier;
  preferences: Record<string, any>; // JSONB
}

export interface CreateUserData {
  id: string;
  email: string;
  display_name?: string;
  avatar_url?: string;
  github_username?: string;
  google_id?: string;
  subscription_tier?: SubscriptionTier;
  preferences?: Record<string, any>;
}

export interface UpdateUserData {
  email?: string;
  display_name?: string;
  avatar_url?: string;
  github_username?: string;
  google_id?: string;
  subscription_tier?: SubscriptionTier;
  preferences?: Record<string, any>;
}

export interface UserProfile extends TimestampFields {
  user_id: string; // Primary key and foreign key
  bio: string | null;
  website_url: string | null;
  location: string | null;
  timezone: string;
  language: string;
  theme: Theme;
  email_notifications: boolean;
  push_notifications: boolean;
  marketing_emails: boolean;
}

export interface CreateUserProfileData {
  user_id: string;
  bio?: string;
  website_url?: string;
  location?: string;
  timezone?: string;
  language?: string;
  theme?: Theme;
  email_notifications?: boolean;
  push_notifications?: boolean;
  marketing_emails?: boolean;
}

export interface UserPreferences extends TimestampFields {
  user_id: string; // Primary key and foreign key
  dashboard_layout: Record<string, any>; // JSONB
  bookmark_view: BookmarkView;
  items_per_page: number;
  auto_save_enabled: boolean;
  keyboard_shortcuts_enabled: boolean;
  ai_suggestions_enabled: boolean;
  collaboration_enabled: boolean;
}

export interface UpdateUserPreferencesData {
  dashboard_layout?: Record<string, any>;
  bookmark_view?: BookmarkView;
  items_per_page?: number;
  auto_save_enabled?: boolean;
  keyboard_shortcuts_enabled?: boolean;
  ai_suggestions_enabled?: boolean;
  collaboration_enabled?: boolean;
}

// =====================================================
// BOOKMARK MANAGEMENT TYPES
// =====================================================

export interface BookmarkCollection extends TimestampFields {
  id: string; // UUID
  user_id: string;
  name: string;
  description: string | null;
  is_public: boolean;
  is_collaborative: boolean;
  color: string;
  icon: string;
  sort_order: number;
}

export interface CreateBookmarkCollectionData {
  user_id: string;
  name: string;
  description?: string;
  is_public?: boolean;
  is_collaborative?: boolean;
  color?: string;
  icon?: string;
  sort_order?: number;
}

export interface UpdateBookmarkCollectionData {
  name?: string;
  description?: string;
  is_public?: boolean;
  is_collaborative?: boolean;
  color?: string;
  icon?: string;
  sort_order?: number;
}

export interface Bookmark extends TimestampFields {
  id: string; // UUID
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
  read_status: ReadStatus;
  reading_progress: number;
  reading_time_minutes: number | null;
  word_count: number | null;
  image_url: string | null;
  favicon_url: string | null;
}

export interface CreateBookmarkData {
  user_id: string;
  collection_id?: string;
  url: string;
  title: string;
  description?: string;
  content?: string;
  excerpt?: string;
  metadata?: Record<string, any>;
  tags?: string[];
  source_platform?: string;
  platform_id?: string;
  author_name?: string;
  author_url?: string;
  published_at?: string;
  scraped_at?: string;
  is_private?: boolean;
  reading_time_minutes?: number;
  word_count?: number;
  image_url?: string;
  favicon_url?: string;
}

export interface UpdateBookmarkData {
  collection_id?: string | null;
  title?: string;
  description?: string;
  content?: string;
  excerpt?: string;
  metadata?: Record<string, any>;
  tags?: string[];
  is_archived?: boolean;
  is_favorite?: boolean;
  is_private?: boolean;
  read_status?: ReadStatus;
  reading_progress?: number;
  last_accessed_at?: string;
}

export interface BookmarkFilters {
  collection_id?: string;
  tags?: string[];
  source_platform?: string;
  is_archived?: boolean;
  is_favorite?: boolean;
  read_status?: ReadStatus;
  created_after?: string;
  created_before?: string;
  search_query?: string;
}

export interface BookmarkAnalysis {
  id: string; // UUID
  bookmark_id: string;
  analysis_type: AnalysisType;
  result: Record<string, any>; // JSONB
  confidence_score: number | null;
  ai_model: string | null;
  model_version: string | null;
  tokens_used: number | null;
  processing_time_ms: number | null;
  processed_at: string;
  expires_at: string | null;
}

export interface CreateBookmarkAnalysisData {
  bookmark_id: string;
  analysis_type: AnalysisType;
  result: Record<string, any>;
  confidence_score?: number;
  ai_model?: string;
  model_version?: string;
  tokens_used?: number;
  processing_time_ms?: number;
  expires_at?: string;
}

// =====================================================
// LEARNING MANAGEMENT TYPES
// =====================================================

export interface LearningPath extends TimestampFields {
  id: string; // UUID
  user_id: string;
  title: string;
  description: string | null;
  difficulty_level: DifficultyLevel;
  estimated_duration_hours: number | null;
  is_public: boolean;
  tags: string[];
  prerequisites: string[];
  learning_outcomes: string[];
  progress_percentage: number;
  status: LearningPathStatus;
}

export interface CreateLearningPathData {
  user_id: string;
  title: string;
  description?: string;
  difficulty_level?: DifficultyLevel;
  estimated_duration_hours?: number;
  is_public?: boolean;
  tags?: string[];
  prerequisites?: string[];
  learning_outcomes?: string[];
}

export interface UpdateLearningPathData {
  title?: string;
  description?: string;
  difficulty_level?: DifficultyLevel;
  estimated_duration_hours?: number;
  is_public?: boolean;
  tags?: string[];
  prerequisites?: string[];
  learning_outcomes?: string[];
  progress_percentage?: number;
  status?: LearningPathStatus;
}

export interface LearningPathItem extends TimestampFields {
  id: string; // UUID
  learning_path_id: string;
  bookmark_id: string | null;
  title: string;
  description: string | null;
  item_type: LearningItemType;
  order_index: number;
  is_required: boolean;
  estimated_duration_minutes: number | null;
  completion_status: CompletionStatus;
  completed_at: string | null;
  notes: string | null;
}

export interface CreateLearningPathItemData {
  learning_path_id: string;
  bookmark_id?: string;
  title: string;
  description?: string;
  item_type?: LearningItemType;
  order_index: number;
  is_required?: boolean;
  estimated_duration_minutes?: number;
}

export interface UpdateLearningPathItemData {
  bookmark_id?: string | null;
  title?: string;
  description?: string;
  item_type?: LearningItemType;
  order_index?: number;
  is_required?: boolean;
  estimated_duration_minutes?: number;
  completion_status?: CompletionStatus;
  completed_at?: string | null;
  notes?: string;
}

// =====================================================
// COLLABORATION TYPES
// =====================================================

export interface CollectionCollaborator {
  id: string; // UUID
  collection_id: string;
  user_id: string;
  role: CollaboratorRole;
  invited_by: string | null;
  invited_at: string;
  accepted_at: string | null;
  status: CollaboratorStatus;
}

export interface CreateCollaboratorData {
  collection_id: string;
  user_id: string;
  role?: CollaboratorRole;
  invited_by: string;
}

export interface UpdateCollaboratorData {
  role?: CollaboratorRole;
  status?: CollaboratorStatus;
  accepted_at?: string;
}

export interface BookmarkComment extends TimestampFields {
  id: string; // UUID
  bookmark_id: string;
  user_id: string;
  parent_comment_id: string | null;
  content: string;
  is_private: boolean;
  mention_users: string[]; // Array of user IDs
}

export interface CreateBookmarkCommentData {
  bookmark_id: string;
  user_id: string;
  parent_comment_id?: string;
  content: string;
  is_private?: boolean;
  mention_users?: string[];
}

export interface UpdateBookmarkCommentData {
  content?: string;
  is_private?: boolean;
  mention_users?: string[];
}

// =====================================================
// ANALYTICS TYPES
// =====================================================

export interface UserActivity {
  id: string; // UUID
  user_id: string;
  activity_type: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: Record<string, any>; // JSONB
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface CreateUserActivityData {
  user_id: string;
  activity_type: string;
  entity_type?: string;
  entity_id?: string;
  metadata?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
}

export interface SearchHistory {
  id: string; // UUID
  user_id: string;
  query: string;
  results_count: number | null;
  clicked_result_id: string | null;
  search_type: SearchType;
  filters_applied: Record<string, any>; // JSONB
  created_at: string;
}

export interface CreateSearchHistoryData {
  user_id: string;
  query: string;
  results_count?: number;
  clicked_result_id?: string;
  search_type?: SearchType;
  filters_applied?: Record<string, any>;
}

// =====================================================
// UTILITY TYPES
// =====================================================

export interface BookmarkStats {
  total_bookmarks: number;
  favorite_bookmarks: number;
  archived_bookmarks: number;
  unread_bookmarks: number;
  collections_count: number;
  tags_count: number;
}

export interface BookmarkSearchResult {
  id: string;
  title: string;
  description: string | null;
  url: string;
  created_at: string;
  rank: number;
}

export interface PaginatedResult<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface DatabaseError {
  code: string;
  message: string;
  details?: any;
  hint?: string;
}

// =====================================================
// DATABASE INTERFACE
// =====================================================

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: CreateUserData;
        Update: UpdateUserData;
      };
      user_profiles: {
        Row: UserProfile;
        Insert: CreateUserProfileData;
        Update: Partial<CreateUserProfileData>;
      };
      user_preferences: {
        Row: UserPreferences;
        Insert: Partial<UserPreferences>;
        Update: UpdateUserPreferencesData;
      };
      bookmark_collections: {
        Row: BookmarkCollection;
        Insert: CreateBookmarkCollectionData;
        Update: UpdateBookmarkCollectionData;
      };
      bookmarks: {
        Row: Bookmark;
        Insert: CreateBookmarkData;
        Update: UpdateBookmarkData;
      };
      bookmark_analysis: {
        Row: BookmarkAnalysis;
        Insert: CreateBookmarkAnalysisData;
        Update: Partial<CreateBookmarkAnalysisData>;
      };
      learning_paths: {
        Row: LearningPath;
        Insert: CreateLearningPathData;
        Update: UpdateLearningPathData;
      };
      learning_path_items: {
        Row: LearningPathItem;
        Insert: CreateLearningPathItemData;
        Update: UpdateLearningPathItemData;
      };
      collection_collaborators: {
        Row: CollectionCollaborator;
        Insert: CreateCollaboratorData;
        Update: UpdateCollaboratorData;
      };
      bookmark_comments: {
        Row: BookmarkComment;
        Insert: CreateBookmarkCommentData;
        Update: UpdateBookmarkCommentData;
      };
      user_activities: {
        Row: UserActivity;
        Insert: CreateUserActivityData;
        Update: never;
      };
      search_history: {
        Row: SearchHistory;
        Insert: CreateSearchHistoryData;
        Update: never;
      };
    };
    Functions: {
      get_user_bookmark_stats: {
        Args: { user_uuid: string };
        Returns: BookmarkStats;
      };
      search_user_bookmarks: {
        Args: {
          user_uuid: string;
          search_query: string;
          limit_count?: number;
          offset_count?: number;
        };
        Returns: BookmarkSearchResult[];
      };
    };
  };
}

// =====================================================
// RE-EXPORTS
// =====================================================

export type {
  SubscriptionTier,
  Theme,
  BookmarkView,
  ReadStatus,
  DifficultyLevel,
  CollaboratorRole,
  CollaboratorStatus,
  AnalysisType,
  LearningPathStatus,
  LearningItemType,
  CompletionStatus,
  SearchType,
};