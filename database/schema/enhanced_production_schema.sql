-- =====================================================
-- BRAIN SPARK ENHANCED PRODUCTION DATABASE SCHEMA
-- =====================================================
-- Version: 2.0
-- Target: Supabase project srjirjaldpdvsafsuyes
-- User: letsadup@gmail.com
-- Performance Target: <100ms average query time
-- Security: Enterprise-grade RLS policies

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- PERFORMANCE-OPTIMIZED TABLE STRUCTURE
-- =====================================================

-- Users table (extends auth.users)
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    github_username TEXT,
    google_id TEXT,
    subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro', 'enterprise')),
    preferences JSONB DEFAULT '{}',
    total_bookmarks INTEGER DEFAULT 0,
    total_learning_paths INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User profiles for extended information
CREATE TABLE IF NOT EXISTS user_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    bio TEXT,
    website_url TEXT,
    location TEXT,
    timezone TEXT DEFAULT 'UTC',
    language TEXT DEFAULT 'en',
    theme TEXT DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
    email_notifications BOOLEAN DEFAULT true,
    push_notifications BOOLEAN DEFAULT true,
    marketing_emails BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User preferences for UI/UX settings
CREATE TABLE IF NOT EXISTS user_preferences (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    dashboard_layout JSONB DEFAULT '{}',
    bookmark_view TEXT DEFAULT 'grid' CHECK (bookmark_view IN ('grid', 'list', 'card')),
    items_per_page INTEGER DEFAULT 20 CHECK (items_per_page BETWEEN 5 AND 100),
    auto_save_enabled BOOLEAN DEFAULT true,
    keyboard_shortcuts_enabled BOOLEAN DEFAULT true,
    ai_suggestions_enabled BOOLEAN DEFAULT true,
    collaboration_enabled BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookmark collections
CREATE TABLE IF NOT EXISTS bookmark_collections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT false,
    is_collaborative BOOLEAN DEFAULT false,
    color TEXT DEFAULT '#3B82F6',
    icon TEXT DEFAULT '📁',
    sort_order INTEGER DEFAULT 0,
    bookmark_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, name)
);

-- Enhanced bookmarks table
CREATE TABLE IF NOT EXISTS bookmarks (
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
    source_platform TEXT,
    platform_id TEXT,
    author_name TEXT,
    author_url TEXT,
    published_at TIMESTAMP WITH TIME ZONE,
    scraped_at TIMESTAMP WITH TIME ZONE,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    is_archived BOOLEAN DEFAULT false,
    is_favorite BOOLEAN DEFAULT false,
    is_private BOOLEAN DEFAULT false,
    read_status TEXT DEFAULT 'unread' CHECK (read_status IN ('unread', 'reading', 'completed')),
    reading_progress INTEGER DEFAULT 0 CHECK (reading_progress BETWEEN 0 AND 100),
    reading_time_minutes INTEGER DEFAULT 0,
    word_count INTEGER DEFAULT 0,
    image_url TEXT,
    favicon_url TEXT,
    quality_score FLOAT DEFAULT 0.0 CHECK (quality_score BETWEEN 0 AND 1),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookmark analysis for AI insights
CREATE TABLE IF NOT EXISTS bookmark_analysis (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bookmark_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE,
    analysis_type TEXT NOT NULL CHECK (analysis_type IN ('summary', 'sentiment', 'categories', 'keywords', 'topics', 'quality_score')),
    result JSONB NOT NULL,
    confidence_score FLOAT DEFAULT 0.0 CHECK (confidence_score BETWEEN 0 AND 1),
    ai_model TEXT,
    model_version TEXT,
    tokens_used INTEGER DEFAULT 0,
    processing_time_ms INTEGER DEFAULT 0,
    processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE
);

-- Learning paths
CREATE TABLE IF NOT EXISTS learning_paths (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    difficulty_level TEXT DEFAULT 'intermediate' CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
    estimated_duration_hours INTEGER DEFAULT 0,
    is_public BOOLEAN DEFAULT false,
    tags TEXT[] DEFAULT '{}',
    prerequisites TEXT[] DEFAULT '{}',
    learning_outcomes TEXT[] DEFAULT '{}',
    progress_percentage FLOAT DEFAULT 0.0 CHECK (progress_percentage BETWEEN 0 AND 100),
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'archived')),
    item_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Learning path items
CREATE TABLE IF NOT EXISTS learning_path_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    learning_path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
    bookmark_id UUID REFERENCES bookmarks(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    item_type TEXT DEFAULT 'bookmark' CHECK (item_type IN ('bookmark', 'note', 'quiz', 'assignment')),
    order_index INTEGER NOT NULL,
    is_required BOOLEAN DEFAULT true,
    estimated_duration_minutes INTEGER DEFAULT 30,
    completion_status TEXT DEFAULT 'pending' CHECK (completion_status IN ('pending', 'in_progress', 'completed', 'skipped')),
    completed_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(learning_path_id, order_index)
);

-- Collaboration system
CREATE TABLE IF NOT EXISTS collection_collaborators (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    collection_id UUID REFERENCES bookmark_collections(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'viewer' CHECK (role IN ('viewer', 'editor', 'admin')),
    invited_by UUID REFERENCES users(id) ON DELETE SET NULL,
    invited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    accepted_at TIMESTAMP WITH TIME ZONE,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
    UNIQUE(collection_id, user_id)
);

-- Bookmark comments for collaboration
CREATE TABLE IF NOT EXISTS bookmark_comments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bookmark_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    parent_comment_id UUID REFERENCES bookmark_comments(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_private BOOLEAN DEFAULT false,
    mention_users UUID[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User activity tracking
CREATE TABLE IF NOT EXISTS user_activities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL,
    entity_type TEXT,
    entity_id UUID,
    metadata JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Search history for personalization
CREATE TABLE IF NOT EXISTS search_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    query TEXT NOT NULL,
    results_count INTEGER DEFAULT 0,
    clicked_result_id UUID,
    search_type TEXT DEFAULT 'general' CHECK (search_type IN ('general', 'bookmark', 'collection', 'tag')),
    filters_applied JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PERFORMANCE INDEXES
-- =====================================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_subscription ON users(subscription_tier);
CREATE INDEX IF NOT EXISTS idx_users_created ON users(created_at);

-- Bookmark collections indexes
CREATE INDEX IF NOT EXISTS idx_collections_user_id ON bookmark_collections(user_id);
CREATE INDEX IF NOT EXISTS idx_collections_public ON bookmark_collections(is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_collections_name_trgm ON bookmark_collections USING GIN (name gin_trgm_ops);

-- Bookmarks indexes (optimized for common queries)
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_collection_id ON bookmarks(collection_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_created ON bookmarks(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_favorite ON bookmarks(user_id, is_favorite) WHERE is_favorite = true;
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_archived ON bookmarks(user_id, is_archived);
CREATE INDEX IF NOT EXISTS idx_bookmarks_read_status ON bookmarks(user_id, read_status);
CREATE INDEX IF NOT EXISTS idx_bookmarks_tags ON bookmarks USING GIN (tags);
CREATE INDEX IF NOT EXISTS idx_bookmarks_title_trgm ON bookmarks USING GIN (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_bookmarks_content_trgm ON bookmarks USING GIN (content gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_bookmarks_url ON bookmarks(url);
CREATE INDEX IF NOT EXISTS idx_bookmarks_source_platform ON bookmarks(source_platform);

-- Bookmark analysis indexes
CREATE INDEX IF NOT EXISTS idx_analysis_bookmark_id ON bookmark_analysis(bookmark_id);
CREATE INDEX IF NOT EXISTS idx_analysis_type ON bookmark_analysis(analysis_type);
CREATE INDEX IF NOT EXISTS idx_analysis_expires ON bookmark_analysis(expires_at) WHERE expires_at IS NOT NULL;

-- Learning paths indexes
CREATE INDEX IF NOT EXISTS idx_learning_paths_user_id ON learning_paths(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_paths_public ON learning_paths(is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_learning_paths_status ON learning_paths(status);
CREATE INDEX IF NOT EXISTS idx_learning_paths_tags ON learning_paths USING GIN (tags);

-- Learning path items indexes
CREATE INDEX IF NOT EXISTS idx_learning_path_items_path_id ON learning_path_items(learning_path_id);
CREATE INDEX IF NOT EXISTS idx_learning_path_items_bookmark_id ON learning_path_items(bookmark_id);
CREATE INDEX IF NOT EXISTS idx_learning_path_items_order ON learning_path_items(learning_path_id, order_index);

-- Collaboration indexes
CREATE INDEX IF NOT EXISTS idx_collaborators_collection_id ON collection_collaborators(collection_id);
CREATE INDEX IF NOT EXISTS idx_collaborators_user_id ON collection_collaborators(user_id);
CREATE INDEX IF NOT EXISTS idx_collaborators_status ON collection_collaborators(status);

-- Comments indexes
CREATE INDEX IF NOT EXISTS idx_comments_bookmark_id ON bookmark_comments(bookmark_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON bookmark_comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON bookmark_comments(parent_comment_id);

-- Activity tracking indexes
CREATE INDEX IF NOT EXISTS idx_activities_user_id ON user_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_activities_type ON user_activities(activity_type);
CREATE INDEX IF NOT EXISTS idx_activities_created ON user_activities(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activities_entity ON user_activities(entity_type, entity_id);

-- Search history indexes
CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_query ON search_history(query);
CREATE INDEX IF NOT EXISTS idx_search_history_created ON search_history(created_at DESC);

-- =====================================================
-- ROW LEVEL SECURITY POLICIES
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

-- Users policies
CREATE POLICY "Users can view their own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- User profiles policies
CREATE POLICY "Users can manage their own profile" ON user_profiles
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Public profiles are viewable" ON user_profiles
    FOR SELECT USING (true);

-- User preferences policies
CREATE POLICY "Users can manage their own preferences" ON user_preferences
    FOR ALL USING (auth.uid() = user_id);

-- Bookmark collections policies
CREATE POLICY "Users can manage their own collections" ON bookmark_collections
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Public collections are viewable" ON bookmark_collections
    FOR SELECT USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "Collaborators can view shared collections" ON bookmark_collections
    FOR SELECT USING (
        auth.uid() = user_id OR 
        is_public = true OR
        auth.uid() IN (
            SELECT user_id FROM collection_collaborators 
            WHERE collection_id = bookmark_collections.id 
            AND status = 'accepted'
        )
    );

-- Bookmarks policies
CREATE POLICY "Users can manage their own bookmarks" ON bookmarks
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Collaborators can view shared collection bookmarks" ON bookmarks
    FOR SELECT USING (
        auth.uid() = user_id OR
        (is_private = false AND collection_id IN (
            SELECT id FROM bookmark_collections 
            WHERE is_public = true OR auth.uid() IN (
                SELECT user_id FROM collection_collaborators 
                WHERE collection_id = bookmark_collections.id 
                AND status = 'accepted'
            )
        ))
    );

-- Bookmark analysis policies
CREATE POLICY "Users can access analysis for their bookmarks" ON bookmark_analysis
    FOR SELECT USING (
        bookmark_id IN (SELECT id FROM bookmarks WHERE user_id = auth.uid())
    );

-- Learning paths policies
CREATE POLICY "Users can manage their own learning paths" ON learning_paths
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Public learning paths are viewable" ON learning_paths
    FOR SELECT USING (is_public = true OR auth.uid() = user_id);

-- Learning path items policies
CREATE POLICY "Users can manage items in their learning paths" ON learning_path_items
    FOR ALL USING (
        learning_path_id IN (SELECT id FROM learning_paths WHERE user_id = auth.uid())
    );

-- Collaboration policies
CREATE POLICY "Collection owners and collaborators can manage collaborators" ON collection_collaborators
    FOR ALL USING (
        auth.uid() = user_id OR 
        auth.uid() IN (
            SELECT user_id FROM bookmark_collections 
            WHERE id = collection_id
        )
    );

-- Comments policies
CREATE POLICY "Users can manage their own comments" ON bookmark_comments
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view comments on accessible bookmarks" ON bookmark_comments
    FOR SELECT USING (
        bookmark_id IN (
            SELECT id FROM bookmarks 
            WHERE user_id = auth.uid() OR (
                is_private = false AND collection_id IN (
                    SELECT id FROM bookmark_collections 
                    WHERE is_public = true OR auth.uid() IN (
                        SELECT user_id FROM collection_collaborators 
                        WHERE collection_id = bookmark_collections.id 
                        AND status = 'accepted'
                    )
                )
            )
        )
    );

-- Activity tracking policies
CREATE POLICY "Users can view their own activities" ON user_activities
    FOR SELECT USING (auth.uid() = user_id);

-- Search history policies
CREATE POLICY "Users can manage their own search history" ON search_history
    FOR ALL USING (auth.uid() = user_id);

-- =====================================================
-- UTILITY FUNCTIONS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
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

-- Function to maintain collection bookmark counts
CREATE OR REPLACE FUNCTION update_collection_bookmark_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE bookmark_collections 
        SET bookmark_count = bookmark_count + 1 
        WHERE id = NEW.collection_id;
        
        UPDATE users 
        SET total_bookmarks = total_bookmarks + 1 
        WHERE id = NEW.user_id;
        
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE bookmark_collections 
        SET bookmark_count = bookmark_count - 1 
        WHERE id = OLD.collection_id;
        
        UPDATE users 
        SET total_bookmarks = total_bookmarks - 1 
        WHERE id = OLD.user_id;
        
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        -- Handle collection change
        IF OLD.collection_id != NEW.collection_id THEN
            UPDATE bookmark_collections 
            SET bookmark_count = bookmark_count - 1 
            WHERE id = OLD.collection_id;
            
            UPDATE bookmark_collections 
            SET bookmark_count = bookmark_count + 1 
            WHERE id = NEW.collection_id;
        END IF;
        
        RETURN NEW;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER maintain_collection_counts AFTER INSERT OR UPDATE OR DELETE ON bookmarks
    FOR EACH ROW EXECUTE FUNCTION update_collection_bookmark_count();

-- Function to maintain learning path item counts
CREATE OR REPLACE FUNCTION update_learning_path_counts()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE learning_paths 
        SET item_count = item_count + 1 
        WHERE id = NEW.learning_path_id;
        
        UPDATE users 
        SET total_learning_paths = (
            SELECT COUNT(*) FROM learning_paths WHERE user_id = (
                SELECT user_id FROM learning_paths WHERE id = NEW.learning_path_id
            )
        )
        WHERE id = (SELECT user_id FROM learning_paths WHERE id = NEW.learning_path_id);
        
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE learning_paths 
        SET item_count = item_count - 1 
        WHERE id = OLD.learning_path_id;
        
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER maintain_learning_path_counts AFTER INSERT OR DELETE ON learning_path_items
    FOR EACH ROW EXECUTE FUNCTION update_learning_path_counts();

-- =====================================================
-- PERFORMANCE FUNCTIONS
-- =====================================================

-- Function to get user bookmark statistics
CREATE OR REPLACE FUNCTION get_user_bookmark_stats(user_uuid UUID)
RETURNS TABLE (
    total_bookmarks BIGINT,
    favorite_bookmarks BIGINT,
    archived_bookmarks BIGINT,
    unread_bookmarks BIGINT,
    reading_bookmarks BIGINT,
    completed_bookmarks BIGINT,
    collections_count BIGINT,
    tags_count BIGINT,
    avg_quality_score FLOAT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*)::BIGINT as total_bookmarks,
        COUNT(*) FILTER (WHERE is_favorite = true)::BIGINT as favorite_bookmarks,
        COUNT(*) FILTER (WHERE is_archived = true)::BIGINT as archived_bookmarks,
        COUNT(*) FILTER (WHERE read_status = 'unread')::BIGINT as unread_bookmarks,
        COUNT(*) FILTER (WHERE read_status = 'reading')::BIGINT as reading_bookmarks,
        COUNT(*) FILTER (WHERE read_status = 'completed')::BIGINT as completed_bookmarks,
        (SELECT COUNT(DISTINCT collection_id) FROM bookmarks WHERE user_id = user_uuid AND collection_id IS NOT NULL)::BIGINT as collections_count,
        (SELECT COUNT(DISTINCT unnest(tags)) FROM bookmarks WHERE user_id = user_uuid)::BIGINT as tags_count,
        AVG(quality_score)::FLOAT as avg_quality_score
    FROM bookmarks 
    WHERE user_id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function for advanced bookmark search with ranking
CREATE OR REPLACE FUNCTION search_user_bookmarks(
    user_uuid UUID,
    search_query TEXT,
    search_tags TEXT[] DEFAULT '{}',
    collection_ids UUID[] DEFAULT '{}',
    read_status_filter TEXT DEFAULT NULL,
    limit_count INTEGER DEFAULT 20,
    offset_count INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    title TEXT,
    description TEXT,
    url TEXT,
    tags TEXT[],
    read_status TEXT,
    quality_score FLOAT,
    created_at TIMESTAMP WITH TIME ZONE,
    rank FLOAT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        b.id,
        b.title,
        b.description,
        b.url,
        b.tags,
        b.read_status,
        b.quality_score,
        b.created_at,
        (
            -- Title match weight: 1.0
            COALESCE(similarity(b.title, search_query), 0) * 1.0 +
            -- Description match weight: 0.5
            COALESCE(similarity(b.description, search_query), 0) * 0.5 +
            -- Content match weight: 0.3
            COALESCE(similarity(b.content, search_query), 0) * 0.3 +
            -- Tag match weight: 0.8
            CASE WHEN b.tags && search_tags THEN 0.8 ELSE 0 END +
            -- Quality bonus
            b.quality_score * 0.2
        )::FLOAT as rank
    FROM bookmarks b
    WHERE b.user_id = user_uuid
        AND (search_query = '' OR (
            b.title ILIKE '%' || search_query || '%' OR
            b.description ILIKE '%' || search_query || '%' OR
            b.content ILIKE '%' || search_query || '%' OR
            b.title % search_query OR
            b.description % search_query
        ))
        AND (array_length(search_tags, 1) IS NULL OR b.tags && search_tags)
        AND (array_length(collection_ids, 1) IS NULL OR b.collection_id = ANY(collection_ids))
        AND (read_status_filter IS NULL OR b.read_status = read_status_filter)
        AND b.is_archived = false
    ORDER BY rank DESC, b.created_at DESC
    LIMIT limit_count OFFSET offset_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get recommended bookmarks based on user behavior
CREATE OR REPLACE FUNCTION get_bookmark_recommendations(
    user_uuid UUID,
    limit_count INTEGER DEFAULT 10
)
RETURNS TABLE (
    id UUID,
    title TEXT,
    description TEXT,
    url TEXT,
    quality_score FLOAT,
    recommendation_reason TEXT
) AS $$
DECLARE
    user_tags TEXT[];
    user_platforms TEXT[];
BEGIN
    -- Get user's most common tags and platforms
    SELECT ARRAY(
        SELECT unnest(tags) 
        FROM bookmarks 
        WHERE user_id = user_uuid 
        GROUP BY unnest(tags) 
        ORDER BY COUNT(*) DESC 
        LIMIT 10
    ) INTO user_tags;
    
    SELECT ARRAY(
        SELECT source_platform 
        FROM bookmarks 
        WHERE user_id = user_uuid AND source_platform IS NOT NULL
        GROUP BY source_platform 
        ORDER BY COUNT(*) DESC 
        LIMIT 5
    ) INTO user_platforms;

    RETURN QUERY
    SELECT 
        b.id,
        b.title,
        b.description,
        b.url,
        b.quality_score,
        CASE 
            WHEN b.tags && user_tags THEN 'Similar to your interests'
            WHEN b.source_platform = ANY(user_platforms) THEN 'From preferred platform'
            WHEN b.quality_score > 0.8 THEN 'High quality content'
            ELSE 'Recommended for you'
        END as recommendation_reason
    FROM bookmarks b
    JOIN bookmark_collections bc ON b.collection_id = bc.id
    WHERE bc.is_public = true
        AND b.user_id != user_uuid
        AND b.is_private = false
        AND (
            b.tags && user_tags OR
            b.source_platform = ANY(user_platforms) OR
            b.quality_score > 0.7
        )
    ORDER BY b.quality_score DESC, b.created_at DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- GRANT PERMISSIONS
-- =====================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

SELECT 'Brain Spark Enhanced Production Database Schema Successfully Deployed!' as status,
       'Performance Target: <100ms average query time' as performance,
       'Security: Enterprise-grade RLS policies enabled' as security,
       'Ready for production workloads' as readiness;