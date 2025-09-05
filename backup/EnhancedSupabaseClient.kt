package com.secondbrain.app.data.remote

import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.postgrest.Postgrest
import io.github.jan.supabase.auth.Auth
import io.github.jan.supabase.realtime.Realtime
import io.github.jan.supabase.storage.Storage

/**
 * Enhanced Supabase client for Brain Spark platform
 * New project: srjirjaldpdvsafsuyves
 */
object EnhancedSupabaseClient {
    private const val SUPABASE_URL = "https://srjirjaldpdvsafsuyves.supabase.co"
    private const val SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNyamlyamFsZHBkdnNhZnN1eWVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyMDczODUsImV4cCI6MjA3MTc4MzM4NX0.BqJs5p7vu1M2xNgyctvxWA80_ybAhQbYNEoWJIUtZLw"
    
    val client = createSupabaseClient(
        supabaseUrl = SUPABASE_URL,
        supabaseKey = SUPABASE_ANON_KEY
    ) {
        install(Postgrest) {
            // PostgreSQL configuration
        }
        install(Auth) {
            // Authentication configuration
            autoLoadFromStorage = true
            autoSaveToStorage = true
        }
        install(Realtime) {
            // Real-time subscriptions for cross-platform sync
        }
        install(Storage) {
            // File storage for media and attachments
        }
    }
    
    /**
     * Health check for Supabase connection
     */
    suspend fun checkHealth(): Boolean {
        return try {
            client.auth.currentSessionOrNull() != null || client.auth.refreshCurrentSession()
            true
        } catch (e: Exception) {
            false
        }
    }
}
