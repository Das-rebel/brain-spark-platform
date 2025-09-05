package com.secondbrain.app.auth.platforms

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.google.gson.Gson
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Secure token storage using Android's EncryptedSharedPreferences
 */
@Singleton
class TokenStorage @Inject constructor(
    private val context: Context
) {
    private val gson = Gson()

    private val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    private val sharedPreferences: SharedPreferences = EncryptedSharedPreferences.create(
        context,
        PREFS_NAME,
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )

    companion object {
        private const val PREFS_NAME = "brainspark_auth_tokens"
        private const val KEY_ACCESS_TOKEN = "access_token"
        private const val KEY_REFRESH_TOKEN = "refresh_token"
        private const val KEY_TOKEN_TYPE = "token_type"
        private const val KEY_EXPIRES_AT = "expires_at"
        private const val KEY_USER_INFO = "user_info"
        private const val KEY_PLATFORM = "platform"
    }

    /**
     * Store authentication tokens and user info
     */
    suspend fun storeTokens(
        platform: Platform,
        tokenResponse: TokenResponse,
        userInfo: UserInfo
    ) = withContext(Dispatchers.IO) {
        sharedPreferences.edit()
            .putString("${platform.name}_$KEY_ACCESS_TOKEN", tokenResponse.accessToken)
            .putString("${platform.name}_$KEY_REFRESH_TOKEN", tokenResponse.refreshToken)
            .putString("${platform.name}_$KEY_TOKEN_TYPE", tokenResponse.tokenType)
            .putLong("${platform.name}_$KEY_EXPIRES_AT",
                System.currentTimeMillis() + (tokenResponse.expiresIn ?: 3600) * 1000)
            .putString("${platform.name}_$KEY_USER_INFO", gson.toJson(userInfo))
            .putString("${platform.name}_$KEY_PLATFORM", platform.name)
            .apply()
    }

    /**
     * Retrieve stored tokens for a platform
     */
    suspend fun getTokens(platform: Platform): TokenResponse? = withContext(Dispatchers.IO) {
        val accessToken = sharedPreferences.getString("${platform.name}_$KEY_ACCESS_TOKEN", null)
        val refreshToken = sharedPreferences.getString("${platform.name}_$KEY_REFRESH_TOKEN", null)
        val tokenType = sharedPreferences.getString("${platform.name}_$KEY_TOKEN_TYPE", "Bearer")
        val expiresAt = sharedPreferences.getLong("${platform.name}_$KEY_EXPIRES_AT", 0)

        if (accessToken != null) {
            TokenResponse(
                accessToken = accessToken,
                refreshToken = refreshToken,
                expiresIn = (expiresAt - System.currentTimeMillis()) / 1000,
                tokenType = tokenType
            )
        } else {
            null
        }
    }

    /**
     * Retrieve stored user info for a platform
     */
    suspend fun getUserInfo(platform: Platform): UserInfo? = withContext(Dispatchers.IO) {
        val userInfoJson = sharedPreferences.getString("${platform.name}_$KEY_USER_INFO", null)
        if (userInfoJson != null) {
            try {
                gson.fromJson(userInfoJson, UserInfo::class.java)
            } catch (e: Exception) {
                null
            }
        } else {
            null
        }
    }

    /**
     * Check if tokens exist and are not expired
     */
    suspend fun hasValidTokens(platform: Platform): Boolean = withContext(Dispatchers.IO) {
        val tokens = getTokens(platform)
        tokens != null && (tokens.expiresIn ?: 0) > 300 // 5 minutes buffer
    }

    /**
     * Clear stored tokens and user info for a platform
     */
    suspend fun clearTokens(platform: Platform) = withContext(Dispatchers.IO) {
        sharedPreferences.edit()
            .remove("${platform.name}_$KEY_ACCESS_TOKEN")
            .remove("${platform.name}_$KEY_REFRESH_TOKEN")
            .remove("${platform.name}_$KEY_TOKEN_TYPE")
            .remove("${platform.name}_$KEY_EXPIRES_AT")
            .remove("${platform.name}_$KEY_USER_INFO")
            .remove("${platform.name}_$KEY_PLATFORM")
            .apply()
    }

    /**
     * Get all connected platforms
     */
    suspend fun getConnectedPlatforms(): List<Platform> = withContext(Dispatchers.IO) {
        Platform.values().filter { platform ->
            sharedPreferences.contains("${platform.name}_$KEY_ACCESS_TOKEN")
        }
    }

    /**
     * Update access token (used after refresh)
     */
    suspend fun updateAccessToken(platform: Platform, newAccessToken: String, expiresIn: Long?) = withContext(Dispatchers.IO) {
        sharedPreferences.edit()
            .putString("${platform.name}_$KEY_ACCESS_TOKEN", newAccessToken)
            .putLong("${platform.name}_$KEY_EXPIRES_AT",
                System.currentTimeMillis() + (expiresIn ?: 3600) * 1000)
            .apply()
    }
}
