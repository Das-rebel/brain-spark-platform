package com.brainspark.platform.app.data.remote.supabase.models

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import java.util.Date

/**
 * Supabase bookmark model matching the production database schema
 */
@Serializable
data class SupabaseBookmark(
    val id: String,
    val title: String,
    val url: String,
    val description: String? = null,
    val favicon: String? = null,
    val thumbnail: String? = null,
    @SerialName("user_id")
    val userId: String,
    @SerialName("collection_id")
    val collectionId: String? = null,
    val tags: List<String> = emptyList(),
    val notes: String? = null,
    @SerialName("is_favorite")
    val isFavorite: Boolean = false,
    @SerialName("is_read")
    val isRead: Boolean = false,
    @SerialName("read_time_minutes")
    val readTimeMinutes: Int? = null,
    val priority: String = "medium", // "low", "medium", "high"
    val category: String? = null,
    @SerialName("source_platform")
    val sourcePlatform: String? = null,
    @SerialName("content_type")
    val contentType: String = "article", // "article", "video", "podcast", "document"
    @SerialName("ai_summary")
    val aiSummary: String? = null,
    @SerialName("ai_tags")
    val aiTags: List<String> = emptyList(),
    @SerialName("ai_confidence")
    val aiConfidence: Float? = null,
    @SerialName("created_at")
    val createdAt: String,
    @SerialName("updated_at")
    val updatedAt: String,
    @SerialName("archived_at")
    val archivedAt: String? = null
)

/**
 * Collection model for organizing bookmarks
 */
@Serializable
data class SupabaseCollection(
    val id: String,
    val name: String,
    val description: String? = null,
    @SerialName("user_id")
    val userId: String,
    val color: String? = null,
    val icon: String? = null,
    @SerialName("is_public")
    val isPublic: Boolean = false,
    @SerialName("bookmark_count")
    val bookmarkCount: Int = 0,
    @SerialName("created_at")
    val createdAt: String,
    @SerialName("updated_at")
    val updatedAt: String
)

/**
 * Learning path model for educational content
 */
@Serializable
data class SupabaseLearningPath(
    val id: String,
    val title: String,
    val description: String,
    @SerialName("user_id")
    val userId: String,
    val difficulty: String = "beginner", // "beginner", "intermediate", "advanced"
    @SerialName("estimated_hours")
    val estimatedHours: Int = 0,
    val category: String = "general",
    val tags: List<String> = emptyList(),
    @SerialName("is_trending")
    val isTrending: Boolean = false,
    @SerialName("is_bookmarked")
    val isBookmarked: Boolean = false,
    @SerialName("total_milestones")
    val totalMilestones: Int = 0,
    @SerialName("completed_milestones")
    val completedMilestones: Int = 0,
    val progress: Float = 0.0f,
    @SerialName("created_at")
    val createdAt: String,
    @SerialName("updated_at")
    val updatedAt: String
)

/**
 * Learning milestone model for tracking progress
 */
@Serializable
data class SupabaseLearningMilestone(
    val id: String,
    @SerialName("learning_path_id")
    val learningPathId: String,
    val title: String,
    val description: String? = null,
    @SerialName("order_index")
    val orderIndex: Int,
    @SerialName("is_completed")
    val isCompleted: Boolean = false,
    @SerialName("completed_at")
    val completedAt: String? = null,
    @SerialName("estimated_minutes")
    val estimatedMinutes: Int = 0,
    val resources: List<String> = emptyList(), // URLs or resource IDs
    @SerialName("created_at")
    val createdAt: String,
    @SerialName("updated_at")
    val updatedAt: String
)

/**
 * Actionable task model for productivity tracking
 */
@Serializable
data class SupabaseActionable(
    val id: String,
    val title: String,
    val description: String? = null,
    @SerialName("user_id")
    val userId: String,
    val status: String = "pending", // "pending", "in_progress", "completed", "cancelled"
    val priority: String = "medium", // "low", "medium", "high"
    val category: String = "general",
    @SerialName("due_date")
    val dueDate: String? = null,
    @SerialName("estimated_minutes")
    val estimatedMinutes: Int? = null,
    val tags: List<String> = emptyList(),
    @SerialName("is_recurring")
    val isRecurring: Boolean = false,
    @SerialName("recurrence_pattern")
    val recurrencePattern: String? = null,
    @SerialName("related_bookmark_id")
    val relatedBookmarkId: String? = null,
    @SerialName("related_learning_path_id")
    val relatedLearningPathId: String? = null,
    @SerialName("ai_generated")
    val aiGenerated: Boolean = false,
    @SerialName("completed_at")
    val completedAt: String? = null,
    @SerialName("created_at")
    val createdAt: String,
    @SerialName("updated_at")
    val updatedAt: String
)

/**
 * User profile model for account management
 */
@Serializable
data class SupabaseUserProfile(
    val id: String,
    val email: String,
    @SerialName("display_name")
    val displayName: String? = null,
    @SerialName("avatar_url")
    val avatarUrl: String? = null,
    val timezone: String? = null,
    @SerialName("learning_streak")
    val learningStreak: Int = 0,
    @SerialName("total_bookmarks")
    val totalBookmarks: Int = 0,
    @SerialName("total_learning_paths")
    val totalLearningPaths: Int = 0,
    @SerialName("total_actionables_completed")
    val totalActionablesCompleted: Int = 0,
    val preferences: Map<String, String> = emptyMap(),
    @SerialName("created_at")
    val createdAt: String,
    @SerialName("updated_at")
    val updatedAt: String,
    @SerialName("last_active_at")
    val lastActiveAt: String? = null
)