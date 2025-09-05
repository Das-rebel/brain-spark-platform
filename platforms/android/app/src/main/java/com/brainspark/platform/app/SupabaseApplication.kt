package com.brainspark.platform.app

import android.app.Application
import dagger.hilt.android.HiltAndroidApp

/**
 * Application class for Brain Spark with Hilt dependency injection
 * Enables Supabase integration and production-ready features
 */
@HiltAndroidApp
class SupabaseApplication : Application() {
    
    override fun onCreate() {
        super.onCreate()
        
        // Initialize any global configurations here if needed
        // The Supabase client will be lazily initialized through Hilt
    }
}