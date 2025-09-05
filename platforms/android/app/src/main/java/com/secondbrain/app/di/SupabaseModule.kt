package com.secondbrain.app.di

import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

/**
 * Temporary mock Supabase module for APK generation
 * TODO: Replace with actual Supabase implementation after APK build
 */
@Module
@InstallIn(SingletonComponent::class)
object SupabaseModule {

    @Provides
    @Singleton
    fun provideSupabaseClient(): Any {
        // Mock SupabaseClient for APK generation
        return object {
            val auth = object {
                val sessionStatus = kotlinx.coroutines.flow.MutableStateFlow(null)
            }
        }
    }
}
