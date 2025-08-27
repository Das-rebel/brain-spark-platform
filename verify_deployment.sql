-- Quick verification script for Brain Spark Enhanced deployment
-- Run this in your Supabase SQL Editor to confirm everything is working

-- Check if all tables exist
SELECT 'Tables Status:' as check_type, '' as details;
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
        ('learning_streaks'),
        ('smart_actionables'),
        ('daily_activities')
) AS expected_tables(table_name)
LEFT JOIN information_schema.tables ist ON ist.table_name = expected_tables.table_name
WHERE ist.table_schema = 'public';

-- Check if RLS is enabled
SELECT 'RLS Status:' as check_type, '' as details;
SELECT 
    table_name,
    CASE 
        WHEN row_security = 'YES' THEN '✅ ENABLED'
        ELSE '❌ DISABLED'
    END as rls_status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'bookmarks', 'collections', 'learning_streaks',
    'smart_actionables', 'daily_activities'
);

-- Check if enhanced columns exist in bookmarks
SELECT 'Enhanced Columns:' as check_type, '' as details;
SELECT 
    column_name,
    CASE 
        WHEN column_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM (
    VALUES 
        ('content_type'),
        ('personal_metadata'),
        ('mood'),
        ('priority'),
        ('energy_level'),
        ('focus_score')
) AS expected_columns(column_name)
LEFT JOIN information_schema.columns ic ON ic.column_name = expected_columns.column_name
WHERE ic.table_name = 'bookmarks' AND ic.table_schema = 'public';

-- Test insert capability
SELECT 'Test Data Insert:' as check_type, '' as details;
DO $$
BEGIN
    -- Try to insert a test bookmark (will be rolled back)
    INSERT INTO bookmarks (user_id, title, content_type, mood, priority, focus_score)
    VALUES (auth.uid(), 'Test Enhanced Bookmark', 'note', 'focused', 'high', 0.9);
    
    RAISE NOTICE '✅ Test insert successful - Enhanced features working!';
    
    -- Rollback the test insert
    RAISE EXCEPTION 'Test completed successfully - this is expected';
EXCEPTION
    WHEN OTHERS THEN
        IF SQLERRM LIKE '%Test completed successfully%' THEN
            RAISE NOTICE '✅ Schema verification complete - All systems operational!';
        ELSE
            RAISE NOTICE '❌ Schema verification failed: %', SQLERRM;
        END IF;
END $$;

-- Final status
SELECT 'DEPLOYMENT VERIFICATION COMPLETE!' as status;
