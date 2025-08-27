-- Verification script for Brain Spark Enhanced Schema
-- Run this after the main schema deployment to verify everything is working

-- Check if all tables exist
SELECT 
    table_name,
    CASE 
        WHEN table_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM (
    VALUES 
        ('bookmarks'),
        ('collections'),
        ('bookmark_analysis'),
        ('learning_streaks'),
        ('smart_actionables'),
        ('content_relationships'),
        ('daily_activities'),
        ('learning_paths'),
        ('learning_path_items'),
        ('user_profiles')
) AS expected_tables(table_name)
LEFT JOIN information_schema.tables ist ON ist.table_name = expected_tables.table_name
WHERE ist.table_schema = 'public';

-- Check if RLS is enabled on all tables
SELECT 
    table_name,
    CASE 
        WHEN row_security = 'YES' THEN '✅ ENABLED'
        ELSE '❌ DISABLED'
    END as rls_status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'bookmarks', 'collections', 'bookmark_analysis', 'learning_streaks',
    'smart_actionables', 'content_relationships', 'daily_activities',
    'learning_paths', 'learning_path_items', 'user_profiles'
);

-- Check if functions exist
SELECT 
    routine_name,
    CASE 
        WHEN routine_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM (
    VALUES 
        ('update_learning_streak'),
        ('generate_smart_actionables'),
        ('track_daily_activity'),
        ('update_updated_at_column')
) AS expected_functions(routine_name)
LEFT JOIN information_schema.routines ir ON ir.routine_name = expected_functions.routine_name
WHERE ir.routine_schema = 'public';

-- Check if views exist
SELECT 
    table_name,
    CASE 
        WHEN table_type = 'VIEW' THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as view_status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('mobile_bookmarks', 'bookmark_insights');

-- Summary
SELECT 'Schema Verification Complete!' as message;
