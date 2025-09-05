package com.secondbrain.app.data.model

import com.secondbrain.app.auth.platforms.Platform
import java.time.Instant

/**
 * Bookmark data model for cross-platform content
 */
data class Bookmark(
    val id: String,
    val title: String,
    val url: String,
    val content: String,
    val platform: Platform,
    val platformId: String,
    val createdAt: Instant,
    val tags: List<String> = emptyList(),
    val metadata: Map<String, String> = emptyMap(),
    val isRead: Boolean = false,
    val isArchived: Boolean = false,
    val priority: Int = 0,
    val category: String? = null
) {
    /**
     * Get display title for UI
     */
    fun getDisplayTitle(): String {
        return if (title.isBlank()) {
            when (platform) {
                Platform.REDDIT -> "Reddit Post"
                Platform.TWITTER -> "Twitter Post"
            }
        } else {
            title
        }
    }

    /**
     * Get content preview for UI
     */
    fun getContentPreview(maxLength: Int = 150): String {
        return if (content.length <= maxLength) {
            content
        } else {
            content.substring(0, maxLength) + "..."
        }
    }

    /**
     * Check if bookmark has valid URL
     */
    fun hasValidUrl(): Boolean {
        return url.isNotBlank() && (url.startsWith("http://") || url.startsWith("https://"))
    }

    /**
     * Get platform-specific icon resource name
     */
    fun getPlatformIconName(): String {
        return when (platform) {
            Platform.REDDIT -> "ic_reddit"
            Platform.TWITTER -> "ic_twitter"
        }
    }

    /**
     * Get formatted creation date
     */
    fun getFormattedDate(): String {
        // Simple date formatting - in real app you'd use a proper formatter
        return createdAt.toString().substring(0, 10)
    }
}