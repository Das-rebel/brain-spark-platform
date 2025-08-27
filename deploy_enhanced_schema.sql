-- 🧠✨ Brain Spark Enhanced Schema Deployment
-- This script deploys the enhanced features for learning streaks, smart actions, and personal content

-- =====================================================
-- ENHANCED BOOKMARKS TABLE (PERSONAL CONTENT SUPPORT)
-- =====================================================

-- Extend existing bookmarks table for personal content
ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS content_type TEXT DEFAULT 'bookmark' 
  CHECK (content_type IN ('bookmark', 'note', 'thought', 'idea', 'reminder', 'quote', 'tweet'));

ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS personal_metadata JSONB DEFAULT '{}';

-- =====================================================
-- LEARNING SYSTEM TABLES
-- =====================================================

-- Learning streaks and gamification
CREATE TABLE IF NOT EXISTS learning_streaks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity_date DATE DEFAULT CURRENT_DATE,
  total_learning_days INTEGER DEFAULT 0,
  streak_broken_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily learning activities
CREATE TABLE IF NOT EXISTS daily_activities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_date DATE DEFAULT CURRENT_DATE,
  bookmarks_added INTEGER DEFAULT 0,
  content_read INTEGER DEFAULT 0,
  learning_paths_progress INTEGER DEFAULT 0,
  notes_created INTEGER DEFAULT 0,
  reading_time_minutes INTEGER DEFAULT 0,
  focus_score FLOAT DEFAULT 0.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, activity_date)
);

-- =====================================================
-- SMART ACTIONS & AI SUGGESTIONS
-- =====================================================

-- AI-generated actionable suggestions
CREATE TABLE IF NOT EXISTS smart_actionables (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL CHECK (action_type IN ('create_learning_path', 'organize_collection', 'review_content', 'explore_topic', 'connect_ideas')),
  title TEXT NOT NULL,
  description TEXT,
  suggested_content_ids UUID[],
  ai_confidence FLOAT DEFAULT 0.0,
  priority_score FLOAT DEFAULT 0.5,
  is_completed BOOLEAN DEFAULT false,
  is_dismissed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- ROW LEVEL SECURITY POLICIES
-- =====================================================

-- Learning streaks RLS
ALTER TABLE learning_streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own learning streaks" ON learning_streaks
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own learning streaks" ON learning_streaks
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own learning streaks" ON learning_streaks
  FOR UPDATE USING (auth.uid() = user_id);

-- Daily activities RLS
ALTER TABLE daily_activities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own daily activities" ON daily_activities
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own daily activities" ON daily_activities
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own daily activities" ON daily_activities
  FOR UPDATE USING (auth.uid() = user_id);

-- Smart actionables RLS
ALTER TABLE smart_actionables ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own smart actionables" ON smart_actionables
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own smart actionables" ON smart_actionables
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own smart actionables" ON smart_actionables
  FOR UPDATE USING (auth.uid() = user_id);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_learning_streaks_user_id ON learning_streaks(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_activities_user_id_date ON daily_activities(user_id, activity_date);
CREATE INDEX IF NOT EXISTS idx_smart_actionables_user_id ON smart_actionables(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_content_type ON bookmarks(content_type);

-- =====================================================
-- FUNCTIONS FOR AUTOMATION
-- =====================================================

-- Function to update learning streak
CREATE OR REPLACE FUNCTION update_learning_streak(user_uuid UUID)
RETURNS VOID AS $$
BEGIN
  INSERT INTO learning_streaks (user_id, current_streak, longest_streak, total_learning_days)
  VALUES (user_uuid, 1, 1, 1)
  ON CONFLICT (user_id) DO UPDATE SET
    current_streak = learning_streaks.current_streak + 1,
    longest_streak = GREATEST(learning_streaks.current_streak + 1, learning_streaks.longest_streak),
    total_learning_days = learning_streaks.total_learning_days + 1,
    last_activity_date = CURRENT_DATE,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to record daily activity
CREATE OR REPLACE FUNCTION record_daily_activity(
  user_uuid UUID,
  bookmarks_added INTEGER DEFAULT 0,
  content_read INTEGER DEFAULT 0,
  reading_time_minutes INTEGER DEFAULT 0
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO daily_activities (user_id, bookmarks_added, content_read, reading_time_minutes)
  VALUES (user_uuid, bookmarks_added, content_read, reading_time_minutes)
  ON CONFLICT (user_id, activity_date) DO UPDATE SET
    bookmarks_added = daily_activities.bookmarks_added + EXCLUDED.bookmarks_added,
    content_read = daily_activities.content_read + EXCLUDED.content_read,
    reading_time_minutes = daily_activities.reading_time_minutes + EXCLUDED.reading_time_minutes;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Check if tables were created
SELECT 
  table_name,
  CASE WHEN table_name IS NOT NULL THEN '✅ Created' ELSE '❌ Failed' END as status
FROM information_schema.tables 
WHERE table_name IN ('learning_streaks', 'daily_activities', 'smart_actionables')
  AND table_schema = 'public';

-- Check if RLS is enabled
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables 
WHERE tablename IN ('learning_streaks', 'daily_activities', 'smart_actionables');

-- Check if functions were created
SELECT 
  routine_name,
  CASE WHEN routine_name IS NOT NULL THEN '✅ Created' ELSE '❌ Failed' END as status
FROM information_schema.routines 
WHERE routine_name IN ('update_learning_streak', 'record_daily_activity')
  AND routine_schema = 'public';
