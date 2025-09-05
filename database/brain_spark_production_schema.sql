-- Brain Spark Production Database Schema
-- Supabase Project: srjirjaldpdvsafsuyes
-- User: letsadup@gmail.com

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- USERS TABLE
-- ============================================================================

CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  bio TEXT,
  timezone TEXT DEFAULT 'UTC',
  language TEXT DEFAULT 'en',
  preferences JSONB DEFAULT '{}',
  email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for email lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);

-- ============================================================================
-- BOOKMARKS TABLE
-- ============================================================================

CREATE TABLE bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  content TEXT, -- Full article content if extracted
  platform TEXT, -- twitter, github, linkedin, youtube, etc.
  platform_id TEXT, -- Original platform ID
  tags TEXT[],
  categories TEXT[],
  is_favorite BOOLEAN DEFAULT FALSE,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  priority INTEGER DEFAULT 0, -- 0=normal, 1=high, 2=urgent
  metadata JSONB DEFAULT '{}', -- Platform-specific metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for bookmarks
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX idx_bookmarks_platform ON bookmarks(platform);
CREATE INDEX idx_bookmarks_created_at ON bookmarks(created_at);
CREATE INDEX idx_bookmarks_is_favorite ON bookmarks(is_favorite) WHERE is_favorite = TRUE;
CREATE INDEX idx_bookmarks_tags ON bookmarks USING GIN(tags);
CREATE INDEX idx_bookmarks_categories ON bookmarks USING GIN(categories);
CREATE INDEX idx_bookmarks_user_platform ON bookmarks(user_id, platform);
CREATE INDEX idx_bookmarks_user_favorites ON bookmarks(user_id, is_favorite) WHERE is_favorite = TRUE;

-- ============================================================================
-- LEARNING PATHS TABLE
-- ============================================================================

CREATE TABLE learning_paths (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  estimated_duration INTEGER, -- in minutes
  tags TEXT[],
  categories TEXT[],
  total_milestones INTEGER DEFAULT 0,
  completed_milestones INTEGER DEFAULT 0,
  is_public BOOLEAN DEFAULT FALSE,
  is_featured BOOLEAN DEFAULT FALSE,
  trending_score INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for learning paths
CREATE INDEX idx_learning_paths_user_id ON learning_paths(user_id);
CREATE INDEX idx_learning_paths_is_public ON learning_paths(is_public);
CREATE INDEX idx_learning_paths_is_featured ON learning_paths(is_featured);
CREATE INDEX idx_learning_paths_difficulty ON learning_paths(difficulty);
CREATE INDEX idx_learning_paths_tags ON learning_paths USING GIN(tags);
CREATE INDEX idx_learning_paths_categories ON learning_paths USING GIN(categories);

-- ============================================================================
-- LEARNING PATH MILESTONES
-- ============================================================================

CREATE TABLE learning_path_milestones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  learning_path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL,
  estimated_duration INTEGER, -- in minutes
  resource_url TEXT,
  resource_type TEXT, -- article, video, exercise, etc.
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for milestones
CREATE INDEX idx_milestones_learning_path_id ON learning_path_milestones(learning_path_id);
CREATE INDEX idx_milestones_order_index ON learning_path_milestones(learning_path_id, order_index);
CREATE INDEX idx_milestones_is_completed ON learning_path_milestones(is_completed);

-- ============================================================================
-- ACTIONABLES/TASKS TABLE
-- ============================================================================

CREATE TABLE actionables (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled', 'deferred')),
  estimated_time INTEGER, -- in minutes
  actual_time INTEGER, -- in minutes
  due_date TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  tags TEXT[],
  dependencies UUID[], -- Array of actionable IDs this depends on
  parent_id UUID REFERENCES actionables(id) ON DELETE CASCADE, -- For subtasks
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for actionables
CREATE INDEX idx_actionables_user_id ON actionables(user_id);
CREATE INDEX idx_actionables_status ON actionables(status);
CREATE INDEX idx_actionables_priority ON actionables(priority);
CREATE INDEX idx_actionables_due_date ON actionables(due_date);
CREATE INDEX idx_actionables_parent_id ON actionables(parent_id);
CREATE INDEX idx_actionables_tags ON actionables USING GIN(tags);
CREATE INDEX idx_actionables_dependencies ON actionables USING GIN(dependencies);
CREATE INDEX idx_actionables_user_status ON actionables(user_id, status);

-- ============================================================================
-- COLLECTIONS TABLE
-- ============================================================================

CREATE TABLE collections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  color TEXT,
  icon TEXT,
  is_smart BOOLEAN DEFAULT FALSE, -- Smart collection with rules
  rules JSONB DEFAULT '{}', -- Rules for smart collections
  bookmark_count INTEGER DEFAULT 0,
  is_public BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for collections
CREATE INDEX idx_collections_user_id ON collections(user_id);
CREATE INDEX idx_collections_is_smart ON collections(is_smart);
CREATE INDEX idx_collections_is_public ON collections(is_public);

-- ============================================================================
-- BOOKMARK-COLLECTION RELATIONSHIP
-- ============================================================================

CREATE TABLE bookmark_collections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bookmark_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE,
  collection_id UUID REFERENCES collections(id) ON DELETE CASCADE,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(bookmark_id, collection_id)
);

-- Create indexes for bookmark collections
CREATE INDEX idx_bookmark_collections_bookmark_id ON bookmark_collections(bookmark_id);
CREATE INDEX idx_bookmark_collections_collection_id ON bookmark_collections(collection_id);

-- ============================================================================
-- ANALYTICS TABLES
-- ============================================================================

CREATE TABLE user_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  session_end TIMESTAMP WITH TIME ZONE,
  device_info JSONB DEFAULT '{}',
  app_version TEXT,
  platform TEXT
);

CREATE TABLE user_analytics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  event_data JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for analytics
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_session_start ON user_sessions(session_start);
CREATE INDEX idx_user_analytics_user_id ON user_analytics(user_id);
CREATE INDEX idx_user_analytics_event_type ON user_analytics(event_type);
CREATE INDEX idx_user_analytics_created_at ON user_analytics(created_at);

-- ============================================================================
-- SOCIAL FEATURES TABLES
-- ============================================================================

CREATE TABLE user_follows (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  follower_id UUID REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id)
);

CREATE TABLE learning_path_shares (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  learning_path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
  shared_by UUID REFERENCES users(id) ON DELETE CASCADE,
  shared_with UUID REFERENCES users(id) ON DELETE CASCADE,
  permissions TEXT DEFAULT 'read' CHECK (permissions IN ('read', 'edit')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(learning_path_id, shared_with)
);

-- Create indexes for social features
CREATE INDEX idx_user_follows_follower_id ON user_follows(follower_id);
CREATE INDEX idx_user_follows_following_id ON user_follows(following_id);
CREATE INDEX idx_learning_path_shares_learning_path_id ON learning_path_shares(learning_path_id);
CREATE INDEX idx_learning_path_shares_shared_with ON learning_path_shares(shared_with);

-- ============================================================================
-- SEARCH AND RECOMMENDATIONS
-- ============================================================================

CREATE TABLE search_queries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  filters JSONB DEFAULT '{}',
  result_count INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE recommendations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  recommendation_type TEXT NOT NULL, -- bookmark, learning_path, actionable
  recommended_id UUID NOT NULL, -- ID of the recommended item
  score DECIMAL(3,2), -- Recommendation score 0.00-1.00
  reason TEXT,
  is_viewed BOOLEAN DEFAULT FALSE,
  is_clicked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for search and recommendations
CREATE INDEX idx_search_queries_user_id ON search_queries(user_id);
CREATE INDEX idx_search_queries_created_at ON search_queries(created_at);
CREATE INDEX idx_recommendations_user_id ON recommendations(user_id);
CREATE INDEX idx_recommendations_type ON recommendations(recommendation_type);
CREATE INDEX idx_recommendations_score ON recommendations(score DESC);

-- ============================================================================
-- FULL-TEXT SEARCH SETUP
-- ============================================================================

-- Create full-text search indexes
CREATE INDEX idx_bookmarks_fulltext ON bookmarks USING GIN(to_tsvector('english', title || ' ' || coalesce(description, '') || ' ' || coalesce(content, '')));
CREATE INDEX idx_learning_paths_fulltext ON learning_paths USING GIN(to_tsvector('english', title || ' ' || coalesce(description, '')));
CREATE INDEX idx_actionables_fulltext ON actionables USING GIN(to_tsvector('english', title || ' ' || coalesce(description, '')));

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE actionables ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmark_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Bookmarks policies
CREATE POLICY "Users can view their own bookmarks" ON bookmarks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own bookmarks" ON bookmarks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bookmarks" ON bookmarks
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own bookmarks" ON bookmarks
  FOR DELETE USING (auth.uid() = user_id);

-- Learning paths policies
CREATE POLICY "Users can view their own learning paths" ON learning_paths
  FOR SELECT USING (auth.uid() = user_id OR is_public = TRUE);

CREATE POLICY "Users can view shared learning paths" ON learning_paths
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM learning_path_shares
      WHERE learning_path_id = learning_paths.id
      AND shared_with = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own learning paths" ON learning_paths
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own learning paths" ON learning_paths
  FOR UPDATE USING (auth.uid() = user_id);

-- Actionables policies
CREATE POLICY "Users can view their own actionables" ON actionables
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own actionables" ON actionables
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own actionables" ON actionables
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own actionables" ON actionables
  FOR DELETE USING (auth.uid() = user_id);

-- Collections policies
CREATE POLICY "Users can view their own collections" ON collections
  FOR SELECT USING (auth.uid() = user_id OR is_public = TRUE);

CREATE POLICY "Users can insert their own collections" ON collections
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own collections" ON collections
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookmarks_updated_at BEFORE UPDATE ON bookmarks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_paths_updated_at BEFORE UPDATE ON learning_paths
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_actionables_updated_at BEFORE UPDATE ON actionables
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update bookmark count in collections
CREATE OR REPLACE FUNCTION update_collection_bookmark_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE collections
        SET bookmark_count = bookmark_count + 1
        WHERE id = NEW.collection_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE collections
        SET bookmark_count = bookmark_count - 1
        WHERE id = OLD.collection_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_collection_count_on_bookmark_change
    AFTER INSERT OR DELETE ON bookmark_collections
    FOR EACH ROW EXECUTE FUNCTION update_collection_bookmark_count();

-- ============================================================================
-- INITIAL DATA SEEDING
-- ============================================================================

-- Insert the primary user (letsadup@gmail.com)
INSERT INTO users (email, name, preferences) VALUES
('letsadup@gmail.com', 'Subhajit Lodein', '{"theme": "dark", "language": "en"}')
ON CONFLICT (email) DO NOTHING;

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View for user's bookmark statistics
CREATE VIEW user_bookmark_stats AS
SELECT
    b.user_id,
    COUNT(*) as total_bookmarks,
    COUNT(*) FILTER (WHERE b.is_favorite = TRUE) as favorite_bookmarks,
    COUNT(*) FILTER (WHERE b.is_read = TRUE) as read_bookmarks,
    COUNT(DISTINCT b.platform) as platforms_used,
    array_agg(DISTINCT b.platform) as platforms
FROM bookmarks b
GROUP BY b.user_id;

-- View for learning path progress
CREATE VIEW learning_path_progress AS
SELECT
    lp.id,
    lp.user_id,
    lp.title,
    lp.total_milestones,
    lp.completed_milestones,
    ROUND((lp.completed_milestones::decimal / NULLIF(lp.total_milestones, 0)) * 100, 2) as completion_percentage,
    lp.created_at,
    lp.updated_at
FROM learning_paths lp;

-- ============================================================================
-- PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Create partial indexes for better performance
CREATE INDEX idx_bookmarks_unread ON bookmarks(user_id, created_at) WHERE is_read = FALSE;
CREATE INDEX idx_actionables_pending ON actionables(user_id, created_at) WHERE status = 'pending';
CREATE INDEX idx_actionables_due_soon ON actionables(user_id, due_date) WHERE due_date IS NOT NULL AND due_date > NOW() AND due_date < NOW() + INTERVAL '7 days';

-- Analyze tables for query optimization
ANALYZE users;
ANALYZE bookmarks;
ANALYZE learning_paths;
ANALYZE actionables;
ANALYZE collections;

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE users IS 'User profiles and authentication data';
COMMENT ON TABLE bookmarks IS 'User bookmarks with platform categorization and metadata';
COMMENT ON TABLE learning_paths IS 'Learning paths with milestone tracking';
COMMENT ON TABLE learning_path_milestones IS 'Individual milestones within learning paths';
COMMENT ON TABLE actionables IS 'Tasks and actionables with priority and status tracking';
COMMENT ON TABLE collections IS 'Bookmark collections and smart collections';
COMMENT ON TABLE bookmark_collections IS 'Many-to-many relationship between bookmarks and collections';
COMMENT ON TABLE user_sessions IS 'User session tracking for analytics';
COMMENT ON TABLE user_analytics IS 'User behavior analytics events';
COMMENT ON TABLE user_follows IS 'Social following relationships';
COMMENT ON TABLE learning_path_shares IS 'Learning path sharing permissions';
COMMENT ON TABLE search_queries IS 'Search query history for analytics';
COMMENT ON TABLE recommendations IS 'AI-powered recommendations for users';

-- ============================================================================
-- SCHEMA VERSION AND MIGRATION TRACKING
-- ============================================================================

CREATE TABLE schema_migrations (
  version TEXT PRIMARY KEY,
  description TEXT,
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO schema_migrations (version, description) VALUES
('1.0.0', 'Initial Brain Spark production schema with full feature set');
