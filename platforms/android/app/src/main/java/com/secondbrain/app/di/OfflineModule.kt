package com.secondbrain.app.di

import com.secondbrain.app.data.local.EnhancedBookmarkDao
import com.secondbrain.app.data.repository.OfflineFirstBookmarkRepository
import com.secondbrain.app.sync.OfflineSyncManager
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.components.ViewModelComponent
import dagger.hilt.android.scopes.ViewModelScoped

@Module
@InstallIn(ViewModelComponent::class)
object OfflineModule {

    @Provides
    @ViewModelScoped
    fun provideOfflineSyncManager(
        context: android.content.Context,
        enhancedBookmarkDao: EnhancedBookmarkDao,
        supabaseRepository: Any // Mock for APK generation
    ): OfflineSyncManager {
        return OfflineSyncManager(context, enhancedBookmarkDao, supabaseRepository as com.secondbrain.app.data.remote.SupabaseBookmarkRepository)
    }

    @Provides
    @ViewModelScoped
    fun provideOfflineFirstBookmarkRepository(
        enhancedBookmarkDao: EnhancedBookmarkDao,
        supabaseRepository: Any, // Mock for APK generation
        offlineSyncManager: OfflineSyncManager
    ): OfflineFirstBookmarkRepository {
        return OfflineFirstBookmarkRepository(
            enhancedBookmarkDao,
            supabaseRepository as com.secondbrain.app.data.remote.SupabaseBookmarkRepository,
            offlineSyncManager
        )
    }
}
