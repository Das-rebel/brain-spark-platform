-- Brain Spark Knowledge Management Platform Database Schema
-- Complete schema for user management, bookmarks, and multi-tenant architecture

-- =====================================================
-- USER MANAGEMENT TABLES
-- =====================================================

-- Core users table (references Supabase auth.users)
CREATE TABLE users (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  github_username TEXT,
  google_id TEXT,
  subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro', 'enterprise')),
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User profiles with extended information
CREATE TABLE user_profiles (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE PRIMARY KEY,
  bio TEXT,
  website_url TEXT,
  location TEXT,
  timezone TEXT DEFAULT 'UTC',
  language TEXT DEFAULT 'en',
  theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'system')),
  email_notifications BOOLEAN DEFAULT true,
  push_notifications BOOLEAN DEFAULT true,
  marketing_emails BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User preferences and settings
CREATE TABLE user_preferences (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE PRIMARY KEY,
  dashboard_layout JSONB DEFAULT '{}',
  bookmark_view TEXT DEFAULT 'grid' CHECK (bookmark_view IN ('grid', 'list', 'card')),
  items_per_page INTEGER DEFAULT 25,
  auto_save_enabled BOOLEAN DEFAULT true,
  keyboard_shortcuts_enabled BOOLEAN DEFAULT true,
  ai_suggestions_enabled BOOLEAN DEFAULT true,
  collaboration_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- BOOKMARK MANAGEMENT TABLES
-- =====================================================

-- Bookmark collections for organization
CREATE TABLE bookmark_collections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT false,
  is_collaborative BOOLEAN DEFAULT false,
  color TEXT DEFAULT '#6366f1',
  icon TEXT DEFAULT '📚',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Main bookmarks table with comprehensive metadata
CREATE TABLE bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  collection_id UUID REFERENCES bookmark_collections(id) ON DELETE SET NULL,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  excerpt TEXT,
  metadata JSONB DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  source_platform TEXT, -- 'twitter', 'github', 'reddit', 'medium', 'youtube', etc.
  platform_id TEXT,     -- Original post/content ID from source platform
  author_name TEXT,
  author_url TEXT,
  published_at TIMESTAMP WITH TIME ZONE,
  scraped_at TIMESTAMP WITH TIME ZONE,
  last_accessed_at TIMESTAMP WITH TIME ZONE,
  is_archived BOOLEAN DEFAULT false,
  is_favorite BOOLEAN DEFAULT false,
  is_private BOOLEAN DEFAULT false,
  read_status TEXT DEFAULT 'unread' CHECK (read_status IN ('unread', 'reading', 'completed')),
  reading_progress INTEGER DEFAULT 0, -- Percentage of content read
  reading_time_minutes INTEGER, -- Estimated reading time
  word_count INTEGER,
  image_url TEXT,
  favicon_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI-powered bookmark analysis and insights
CREATE TABLE bookmark_analysis (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bookmark_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE,
  analysis_type TEXT NOT NULL CHECK (analysis_type IN ('summary', 'sentiment', 'categories', 'keywords', 'topics', 'quality_score')),
  result JSONB NOT NULL,
  confidence_score FLOAT CHECK (confidence_score >= 0 AND confidence_score <= 1),
  ai_model TEXT,
  model_version TEXT,
  tokens_used INTEGER,
  processing_time_ms INTEGER,
  processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE -- For cache invalidation
);

-- =====================================================
-- LEARNING MANAGEMENT TABLES
-- =====================================================

-- Learning paths for structured knowledge acquisition
CREATE TABLE learning_paths (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  difficulty_level TEXT DEFAULT 'beginner' CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
  estimated_duration_hours INTEGER,
  is_public BOOLEAN DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  prerequisites TEXT[],
  learning_outcomes TEXT[],
  progress_percentage INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('draft', 'active', 'completed', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Individual items within learning paths
CREATE TABLE learning_path_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  learning_path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
  bookmark_id UUID REFERENCES bookmarks(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  item_type TEXT DEFAULT 'bookmark' CHECK (item_type IN ('bookmark', 'note', 'quiz', 'assignment')),
  order_index INTEGER NOT NULL,
  is_required BOOLEAN DEFAULT true,
  estimated_duration_minutes INTEGER,
  completion_status TEXT DEFAULT 'pending' CHECK (completion_status IN ('pending', 'in_progress', 'completed', 'skipped')),
  completed_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- COLLABORATION TABLES
-- =====================================================

-- Collection collaborators for shared bookmark collections
CREATE TABLE collection_collaborators (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  collection_id UUID REFERENCES bookmark_collections(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'viewer' CHECK (role IN ('viewer', 'editor', 'admin')),
  invited_by UUID REFERENCES users(id),
  invited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  UNIQUE(collection_id, user_id)
);

-- Comments on bookmarks for collaboration
CREATE TABLE bookmark_comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bookmark_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES bookmark_comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_private BOOLEAN DEFAULT false,
  mention_users UUID[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- ANALYTICS AND TRACKING TABLES
-- =====================================================

-- User activity tracking for analytics
CREATE TABLE user_activities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  entity_type TEXT, -- 'bookmark', 'collection', 'learning_path', etc.
  entity_id UUID,
  metadata JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Search history for improving recommendations
CREATE TABLE search_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  results_count INTEGER,
  clicked_result_id UUID,
  search_type TEXT DEFAULT 'general' CHECK (search_type IN ('general', 'bookmark', 'collection', 'tag')),
  filters_applied JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_subscription_tier ON users(subscription_tier);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Bookmark indexes
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX idx_bookmarks_collection_id ON bookmarks(collection_id);
CREATE INDEX idx_bookmarks_created_at ON bookmarks(created_at DESC);
CREATE INDEX idx_bookmarks_updated_at ON bookmarks(updated_at DESC);
CREATE INDEX idx_bookmarks_read_status ON bookmarks(read_status);
CREATE INDEX idx_bookmarks_is_favorite ON bookmarks(is_favorite);
CREATE INDEX idx_bookmarks_is_archived ON bookmarks(is_archived);
CREATE INDEX idx_bookmarks_source_platform ON bookmarks(source_platform);
CREATE INDEX idx_bookmarks_tags ON bookmarks USING GIN(tags);
CREATE INDEX idx_bookmarks_url_hash ON bookmarks(MD5(url));

-- Full-text search indexes
CREATE INDEX idx_bookmarks_search ON bookmarks USING GIN(to_tsvector('english', title || ' ' || COALESCE(description, '') || ' ' || COALESCE(content, '')));
CREATE INDEX idx_bookmarks_title_search ON bookmarks USING GIN(to_tsvector('english', title));

-- Collection indexes
CREATE INDEX idx_bookmark_collections_user_id ON bookmark_collections(user_id);
CREATE INDEX idx_bookmark_collections_is_public ON bookmark_collections(is_public);
CREATE INDEX idx_bookmark_collections_created_at ON bookmark_collections(created_at DESC);

-- Analysis indexes
CREATE INDEX idx_bookmark_analysis_bookmark_id ON bookmark_analysis(bookmark_id);
CREATE INDEX idx_bookmark_analysis_type ON bookmark_analysis(analysis_type);
CREATE INDEX idx_bookmark_analysis_processed_at ON bookmark_analysis(processed_at DESC);

-- Learning path indexes
CREATE INDEX idx_learning_paths_user_id ON learning_paths(user_id);
CREATE INDEX idx_learning_paths_status ON learning_paths(status);
CREATE INDEX idx_learning_path_items_path_id ON learning_path_items(learning_path_id);
CREATE INDEX idx_learning_path_items_order ON learning_path_items(learning_path_id, order_index);

-- Activity indexes
CREATE INDEX idx_user_activities_user_id ON user_activities(user_id);
CREATE INDEX idx_user_activities_type ON user_activities(activity_type);
CREATE INDEX idx_user_activities_created_at ON user_activities(created_at DESC);

-- Search history indexes
CREATE INDEX idx_search_history_user_id ON search_history(user_id);
CREATE INDEX idx_search_history_created_at ON search_history(created_at DESC);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmark_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmark_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmark_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- User profiles policies
CREATE POLICY "Users can manage own profile" ON user_profiles
  FOR ALL USING (auth.uid() = user_id);

-- User preferences policies
CREATE POLICY "Users can manage own preferences" ON user_preferences
  FOR ALL USING (auth.uid() = user_id);

-- Bookmark collections policies
CREATE POLICY "Users can manage own collections" ON bookmark_collections
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view public collections" ON bookmark_collections
  FOR SELECT USING (is_public = true OR auth.uid() = user_id);

-- Bookmarks policies
CREATE POLICY "Users can manage own bookmarks" ON bookmarks
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view public bookmarks" ON bookmarks
  FOR SELECT USING (
    is_private = false AND (
      auth.uid() = user_id OR
      collection_id IN (
        SELECT id FROM bookmark_collections 
        WHERE is_public = true
      )
    )
  );

-- Bookmark analysis policies
CREATE POLICY "Users can view analysis of accessible bookmarks" ON bookmark_analysis
  FOR SELECT USING (
    bookmark_id IN (
      SELECT id FROM bookmarks 
      WHERE auth.uid() = user_id OR (
        is_private = false AND collection_id IN (
          SELECT id FROM bookmark_collections WHERE is_public = true
        )
      )
    )
  );

-- Learning paths policies
CREATE POLICY "Users can manage own learning paths" ON learning_paths
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view public learning paths" ON learning_paths
  FOR SELECT USING (is_public = true OR auth.uid() = user_id);

-- Learning path items policies
CREATE POLICY "Users can manage items in own learning paths" ON learning_path_items
  FOR ALL USING (
    learning_path_id IN (
      SELECT id FROM learning_paths WHERE auth.uid() = user_id
    )
  );

-- Collection collaborators policies
CREATE POLICY "Collection owners can manage collaborators" ON collection_collaborators
  FOR ALL USING (
    collection_id IN (
      SELECT id FROM bookmark_collections WHERE auth.uid() = user_id
    )
  );

CREATE POLICY "Users can view own collaborations" ON collection_collaborators
  FOR SELECT USING (auth.uid() = user_id);

-- Bookmark comments policies
CREATE POLICY "Users can manage own comments" ON bookmark_comments
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view comments on accessible bookmarks" ON bookmark_comments
  FOR SELECT USING (
    bookmark_id IN (
      SELECT id FROM bookmarks 
      WHERE auth.uid() = user_id OR (
        is_private = false AND collection_id IN (
          SELECT id FROM bookmark_collections WHERE is_public = true
        )
      )
    )
  );

-- User activities policies
CREATE POLICY "Users can view own activities" ON user_activities
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert activities" ON user_activities
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Search history policies
CREATE POLICY "Users can manage own search history" ON search_history
  FOR ALL USING (auth.uid() = user_id);

-- =====================================================
-- TRIGGERS FOR UPDATED_AT TIMESTAMPS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers to all tables with updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookmark_collections_updated_at BEFORE UPDATE ON bookmark_collections 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookmarks_updated_at BEFORE UPDATE ON bookmarks 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_paths_updated_at BEFORE UPDATE ON learning_paths 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_path_items_updated_at BEFORE UPDATE ON learning_path_items 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookmark_comments_updated_at BEFORE UPDATE ON bookmark_comments 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- FUNCTIONS FOR COMMON OPERATIONS
-- =====================================================

-- Function to get user bookmark statistics
CREATE OR REPLACE FUNCTION get_user_bookmark_stats(user_uuid UUID)
RETURNS TABLE(
  total_bookmarks BIGINT,
  favorite_bookmarks BIGINT,
  archived_bookmarks BIGINT,
  unread_bookmarks BIGINT,
  collections_count BIGINT,
  tags_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) as total_bookmarks,
    COUNT(*) FILTER (WHERE is_favorite = true) as favorite_bookmarks,
    COUNT(*) FILTER (WHERE is_archived = true) as archived_bookmarks,
    COUNT(*) FILTER (WHERE read_status = 'unread') as unread_bookmarks,
    (SELECT COUNT(DISTINCT collection_id) FROM bookmarks WHERE user_id = user_uuid AND collection_id IS NOT NULL) as collections_count,
    (SELECT COUNT(DISTINCT unnest(tags)) FROM bookmarks WHERE user_id = user_uuid) as tags_count
  FROM bookmarks 
  WHERE user_id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to search bookmarks with full-text search
CREATE OR REPLACE FUNCTION search_user_bookmarks(
  user_uuid UUID,
  search_query TEXT,
  limit_count INTEGER DEFAULT 50,
  offset_count INTEGER DEFAULT 0
)
RETURNS TABLE(
  id UUID,
  title TEXT,
  description TEXT,
  url TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  rank REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    b.id,
    b.title,
    b.description,
    b.url,
    b.created_at,
    ts_rank(to_tsvector('english', b.title || ' ' || COALESCE(b.description, '') || ' ' || COALESCE(b.content, '')), plainto_tsquery('english', search_query)) as rank
  FROM bookmarks b
  WHERE 
    b.user_id = user_uuid
    AND to_tsvector('english', b.title || ' ' || COALESCE(b.description, '') || ' ' || COALESCE(b.content, '')) @@ plainto_tsquery('english', search_query)
  ORDER BY rank DESC, b.created_at DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;