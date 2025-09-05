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
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Twitter API v2 client with rate limiting and error handling
 */
@Singleton
class TwitterApiClient @Inject constructor() {

    private val TAG = "TwitterApiClient"
    private val client = OkHttpClient()
    private val rateLimitMutex = Mutex()

    // Twitter API v2 rate limits: 300 requests per 15 minutes (1 per 3 seconds)
    private var lastRequestTime = 0L
    private val minRequestInterval = 3000L // 3 seconds

    companion object {
        private const val BASE_URL = "https://api.twitter.com/2"
        private const val USER_AGENT = "BrainSpark/1.0"
    }

    /**
     * Fetch user's bookmarks from Twitter
     */
    suspend fun fetchBookmarks(accessToken: String, userId: String): List<Bookmark> {
        return rateLimitMutex.withLock {
            enforceRateLimit()

            val bookmarks = mutableListOf<Bookmark>()
            var paginationToken: String? = null
            var pageCount = 0

            try {
                do {
                    val url = buildBookmarksUrl(userId, paginationToken)
                    val tweets = fetchBookmarksPage(accessToken, url)
                    bookmarks.addAll(tweets)

                    // Twitter pagination
                    paginationToken = extractNextToken(tweets)
                    pageCount++

                    // Safety limit: max 20 pages (200 bookmarks)
                    if (pageCount >= 20) break

                } while (paginationToken != null)

                Log.d(TAG, "Fetched ${bookmarks.size} bookmarks for user $userId")
                bookmarks

            } catch (e: Exception) {
                Log.e(TAG, "Error fetching bookmarks", e)
                emptyList()
            }
        }
    }

    /**
     * Fetch user's liked tweets from Twitter
     */
    suspend fun fetchLikedTweets(accessToken: String, userId: String): List<Bookmark> {
        return rateLimitMutex.withLock {
            enforceRateLimit()

            try {
                val url = "$BASE_URL/users/$userId/liked_tweets?max_results=100&tweet.fields=created_at,public_metrics,text,entities"
                val request = buildRequest(accessToken, url)

                val response = client.newCall(request).execute()
                val responseBody = response.body?.string()

                if (response.isSuccessful && responseBody != null) {
                    parseLikedTweetsResponse(responseBody)
                } else {
                    Log.e(TAG, "Liked tweets fetch failed: ${response.code}")
                    emptyList()
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error fetching liked tweets", e)
                emptyList()
            }
        }
    }

    private suspend fun fetchBookmarksPage(accessToken: String, url: String): List<Bookmark> {
        val request = buildRequest(accessToken, url)
        val response = client.newCall(request).execute()
        val responseBody = response.body?.string()

        return if (response.isSuccessful && responseBody != null) {
            parseBookmarksResponse(responseBody)
        } else {
            Log.e(TAG, "Page fetch failed: ${response.code}")
            emptyList()
        }
    }

    private fun buildBookmarksUrl(userId: String, paginationToken: String?): String {
        val baseUrl = "$BASE_URL/users/$userId/bookmarks?max_results=100&tweet.fields=created_at,public_metrics,text,entities,author_id"
        return if (paginationToken != null) {
            "$baseUrl&pagination_token=$paginationToken"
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

    private fun parseBookmarksResponse(responseBody: String): List<Bookmark> {
        val bookmarks = mutableListOf<Bookmark>()
        val json = JSONObject(responseBody)
        val data = json.optJSONArray("data")

        if (data != null) {
            for (i in 0 until data.length()) {
                try {
                    val tweet = data.getJSONObject(i)

                    val bookmark = Bookmark(
                        id = tweet.getString("id"),
                        title = extractTweetTitle(tweet.getString("text")),
                        url = "https://twitter.com/i/web/status/${tweet.getString("id")}",
                        content = tweet.getString("text"),
                        platform = Platform.TWITTER,
                        platformId = tweet.getString("id"),
                        createdAt = Instant.parse(tweet.getString("created_at")),
                        tags = listOf("twitter", "bookmark"),
                        metadata = mapOf(
                            "author_id" to tweet.optString("author_id", ""),
                            "retweet_count" to tweet.optJSONObject("public_metrics")?.optInt("retweet_count", 0).toString(),
                            "like_count" to tweet.optJSONObject("public_metrics")?.optInt("like_count", 0).toString(),
                            "reply_count" to tweet.optJSONObject("public_metrics")?.optInt("reply_count", 0).toString()
                        )
                    )
                    bookmarks.add(bookmark)
                } catch (e: Exception) {
                    Log.w(TAG, "Error parsing tweet at index $i", e)
                }
            }
        }

        return bookmarks
    }

    private fun parseLikedTweetsResponse(responseBody: String): List<Bookmark> {
        val bookmarks = mutableListOf<Bookmark>()
        val json = JSONObject(responseBody)
        val data = json.optJSONArray("data")

        if (data != null) {
            for (i in 0 until data.length()) {
                try {
                    val tweet = data.getJSONObject(i)

                    val bookmark = Bookmark(
                        id = tweet.getString("id"),
                        title = extractTweetTitle(tweet.getString("text")),
                        url = "https://twitter.com/i/web/status/${tweet.getString("id")}",
                        content = tweet.getString("text"),
                        platform = Platform.TWITTER,
                        platformId = tweet.getString("id"),
                        createdAt = Instant.parse(tweet.getString("created_at")),
                        tags = listOf("twitter", "liked"),
                        metadata = mapOf(
                            "author_id" to tweet.optString("author_id", ""),
                            "retweet_count" to tweet.optJSONObject("public_metrics")?.optInt("retweet_count", 0).toString(),
                            "like_count" to tweet.optJSONObject("public_metrics")?.optInt("like_count", 0).toString(),
                            "reply_count" to tweet.optJSONObject("public_metrics")?.optInt("reply_count", 0).toString()
                        )
                    )
                    bookmarks.add(bookmark)
                } catch (e: Exception) {
                    Log.w(TAG, "Error parsing liked tweet at index $i", e)
                }
            }
        }

        return bookmarks
    }

    private fun extractTweetTitle(text: String): String {
        // Extract first 50 characters as title, avoiding cuts in middle of words
        val words = text.split(" ")
        var title = ""
        var charCount = 0

        for (word in words) {
            if (charCount + word.length + 1 > 50) break
            title += if (title.isEmpty()) word else " $word"
            charCount += word.length + 1
        }

        return if (title.length < text.length) "$title..." else title
    }

    private fun extractNextToken(bookmarks: List<Bookmark>): String? {
        // Twitter API returns pagination tokens in response meta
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
