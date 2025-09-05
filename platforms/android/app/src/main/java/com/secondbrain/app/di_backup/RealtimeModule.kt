package com.secondbrain.app.di

import com.secondbrain.app.realtime.RealtimeManager
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.components.ViewModelComponent
import dagger.hilt.android.scopes.ViewModelScoped

@Module
@InstallIn(ViewModelComponent::class)
object RealtimeModule {

    @Provides
    @ViewModelScoped
    fun provideRealtimeManager(
        context: android.content.Context,
        supabaseClient: Any // Mock for APK generation
    ): RealtimeManager {
        return RealtimeManager(context, supabaseClient as io.github.jan.supabase.SupabaseClient)
    }
}
