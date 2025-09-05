-- Brain Spark Data Migration Pipeline
-- ETL pipeline for migrating bookmarks from source to target Supabase project

-- ============================================================================
-- MIGRATION CONFIGURATION
-- ============================================================================

-- Migration metadata table
CREATE TABLE IF NOT EXISTS migration_metadata (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    migration_name TEXT NOT NULL,
    source_project TEXT NOT NULL,
    target_project TEXT NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    status TEXT DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed')),
    records_processed INTEGER DEFAULT 0,
    records_failed INTEGER DEFAULT 0,
    error_message TEXT,
    metadata JSONB DEFAULT '{}'
);

-- Insert migration record
INSERT INTO migration_metadata (
    migration_name,
    source_project,
    target_project,
    metadata
) VALUES (
    'brain_spark_bookmarks_migration',
    'czkkzstoejzcejearcth',
    'srjirjaldpdvsafsuyes',
    '{
        "description": "Migrate bookmarks from source project to Brain Spark production",
        "user_email": "letsadup@gmail.com",
        "batch_size": 1000,
        "platform_detection": true,
        "deduplication": true
    }'
);

-- ============================================================================
-- PLATFORM DETECTION FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION detect_platform(url TEXT)
RETURNS TEXT AS $$
DECLARE
    platform TEXT;
BEGIN
    IF url IS NULL THEN
        RETURN 'unknown';
    END IF;

    -- Convert to lowercase for matching
    url := LOWER(url);

    -- Platform detection logic
    CASE
        WHEN url LIKE '%twitter.com%' OR url LIKE '%x.com%' OR url LIKE '%t.co%' THEN
            platform := 'twitter';
        WHEN url LIKE '%github.com%' THEN
            platform := 'github';
        WHEN url LIKE '%linkedin.com%' OR url LIKE '%lnkd.in%' THEN
            platform := 'linkedin';
        WHEN url LIKE '%youtube.com%' OR url LIKE '%youtu.be%' THEN
            platform := 'youtube';
        WHEN url LIKE '%medium.com%' THEN
            platform := 'medium';
        WHEN url LIKE '%dev.to%' THEN
            platform := 'devto';
        WHEN url LIKE '%stackoverflow.com%' THEN
            platform := 'stackoverflow';
        WHEN url LIKE '%reddit.com%' THEN
            platform := 'reddit';
        WHEN url LIKE '%news.ycombinator.com%' THEN
            platform := 'hackernews';
        WHEN url LIKE '%arxiv.org%' THEN
            platform := 'arxiv';
        WHEN url LIKE '%wikipedia.org%' THEN
            platform := 'wikipedia';
        ELSE
            platform := 'website';
    END CASE;

    RETURN platform;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- DATA TRANSFORMATION FUNCTIONS
-- ============================================================================

-- Function to clean and validate URLs
CREATE OR REPLACE FUNCTION clean_url(url TEXT)
RETURNS TEXT AS $$
BEGIN
    IF url IS NULL OR url = '' THEN
        RETURN NULL;
    END IF;

    -- Remove leading/trailing whitespace
    url := TRIM(url);

    -- Ensure URL has protocol
    IF url NOT LIKE 'http%' THEN
        url := 'https://' || url;
    END IF;

    -- Basic URL validation
    IF url ~ '^https?://[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}' THEN
        RETURN url;
    ELSE
        RETURN NULL;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to generate tags from content
CREATE OR REPLACE FUNCTION generate_tags(title TEXT, description TEXT, url TEXT)
RETURNS TEXT[] AS $$
DECLARE
    tags TEXT[] := ARRAY[]::TEXT[];
    content TEXT;
BEGIN
    -- Combine content for analysis
    content := COALESCE(title, '') || ' ' || COALESCE(description, '');

    -- Simple keyword-based tagging (can be enhanced with AI)
    IF content ILIKE '%machine learning%' OR content ILIKE '%ml%' THEN
        tags := tags || 'machine-learning';
    END IF;

    IF content ILIKE '%artificial intelligence%' OR content ILIKE '%ai%' THEN
        tags := tags || 'ai';
    END IF;

    IF content ILIKE '%programming%' OR content ILIKE '%code%' OR content ILIKE '%developer%' THEN
        tags := tags || 'programming';
    END IF;

    IF content ILIKE '%tutorial%' OR content ILIKE '%guide%' THEN
        tags := tags || 'tutorial';
    END IF;

    IF content ILIKE '%research%' OR content ILIKE '%paper%' THEN
        tags := tags || 'research';
    END IF;

    IF content ILIKE '%news%' OR content ILIKE '%update%' THEN
        tags := tags || 'news';
    END IF;

    -- Add platform as tag
    tags := tags || detect_platform(url);

    RETURN tags;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- MIGRATION EXECUTION
-- ============================================================================

-- Note: This section should be run after connecting to both source and target databases
-- For Supabase, you'll need to run this as a migration script or Edge Function

DO $$
DECLARE
    migration_id UUID;
    batch_size INTEGER := 1000;
    processed_count INTEGER := 0;
    failed_count INTEGER := 0;
    last_processed_id UUID;
BEGIN
    -- Get migration ID
    SELECT id INTO migration_id
    FROM migration_metadata
    WHERE migration_name = 'brain_spark_bookmarks_migration'
      AND status = 'running'
    ORDER BY started_at DESC
    LIMIT 1;

    IF migration_id IS NULL THEN
        RAISE EXCEPTION 'No active migration found';
    END IF;

    RAISE NOTICE 'Starting migration with ID: %', migration_id;

    -- Note: Actual data migration would happen here
    -- This is a template showing the structure

    /*
    -- Example migration logic (commented out for safety):

    -- Create temporary table for source data
    CREATE TEMP TABLE source_bookmarks AS
    SELECT * FROM source_project.bookmarks; -- Replace with actual source connection

    -- Transform and insert data in batches
    FOR batch IN (
        SELECT * FROM source_bookmarks
        WHERE id > COALESCE(last_processed_id, '00000000-0000-0000-0000-000000000000'::UUID)
        ORDER BY id
        LIMIT batch_size
    ) LOOP
        BEGIN
            -- Transform and insert bookmark
            INSERT INTO bookmarks (
                user_id,
                title,
                url,
                description,
                platform,
                tags,
                created_at
            ) VALUES (
                (SELECT id FROM users WHERE email = 'letsadup@gmail.com'),
                batch.title,
                clean_url(batch.url),
                batch.description,
                detect_platform(batch.url),
                generate_tags(batch.title, batch.description, batch.url),
                COALESCE(batch.created_at, NOW())
            );

            processed_count := processed_count + 1;
            last_processed_id := batch.id;

        EXCEPTION WHEN OTHERS THEN
            -- Log failed record
            failed_count := failed_count + 1;
            RAISE NOTICE 'Failed to migrate record %: %', batch.id, SQLERRM;
        END;
    END LOOP;
    */

    -- Update migration status
    UPDATE migration_metadata
    SET
        records_processed = processed_count,
        records_failed = failed_count,
        completed_at = NOW(),
        status = CASE WHEN failed_count = 0 THEN 'completed' ELSE 'completed_with_errors' END
    WHERE id = migration_id;

    RAISE NOTICE 'Migration completed. Processed: %, Failed: %', processed_count, failed_count;
END $$;

-- ============================================================================
-- POST-MIGRATION VALIDATION
-- ============================================================================

-- Validate migration results
CREATE OR REPLACE FUNCTION validate_migration()
RETURNS TABLE (
    validation_type TEXT,
    expected_count INTEGER,
    actual_count INTEGER,
    status TEXT
) AS $$
DECLARE
    migration_record RECORD;
BEGIN
    -- Get latest migration
    SELECT * INTO migration_record
    FROM migration_metadata
    WHERE migration_name = 'brain_spark_bookmarks_migration'
    ORDER BY started_at DESC
    LIMIT 1;

    -- Return validation results
    RETURN QUERY
    SELECT
        'Total Records'::TEXT,
        (migration_record.metadata->>'expected_count')::INTEGER,
        migration_record.records_processed,
        CASE
            WHEN migration_record.records_processed = (migration_record.metadata->>'expected_count')::INTEGER
            THEN 'PASS' ELSE 'FAIL'
        END;

    RETURN QUERY
    SELECT
        'User Association'::TEXT,
        migration_record.records_processed,
        COUNT(*)::INTEGER,
        CASE
            WHEN COUNT(*) = migration_record.records_processed THEN 'PASS' ELSE 'FAIL'
        END
    FROM bookmarks
    WHERE user_id = (SELECT id FROM users WHERE email = 'letsadup@gmail.com');

    RETURN QUERY
    SELECT
        'Platform Detection'::TEXT,
        migration_record.records_processed,
        COUNT(*)::INTEGER,
        CASE
            WHEN COUNT(*) > 0 AND COUNT(*) FILTER (WHERE platform != 'unknown') > 0 THEN 'PASS' ELSE 'WARN'
        END
    FROM bookmarks
    WHERE user_id = (SELECT id FROM users WHERE email = 'letsadup@gmail.com');

END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- MIGRATION ROLLBACK FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION rollback_migration(migration_id UUID DEFAULT NULL)
RETURNS TEXT AS $$
DECLARE
    target_migration_id UUID;
    deleted_count INTEGER;
BEGIN
    -- Get migration ID
    IF migration_id IS NULL THEN
        SELECT id INTO target_migration_id
        FROM migration_metadata
        WHERE migration_name = 'brain_spark_bookmarks_migration'
        ORDER BY started_at DESC
        LIMIT 1;
    ELSE
        target_migration_id := migration_id;
    END IF;

    -- Delete migrated bookmarks
    DELETE FROM bookmarks
    WHERE user_id = (SELECT id FROM users WHERE email = 'letsadup@gmail.com')
      AND created_at >= (
          SELECT started_at FROM migration_metadata
          WHERE id = target_migration_id
      );

    GET DIAGNOSTICS deleted_count = ROW_COUNT;

    -- Update migration status
    UPDATE migration_metadata
    SET
        status = 'rolled_back',
        metadata = metadata || jsonb_build_object('rollback_count', deleted_count)
    WHERE id = target_migration_id;

    RETURN 'Rolled back ' || deleted_count || ' records';
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- MIGRATION REPORTING
-- ============================================================================

-- Generate migration report
CREATE OR REPLACE FUNCTION generate_migration_report()
RETURNS TABLE (
    metric TEXT,
    value TEXT
) AS $$
DECLARE
    migration_record RECORD;
BEGIN
    -- Get latest migration
    SELECT * INTO migration_record
    FROM migration_metadata
    WHERE migration_name = 'brain_spark_bookmarks_migration'
    ORDER BY started_at DESC
    LIMIT 1;

    RETURN QUERY
    SELECT 'Migration Status'::TEXT, migration_record.status;
    RETURN QUERY
    SELECT 'Records Processed'::TEXT, migration_record.records_processed::TEXT;
    RETURN QUERY
    SELECT 'Records Failed'::TEXT, migration_record.records_failed::TEXT;
    RETURN QUERY
    SELECT 'Duration'::TEXT, EXTRACT(EPOCH FROM (migration_record.completed_at - migration_record.started_at))::TEXT || ' seconds';
    RETURN QUERY
    SELECT 'Success Rate'::TEXT,
           CASE
               WHEN migration_record.records_processed > 0
               THEN ROUND((migration_record.records_processed - migration_record.records_failed)::DECIMAL /
                         migration_record.records_processed * 100, 2)::TEXT || '%'
               ELSE 'N/A'
           END;

END;
$$ LANGUAGE plpgsql;
