package com.brainspark.platform.app.di

import com.brainspark.platform.app.data.remote.supabase.SupabaseClient
import com.brainspark.platform.app.data.repository.SupabaseBookmarkRepository
import com.brainspark.platform.app.data.repository.SupabaseLearningPathRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

/**
 * Hilt module for Supabase dependencies
 * Provides singleton instances for production Brain Spark integration
 */
@Module
@InstallIn(SingletonComponent::class)
object SupabaseModule {
    
    @Provides
    @Singleton
    fun provideSupabaseClient(): SupabaseClient {
        return SupabaseClient()
    }
    
    @Provides
    @Singleton
    fun provideSupabaseBookmarkRepository(
        supabaseClient: SupabaseClient
    ): SupabaseBookmarkRepository {
        return SupabaseBookmarkRepository(supabaseClient)
    }
    
    @Provides
    @Singleton
    fun provideSupabaseLearningPathRepository(
        supabaseClient: SupabaseClient
    ): SupabaseLearningPathRepository {
        return SupabaseLearningPathRepository(supabaseClient)
    }
}