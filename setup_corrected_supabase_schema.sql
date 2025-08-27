-- Corrected Brain Spark Enhanced Schema
-- Run this in your Supabase SQL Editor
-- This creates ALL tables from scratch with proper column references

-- 1. Create base bookmarks table
CREATE TABLE IF NOT EXISTS bookmarks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    collection_id UUID,
    title TEXT NOT NULL,
    description TEXT,
    url TEXT,
    source_platform TEXT,
    platform_id TEXT,
    tags TEXT[],
    is_favorite BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    is_private BOOLEAN DEFAULT FALSE,
    read_status TEXT DEFAULT 'unread' CHECK (read_status IN ('unread', 'reading', 'completed')),
    image_url TEXT,
    favicon_url TEXT,
    reading_time_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Add enhanced columns to bookmarks table
ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS content_type TEXT DEFAULT 'bookmark' 
CHECK (content_type IN ('bookmark', 'note', 'thought', 'idea', 'reminder', 'quote', 'tweet'));

ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS personal_metadata JSONB DEFAULT '{}';
ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS mood TEXT;
ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS priority TEXT CHECK (priority IN ('low', 'medium', 'high'));
ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS energy_level INTEGER CHECK (energy_level BETWEEN 1 AND 10);
ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS focus_score FLOAT CHECK (focus_score BETWEEN 0 AND 1);

-- 3. Create collections table
CREATE TABLE IF NOT EXISTS collections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    color TEXT DEFAULT '#3B82F6',
    icon TEXT DEFAULT '📁',
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create bookmark_analysis table for AI insights
CREATE TABLE IF NOT EXISTS bookmark_analysis (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bookmark_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE,
    analysis_type TEXT NOT NULL CHECK (analysis_type IN ('sentiment', 'categories', 'keywords', 'summary', 'mood')),
    result JSONB NOT NULL,
    confidence_score FLOAT DEFAULT 0.0 CHECK (confidence_score BETWEEN 0 AND 1),
    provider TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Create learning_streaks table
CREATE TABLE IF NOT EXISTS learning_streaks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_activity_date DATE DEFAULT CURRENT_DATE,
    streak_type TEXT DEFAULT 'daily' CHECK (streak_type IN ('daily', 'weekly', 'monthly')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Create smart_actionables table
CREATE TABLE IF NOT EXISTS smart_actionables (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL CHECK (action_type IN 
        ('create_learning_path', 'organize_collection', 'review_content', 
         'explore_topic', 'connect_ideas', 'optimize_workflow')),
    title TEXT NOT NULL,
    description TEXT,
    priority FLOAT DEFAULT 0.5 CHECK (priority BETWEEN 0 AND 1),
    reasoning TEXT,
    suggested_content_ids UUID[],
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Create content_relationships table
CREATE TABLE IF NOT EXISTS content_relationships (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    source_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE,
    target_id UUID REFERENCES bookmarks(id) ON DELETE CASCADE,
    relationship_type TEXT NOT NULL CHECK (relationship_type IN
        ('inspired_by', 'relates_to', 'contradicts', 'expands_on', 'summarizes', 'implements')),
    notes TEXT,
    strength FLOAT DEFAULT 1.0 CHECK (strength BETWEEN 0 AND 1),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(source_id, target_id, relationship_type)
);

-- 8. Create daily_activities table
CREATE TABLE IF NOT EXISTS daily_activities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    activity_date DATE DEFAULT CURRENT_DATE,
    bookmarks_added INTEGER DEFAULT 0,
    reading_time_minutes INTEGER DEFAULT 0,
    focus_score FLOAT DEFAULT 0.0,
    mood TEXT,
    energy_level INTEGER CHECK (energy_level BETWEEN 1 AND 10),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, activity_date)
);

-- 9. Create learning_paths table
CREATE TABLE IF NOT EXISTS learning_paths (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    difficulty TEXT DEFAULT 'intermediate' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    estimated_duration_hours INTEGER DEFAULT 10,
    prerequisites TEXT[],
    outcomes TEXT[],
    progress_percentage FLOAT DEFAULT 0.0 CHECK (progress_percentage BETWEEN 0 AND 100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. Create learning_path_items table
CREATE TABLE IF NOT EXISTS learning_path_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    learning_path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    item_type TEXT NOT NULL CHECK (item_type IN ('bookmark', 'note', 'assignment', 'quiz')),
    content_id UUID REFERENCES bookmarks(id) ON DELETE SET NULL,
    order_index INTEGER NOT NULL,
    estimated_duration_minutes INTEGER DEFAULT 30,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. Create users profile table
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 12. Create optimized views for mobile sync
CREATE OR REPLACE VIEW mobile_bookmarks AS 
SELECT 
    id, user_id, collection_id, title, description, url, source_platform, 
    platform_id, tags, content_type, is_favorite, is_archived, read_status,
    image_url, favicon_url, reading_time_minutes, created_at, updated_at,
    personal_metadata, mood, priority, energy_level, focus_score
FROM bookmarks
WHERE is_private = false OR user_id = auth.uid();

-- 13. Create bookmark insights view
CREATE OR REPLACE VIEW bookmark_insights AS 
SELECT 
    b.id as bookmark_id,
    b.title,
    b.content_type,
    b.mood,
    b.priority,
    b.focus_score,
    jsonb_build_object(
        'sentiment', (SELECT result FROM bookmark_analysis WHERE bookmark_id = b.id AND analysis_type = 'sentiment' LIMIT 1),
        'categories', (SELECT result FROM bookmark_analysis WHERE bookmark_id = b.id AND analysis_type = 'categories' LIMIT 1),
        'keywords', (SELECT result FROM bookmark_analysis WHERE bookmark_id = b.id AND analysis_type = 'keywords' LIMIT 1)
    ) as ai_insights
FROM bookmarks b;

-- 14. Enable Row Level Security on all tables
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmark_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE smart_actionables ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_path_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- 15. Create RLS policies (CORRECTED - no is_public references)
-- Bookmarks policies
CREATE POLICY "Users can manage own bookmarks" ON bookmarks 
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view public bookmarks" ON bookmarks 
FOR SELECT USING (is_private = false OR auth.uid() = user_id);

-- Collections policies
CREATE POLICY "Users can manage own collections" ON collections 
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view public collections" ON collections 
FOR SELECT USING (is_public = true OR auth.uid() = user_id);

-- Bookmark analysis policies
CREATE POLICY "Users can manage own bookmark analysis" ON bookmark_analysis 
FOR ALL USING (auth.uid() IN (SELECT user_id FROM bookmarks WHERE id = bookmark_id));

-- Learning streaks policies
CREATE POLICY "Users can manage own learning streaks" ON learning_streaks 
FOR ALL USING (auth.uid() = user_id);

-- Smart actionables policies
CREATE POLICY "Users can manage own smart actionables" ON smart_actionables 
FOR ALL USING (auth.uid() = user_id);

-- Content relationships policies
CREATE POLICY "Users can manage own content relationships" ON content_relationships 
FOR ALL USING (auth.uid() IN (SELECT user_id FROM bookmarks WHERE id = source_id OR id = target_id));

-- Daily activities policies
CREATE POLICY "Users can manage own daily activities" ON daily_activities 
FOR ALL USING (auth.uid() = user_id);

-- Learning paths policies
CREATE POLICY "Users can manage own learning paths" ON learning_paths 
FOR ALL USING (auth.uid() = user_id);

-- Learning path items policies
CREATE POLICY "Users can manage own learning path items" ON learning_path_items 
FOR ALL USING (auth.uid() IN (SELECT user_id FROM learning_paths WHERE id = learning_path_id));

-- User profiles policies
CREATE POLICY "Users can manage own profile" ON user_profiles 
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view public profiles" ON user_profiles 
FOR SELECT USING (true);

-- 16. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_collection_id ON bookmarks(collection_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_content_type ON bookmarks(content_type);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_content_type ON bookmarks(user_id, content_type);
CREATE INDEX IF NOT EXISTS idx_bookmarks_created_at ON bookmarks(created_at);

CREATE INDEX IF NOT EXISTS idx_collections_user_id ON collections(user_id);
CREATE INDEX IF NOT EXISTS idx_collections_name ON collections(name);

CREATE INDEX IF NOT EXISTS idx_bookmark_analysis_bookmark_id ON bookmark_analysis(bookmark_id);
CREATE INDEX IF NOT EXISTS idx_bookmark_analysis_type ON bookmark_analysis(analysis_type);

CREATE INDEX IF NOT EXISTS idx_learning_streaks_user ON learning_streaks(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_streaks_last_activity ON learning_streaks(last_activity_date);

CREATE INDEX IF NOT EXISTS idx_smart_actionables_user ON smart_actionables(user_id);
CREATE INDEX IF NOT EXISTS idx_smart_actionables_priority ON smart_actionables(priority);

CREATE INDEX IF NOT EXISTS idx_content_relationships_source ON content_relationships(source_id);
CREATE INDEX IF NOT EXISTS idx_content_relationships_target ON content_relationships(target_id);

CREATE INDEX IF NOT EXISTS idx_daily_activities_user_date ON daily_activities(user_id, activity_date);

CREATE INDEX IF NOT EXISTS idx_learning_paths_user ON learning_paths(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_paths_active ON learning_paths(is_active);

CREATE INDEX IF NOT EXISTS idx_learning_path_items_path ON learning_path_items(learning_path_id);
CREATE INDEX IF NOT EXISTS idx_learning_path_items_order ON learning_path_items(learning_path_id, order_index);

CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON user_profiles(username);

-- 17. Create triggers for automatic updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_bookmarks_updated_at BEFORE UPDATE ON bookmarks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_streaks_updated_at BEFORE UPDATE ON learning_streaks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_smart_actionables_updated_at BEFORE UPDATE ON smart_actionables
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_paths_updated_at BEFORE UPDATE ON learning_paths
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 18. Create function to update learning streak
CREATE OR REPLACE FUNCTION update_learning_streak(user_uuid UUID)
RETURNS VOID AS $$
DECLARE
    current_date_val DATE := CURRENT_DATE;
    last_activity DATE;
    current_streak_val INTEGER;
    longest_streak_val INTEGER;
BEGIN
    -- Get current streak info
    SELECT last_activity_date, current_streak, longest_streak 
    INTO last_activity, current_streak_val, longest_streak_val
    FROM learning_streaks 
    WHERE user_id = user_uuid;
    
    -- If no streak record exists, create one
    IF last_activity IS NULL THEN
        INSERT INTO learning_streaks (user_id, current_streak, longest_streak, last_activity_date)
        VALUES (user_uuid, 1, 1, current_date_val);
        RETURN;
    END IF;
    
    -- Check if activity is consecutive
    IF last_activity = current_date_val - INTERVAL '1 day' THEN
        -- Consecutive day, increment streak
        current_streak_val := current_streak_val + 1;
        longest_streak_val := GREATEST(current_streak_val, longest_streak_val);
    ELSIF last_activity = current_date_val THEN
        -- Already updated today, do nothing
        RETURN;
    ELSE
        -- Break in streak, reset to 1
        current_streak_val := 1;
    END IF;
    
    -- Update streak record
    UPDATE learning_streaks 
    SET current_streak = current_streak_val,
        longest_streak = longest_streak_val,
        last_activity_date = current_date_val,
        updated_at = NOW()
    WHERE user_id = user_uuid;
END;
$$ LANGUAGE plpgsql;

-- 19. Create function to generate smart actionables
CREATE OR REPLACE FUNCTION generate_smart_actionables(user_uuid UUID)
RETURNS VOID AS $$
DECLARE
    unorganized_count INTEGER;
    recent_bookmarks_count INTEGER;
    low_focus_count INTEGER;
BEGIN
    -- Count unorganized bookmarks
    SELECT COUNT(*) INTO unorganized_count
    FROM bookmarks 
    WHERE user_id = user_uuid AND collection_id IS NULL;
    
    -- Count recent bookmarks
    SELECT COUNT(*) INTO recent_bookmarks_count
    FROM bookmarks 
    WHERE user_id = user_uuid AND created_at >= CURRENT_DATE - INTERVAL '7 days';
    
    -- Count low focus content
    SELECT COUNT(*) INTO low_focus_count
    FROM bookmarks 
    WHERE user_id = user_uuid AND focus_score < 0.5;
    
    -- Generate actionables based on patterns
    IF unorganized_count > 5 THEN
        INSERT INTO smart_actionables (user_id, action_type, title, description, priority, reasoning)
        VALUES (user_uuid, 'organize_collection', 'Organize Unorganized Content', 
                'You have ' || unorganized_count || ' bookmarks without collections. Consider organizing them.', 
                0.8, 'High number of unorganized items detected');
    END IF;
    
    IF recent_bookmarks_count > 10 THEN
        INSERT INTO smart_actionables (user_id, action_type, title, description, priority, reasoning)
        VALUES (user_uuid, 'review_content', 'Review Recent Additions', 
                'You''ve added ' || recent_bookmarks_count || ' bookmarks this week. Consider reviewing them.', 
                0.6, 'High volume of recent content detected');
    END IF;
    
    IF low_focus_count > 3 THEN
        INSERT INTO smart_actionables (user_id, action_type, title, description, priority, reasoning)
        VALUES (user_uuid, 'optimize_workflow', 'Improve Focus Quality', 
                'You have ' || low_focus_count || ' items with low focus scores. Consider improving content quality.', 
                0.7, 'Low focus content detected');
    END IF;
END;
$$ LANGUAGE plpgsql;

-- 20. Create function to track daily activity
CREATE OR REPLACE FUNCTION track_daily_activity(user_uuid UUID)
RETURNS VOID AS $$
DECLARE
    today_bookmarks INTEGER;
    today_reading_time INTEGER;
    avg_focus_score FLOAT;
BEGIN
    -- Count bookmarks added today
    SELECT COUNT(*) INTO today_bookmarks
    FROM bookmarks 
    WHERE user_id = user_uuid AND DATE(created_at) = CURRENT_DATE;
    
    -- Calculate reading time for today
    SELECT COALESCE(SUM(reading_time_minutes), 0) INTO today_reading_time
    FROM bookmarks 
    WHERE user_id = user_uuid AND DATE(created_at) = CURRENT_DATE;
    
    -- Calculate average focus score for today
    SELECT COALESCE(AVG(focus_score), 0.0) INTO avg_focus_score
    FROM bookmarks 
    WHERE user_id = user_uuid AND DATE(created_at) = CURRENT_DATE;
    
    -- Insert or update daily activity
    INSERT INTO daily_activities (user_id, activity_date, bookmarks_added, reading_time_minutes, focus_score)
    VALUES (user_uuid, CURRENT_DATE, today_bookmarks, today_reading_time, avg_focus_score)
    ON CONFLICT (user_id, activity_date) 
    DO UPDATE SET 
        bookmarks_added = EXCLUDED.bookmarks_added,
        reading_time_minutes = EXCLUDED.reading_time_minutes,
        focus_score = EXCLUDED.focus_score,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- 21. Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- 22. Success message
SELECT 'Brain Spark Enhanced Complete Schema Successfully Deployed!' as status;
