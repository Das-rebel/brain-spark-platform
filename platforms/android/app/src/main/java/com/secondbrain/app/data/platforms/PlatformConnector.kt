package com.secondbrain.app.data.platforms

import com.secondbrain.app.auth.platforms.Platform
import com.secondbrain.app.data.model.Bookmark
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Unified platform connector for Reddit and Twitter
 */
@Singleton
class PlatformConnector @Inject constructor(
    private val redditApiClient: RedditApiClient,
    private val twitterApiClient: TwitterApiClient
) {

    /**
     * Fetch bookmarks from specified platform
     */
    suspend fun fetchBookmarks(
        platform: Platform,
        accessToken: String,
        userId: String,
        username: String? = null
    ): List<Bookmark> {
        return when (platform) {
            Platform.REDDIT -> {
                if (username != null) {
                    val savedPosts = redditApiClient.fetchSavedPosts(accessToken, username)
                    val comments = redditApiClient.fetchComments(accessToken, username)
                    savedPosts + comments
                } else {
                    emptyList()
                }
            }
            Platform.TWITTER -> {
                val bookmarks = twitterApiClient.fetchBookmarks(accessToken, userId)
                val likedTweets = twitterApiClient.fetchLikedTweets(accessToken, userId)
                bookmarks + likedTweets
            }
        }
    }

    /**
     * Fetch subscribed communities/channels from platform
     */
    suspend fun fetchSubscriptions(
        platform: Platform,
        accessToken: String
    ): List<String> {
        return when (platform) {
            Platform.REDDIT -> redditApiClient.fetchSubscribedSubreddits(accessToken)
            Platform.TWITTER -> emptyList() // Twitter doesn't have explicit subscriptions in v2 API
        }
    }

    /**
     * Test platform API connectivity
     */
    suspend fun testConnection(
        platform: Platform,
        accessToken: String
    ): Boolean {
        return try {
            when (platform) {
                Platform.REDDIT -> {
                    // Try to fetch a small amount of data
                    redditApiClient.fetchSubscribedSubreddits(accessToken).isNotEmpty()
                }
                Platform.TWITTER -> {
                    // Try to fetch a small amount of data
                    twitterApiClient.fetchLikedTweets(accessToken, "test").isNotEmpty()
                }
            }
        } catch (e: Exception) {
            false
        }
    }
}
