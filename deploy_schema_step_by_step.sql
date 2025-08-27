-- Brain Spark Enhanced - Step by Step Schema Deployment
-- Run this in your Supabase SQL Editor
-- This creates the core tables first, then adds enhancements

-- STEP 1: Create base tables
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
    content_type TEXT DEFAULT 'bookmark' CHECK (content_type IN ('bookmark', 'note', 'thought', 'idea', 'reminder', 'quote', 'tweet')),
    personal_metadata JSONB DEFAULT '{}',
    mood TEXT,
    priority TEXT CHECK (priority IN ('low', 'medium', 'high')),
    energy_level INTEGER CHECK (energy_level BETWEEN 1 AND 10),
    focus_score FLOAT CHECK (focus_score BETWEEN 0 AND 1),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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

-- STEP 2: Create enhanced feature tables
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

-- STEP 3: Enable RLS
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE smart_actionables ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_activities ENABLE ROW LEVEL SECURITY;

-- STEP 4: Create basic RLS policies
CREATE POLICY "Users can manage own bookmarks" ON bookmarks 
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own collections" ON collections 
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own learning streaks" ON learning_streaks 
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own smart actionables" ON smart_actionables 
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own daily activities" ON daily_activities 
FOR ALL USING (auth.uid() = user_id);

-- STEP 5: Create basic indexes
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_content_type ON bookmarks(content_type);
CREATE INDEX IF NOT EXISTS idx_learning_streaks_user ON learning_streaks(user_id);
CREATE INDEX IF NOT EXISTS idx_smart_actionables_user ON smart_actionables(user_id);

-- STEP 6: Success message
SELECT 'Brain Spark Enhanced Basic Schema Deployed Successfully!' as status;
