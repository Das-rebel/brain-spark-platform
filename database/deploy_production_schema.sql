-- Brain Spark Production Schema Deployment Script
-- Run this script to deploy the complete production schema with security

-- ============================================================================
-- DEPLOYMENT ORDER
-- ============================================================================

-- 1. Run main schema
\i brain_spark_production_schema.sql

-- 2. Run enhanced security
\i enhanced_security.sql

-- 3. Run security tests
\i security_test.sql

-- ============================================================================
-- POST-DEPLOYMENT VALIDATION
-- ============================================================================

-- Validate deployment
SELECT
    'Deployment Validation' as step,
    NOW() as deployment_time,
    current_database() as database_name,
    current_user as deployed_by;

-- Check all tables exist
SELECT
    'Table Check' as validation_type,
    COUNT(*) as tables_found
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'users', 'bookmarks', 'learning_paths', 'actionables', 'collections',
    'audit_logs', 'user_actions', 'rate_limits', 'user_sessions'
  );

-- Check RLS is enabled
SELECT
    'RLS Check' as validation_type,
    COUNT(*) as rls_enabled_tables
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('users', 'bookmarks', 'actionables', 'collections')
  AND rowsecurity = true;

-- Check policies exist
SELECT
    'Policy Check' as validation_type,
    COUNT(*) as policies_created
FROM pg_policies
WHERE schemaname = 'public';

-- ============================================================================
-- PRODUCTION CONFIGURATION
-- ============================================================================

-- Set up production-specific configurations
ALTER DATABASE postgres SET timezone = 'UTC';

-- Create production user (if needed)
-- GRANT CONNECT ON DATABASE postgres TO brainspark_user;
-- GRANT USAGE ON SCHEMA public TO brainspark_user;

-- ============================================================================
-- MONITORING SETUP
-- ============================================================================

-- Create monitoring role (optional)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'brainspark_monitor') THEN
        CREATE ROLE brainspark_monitor;
        GRANT SELECT ON ALL TABLES IN SCHEMA public TO brainspark_monitor;
    END IF;
END $$;

-- ============================================================================
-- BACKUP RECOMMENDATIONS
-- ============================================================================

-- Note: Implement regular backups for production
-- pg_dump postgres > brainspark_backup_$(date +%Y%m%d_%H%M%S).sql

-- ============================================================================
-- DEPLOYMENT COMPLETE
-- ============================================================================

SELECT
    'DEPLOYMENT COMPLETE' as status,
    NOW() as completion_time,
    'Brain Spark Production Schema v1.0.0' as version;

-- ============================================================================
-- NEXT STEPS
-- ============================================================================

/*
Next Steps After Deployment:

1. Data Migration:
   - Run migration script from source project (czkkzstoejzcejearcth)
   - Validate data integrity
   - Test user-specific data isolation

2. Android App Integration:
   - Update Supabase client configuration
   - Implement authentication flow
   - Test real-time subscriptions

3. Security Testing:
   - Run penetration testing
   - Validate RLS policies
   - Test rate limiting

4. Monitoring Setup:
   - Configure error tracking (Sentry)
   - Set up performance monitoring
   - Implement alerting

5. Production Launch:
   - Load testing
   - User acceptance testing
   - Gradual rollout plan
*/
