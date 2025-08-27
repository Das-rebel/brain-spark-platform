-- =====================================================
-- BRAIN SPARK BUSINESS LOGIC FUNCTIONS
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

CREATE TRIGGER update_bookmark_collections_updated_at BEFORE UPDATE ON bookmark_collections 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookmarks_updated_at BEFORE UPDATE ON bookmarks 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_paths_updated_at BEFORE UPDATE ON learning_paths 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_path_items_updated_at BEFORE UPDATE ON learning_path_items 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_streaks_updated_at BEFORE UPDATE ON learning_streaks 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookmark_comments_updated_at BEFORE UPDATE ON bookmark_comments 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- LEARNING STREAK MANAGEMENT
-- =====================================================

-- Update learning streak function
CREATE OR REPLACE FUNCTION update_learning_streak(user_uuid UUID)
RETURNS TABLE(current_streak INTEGER, is_streak_broken BOOLEAN, longest_streak INTEGER) AS $$
DECLARE
  last_activity DATE;
  current_date DATE := CURRENT_DATE;
  streak_record RECORD;
  days_since_last_activity INTEGER;
BEGIN
  -- Get current streak record
  SELECT * INTO streak_record FROM learning_streaks WHERE user_id = user_uuid;
  
  -- If no record exists, create one
  IF NOT FOUND THEN
    INSERT INTO learning_streaks (user_id, current_streak, longest_streak, last_activity_date, total_learning_days)
    VALUES (user_uuid, 1, 1, current_date, 1);
    RETURN QUERY SELECT 1, false, 1;
    RETURN;
  END IF;
  
  last_activity := streak_record.last_activity_date;
  days_since_last_activity := current_date - last_activity;
  
  -- Update streak based on activity pattern
  IF days_since_last_activity = 0 THEN
    -- Same day activity, no change to streak
    RETURN QUERY SELECT streak_record.current_streak, false, streak_record.longest_streak;
  ELSIF days_since_last_activity = 1 THEN
    -- Consecutive day, increment streak
    UPDATE learning_streaks 
    SET current_streak = current_streak + 1,
        longest_streak = GREATEST(longest_streak, current_streak + 1),
        last_activity_date = current_date,
        total_learning_days = total_learning_days + 1,
        updated_at = NOW()
    WHERE user_id = user_uuid;
    
    RETURN QUERY SELECT streak_record.current_streak + 1, false, GREATEST(streak_record.longest_streak, streak_record.current_streak + 1);
  ELSE
    -- Streak broken
    UPDATE learning_streaks 
    SET current_streak = 1,
        last_activity_date = current_date,
        total_learning_days = total_learning_days + 1,
        streak_broken_count = streak_broken_count + 1,
        updated_at = NOW()
    WHERE user_id = user_uuid;
    
    RETURN QUERY SELECT 1, true, streak_record.longest_streak;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Record daily activity function
CREATE OR REPLACE FUNCTION record_daily_activity(
  user_uuid UUID,
  activity_data JSONB DEFAULT '{}'
)
RETURNS VOID AS $$
DECLARE
  today DATE := CURRENT_DATE;
  bookmarks_added_count INTEGER := COALESCE((activity_data->>'bookmarks_added')::INTEGER, 0);
  content_read_count INTEGER := COALESCE((activity_data->>'content_read')::INTEGER, 0);
  notes_created_count INTEGER := COALESCE((activity_data->>'notes_created')::INTEGER, 0);
  reading_time INTEGER := COALESCE((activity_data->>'reading_time_minutes')::INTEGER, 0);
  focus_score_val FLOAT := COALESCE((activity_data->>'focus_score')::FLOAT, 0.0);
  ai_interactions_count INTEGER := COALESCE((activity_data->>'ai_interactions')::INTEGER, 0);
BEGIN
  -- Insert or update daily activity
  INSERT INTO daily_activities (
    user_id, activity_date, bookmarks_added, content_read, notes_created, 
    reading_time_minutes, focus_score, ai_interactions
  )
  VALUES (
    user_uuid, today, bookmarks_added_count, content_read_count, notes_created_count,
    reading_time, focus_score_val, ai_interactions_count
  )
  ON CONFLICT (user_id, activity_date)
  DO UPDATE SET
    bookmarks_added = daily_activities.bookmarks_added + EXCLUDED.bookmarks_added,
    content_read = daily_activities.content_read + EXCLUDED.content_read,
    notes_created = daily_activities.notes_created + EXCLUDED.notes_created,
    reading_time_minutes = daily_activities.reading_time_minutes + EXCLUDED.reading_time_minutes,
    focus_score = GREATEST(daily_activities.focus_score, EXCLUDED.focus_score),
    ai_interactions = daily_activities.ai_interactions + EXCLUDED.ai_interactions;
    
  -- Update learning streak
  PERFORM update_learning_streak(user_uuid);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- SMART ACTIONABLES GENERATION
-- =====================================================

-- Generate basic smart actionables (placeholder for AI integration)
CREATE OR REPLACE FUNCTION generate_smart_actionables(user_uuid UUID, limit_count INTEGER DEFAULT 5)
RETURNS SETOF smart_actionables AS $$
DECLARE
  recent_bookmarks_count INTEGER;
  unorganized_bookmarks_count INTEGER;
  learning_paths_count INTEGER;
BEGIN
  -- Get user activity stats
  SELECT COUNT(*) INTO recent_bookmarks_count 
  FROM bookmarks 
  WHERE user_id = user_uuid AND created_at > NOW() - INTERVAL '7 days';
  
  SELECT COUNT(*) INTO unorganized_bookmarks_count 
  FROM bookmarks 
  WHERE user_id = user_uuid AND collection_id IS NULL;
  
  SELECT COUNT(*) INTO learning_paths_count 
  FROM learning_paths 
  WHERE user_id = user_uuid AND status = 'active';
  
  -- Generate actionables based on patterns
  
  -- Suggest organizing if many unorganized bookmarks
  IF unorganized_bookmarks_count >= 10 THEN
    RETURN QUERY
    INSERT INTO smart_actionables (user_id, action_type, title, description, priority_score, ai_reasoning)
    SELECT 
      user_uuid,
      'organize_collection',
      'Organize your bookmarks',
      format('You have %s unorganized bookmarks. Create collections to organize them better!', unorganized_bookmarks_count),
      0.8,
      jsonb_build_object('unorganized_count', unorganized_bookmarks_count, 'trigger', 'high_unorganized_count')
    WHERE NOT EXISTS (
      SELECT 1 FROM smart_actionables 
      WHERE user_id = user_uuid AND action_type = 'organize_collection' 
      AND created_at > NOW() - INTERVAL '3 days'
    )
    RETURNING *;
  END IF;
  
  -- Suggest creating learning path if recent activity
  IF recent_bookmarks_count >= 5 AND learning_paths_count < 3 THEN
    RETURN QUERY
    INSERT INTO smart_actionables (user_id, action_type, title, description, priority_score, ai_reasoning)
    SELECT 
      user_uuid,
      'create_learning_path',
      'Create a learning path',
      format('You''ve saved %s bookmarks this week. Create a structured learning path!', recent_bookmarks_count),
      0.7,
      jsonb_build_object('recent_bookmarks', recent_bookmarks_count, 'active_paths', learning_paths_count, 'trigger', 'active_learning_period')
    WHERE NOT EXISTS (
      SELECT 1 FROM smart_actionables 
      WHERE user_id = user_uuid AND action_type = 'create_learning_path' 
      AND created_at > NOW() - INTERVAL '2 days'
    )
    RETURNING *;
  END IF;
  
  -- Suggest reviewing content if user has unread items
  RETURN QUERY
  INSERT INTO smart_actionables (user_id, action_type, title, description, priority_score, ai_reasoning)
  SELECT 
    user_uuid,
    'review_content',
    'Review your saved content',
    'You have unread bookmarks waiting. Take some time to review and organize them.',
    0.6,
    jsonb_build_object('trigger', 'unread_content_reminder')
  FROM bookmarks 
  WHERE user_id = user_uuid AND read_status = 'unread'
  GROUP BY user_id
  HAVING COUNT(*) >= 5
  AND NOT EXISTS (
    SELECT 1 FROM smart_actionables 
    WHERE user_id = user_uuid AND action_type = 'review_content' 
    AND created_at > NOW() - INTERVAL '1 day'
  )
  LIMIT 1
  ON CONFLICT DO NOTHING
  RETURNING *;
  
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- USER STATISTICS AND INSIGHTS
-- =====================================================

-- Get comprehensive user stats
CREATE OR REPLACE FUNCTION get_user_dashboard_stats(user_uuid UUID)
RETURNS TABLE(
  total_bookmarks BIGINT,
  favorite_bookmarks BIGINT,
  unread_bookmarks BIGINT,
  collections_count BIGINT,
  learning_paths_count BIGINT,
  current_streak INTEGER,
  longest_streak INTEGER,
  this_week_reading_time INTEGER,
  this_week_bookmarks INTEGER,
  avg_focus_score FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    -- Bookmark stats
    (SELECT COUNT(*) FROM bookmarks WHERE user_id = user_uuid),
    (SELECT COUNT(*) FROM bookmarks WHERE user_id = user_uuid AND is_favorite = true),
    (SELECT COUNT(*) FROM bookmarks WHERE user_id = user_uuid AND read_status = 'unread'),
    (SELECT COUNT(*) FROM bookmark_collections WHERE user_id = user_uuid),
    (SELECT COUNT(*) FROM learning_paths WHERE user_id = user_uuid AND status = 'active'),
    
    -- Learning streak stats
    COALESCE((SELECT ls.current_streak FROM learning_streaks ls WHERE ls.user_id = user_uuid), 0),
    COALESCE((SELECT ls.longest_streak FROM learning_streaks ls WHERE ls.user_id = user_uuid), 0),
    
    -- This week stats
    COALESCE((SELECT SUM(reading_time_minutes) FROM daily_activities 
              WHERE user_id = user_uuid AND activity_date >= CURRENT_DATE - INTERVAL '7 days'), 0),
    COALESCE((SELECT SUM(bookmarks_added) FROM daily_activities 
              WHERE user_id = user_uuid AND activity_date >= CURRENT_DATE - INTERVAL '7 days'), 0),
    COALESCE((SELECT AVG(focus_score) FROM daily_activities 
              WHERE user_id = user_uuid AND activity_date >= CURRENT_DATE - INTERVAL '7 days' AND focus_score > 0), 0.0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- CONTENT RELATIONSHIP DETECTION
-- =====================================================

-- Find related content (simplified version, to be enhanced with AI)
CREATE OR REPLACE FUNCTION find_related_content(bookmark_uuid UUID, limit_count INTEGER DEFAULT 5)
RETURNS TABLE(
  related_id UUID,
  title TEXT,
  similarity_score FLOAT,
  relationship_type TEXT
) AS $$
DECLARE
  source_bookmark RECORD;
  source_tags TEXT[];
BEGIN
  -- Get source bookmark details
  SELECT * INTO source_bookmark FROM bookmarks WHERE id = bookmark_uuid;
  source_tags := source_bookmark.tags;
  
  -- Find content with overlapping tags
  RETURN QUERY
  SELECT 
    b.id,
    b.title,
    -- Simple similarity based on tag overlap
    CASE 
      WHEN array_length(source_tags & b.tags, 1) IS NULL THEN 0.0
      ELSE (array_length(source_tags & b.tags, 1)::FLOAT / GREATEST(array_length(source_tags, 1), array_length(b.tags, 1)))
    END as similarity_score,
    'relates_to'::TEXT as relationship_type
  FROM bookmarks b
  WHERE b.user_id = source_bookmark.user_id 
    AND b.id != bookmark_uuid
    AND (source_tags && b.tags) -- Has overlapping tags
  ORDER BY similarity_score DESC
  LIMIT limit_count;
  
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- CLEANUP AND MAINTENANCE
-- =====================================================

-- Clean expired actionables
CREATE OR REPLACE FUNCTION cleanup_expired_actionables()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM smart_actionables 
  WHERE expires_at IS NOT NULL AND expires_at < NOW();
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Clean old learning insights
CREATE OR REPLACE FUNCTION cleanup_expired_insights()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM learning_insights 
  WHERE valid_until IS NOT NULL AND valid_until < NOW();
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
