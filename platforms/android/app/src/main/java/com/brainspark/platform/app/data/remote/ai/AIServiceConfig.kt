package com.brainspark.platform.app.data.remote.ai

import android.content.Context
import android.content.SharedPreferences
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Configuration manager for AI services
 * Handles API keys, endpoints, and service settings
 */
@Singleton
class AIServiceConfig @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private val prefs: SharedPreferences = context.getSharedPreferences(
        AI_SERVICE_PREFS, Context.MODE_PRIVATE
    )
    
    companion object {
        private const val AI_SERVICE_PREFS = "ai_service_config"
        private const val KEY_OPENAI_API_KEY = "openai_api_key"
        private const val KEY_ANTHROPIC_API_KEY = "anthropic_api_key"
        private const val KEY_GOOGLE_API_KEY = "google_api_key"
        private const val KEY_AI_SERVICE_ENABLED = "ai_service_enabled"
        private const val KEY_AI_SERVICE_PROVIDER = "ai_service_provider"
        
        // Default endpoints
        const val OPENAI_BASE_URL = "https://api.openai.com/v1/"
        const val ANTHROPIC_BASE_URL = "https://api.anthropic.com/v1/"
        const val GOOGLE_BASE_URL = "https://generativelanguage.googleapis.com/v1/"
    }
    
    /**
     * Get the currently configured AI service provider
     */
    fun getCurrentProvider(): AIProvider {
        val providerName = prefs.getString(KEY_AI_SERVICE_PROVIDER, AIProvider.OPENAI.name)
        return AIProvider.valueOf(providerName ?: AIProvider.OPENAI.name)
    }
    
    /**
     * Set the AI service provider
     */
    fun setProvider(provider: AIProvider) {
        prefs.edit().putString(KEY_AI_SERVICE_PROVIDER, provider.name).apply()
    }
    
    /**
     * Get API key for the specified provider
     */
    fun getApiKey(provider: AIProvider): String? {
        return when (provider) {
            AIProvider.OPENAI -> prefs.getString(KEY_OPENAI_API_KEY, null)
            AIProvider.ANTHROPIC -> prefs.getString(KEY_ANTHROPIC_API_KEY, null)
            AIProvider.GOOGLE -> prefs.getString(KEY_GOOGLE_API_KEY, null)
        }
    }
    
    /**
     * Set API key for the specified provider
     */
    fun setApiKey(provider: AIProvider, apiKey: String) {
        val key = when (provider) {
            AIProvider.OPENAI -> KEY_OPENAI_API_KEY
            AIProvider.ANTHROPIC -> KEY_ANTHROPIC_API_KEY
            AIProvider.GOOGLE -> KEY_GOOGLE_API_KEY
        }
        prefs.edit().putString(key, apiKey).apply()
    }
    
    /**
     * Check if AI service is enabled
     */
    fun isAIEnabled(): Boolean {
        return prefs.getBoolean(KEY_AI_SERVICE_ENABLED, false)
    }
    
    /**
     * Enable or disable AI service
     */
    fun setAIEnabled(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_AI_SERVICE_ENABLED, enabled).apply()
    }
    
    /**
     * Check if the current provider has a valid API key
     */
    fun hasValidApiKey(): Boolean {
        val provider = getCurrentProvider()
        val apiKey = getApiKey(provider)
        return !apiKey.isNullOrBlank()
    }
    
    /**
     * Get base URL for the current provider
     */
    fun getBaseUrl(): String {
        return when (getCurrentProvider()) {
            AIProvider.OPENAI -> OPENAI_BASE_URL
            AIProvider.ANTHROPIC -> ANTHROPIC_BASE_URL
            AIProvider.GOOGLE -> GOOGLE_BASE_URL
        }
    }
    
    /**
     * Clear all API keys (for security)
     */
    fun clearApiKeys() {
        prefs.edit()
            .remove(KEY_OPENAI_API_KEY)
            .remove(KEY_ANTHROPIC_API_KEY)
            .remove(KEY_GOOGLE_API_KEY)
            .apply()
    }
}

/**
 * Supported AI service providers
 */
enum class AIProvider(val displayName: String) {
    OPENAI("OpenAI GPT"),
    ANTHROPIC("Anthropic Claude"),
    GOOGLE("Google Gemini")
}
