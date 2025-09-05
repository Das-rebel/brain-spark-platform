package com.secondbrain.app.data.platforms

import android.util.Log
import com.secondbrain.app.auth.platforms.Platform
import com.secondbrain.app.data.model.Bookmark
import kotlinx.coroutines.delay
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.format.DateTimeFormatter
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Reddit API client with rate limiting and error handling
 */
@Singleton
class RedditApiClient @Inject constructor() {

    private val TAG = "RedditApiClient"
    private val client = OkHttpClient()
    private val rateLimitMutex = Mutex()

    // Reddit API rate limits: 600 requests per 10 minutes (1 per second)
    private var lastRequestTime = 0L
    private val minRequestInterval = 1000L // 1 second

    companion object {
        private const val BASE_URL = "https://oauth.reddit.com"
        private const val USER_AGENT = "BrainSpark/1.0"
    }

    /**
     * Fetch user's saved posts from Reddit
     */
    suspend fun fetchSavedPosts(accessToken: String, username: String): List<Bookmark> {
        return rateLimitMutex.withLock {
            enforceRateLimit()

            val bookmarks = mutableListOf<Bookmark>()
            var after: String? = null
            var pageCount = 0

            try {
                do {
                    val url = buildSavedPostsUrl(username, after)
                    val posts = fetchSavedPostsPage(accessToken, url)
                    bookmarks.addAll(posts)

                    // Reddit pagination
                    after = extractAfterToken(posts)
                    pageCount++

                    // Safety limit: max 50 pages (5000 posts)
                    if (pageCount >= 50) break

                } while (after != null)

                Log.d(TAG, "Fetched ${bookmarks.size} saved posts for user $username")
                bookmarks

            } catch (e: Exception) {
                Log.e(TAG, "Error fetching saved posts", e)
                emptyList()
            }
        }
    }

    /**
     * Fetch user's comments from Reddit
     */
    suspend fun fetchComments(accessToken: String, username: String): List<Bookmark> {
        return rateLimitMutex.withLock {
            enforceRateLimit()

            try {
                val url = "$BASE_URL/user/$username/comments?limit=100&sort=new"
                val request = buildRequest(accessToken, url)

                val response = client.newCall(request).execute()
                val responseBody = response.body?.string()

                if (response.isSuccessful && responseBody != null) {
                    parseCommentsResponse(responseBody, username)
                } else {
                    Log.e(TAG, "Comments fetch failed: ${response.code}")
                    emptyList()
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error fetching comments", e)
                emptyList()
            }
        }
    }

    /**
     * Fetch user's subscribed subreddits
     */
    suspend fun fetchSubscribedSubreddits(accessToken: String): List<String> {
        return rateLimitMutex.withLock {
            enforceRateLimit()

            try {
                val url = "$BASE_URL/subreddits/mine/subscriber?limit=100"
                val request = buildRequest(accessToken, url)

                val response = client.newCall(request).execute()
                val responseBody = response.body?.string()

                if (response.isSuccessful && responseBody != null) {
                    parseSubredditsResponse(responseBody)
                } else {
                    Log.e(TAG, "Subreddits fetch failed: ${response.code}")
                    emptyList()
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error fetching subreddits", e)
                emptyList()
            }
        }
    }

    private suspend fun fetchSavedPostsPage(accessToken: String, url: String): List<Bookmark> {
        val request = buildRequest(accessToken, url)
        val response = client.newCall(request).execute()
        val responseBody = response.body?.string()

        return if (response.isSuccessful && responseBody != null) {
            parseSavedPostsResponse(responseBody)
        } else {
            Log.e(TAG, "Page fetch failed: ${response.code}")
            emptyList()
        }
    }

    private fun buildSavedPostsUrl(username: String, after: String?): String {
        val baseUrl = "$BASE_URL/user/$username/saved?limit=100&type=links"
        return if (after != null) {
            "$baseUrl&after=$after"
        } else {
            baseUrl
        }
    }

    private fun buildRequest(accessToken: String, url: String): Request {
        return Request.Builder()
            .url(url)
            .get()
            .addHeader("Authorization", "Bearer $accessToken")
            .addHeader("User-Agent", USER_AGENT)
            .build()
    }

    private fun parseSavedPostsResponse(responseBody: String): List<Bookmark> {
        val bookmarks = mutableListOf<Bookmark>()
        val json = JSONObject(responseBody)
        val data = json.getJSONObject("data")
        val children = data.getJSONArray("children")

        for (i in 0 until children.length()) {
            try {
                val child = children.getJSONObject(i)
                val postData = child.getJSONObject("data")

                val bookmark = Bookmark(
                    id = postData.getString("id"),
                    title = postData.optString("title", "Untitled"),
                    url = postData.optString("url", ""),
                    content = postData.optString("selftext", ""),
                    platform = Platform.REDDIT,
                    platformId = postData.getString("id"),
                    createdAt = Instant.ofEpochSecond(postData.getLong("created_utc")),
                    tags = listOf(
                        "reddit",
                        "r/${postData.optString("subreddit", "unknown")}"
                    ),
                    metadata = mapOf(
                        "subreddit" to postData.optString("subreddit", ""),
                        "author" to postData.optString("author", ""),
                        "score" to postData.optInt("score", 0).toString(),
                        "num_comments" to postData.optInt("num_comments", 0).toString()
                    )
                )
                bookmarks.add(bookmark)
            } catch (e: Exception) {
                Log.w(TAG, "Error parsing post at index $i", e)
            }
        }

        return bookmarks
    }

    private fun parseCommentsResponse(responseBody: String, username: String): List<Bookmark> {
        val bookmarks = mutableListOf<Bookmark>()
        val json = JSONObject(responseBody)
        val data = json.getJSONObject("data")
        val children = data.getJSONArray("children")

        for (i in 0 until children.length()) {
            try {
                val child = children.getJSONObject(i)
                val commentData = child.getJSONObject("data")

                val bookmark = Bookmark(
                    id = commentData.getString("id"),
                    title = "Comment in r/${commentData.optString("subreddit", "unknown")}",
                    url = "https://reddit.com${commentData.optString("permalink", "")}",
                    content = commentData.optString("body", ""),
                    platform = Platform.REDDIT,
                    platformId = commentData.getString("id"),
                    createdAt = Instant.ofEpochSecond(commentData.getLong("created_utc")),
                    tags = listOf(
                        "reddit",
                        "comment",
                        "r/${commentData.optString("subreddit", "unknown")}"
                    ),
                    metadata = mapOf(
                        "subreddit" to commentData.optString("subreddit", ""),
                        "author" to username,
                        "score" to commentData.optInt("score", 0).toString(),
                        "parent_post" to commentData.optString("link_title", "")
                    )
                )
                bookmarks.add(bookmark)
            } catch (e: Exception) {
                Log.w(TAG, "Error parsing comment at index $i", e)
            }
        }

        return bookmarks
    }

    private fun parseSubredditsResponse(responseBody: String): List<String> {
        val subreddits = mutableListOf<String>()
        val json = JSONObject(responseBody)
        val data = json.getJSONObject("data")
        val children = data.getJSONArray("children")

        for (i in 0 until children.length()) {
            try {
                val child = children.getJSONObject(i)
                val subredditData = child.getJSONObject("data")
                val displayName = subredditData.getString("display_name")
                subreddits.add(displayName)
            } catch (e: Exception) {
                Log.w(TAG, "Error parsing subreddit at index $i", e)
            }
        }

        return subreddits
    }

    private fun extractAfterToken(posts: List<Bookmark>): String? {
        // Reddit API returns 'after' token in response
        // This is a simplified implementation
        return null // TODO: Implement proper pagination
    }

    private suspend fun enforceRateLimit() {
        val now = System.currentTimeMillis()
        val timeSinceLastRequest = now - lastRequestTime

        if (timeSinceLastRequest < minRequestInterval) {
            val delayTime = minRequestInterval - timeSinceLastRequest
            Log.d(TAG, "Rate limiting: delaying ${delayTime}ms")
            delay(delayTime)
        }

        lastRequestTime = System.currentTimeMillis()
    }
}
