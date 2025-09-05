# Brain Spark Data Migration

This directory contains the complete data migration pipeline for moving bookmarks from the source Supabase project to the Brain Spark production backend.

## Overview

The migration process involves:
1. **Source Data Analysis** - Analyze existing bookmarks in `czkkzstoejzcejearcth`
2. **Data Transformation** - Transform data to match Brain Spark schema
3. **Migration Pipeline** - Execute the actual data migration
4. **Validation** - Verify data integrity and completeness

## Files

- `source_data_analysis.sql` - Comprehensive analysis of source data
- `migration_pipeline.sql` - ETL pipeline and transformation logic
- `migrate-bookmarks.ts` - Supabase Edge Function for migration
- `README.md` - This documentation

## Prerequisites

### Supabase Projects
- **Source**: `czkkzstoejzcejearcth` (existing bookmarks)
- **Target**: `srjirjaldpdvsafsuyes` (Brain Spark production)

### Environment Variables
```bash
# Target project (for Edge Function)
SUPABASE_URL=https://srjirjaldpdvsafsuyes.supabase.co
SUPABASE_ANON_KEY=your_target_anon_key

# Source project (for migration)
SOURCE_SUPABASE_URL=https://czkkzstoejzcejearcth.supabase.co
SOURCE_SUPABASE_KEY=your_source_anon_key
```

### Target User
- Email: `letsadup@gmail.com`
- Must exist in target database before migration

## Migration Steps

### 1. Source Data Analysis

Run the analysis script against the source project:

```sql
-- In source Supabase SQL editor
\i source_data_analysis.sql
```

This will provide:
- Data quality assessment
- Duplicate detection
- Platform distribution
- Migration complexity estimation

### 2. Deploy Schema

Ensure the target database has the Brain Spark schema:

```bash
# Deploy production schema
psql -h db.srjirjaldpdvsafsuyes.supabase.co -U postgres -d postgres -f brain_spark_production_schema.sql
```

### 3. Deploy Edge Function

Deploy the migration Edge Function:

```bash
# Create Edge Function
supabase functions deploy migrate-bookmarks --project-ref srjirjaldpdvsafsuyes

# Or deploy via Supabase Dashboard
# Copy migrate-bookmarks.ts to Edge Functions
```

### 4. Execute Migration

Trigger the migration:

```bash
# Via curl
curl -X POST 'https://srjirjaldpdvsafsuyes.supabase.co/functions/v1/migrate-bookmarks' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json'

# Via Supabase Dashboard
# Execute the Edge Function from the dashboard
```

### 5. Validation

Run validation queries:

```sql
-- In target Supabase SQL editor
SELECT * FROM generate_migration_report();

SELECT * FROM validate_migration();
```

## Data Transformation

### Platform Detection
The migration automatically detects platforms:
- Twitter/X: `twitter`
- GitHub: `github`
- LinkedIn: `linkedin`
- YouTube: `youtube`
- Medium: `medium`
- Dev.to: `devto`
- Stack Overflow: `stackoverflow`
- Reddit: `reddit`
- Hacker News: `hackernews`
- arXiv: `arxiv`
- Wikipedia: `wikipedia`
- Other: `website`

### Tag Generation
Automatic tag generation based on content:
- `machine-learning` - ML/AI content
- `programming` - Code/development content
- `tutorial` - Educational content
- `research` - Research papers/articles
- `news` - News/updates
- Platform-specific tags

### Data Cleaning
- URL validation and protocol addition
- Title fallback to "Untitled Bookmark"
- Timestamp preservation
- User association to `letsadup@gmail.com`

## Monitoring & Troubleshooting

### Migration Logs
```sql
-- Check migration status
SELECT * FROM migration_metadata
ORDER BY started_at DESC;

-- View recent audit logs
SELECT * FROM audit_logs
WHERE table_name = 'bookmarks'
ORDER BY created_at DESC
LIMIT 10;
```

### Rollback
If migration fails or needs to be undone:
```sql
-- Rollback migration
SELECT rollback_migration();
```

### Performance Monitoring
```sql
-- Check migration performance
SELECT
    migration_name,
    records_processed,
    records_failed,
    EXTRACT(EPOCH FROM (completed_at - started_at)) as duration_seconds,
    CASE
        WHEN records_processed > 0
        THEN ROUND(records_processed::DECIMAL /
                  EXTRACT(EPOCH FROM (completed_at - started_at)), 2)
        ELSE 0
    END as records_per_second
FROM migration_metadata
WHERE status = 'completed'
ORDER BY completed_at DESC;
```

## Expected Results

### Success Metrics
- **Data Completeness**: >95% of records migrated
- **URL Validation**: All URLs properly formatted
- **Platform Detection**: >80% of bookmarks correctly categorized
- **User Association**: All bookmarks linked to `letsadup@gmail.com`
- **Tag Generation**: Relevant tags applied to >70% of bookmarks

### Performance Targets
- **Migration Speed**: >100 records/second
- **Downtime**: Zero (online migration)
- **Error Rate**: <5% of total records
- **Validation Time**: <1 minute for <10k records

## Post-Migration Tasks

1. **Data Validation**
   - Verify record counts match
   - Test sample bookmarks in app
   - Validate platform categorization

2. **Index Optimization**
   - Analyze query performance
   - Add additional indexes if needed
   - Optimize full-text search

3. **Backup Verification**
   - Confirm backups include migrated data
   - Test restore procedures

4. **Application Testing**
   - Test bookmark loading in Android app
   - Verify real-time subscriptions
   - Test search and filtering

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Verify API keys are correct
   - Check user permissions
   - Ensure user exists in target database

2. **Timeout Errors**
   - Large datasets may need batching
   - Increase Edge Function timeout
   - Consider splitting migration

3. **Data Quality Issues**
   - Review source data analysis
   - Clean problematic records
   - Update transformation logic

4. **RLS Policy Violations**
   - Verify user has proper permissions
   - Check RLS policies are active
   - Ensure user_id is correctly set

### Support
For migration issues:
1. Check Edge Function logs in Supabase Dashboard
2. Review migration metadata tables
3. Run validation queries
4. Check audit logs for specific errors
