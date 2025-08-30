package com.brainspark.platform.app.data.remote

import com.brainspark.platform.app.data.model.Bookmark
import com.brainspark.platform.app.data.model.Collection
import kotlinx.coroutines.flow.Flow

/**
 * AI Service interface for Smart Actions and AI-powered features
 */
interface AIService {
    
    /**
     * Generate smart action suggestions based on user's bookmarks and learning patterns
     */
    suspend fun generateSmartActions(
        bookmarks: List<Bookmark>,
        collections: List<Collection>
    ): List<SmartAction>
    
    /**
     * Analyze learning patterns and suggest improvements
     */
    suspend fun analyzeLearningPatterns(
        bookmarks: List<Bookmark>,
        collections: List<Collection>
    ): LearningAnalysis
    
    /**
     * Generate personalized learning recommendations
     */
    suspend fun generateLearningRecommendations(
        bookmarks: List<Bookmark>,
        collections: List<Collection>
    ): List<LearningRecommendation>
    
    /**
     * Extract insights from bookmark content and metadata
     */
    suspend fun extractBookmarkInsights(bookmark: Bookmark): BookmarkInsights
}

/**
 * Smart Action data class representing AI-generated actionable items
 */
data class SmartAction(
    val id: String,
    val title: String,
    val description: String,
    val priority: Priority,
    val category: ActionCategory,
    val estimatedTime: Int, // in minutes
    val confidence: Int, // 0-100
    val actionType: ActionType,
    val relatedBookmarkId: Long? = null,
    val relatedCollectionId: Long? = null
)

/**
 * Learning Analysis data class
 */
data class LearningAnalysis(
    val totalLearningTime: Int, // in minutes
    val averageSessionLength: Int, // in minutes
    val preferredTopics: List<String>,
    val learningStreak: Int,
    val areasForImprovement: List<String>,
    val recommendedFocus: String
)

/**
 * Learning Recommendation data class
 */
data class LearningRecommendation(
    val id: String,
    val title: String,
    val description: String,
    val difficulty: String,
    val estimatedTime: Int, // in minutes
    val reason: String,
    val confidence: Int // 0-100
)

/**
 * Bookmark Insights data class
 */
data class BookmarkInsights(
    val keyTopics: List<String>,
    val difficulty: String,
    val estimatedReadTime: Int, // in minutes
    val relatedConcepts: List<String>,
    val actionability: Int // 0-100
)

/**
 * Priority levels for Smart Actions
 */
enum class Priority {
    HIGH, MEDIUM, LOW
}

/**
 * Categories for Smart Actions
 */
enum class ActionCategory {
    LEARNING, PRACTICE, ORGANIZE, REVIEW, EXPLORE
}

/**
 * Types of actions that can be performed
 */
enum class ActionType {
    READ_ARTICLE,
    PRACTICE_EXERCISE,
    CREATE_NOTES,
    REVIEW_MATERIAL,
    EXPLORE_TOPIC,
    ORGANIZE_CONTENT
}
