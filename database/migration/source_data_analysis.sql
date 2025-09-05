-- Brain Spark Data Migration: Source Data Analysis
-- Analyze bookmarks in source Supabase project (czkkzstoejzcejearcth)

-- ============================================================================
-- SOURCE DATA ANALYSIS QUERIES
-- ============================================================================

-- Note: These queries should be run against the source Supabase project
-- Replace with actual source project connection details

-- Connect to source project (replace with actual connection)
/*
-- Source Project Connection
-- URL: https://czkkzstoejzcejearcth.supabase.co
-- Run these queries in the source project's SQL editor
*/

-- ============================================================================
-- BASIC DATA INVENTORY
-- ============================================================================

-- Count total records
SELECT 'Total Bookmarks' as metric, COUNT(*) as value FROM bookmarks;

-- Count unique users
SELECT 'Unique Users' as metric, COUNT(DISTINCT user_id) as value FROM bookmarks;

-- Data by platform (if platform column exists)
SELECT
    'Platform Distribution' as analysis_type,
    COALESCE(platform, 'unknown') as platform,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER(), 2) as percentage
FROM bookmarks
GROUP BY platform
ORDER BY count DESC;

-- ============================================================================
-- DATA QUALITY ASSESSMENT
-- ============================================================================

-- Missing data analysis
SELECT
    'Data Completeness' as analysis_type,
    COUNT(*) as total_records,
    COUNT(*) FILTER (WHERE title IS NOT NULL AND title != '') as valid_titles,
    COUNT(*) FILTER (WHERE url IS NOT NULL AND url != '') as valid_urls,
    COUNT(*) FILTER (WHERE description IS NOT NULL AND description != '') as valid_descriptions,
    ROUND(COUNT(*) FILTER (WHERE title IS NOT NULL AND title != '') * 100.0 / COUNT(*), 2) as title_completeness,
    ROUND(COUNT(*) FILTER (WHERE url IS NOT NULL AND url != '') * 100.0 / COUNT(*), 2) as url_completeness,
    ROUND(COUNT(*) FILTER (WHERE description IS NOT NULL AND description != '') * 100.0 / COUNT(*), 2) as description_completeness
FROM bookmarks;

-- URL format validation
SELECT
    'URL Validation' as analysis_type,
    COUNT(*) as total_urls,
    COUNT(*) FILTER (WHERE url ~ '^https?://') as valid_http_urls,
    COUNT(*) FILTER (WHERE url ~ '^https://') as secure_urls,
    COUNT(*) FILTER (WHERE LENGTH(url) > 2000) as overly_long_urls,
    COUNT(*) FILTER (WHERE url LIKE '%twitter.com%' OR url LIKE '%x.com%') as twitter_urls,
    COUNT(*) FILTER (WHERE url LIKE '%github.com%') as github_urls,
    COUNT(*) FILTER (WHERE url LIKE '%linkedin.com%') as linkedin_urls,
    COUNT(*) FILTER (WHERE url LIKE '%youtube.com%' OR url LIKE '%youtu.be%') as youtube_urls
FROM bookmarks
WHERE url IS NOT NULL AND url != '';

-- Duplicate detection
SELECT
    'Duplicate Analysis' as analysis_type,
    COUNT(*) as total_records,
    COUNT(DISTINCT url) as unique_urls,
    COUNT(*) - COUNT(DISTINCT url) as duplicate_urls,
    ROUND((COUNT(*) - COUNT(DISTINCT url)) * 100.0 / COUNT(*), 2) as duplication_rate
FROM bookmarks
WHERE url IS NOT NULL AND url != '';

-- Top duplicate URLs
SELECT
    'Top Duplicates' as analysis_type,
    url,
    COUNT(*) as duplicate_count,
    STRING_AGG(DISTINCT COALESCE(title, 'No Title'), ', ') as titles
FROM bookmarks
WHERE url IS NOT NULL AND url != ''
GROUP BY url
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC
LIMIT 20;

-- ============================================================================
-- DATA STRUCTURE ANALYSIS
-- ============================================================================

-- Column data types and constraints
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'bookmarks'
ORDER BY ordinal_position;

-- Index analysis
SELECT
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'bookmarks';

-- ============================================================================
-- CONTENT ANALYSIS
-- ============================================================================

-- Title length distribution
SELECT
    'Title Length Analysis' as analysis_type,
    AVG(LENGTH(title)) as avg_title_length,
    MIN(LENGTH(title)) as min_title_length,
    MAX(LENGTH(title)) as max_title_length,
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY LENGTH(title)) as median_title_length
FROM bookmarks
WHERE title IS NOT NULL AND title != '';

-- Description length distribution
SELECT
    'Description Length Analysis' as analysis_type,
    AVG(LENGTH(description)) as avg_desc_length,
    MIN(LENGTH(description)) as min_desc_length,
    MAX(LENGTH(description)) as max_desc_length,
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY LENGTH(description)) as median_desc_length
FROM bookmarks
WHERE description IS NOT NULL AND description != '';

-- Most common domains
SELECT
    'Top Domains' as analysis_type,
    SUBSTRING(url FROM 'https?://([^/]+)') as domain,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER(), 2) as percentage
FROM bookmarks
WHERE url IS NOT NULL AND url != ''
GROUP BY SUBSTRING(url FROM 'https?://([^/]+)')
ORDER BY count DESC
LIMIT 20;

-- ============================================================================
-- TEMPORAL ANALYSIS
-- ============================================================================

-- Creation date distribution
SELECT
    'Temporal Distribution' as analysis_type,
    DATE_TRUNC('month', created_at) as month,
    COUNT(*) as bookmarks_created
FROM bookmarks
WHERE created_at IS NOT NULL
GROUP BY DATE_TRUNC('month', created_at)
ORDER BY month DESC;

-- Recent activity (last 30 days)
SELECT
    'Recent Activity' as analysis_type,
    COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as last_30_days,
    COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') as last_7_days,
    COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '1 day') as last_24_hours
FROM bookmarks;

-- ============================================================================
-- USER ANALYSIS
-- ============================================================================

-- User activity distribution
SELECT
    'User Activity' as analysis_type,
    user_id,
    COUNT(*) as bookmark_count,
    MIN(created_at) as first_bookmark,
    MAX(created_at) as last_bookmark,
    MAX(created_at) - MIN(created_at) as activity_span
FROM bookmarks
WHERE user_id IS NOT NULL
GROUP BY user_id
ORDER BY bookmark_count DESC
LIMIT 10;

-- ============================================================================
-- DATA QUALITY ISSUES IDENTIFICATION
-- ============================================================================

-- Records with issues
SELECT
    'Data Quality Issues' as analysis_type,
    COUNT(*) FILTER (WHERE title IS NULL OR title = '') as missing_titles,
    COUNT(*) FILTER (WHERE url IS NULL OR url = '') as missing_urls,
    COUNT(*) FILTER (WHERE url IS NOT NULL AND url !~ '^https?://') as invalid_urls,
    COUNT(*) FILTER (WHERE LENGTH(COALESCE(title, '')) > 500) as overly_long_titles,
    COUNT(*) FILTER (WHERE LENGTH(COALESCE(description, '')) > 5000) as overly_long_descriptions,
    COUNT(*) FILTER (WHERE created_at > NOW()) as future_dates,
    COUNT(*) FILTER (WHERE created_at < '2020-01-01') as very_old_dates
FROM bookmarks;

-- ============================================================================
-- MIGRATION READINESS ASSESSMENT
-- ============================================================================

-- Estimated migration complexity
SELECT
    'Migration Readiness' as assessment_type,
    CASE
        WHEN COUNT(*) > 10000 THEN 'HIGH - Large dataset, consider batching'
        WHEN COUNT(*) > 1000 THEN 'MEDIUM - Moderate dataset size'
        ELSE 'LOW - Small dataset, straightforward migration'
    END as complexity,
    COUNT(*) as total_records,
    COUNT(DISTINCT user_id) as unique_users,
    COUNT(*) FILTER (WHERE created_at < NOW() - INTERVAL '1 year') as old_records
FROM bookmarks;

-- ============================================================================
-- EXPORT SAMPLE DATA FOR TESTING
-- ============================================================================

-- Export sample records for testing (first 10)
SELECT
    id,
    user_id,
    title,
    url,
    description,
    platform,
    created_at
FROM bookmarks
ORDER BY created_at DESC
LIMIT 10;

-- Export data quality issues for review
SELECT
    id,
    title,
    url,
    CASE
        WHEN title IS NULL OR title = '' THEN 'Missing Title'
        WHEN url IS NULL OR url = '' THEN 'Missing URL'
        WHEN url IS NOT NULL AND url !~ '^https?://' THEN 'Invalid URL'
        ELSE 'OK'
    END as issue_type
FROM bookmarks
WHERE (title IS NULL OR title = '')
   OR (url IS NULL OR url = '')
   OR (url IS NOT NULL AND url !~ '^https?://')
ORDER BY created_at DESC
LIMIT 50;
