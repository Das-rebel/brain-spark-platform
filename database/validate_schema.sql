-- Brain Spark Database Schema Validation Script
-- Run this script to validate the production schema

-- Test 1: Check if all tables exist
SELECT 'users' AS table_name, COUNT(*) AS table_exists
FROM information_schema.tables
WHERE table_schema = 'public' AND table_name = 'users'
UNION ALL
SELECT 'bookmarks', COUNT(*)
FROM information_schema.tables
WHERE table_schema = 'public' AND table_name = 'bookmarks'
UNION ALL
SELECT 'learning_paths', COUNT(*)
FROM information_schema.tables
WHERE table_schema = 'public' AND table_name = 'learning_paths'
UNION ALL
SELECT 'actionables', COUNT(*)
FROM information_schema.tables
WHERE table_schema = 'public' AND table_name = 'actionables'
UNION ALL
SELECT 'collections', COUNT(*)
FROM information_schema.tables
WHERE table_schema = 'public' AND table_name = 'collections'
ORDER BY table_name;

-- Test 2: Check foreign key constraints
SELECT
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- Test 3: Check indexes
SELECT
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('users', 'bookmarks', 'learning_paths', 'actionables', 'collections')
ORDER BY tablename, indexname;

-- Test 4: Check RLS policies
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Test 5: Sample data insertion test (commented out - run manually)
-- INSERT INTO users (email, name) VALUES ('test@example.com', 'Test User');
-- INSERT INTO bookmarks (user_id, title, url, platform)
-- SELECT id, 'Test Bookmark', 'https://example.com', 'website'
-- FROM users WHERE email = 'test@example.com';

-- Test 6: Performance check - count records in each table
SELECT 'users' AS table_name, COUNT(*) AS record_count FROM users
UNION ALL
SELECT 'bookmarks', COUNT(*) FROM bookmarks
UNION ALL
SELECT 'learning_paths', COUNT(*) FROM learning_paths
UNION ALL
SELECT 'actionables', COUNT(*) FROM actionables
UNION ALL
SELECT 'collections', COUNT(*) FROM collections
ORDER BY table_name;

-- Test 7: Check schema migrations
SELECT * FROM schema_migrations ORDER BY applied_at DESC;
