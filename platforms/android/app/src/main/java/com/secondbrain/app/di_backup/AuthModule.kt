package com.secondbrain.app.di

import com.secondbrain.app.auth.EnhancedAuthService
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.components.ViewModelComponent
import dagger.hilt.android.scopes.ViewModelScoped

@Module
@InstallIn(ViewModelComponent::class)
object AuthModule {

    @Provides
    @ViewModelScoped
    fun provideAuthService(
        context: android.content.Context,
        supabaseClient: Any // Mock for APK generation
    ): EnhancedAuthService {
        return EnhancedAuthService(context, supabaseClient)
    }
}
