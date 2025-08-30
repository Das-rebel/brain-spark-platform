package com.brainspark.platform.app.data.remote.ai

import com.brainspark.platform.app.data.model.Bookmark
import com.brainspark.platform.app.data.model.Collection
import java.util.Date

// Shared AI Data Classes
data class UserBehaviorAnalysis(
    val totalBookmarks: Int,
    val totalCollections: Int,
    val bookmarkAnalysis: BookmarkPatternAnalysis,
    val collectionAnalysis: CollectionPatternAnalysis,
    val learningPatterns: LearningPatternAnalysis,
    val engagementPatterns: EngagementPatternAnalysis,
    val contentComplexity: ContentComplexityAnalysis? = null,
    val learningVelocity: LearningVelocityAnalysis? = null,
    val knowledgeGaps: KnowledgeGapAnalysis? = null
)

data class BookmarkPatternAnalysis(
    val domains: List<String>,
    val favoriteCount: Int,
    val archivedCount: Int,
    val averageOpenCount: Int,
    val mostActiveDomain: String?,
    val leastActiveDomain: String?
)

data class CollectionPatternAnalysis(
    val totalCollections: Int,
    val averageBookmarksPerCollection: Double,
    val incompleteCollections: List<Collection>,
    val mostActiveCollection: Collection?,
    val leastActiveCollection: Collection?
)

data class LearningPatternAnalysis(
    val domains: List<String>,
    val learningStreak: Int,
    val preferredTopics: List<String>,
    val areasForImprovement: List<String>
)

data class EngagementPatternAnalysis(
    val totalEngagement: Double,
    val averageEngagement: Double,
    val mostEngagedBookmarks: List<Bookmark>,
    val leastEngagedBookmarks: List<Bookmark>,
    val engagementTrend: String
)

data class ContentAnalysisPattern(
    val totalBookmarks: Int,
    val averageReadTime: Double,
    val difficultyDistribution: Map<String, Int>,
    val topicDistribution: Map<String, Int>,
    val engagementMetrics: Map<String, Double>
)

// Enhanced AI Engine Data Classes
data class ContentComplexityAnalysis(
    val averageComplexity: Double,
    val complexityDistribution: Map<String, Int>,
    val mostComplexTopics: List<String>,
    val leastComplexTopics: List<String>
)

data class LearningVelocityAnalysis(
    val averagePace: Double,
    val learningTrend: String,
    val accelerationRate: Double,
    val recommendedPace: Double
)

data class KnowledgeGapAnalysis(
    val uncoveredDomains: List<String>,
    val weakAreas: List<String>,
    val strongAreas: List<String>,
    val domainStrengths: List<DomainStrength>
)

data class DomainStrength(
    val domain: String,
    val strength: Double,
    val bookmarkCount: Int
)

data class UserFeedback(
    val actionId: String,
    val rating: Int, // 1-5 scale
    val completed: Boolean,
    val timeSpent: Int, // in minutes
    val helpful: Boolean,
    val comment: String? = null,
    val timestamp: Long = System.currentTimeMillis()
)

data class UserHistory(
    val userId: String,
    val preferences: Map<String, Double>, // domain -> weight
    val completedActions: List<String>,
    val feedbackHistory: List<UserFeedback>,
    val lastUpdated: Long = System.currentTimeMillis()
)

// Enhanced Learning Path Data Classes
data class LearningPath(
    val id: String,
    val topic: String,
    val userId: String,
    val currentLevel: String, // Changed to String to match usage
    val targetLevel: String, // Changed to String to match usage
    val modules: List<LearningModule>,
    val milestones: List<LearningMilestone>,
    val estimatedDuration: Int, // in minutes
    val progress: Double, // 0.0 to 100.0
    val status: LearningPathStatus,
    val createdAt: Date,
    val lastUpdated: Date
)

data class LearningModule(
    val id: String,
    val title: String,
    val description: String,
    val difficulty: String, // Changed to String to match usage
    val estimatedTime: Int, // in minutes
    val prerequisites: List<String> = emptyList(), // module IDs with default
    val content: List<LearningContent> = emptyList(), // with default
    val assessment: LearningAssessment? = null // with default
)

data class LearningContent(
    val id: String,
    val type: ContentType,
    val title: String,
    val description: String,
    val url: String?,
    val estimatedTime: Int // in minutes
)

data class LearningAssessment(
    val id: String,
    val questions: List<AssessmentQuestion>,
    val passingScore: Double, // 0.0 to 1.0
    val timeLimit: Int? // in minutes, null for no limit
)

data class AssessmentQuestion(
    val id: String,
    val question: String,
    val options: List<String>,
    val correctAnswer: Int,
    val explanation: String?
)

data class LearningMilestone(
    val id: String,
    val title: String,
    val description: String,
    val targetModules: List<String>, // module IDs
    val reward: String?,
    val estimatedCompletionTime: Int // in minutes
)

data class LearningPathProgress(
    val pathId: String,
    val currentModuleIndex: Int,
    val completedModules: List<String>, // module IDs
    val currentProgress: Double, // 0.0 to 100.0
    val timeSpent: Int, // in minutes
    val lastActivity: Date
)

data class LearningPathAnalytics(
    val pathId: String,
    val completionRate: Double, // 0.0 to 1.0
    val averageTimePerModule: Int, // in minutes
    val learningVelocity: Double, // modules per hour
    val difficultyProgression: List<DifficultyProgression>,
    val timeSpent: Int, // in minutes
    val lastActivity: Date
)

data class DifficultyProgression(
    val pathId: String, // Changed from moduleId to pathId
    val difficultyTrend: String, // Changed from difficulty to difficultyTrend
    val averageTimePerLevel: Int, // Changed from completionTime to averageTimePerLevel
    val confidenceGrowth: Double // Changed from performance to confidenceGrowth
)

enum class LearningPathStatus {
    NOT_STARTED,
    IN_PROGRESS,
    COMPLETED,
    PAUSED,
    ABANDONED
}

enum class ContentType {
    ARTICLE,
    VIDEO,
    INTERACTIVE,
    EXERCISE,
    QUIZ,
    PROJECT
}

// Missing data classes
data class UserLearningHistory(
    val userId: String,
    val completedPaths: List<String>,
    val averagePerformance: Double,
    val learningVelocity: Double,
    val preferredTopics: List<String>,
    val lastActivity: Date
)

data class PathPerformanceAnalysis(
    val averagePerformance: Double,
    val completionRate: Double,
    val timeEfficiency: Double,
    val difficultyMastery: Double
)

// Smart Content Organization Data Classes
data class ContentCluster(
    val id: String,
    val name: String,
    val description: String,
    val topics: List<String>,
    val bookmarks: List<Bookmark>,
    val similarityScore: Double,
    val createdAt: Date
)

data class ContentCategory(
    val primary: String,
    val subCategories: List<String>,
    val confidence: Double,
    val metadata: Map<String, String>
)

data class SemanticMatch(
    val bookmarkId: String,
    val similarity: Double
)
