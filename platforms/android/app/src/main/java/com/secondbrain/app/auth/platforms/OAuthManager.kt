package com.secondbrain.app.auth.platforms

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.browser.customtabs.CustomTabsIntent
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlin.random.Random

/**
 * Base OAuth manager for platform authentication
 */
abstract class OAuthManager(
    protected val context: Context,
    protected val clientId: String,
    protected val redirectUri: String
) {
    protected val _authState = MutableStateFlow<AuthState>(AuthState.Unauthenticated)
    val authState: StateFlow<AuthState> = _authState

    protected var currentState: String? = null

    /**
     * Generate a secure random state parameter for OAuth
     */
    protected fun generateState(): String {
        return Random.nextBytes(32).joinToString("") { "%02x".format(it) }
    }

    /**
     * Start OAuth flow by opening browser
     */
    protected fun startOAuthFlow(url: String) {
        val customTabsIntent = CustomTabsIntent.Builder().build()
        customTabsIntent.launchUrl(context, Uri.parse(url))
    }

    /**
     * Handle OAuth callback from redirect URI
     */
    abstract fun handleCallback(uri: Uri): Boolean

    /**
     * Build authorization URL for the platform
     */
    abstract fun buildAuthUrl(): String

    /**
     * Exchange authorization code for access token
     */
    abstract suspend fun exchangeCodeForToken(code: String): TokenResponse?

    /**
     * Refresh access token
     */
    abstract suspend fun refreshToken(refreshToken: String): TokenResponse?
}

/**
 * OAuth authentication states
 */
sealed class AuthState {
    object Unauthenticated : AuthState()
    object Authenticating : AuthState()
    data class Authenticated(val userInfo: UserInfo) : AuthState()
    data class Error(val message: String) : AuthState()
}

/**
 * User information from OAuth
 */
data class UserInfo(
    val id: String,
    val username: String,
    val displayName: String? = null,
    val email: String? = null,
    val avatarUrl: String? = null,
    val platform: Platform
)

/**
 * Token response from OAuth
 */
data class TokenResponse(
    val accessToken: String,
    val refreshToken: String? = null,
    val expiresIn: Long? = null,
    val tokenType: String = "Bearer"
)

/**
 * Supported platforms
 */
enum class Platform {
    REDDIT,
    TWITTER
}
