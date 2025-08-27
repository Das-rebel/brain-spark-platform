-- =====================================================
-- BRAIN SPARK ENHANCED SUPABASE SCHEMA
-- Project: srjirjaldpdvsafsuyves
-- =====================================================

-- First, create the core schema from the existing design
-- Copy from platforms/web/src/lib/database-schema.sql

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

-- =====================================================
-- ENHANCED BOOKMARKS SYSTEM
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

-- Main bookmarks table with enhanced personal content support
CREATE TABLE bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  collection_id UUID REFERENCES bookmark_collections(id) ON DELETE SET NULL,
  url TEXT,  -- Optional for personal content
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  excerpt TEXT,
  metadata JSONB DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  
  -- Enhanced for multi-platform content
  source_platform TEXT, -- 'twitter', 'github', 'reddit', 'medium', 'youtube', 'manual'
  platform_id TEXT,     -- Original post/content ID from source platform
  content_type TEXT DEFAULT 'bookmark' CHECK (content_type IN ('bookmark', 'note', 'thought', 'idea', 'reminder', 'quote', 'tweet')),
  
  -- Personal content metadata
  personal_metadata JSONB DEFAULT '{}', -- mood, priority, energy_level, focus_score, etc.
  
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
  analysis_type TEXT NOT NULL CHECK (analysis_type IN ('summary', 'sentiment', 'categories', 'keywords', 'topics', 'quality_score', 'mood', 'priority')),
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
-- ENHANCED LEARNING SYSTEM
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

-- Learning streaks and gamification
CREATE TABLE learning_streaks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity_date DATE DEFAULT CURRENT_DATE,
  total_learning_days INTEGER DEFAULT 0,
  streak_broken_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Daily learning activities
CREATE TABLE daily_activities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  activity_date DATE DEFAULT CURRENT_DATE,
  bookmarks_added INTEGER DEFAULT 0,
  content_read INTEGER DEFAULT 0,
  learning_paths_progress INTEGER DEFAULT 0,
  notes_created INTEGER DEFAULT 0,
  reading_time_minutes INTEGER DEFAULT 0,
  focus_score FLOAT DEFAULT 0.0,
  ai_interactions INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, activity_date)
);

-- =====================================================
-- SMART ACTIONS & AI FEATURES
-- =====================================================

-- AI-generated actionable suggestions
CREATE TABLE smart_actionables (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL CHECK (action_type IN ('create_learning_path', 'organize_collection', 'review_content', 'explore_topic', 'connect_ideas', 'optimize_workflow')),
  title TEXT NOT NULL,
  description TEXT,
  suggested_content_ids UUID[],  -- Related bookmark IDs
  ai_confidence FLOAT DEFAULT 0.0,
  priority_score FLOAT DEFAULT 0.5,
  is_completed BOOLEAN DEFAULT false,
  is_dismissed BOOLEAN DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '7 days'),
  ai_provider TEXT,
  ai_reasoning JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Semantic relationships between content
CREATE TABLE content_relationships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  source_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE,
  target_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN 
    ('inspired_by', 'relates_to', 'contradicts', 'expands_on', 'summarizes', 'implements', 'references')),
  strength FLOAT DEFAULT 1.0 CHECK (strength >= 0 AND strength <= 1),
  notes TEXT,
  ai_generated BOOLEAN DEFAULT false,
  ai_confidence FLOAT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(source_id, target_id, relationship_type)
);

-- User learning insights
CREATE TABLE learning_insights (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  insight_type TEXT NOT NULL CHECK (insight_type IN ('reading_pattern', 'topic_interest', 'learning_velocity', 'focus_time', 'knowledge_gap', 'productivity_peak')),
  title TEXT NOT NULL,
  description TEXT,
  data JSONB NOT NULL,
  confidence_score FLOAT DEFAULT 0.0,
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valid_until TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days')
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
-- ANALYTICS AND TRACKING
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
  search_type TEXT DEFAULT 'general' CHECK (search_type IN ('general', 'bookmark', 'collection', 'tag', 'semantic')),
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

-- Enhanced bookmark indexes
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX idx_bookmarks_collection_id ON bookmarks(collection_id);
CREATE INDEX idx_bookmarks_content_type ON bookmarks(content_type);
CREATE INDEX idx_bookmarks_user_content_type ON bookmarks(user_id, content_type);
CREATE INDEX idx_bookmarks_created_at ON bookmarks(created_at DESC);
CREATE INDEX idx_bookmarks_updated_at ON bookmarks(updated_at DESC);
CREATE INDEX idx_bookmarks_read_status ON bookmarks(read_status);
CREATE INDEX idx_bookmarks_is_favorite ON bookmarks(is_favorite);
CREATE INDEX idx_bookmarks_is_archived ON bookmarks(is_archived);
CREATE INDEX idx_bookmarks_source_platform ON bookmarks(source_platform);
CREATE INDEX idx_bookmarks_tags ON bookmarks USING GIN(tags);

-- Full-text search indexes
CREATE INDEX idx_bookmarks_search ON bookmarks USING GIN(to_tsvector('english', title || ' ' || COALESCE(description, '') || ' ' || COALESCE(content, '')));
CREATE INDEX idx_bookmarks_title_search ON bookmarks USING GIN(to_tsvector('english', title));

-- Learning system indexes
CREATE INDEX idx_learning_streaks_user_id ON learning_streaks(user_id);
CREATE INDEX idx_daily_activities_user_date ON daily_activities(user_id, activity_date DESC);
CREATE INDEX idx_learning_paths_user_id ON learning_paths(user_id);
CREATE INDEX idx_learning_paths_status ON learning_paths(status);
CREATE INDEX idx_learning_path_items_path_id ON learning_path_items(learning_path_id);
CREATE INDEX idx_learning_path_items_order ON learning_path_items(learning_path_id, order_index);

-- Smart actionables indexes
CREATE INDEX idx_smart_actionables_user_priority ON smart_actionables(user_id, priority_score DESC) 
  WHERE is_completed = false AND is_dismissed = false;
CREATE INDEX idx_smart_actionables_expires ON smart_actionables(expires_at) WHERE expires_at IS NOT NULL;

-- Content relationships indexes
CREATE INDEX idx_content_relationships_source ON content_relationships(source_id);
CREATE INDEX idx_content_relationships_target ON content_relationships(target_id);
CREATE INDEX idx_content_relationships_strength ON content_relationships(strength DESC);

-- Analysis and insights indexes
CREATE INDEX idx_bookmark_analysis_bookmark_id ON bookmark_analysis(bookmark_id);
CREATE INDEX idx_bookmark_analysis_type ON bookmark_analysis(analysis_type);
CREATE INDEX idx_bookmark_analysis_processed_at ON bookmark_analysis(processed_at DESC);
CREATE INDEX idx_learning_insights_user_type ON learning_insights(user_id, insight_type);
CREATE INDEX idx_learning_insights_valid_until ON learning_insights(valid_until) WHERE valid_until IS NOT NULL;

-- Activity and search indexes
CREATE INDEX idx_user_activities_user_id ON user_activities(user_id);
CREATE INDEX idx_user_activities_type ON user_activities(activity_type);
CREATE INDEX idx_user_activities_created_at ON user_activities(created_at DESC);
CREATE INDEX idx_search_history_user_id ON search_history(user_id);
CREATE INDEX idx_search_history_created_at ON search_history(created_at DESC);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmark_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmark_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE smart_actionables ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_insights ENABLE ROW LEVEL SECURITY;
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

-- Bookmark collections policies
CREATE POLICY "Users can manage own collections" ON bookmark_collections
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view public collections" ON bookmark_collections
  FOR SELECT USING (is_public = true OR auth.uid() = user_id);

-- Enhanced bookmarks policies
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

-- Learning system policies
CREATE POLICY "Users can manage own learning streaks" ON learning_streaks
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own daily activities" ON daily_activities
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own learning paths" ON learning_paths
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view public learning paths" ON learning_paths
  FOR SELECT USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "Users can manage items in own learning paths" ON learning_path_items
  FOR ALL USING (
    learning_path_id IN (
      SELECT id FROM learning_paths WHERE auth.uid() = user_id
    )
  );

-- Smart features policies
CREATE POLICY "Users can manage own smart actionables" ON smart_actionables
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own learning insights" ON learning_insights
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage content relationships for own content" ON content_relationships
  FOR ALL USING (
    source_id IN (SELECT id FROM bookmarks WHERE auth.uid() = user_id) OR
    target_id IN (SELECT id FROM bookmarks WHERE auth.uid() = user_id)
  );

-- Analysis policies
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

-- Collaboration policies
CREATE POLICY "Collection owners can manage collaborators" ON collection_collaborators
  FOR ALL USING (
    collection_id IN (
      SELECT id FROM bookmark_collections WHERE auth.uid() = user_id
    )
  );

CREATE POLICY "Users can view own collaborations" ON collection_collaborators
  FOR SELECT USING (auth.uid() = user_id);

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

-- Activity policies
CREATE POLICY "Users can view own activities" ON user_activities
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert activities" ON user_activities
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage own search history" ON search_history
  FOR ALL USING (auth.uid() = user_id);
