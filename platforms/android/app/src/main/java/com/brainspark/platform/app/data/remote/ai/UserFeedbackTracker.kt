package com.brainspark.platform.app.data.remote.ai

import com.brainspark.platform.app.data.remote.SmartAction
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Tracks user feedback for smart actions to improve future recommendations
 */
@Singleton
class UserFeedbackTracker @Inject constructor() {
    
    private val feedbackDatabase = mutableMapOf<String, MutableList<UserFeedback>>()
    private val userHistories = mutableMapOf<String, UserHistory>()
    private val actionPerformance = mutableMapOf<String, ActionPerformance>()
    
    /**
     * Record user feedback for a specific action
     */
    fun recordFeedback(actionId: String, feedback: UserFeedback) {
        if (!feedbackDatabase.containsKey(actionId)) {
            feedbackDatabase[actionId] = mutableListOf()
        }
        feedbackDatabase[actionId]?.add(feedback)
        
        // Update action performance metrics
        updateActionPerformance(actionId, feedback)
        
        // Update user history
        updateUserHistory(feedback)
    }
    
    /**
     * Filter and rank actions based on user feedback
     */
    fun filterAndRankActions(actions: List<SmartAction>): List<SmartAction> {
        return actions.sortedByDescending { action ->
            val performance = actionPerformance[action.id]
            val feedback = feedbackDatabase[action.id]
            
            // Calculate score based on performance and feedback
            calculateActionScore(performance, feedback)
        }
    }
    
    /**
     * Get user history for personalized recommendations
     */
    fun getUserHistory(userId: String): UserHistory {
        return userHistories[userId] ?: UserHistory(
            userId = userId,
            preferences = emptyMap(),
            completedActions = emptyList(),
            feedbackHistory = emptyList()
        )
    }
    
    /**
     * Get feedback statistics for an action
     */
    fun getActionFeedbackStats(actionId: String): ActionFeedbackStats? {
        val feedback = feedbackDatabase[actionId] ?: return null
        
        if (feedback.isEmpty()) return null
        
        val totalFeedback = feedback.size
        val averageRating = feedback.map { it.rating }.average()
        val completionRate = feedback.count { it.completed }.toDouble() / totalFeedback
        val helpfulRate = feedback.count { it.helpful }.toDouble() / totalFeedback
        val averageTimeSpent = feedback.map { it.timeSpent }.average()
        
        return ActionFeedbackStats(
            actionId = actionId,
            totalFeedback = totalFeedback,
            averageRating = averageRating,
            completionRate = completionRate,
            helpfulRate = helpfulRate,
            averageTimeSpent = averageTimeSpent
        )
    }
    
    /**
     * Get top performing actions
     */
    fun getTopPerformingActions(limit: Int = 10): List<ActionPerformance> {
        return actionPerformance.values
            .sortedByDescending { it.overallScore }
            .take(limit)
    }
    
    /**
     * Get user preferences based on feedback
     */
    fun getUserPreferences(userId: String): Map<String, Double> {
        val userFeedback = feedbackDatabase.values.flatten()
            .filter { feedback -> 
                // In a real app, you'd filter by actual user ID
                // For now, we'll use all feedback
                true
            }
        
        val domainPreferences = mutableMapOf<String, MutableList<Double>>()
        
        userFeedback.forEach { feedback ->
            // Extract domain from action (this would need to be implemented based on your action structure)
            val domain = extractDomainFromAction(feedback.actionId)
            if (domain != null) {
                if (!domainPreferences.containsKey(domain)) {
                    domainPreferences[domain] = mutableListOf()
                }
                domainPreferences[domain]?.add(feedback.rating.toDouble())
            }
        }
        
        return domainPreferences.mapValues { (_, ratings) ->
            ratings.average()
        }
    }
    
    /**
     * Private helper methods
     */
    private fun updateActionPerformance(actionId: String, feedback: UserFeedback) {
        val current = actionPerformance[actionId] ?: ActionPerformance(
            actionId = actionId,
            totalFeedback = 0,
            averageRating = 0.0,
            completionRate = 0.0,
            helpfulRate = 0.0,
            overallScore = 0.0
        )
        
        val allFeedback = feedbackDatabase[actionId] ?: listOf(feedback)
        val newTotalFeedback = allFeedback.size
        val newAverageRating = allFeedback.map { it.rating }.average()
        val newCompletionRate = allFeedback.count { it.completed }.toDouble() / newTotalFeedback
        val newHelpfulRate = allFeedback.count { it.helpful }.toDouble() / newTotalFeedback
        
        val newOverallScore = calculateOverallScore(
            newAverageRating,
            newCompletionRate,
            newHelpfulRate,
            newTotalFeedback
        )
        
        actionPerformance[actionId] = current.copy(
            totalFeedback = newTotalFeedback,
            averageRating = newAverageRating,
            completionRate = newCompletionRate,
            helpfulRate = newHelpfulRate,
            overallScore = newOverallScore
        )
    }
    
    private fun updateUserHistory(feedback: UserFeedback) {
        // In a real app, you'd extract the actual user ID
        val userId = "default_user"
        
        val current = userHistories[userId] ?: UserHistory(
            userId = userId,
            preferences = emptyMap(),
            completedActions = emptyList(),
            feedbackHistory = emptyList()
        )
        
        val newFeedbackHistory = current.feedbackHistory + feedback
        val newCompletedActions = if (feedback.completed) {
            current.completedActions + feedback.actionId
        } else {
            current.completedActions
        }
        
        val newPreferences = getUserPreferences(userId)
        
        userHistories[userId] = current.copy(
            preferences = newPreferences,
            completedActions = newCompletedActions,
            feedbackHistory = newFeedbackHistory,
            lastUpdated = System.currentTimeMillis()
        )
    }
    
    private fun calculateActionScore(
        performance: ActionPerformance?,
        feedback: List<UserFeedback>?
    ): Double {
        if (performance == null) return 0.0
        
        val baseScore = performance.overallScore
        
        // Bonus for recent feedback
        val recentFeedbackBonus = feedback?.filter { 
            System.currentTimeMillis() - it.timestamp < 24 * 60 * 60 * 1000 // Last 24 hours
        }?.size?.let { it * 0.1 } ?: 0.0
        
        return baseScore + recentFeedbackBonus
    }
    
    private fun calculateOverallScore(
        averageRating: Double,
        completionRate: Double,
        helpfulRate: Double,
        totalFeedback: Int
    ): Double {
        val ratingWeight = 0.4
        val completionWeight = 0.3
        val helpfulWeight = 0.2
        val feedbackVolumeWeight = 0.1
        
        val ratingScore = (averageRating / 5.0) * ratingWeight
        val completionScore = completionRate * completionWeight
        val helpfulScore = helpfulRate * helpfulWeight
        val feedbackVolumeScore = minOf(totalFeedback / 10.0, 1.0) * feedbackVolumeWeight
        
        return ratingScore + completionScore + helpfulScore + feedbackVolumeScore
    }
    
    private fun extractDomainFromAction(actionId: String): String? {
        // This is a placeholder - in a real app, you'd extract domain from the actual action
        // For now, return a default domain
        return "general"
    }
}

/**
 * Data classes for tracking action performance
 */
data class ActionPerformance(
    val actionId: String,
    val totalFeedback: Int,
    val averageRating: Double,
    val completionRate: Double,
    val helpfulRate: Double,
    val overallScore: Double
)

data class ActionFeedbackStats(
    val actionId: String,
    val totalFeedback: Int,
    val averageRating: Double,
    val completionRate: Double,
    val helpfulRate: Double,
    val averageTimeSpent: Double
)
