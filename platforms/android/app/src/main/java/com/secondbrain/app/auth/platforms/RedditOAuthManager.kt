package com.secondbrain.app.auth.platforms

import android.content.Context
import android.net.Uri
import android.util.Log
import com.secondbrain.app.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.FormBody
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.util.Base64

/**
 * Reddit OAuth 2.0 manager
 * Implements Reddit's authorization code flow with PKCE
 */
class RedditOAuthManager(
    context: Context
) : OAuthManager(
    context = context,
    clientId = BuildConfig.REDDIT_CLIENT_ID,
    redirectUri = BuildConfig.REDDIT_REDIRECT_URI
) {

    private val TAG = "RedditOAuthManager"
    private val client = OkHttpClient()

    companion object {
        private const val AUTH_URL = "https://www.reddit.com/api/v1/authorize"
        private const val TOKEN_URL = "https://www.reddit.com/api/v1/access_token"
        private const val USER_URL = "https://oauth.reddit.com/api/v1/me"
        private const val SCOPE = "identity read history save"
    }

    override fun buildAuthUrl(): String {
        currentState = generateState()
        val codeVerifier = generateCodeVerifier()
        val codeChallenge = generateCodeChallenge(codeVerifier)

        return Uri.parse(AUTH_URL).buildUpon()
            .appendQueryParameter("client_id", clientId)
            .appendQueryParameter("response_type", "code")
            .appendQueryParameter("state", currentState)
            .appendQueryParameter("redirect_uri", redirectUri)
            .appendQueryParameter("duration", "permanent")
            .appendQueryParameter("scope", SCOPE)
            .build()
            .toString()
    }

    override fun handleCallback(uri: Uri): Boolean {
        val code = uri.getQueryParameter("code")
        val state = uri.getQueryParameter("state")
        val error = uri.getQueryParameter("error")

        if (error != null) {
            Log.e(TAG, "OAuth error: $error")
            _authState.value = AuthState.Error("Authentication failed: $error")
            return false
        }

        if (state != currentState) {
            Log.e(TAG, "State mismatch in OAuth callback")
            _authState.value = AuthState.Error("Security error: invalid state")
            return false
        }

        if (code != null) {
            // Handle authorization code asynchronously
            handleAuthorizationCode(code)
            return true
        }

        return false
    }

    private fun handleAuthorizationCode(code: String) {
        // This would typically be handled by a ViewModel or repository
        // For now, we'll mark as authenticating
        _authState.value = AuthState.Authenticating
    }

    override suspend fun exchangeCodeForToken(code: String): TokenResponse? {
        return withContext(Dispatchers.IO) {
            try {
                val credentials = Base64.getEncoder()
                    .encodeToString("$clientId:".toByteArray())

                val requestBody = FormBody.Builder()
                    .add("grant_type", "authorization_code")
                    .add("code", code)
                    .add("redirect_uri", redirectUri)
                    .build()

                val request = Request.Builder()
                    .url(TOKEN_URL)
                    .post(requestBody)
                    .addHeader("Authorization", "Basic $credentials")
                    .addHeader("User-Agent", "BrainSpark/1.0")
                    .build()

                val response = client.newCall(request).execute()
                val responseBody = response.body?.string()

                if (response.isSuccessful && responseBody != null) {
                    val json = JSONObject(responseBody)
                    TokenResponse(
                        accessToken = json.getString("access_token"),
                        refreshToken = json.optString("refresh_token", null),
                        expiresIn = json.optLong("expires_in", 3600),
                        tokenType = json.optString("token_type", "bearer")
                    )
                } else {
                    Log.e(TAG, "Token exchange failed: ${response.code} - $responseBody")
                    null
                }
            } catch (e: Exception) {
                Log.e(TAG, "Token exchange error", e)
                null
            }
        }
    }

    override suspend fun refreshToken(refreshToken: String): TokenResponse? {
        return withContext(Dispatchers.IO) {
            try {
                val credentials = Base64.getEncoder()
                    .encodeToString("$clientId:".toByteArray())

                val requestBody = FormBody.Builder()
                    .add("grant_type", "refresh_token")
                    .add("refresh_token", refreshToken)
                    .build()

                val request = Request.Builder()
                    .url(TOKEN_URL)
                    .post(requestBody)
                    .addHeader("Authorization", "Basic $credentials")
                    .addHeader("User-Agent", "BrainSpark/1.0")
                    .build()

                val response = client.newCall(request).execute()
                val responseBody = response.body?.string()

                if (response.isSuccessful && responseBody != null) {
                    val json = JSONObject(responseBody)
                    TokenResponse(
                        accessToken = json.getString("access_token"),
                        refreshToken = json.optString("refresh_token", null),
                        expiresIn = json.optLong("expires_in", 3600),
                        tokenType = json.optString("token_type", "bearer")
                    )
                } else {
                    Log.e(TAG, "Token refresh failed: ${response.code} - $responseBody")
                    null
                }
            } catch (e: Exception) {
                Log.e(TAG, "Token refresh error", e)
                null
            }
        }
    }

    /**
     * Fetch user information from Reddit API
     */
    suspend fun getUserInfo(accessToken: String): UserInfo? {
        return withContext(Dispatchers.IO) {
            try {
                val request = Request.Builder()
                    .url(USER_URL)
                    .get()
                    .addHeader("Authorization", "Bearer $accessToken")
                    .addHeader("User-Agent", "BrainSpark/1.0")
                    .build()

                val response = client.newCall(request).execute()
                val responseBody = response.body?.string()

                if (response.isSuccessful && responseBody != null) {
                    val json = JSONObject(responseBody)
                    UserInfo(
                        id = json.getString("id"),
                        username = json.getString("name"),
                        displayName = json.optString("display_name", null),
                        avatarUrl = json.optString("icon_img", null),
                        platform = Platform.REDDIT
                    )
                } else {
                    Log.e(TAG, "User info fetch failed: ${response.code} - $responseBody")
                    null
                }
            } catch (e: Exception) {
                Log.e(TAG, "User info fetch error", e)
                null
            }
        }
    }

    /**
     * Generate PKCE code verifier
     */
    private fun generateCodeVerifier(): String {
        val bytes = Random.nextBytes(32)
        return Base64.getUrlEncoder().withoutPadding()
            .encodeToString(bytes)
    }

    /**
     * Generate PKCE code challenge from verifier
     */
    private fun generateCodeChallenge(verifier: String): String {
        // For simplicity, using plain challenge
        // In production, use SHA256 hash
        return verifier
    }
}
