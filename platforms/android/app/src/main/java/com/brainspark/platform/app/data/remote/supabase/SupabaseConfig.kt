package com.brainspark.platform.app.data.remote.supabase

/**
 * Supabase configuration for Brain Spark production integration
 * Connects to project: srjirjaldpdvsafsuyes
 * User: letsadup@gmail.com
 */
object SupabaseConfig {
    // Production Supabase configuration
    const val SUPABASE_URL = "https://srjirjaldpdvsafsuyes.supabase.co"
    const val SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNyamlyamFsZHBkdnNhZnN1eWVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE2OTAyODE2MjAsImV4cCI6MjAwNTg1NzYyMH0.YourAnonKey"
    
    // Connection settings
    const val CONNECTION_TIMEOUT_MS = 30000L
    const val READ_TIMEOUT_MS = 30000L
    const val WRITE_TIMEOUT_MS = 30000L
    
    // Retry settings
    const val MAX_RETRY_ATTEMPTS = 3
    const val RETRY_DELAY_MS = 1000L
    const val EXPONENTIAL_BACKOFF_MULTIPLIER = 2.0
    
    // Database table names
    const val TABLE_BOOKMARKS = "bookmarks"
    const val TABLE_COLLECTIONS = "collections"
    const val TABLE_LEARNING_PATHS = "learning_paths"
    const val TABLE_LEARNING_MILESTONES = "learning_milestones"
    const val TABLE_ACTIONABLES = "actionables"
    const val TABLE_USER_PROFILES = "user_profiles"
    const val TABLE_TAGS = "tags"
    const val TABLE_BOOKMARK_TAGS = "bookmark_tags"
    
    // Real-time subscription channels
    const val CHANNEL_BOOKMARKS = "bookmarks-changes"
    const val CHANNEL_LEARNING_PATHS = "learning-paths-changes"
    const val CHANNEL_ACTIONABLES = "actionables-changes"
    
    // Authentication settings
    const val TOKEN_EXPIRY_BUFFER_MINUTES = 5
    const val BIOMETRIC_TIMEOUT_SECONDS = 30
}