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
  url: string;
  title: string;
  description?: string | null;
  tags: string[];
  thumbnail_url?: string | null;
  content?: string | null;
  is_thread: boolean;
  thread_id?: string | null;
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
  created_at: string;
  updated_at: string;
}

export interface SearchFilters {
  query?: string;
  tags?: string[];
  date_from?: string;
  date_to?: string;
  is_thread?: boolean;
  has_content?: boolean;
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

export type BookmarkView = 'grid' | 'list' | 'masonry';
export type SortOrder = 'newest' | 'oldest' | 'alphabetical' | 'most_used';
export type ThemeMode = 'light' | 'dark' | 'system';
