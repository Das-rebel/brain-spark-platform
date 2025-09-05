-- Brain Spark Security Testing Script
-- Comprehensive testing of RLS policies, audit logging, and security features

-- ============================================================================
-- SECURITY TEST SETUP
-- ============================================================================

-- Create test users (run as admin)
DO $$
DECLARE
    test_user1_id UUID := '11111111-1111-1111-1111-111111111111';
    test_user2_id UUID := '22222222-2222-2222-2222-222222222222';
BEGIN
    -- Insert test users into auth.users (simulated)
    -- In real Supabase, these would be created through auth API

    -- Insert test users into public.users
    INSERT INTO users (id, email, name) VALUES
    (test_user1_id, 'test1@brainspark.app', 'Test User 1'),
    (test_user2_id, 'test2@brainspark.app', 'Test User 2')
    ON CONFLICT (email) DO NOTHING;

    RAISE NOTICE 'Test users created successfully';
END $$;

-- ============================================================================
-- RLS POLICY TESTING
-- ============================================================================

-- Test 1: Users can only see their own data
-- (Run these queries as different users to test RLS)

-- As test_user1:
-- SET LOCAL auth.uid = '11111111-1111-1111-1111-111111111111';
-- SELECT id, email FROM users; -- Should only return test_user1's data
-- SELECT id, title FROM bookmarks WHERE user_id = '11111111-1111-1111-1111-111111111111'; -- Should work
-- SELECT id, title FROM bookmarks WHERE user_id = '22222222-2222-2222-2222-222222222222'; -- Should return empty

-- Test 2: Users can only modify their own data
-- As test_user1:
-- UPDATE users SET name = 'Updated Name' WHERE id = '11111111-1111-1111-1111-111111111111'; -- Should work
-- UPDATE users SET name = 'Hacked Name' WHERE id = '22222222-2222-2222-2222-222222222222'; -- Should fail

-- ============================================================================
-- AUDIT LOGGING TESTING
-- ============================================================================

-- Test audit logging by performing operations
DO $$
DECLARE
    test_user_id UUID := '11111111-1111-1111-1111-111111111111';
BEGIN
    -- Simulate user context
    SET LOCAL auth.uid = test_user_id::text;

    -- Perform test operations that should be audited
    INSERT INTO bookmarks (user_id, title, url, platform)
    VALUES (test_user_id, 'Test Bookmark', 'https://example.com', 'website');

    UPDATE bookmarks
    SET title = 'Updated Test Bookmark'
    WHERE user_id = test_user_id AND title = 'Test Bookmark';

    DELETE FROM bookmarks
    WHERE user_id = test_user_id AND title = 'Updated Test Bookmark';

    RAISE NOTICE 'Audit logging test operations completed';
END $$;

-- Check audit logs
SELECT
    table_name,
    operation,
    user_email,
    created_at
FROM audit_logs
ORDER BY created_at DESC
LIMIT 10;

-- ============================================================================
-- RATE LIMITING TESTING
-- ============================================================================

-- Test rate limiting
DO $$
DECLARE
    test_user_id UUID := '11111111-1111-1111-1111-111111111111';
    i INTEGER;
BEGIN
    -- Simulate rapid bookmark creation
    FOR i IN 1..5 LOOP
        IF check_rate_limit(test_user_id, 'bookmark_create') THEN
            RAISE NOTICE 'Action % allowed', i;
        ELSE
            RAISE NOTICE 'Action % blocked by rate limit', i;
            EXIT;
        END IF;
    END LOOP;
END $$;

-- Check rate limiting data
SELECT
    action_type,
    action_count,
    time_window
FROM user_actions
WHERE user_id = '11111111-1111-1111-1111-111111111111'
ORDER BY time_window DESC, action_type;

-- ============================================================================
-- SESSION MANAGEMENT TESTING
-- ============================================================================

-- Test session creation
DO $$
DECLARE
    test_user_id UUID := '11111111-1111-1111-1111-111111111111';
    session_id UUID;
BEGIN
    -- Create session
    SELECT create_user_session(
        test_user_id,
        '{"device": "test_device", "os": "android"}'::jsonb,
        '1.0.0'
    ) INTO session_id;

    RAISE NOTICE 'Created session: %', session_id;

    -- End session
    PERFORM end_user_session(session_id);
    RAISE NOTICE 'Ended session: %', session_id;
END $$;

-- Check session data
SELECT
    id,
    user_id,
    session_start,
    session_end,
    device_info
FROM user_sessions
WHERE user_id = '11111111-1111-1111-1111-111111111111'
ORDER BY session_start DESC
LIMIT 5;

-- ============================================================================
-- SECURITY MONITORING TESTING
-- ============================================================================

-- Test security monitoring views
SELECT 'Security Monitoring View Test' as test_name;
SELECT COUNT(*) as audit_log_entries FROM security_monitoring;

SELECT 'Rate Limit Violations View Test' as test_name;
SELECT COUNT(*) as violation_entries FROM rate_limit_violations;

SELECT 'Active Sessions View Test' as test_name;
SELECT COUNT(*) as active_session_entries FROM active_sessions;

-- ============================================================================
-- COMPREHENSIVE SECURITY VALIDATION
-- ============================================================================

-- Test all RLS policies are active
SELECT
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('users', 'bookmarks', 'actionables', 'collections')
ORDER BY tablename;

-- Count of RLS policies per table
SELECT
    schemaname,
    tablename,
    COUNT(*) as policy_count
FROM pg_policies
WHERE schemaname = 'public'
GROUP BY schemaname, tablename
ORDER BY tablename;

-- Test admin functions
SELECT 'Admin Check Test' as test_name;
SELECT
    id,
    email,
    is_admin(id) as is_admin
FROM users
WHERE email LIKE '%admin%'
LIMIT 5;

-- ============================================================================
-- CLEANUP TEST DATA
-- ============================================================================

-- Clean up test data (optional - comment out if you want to keep test data)
-- DELETE FROM user_sessions WHERE user_id IN ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');
-- DELETE FROM user_actions WHERE user_id IN ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');
-- DELETE FROM audit_logs WHERE user_id IN ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');
-- DELETE FROM bookmarks WHERE user_id IN ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');
-- DELETE FROM users WHERE id IN ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');

-- ============================================================================
-- SECURITY TEST RESULTS SUMMARY
-- ============================================================================

-- Final validation query
SELECT
    'Security Implementation Status' as summary,
    CASE WHEN COUNT(*) > 0 THEN 'PASS: RLS Enabled' ELSE 'FAIL: RLS Disabled' END as rls_status
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('users', 'bookmarks', 'actionables')
  AND rowsecurity = true;

SELECT
    'Audit Logging Status' as summary,
    CASE WHEN COUNT(*) > 0 THEN 'PASS: Audit Triggers Active' ELSE 'FAIL: No Audit Triggers' END as audit_status
FROM pg_trigger
WHERE tgname LIKE 'audit_%';

SELECT
    'Rate Limiting Status' as summary,
    CASE WHEN COUNT(*) > 0 THEN 'PASS: Rate Limits Configured' ELSE 'FAIL: No Rate Limits' END as rate_limit_status
FROM rate_limits;

-- Display final test results
SELECT
    'SECURITY TESTING COMPLETE' as status,
    NOW() as test_completion_time,
    (SELECT COUNT(*) FROM audit_logs) as total_audit_entries,
    (SELECT COUNT(*) FROM user_actions) as total_rate_limit_entries,
    (SELECT COUNT(*) FROM user_sessions) as total_sessions;
