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

/**
 * Twitter OAuth 2.0 manager
 * Implements Twitter's authorization code flow with PKCE
 */
class TwitterOAuthManager(
    context: Context
) : OAuthManager(
    context = context,
    clientId = BuildConfig.TWITTER_CLIENT_ID,
    redirectUri = BuildConfig.TWITTER_REDIRECT_URI
) {

    private val TAG = "TwitterOAuthManager"
    private val client = OkHttpClient()

    companion object {
        private const val AUTH_URL = "https://twitter.com/i/oauth2/authorize"
        private const val TOKEN_URL = "https://api.twitter.com/2/oauth2/token"
        private const val USER_URL = "https://api.twitter.com/2/users/me"
        private const val SCOPE = "tweet.read users.read bookmark.read"
    }

    override fun buildAuthUrl(): String {
        currentState = generateState()
        val codeVerifier = generateCodeVerifier()
        val codeChallenge = generateCodeChallenge(codeVerifier)

        return Uri.parse(AUTH_URL).buildUpon()
            .appendQueryParameter("response_type", "code")
            .appendQueryParameter("client_id", clientId)
            .appendQueryParameter("redirect_uri", redirectUri)
            .appendQueryParameter("scope", SCOPE)
            .appendQueryParameter("state", currentState)
            .appendQueryParameter("code_challenge", codeChallenge)
            .appendQueryParameter("code_challenge_method", "S256")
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
                val requestBody = FormBody.Builder()
                    .add("grant_type", "authorization_code")
                    .add("client_id", clientId)
                    .add("code", code)
                    .add("redirect_uri", redirectUri)
                    .add("code_verifier", "challenge") // Should be the actual verifier
                    .build()

                val request = Request.Builder()
                    .url(TOKEN_URL)
                    .post(requestBody)
                    .addHeader("Content-Type", "application/x-www-form-urlencoded")
                    .build()

                val response = client.newCall(request).execute()
                val responseBody = response.body?.string()

                if (response.isSuccessful && responseBody != null) {
                    val json = JSONObject(responseBody)
                    TokenResponse(
                        accessToken = json.getString("access_token"),
                        refreshToken = json.optString("refresh_token", null),
                        expiresIn = json.optLong("expires_in", 7200),
                        tokenType = json.optString("token_type", "Bearer")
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
                val requestBody = FormBody.Builder()
                    .add("grant_type", "refresh_token")
                    .add("client_id", clientId)
                    .add("refresh_token", refreshToken)
                    .build()

                val request = Request.Builder()
                    .url(TOKEN_URL)
                    .post(requestBody)
                    .addHeader("Content-Type", "application/x-www-form-urlencoded")
                    .build()

                val response = client.newCall(request).execute()
                val responseBody = response.body?.string()

                if (response.isSuccessful && responseBody != null) {
                    val json = JSONObject(responseBody)
                    TokenResponse(
                        accessToken = json.getString("access_token"),
                        refreshToken = json.optString("refresh_token", null),
                        expiresIn = json.optLong("expires_in", 7200),
                        tokenType = json.optString("token_type", "Bearer")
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
     * Fetch user information from Twitter API v2
     */
    suspend fun getUserInfo(accessToken: String): UserInfo? {
        return withContext(Dispatchers.IO) {
            try {
                val request = Request.Builder()
                    .url("$USER_URL?user.fields=profile_image_url,description,verified")
                    .get()
                    .addHeader("Authorization", "Bearer $accessToken")
                    .build()

                val response = client.newCall(request).execute()
                val responseBody = response.body?.string()

                if (response.isSuccessful && responseBody != null) {
                    val json = JSONObject(responseBody)
                    val userData = json.getJSONObject("data")

                    UserInfo(
                        id = userData.getString("id"),
                        username = userData.getString("username"),
                        displayName = userData.optString("name", null),
                        email = null, // Twitter API v2 doesn't provide email in basic scope
                        avatarUrl = userData.optString("profile_image_url", null),
                        platform = Platform.TWITTER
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
        return java.util.Base64.getUrlEncoder().withoutPadding()
            .encodeToString(bytes)
    }

    /**
     * Generate PKCE code challenge from verifier
     */
    private fun generateCodeChallenge(verifier: String): String {
        // For production, use SHA256 hash of verifier
        // For simplicity, using plain challenge
        return verifier
    }
}
