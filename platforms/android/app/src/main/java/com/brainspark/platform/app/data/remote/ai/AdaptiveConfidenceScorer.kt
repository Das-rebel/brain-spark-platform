package com.brainspark.platform.app.data.remote.ai

import com.brainspark.platform.app.data.remote.SmartAction
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Adaptively adjusts confidence scores for smart actions based on historical performance
 */
@Singleton
class AdaptiveConfidenceScorer @Inject constructor() {
    
    private val confidenceHistory = mutableMapOf<String, MutableList<ConfidenceRecord>>()
    private val performanceMetrics = mutableMapOf<String, PerformanceMetrics>()
    
    /**
     * Update confidence scores based on historical performance
     */
    fun updateConfidenceScores(actions: List<SmartAction>) {
        actions.forEach { action ->
            val currentConfidence = action.confidence
            val adjustedConfidence = calculateAdjustedConfidence(action.id, currentConfidence)
            
            // Update the action's confidence (in a real app, you'd update the actual object)
            // For now, we'll just track the history
            recordConfidenceChange(action.id, currentConfidence, adjustedConfidence)
        }
    }
    
    /**
     * Get confidence score for an action with adaptive adjustment
     */
    fun getAdjustedConfidence(actionId: String, baseConfidence: Int): Int {
        val history = confidenceHistory[actionId] ?: emptyList()
        val performance = performanceMetrics[actionId]
        
        if (history.isEmpty() || performance == null) {
            return baseConfidence
        }
        
        val recentPerformance = history.takeLast(5)
        val averageAccuracy = recentPerformance.map { it.accuracy }.average()
        
        // Adjust confidence based on performance accuracy
        val adjustmentFactor = when {
            averageAccuracy > 0.8 -> 1.2  // Increase confidence for high accuracy
            averageAccuracy > 0.6 -> 1.0  // Maintain confidence for moderate accuracy
            averageAccuracy > 0.4 -> 0.8  // Decrease confidence for low accuracy
            else -> 0.6  // Significantly decrease confidence for very low accuracy
        }
        
        val adjustedConfidence = (baseConfidence * adjustmentFactor).toInt().coerceIn(0, 100)
        
        // Record the adjustment
        recordConfidenceChange(actionId, baseConfidence, adjustedConfidence)
        
        return adjustedConfidence
    }
    
    /**
     * Record performance feedback for an action
     */
    fun recordPerformanceFeedback(
        actionId: String,
        expectedOutcome: String,
        actualOutcome: String,
        userSatisfaction: Int // 1-5 scale
    ) {
        val accuracy = calculateAccuracy(expectedOutcome, actualOutcome)
        val satisfaction = userSatisfaction / 5.0
        
        val performance = PerformanceMetrics(
            actionId = actionId,
            totalAttempts = (performanceMetrics[actionId]?.totalAttempts ?: 0) + 1,
            averageAccuracy = calculateUpdatedAverage(
                performanceMetrics[actionId]?.averageAccuracy ?: 0.0,
                accuracy,
                performanceMetrics[actionId]?.totalAttempts ?: 0
            ),
            averageSatisfaction = calculateUpdatedAverage(
                performanceMetrics[actionId]?.averageSatisfaction ?: 0.0,
                satisfaction,
                performanceMetrics[actionId]?.totalAttempts ?: 0
            ),
            lastUpdated = System.currentTimeMillis()
        )
        
        performanceMetrics[actionId] = performance
    }
    
    /**
     * Get performance insights for an action
     */
    fun getPerformanceInsights(actionId: String): PerformanceInsights? {
        val performance = performanceMetrics[actionId] ?: return null
        val history = confidenceHistory[actionId] ?: emptyList()
        
        if (history.isEmpty()) return null
        
        val recentTrend = calculateConfidenceTrend(history)
        val accuracyTrend = calculateAccuracyTrend(history)
        val recommendation = generateRecommendation(performance, recentTrend, accuracyTrend)
        
        return PerformanceInsights(
            actionId = actionId,
            currentConfidence = history.lastOrNull()?.adjustedConfidence ?: 0,
            confidenceTrend = recentTrend,
            accuracyTrend = accuracyTrend,
            recommendation = recommendation,
            performanceMetrics = performance
        )
    }
    
    /**
     * Get top performing actions by accuracy
     */
    fun getTopPerformingActions(limit: Int = 10): List<PerformanceMetrics> {
        return performanceMetrics.values
            .sortedByDescending { it.averageAccuracy }
            .take(limit)
    }
    
    /**
     * Get actions that need confidence adjustment
     */
    fun getActionsNeedingAdjustment(): List<ConfidenceAdjustment> {
        return performanceMetrics.values
            .filter { it.averageAccuracy < 0.6 || it.averageSatisfaction < 0.6 }
            .map { performance ->
                val currentConfidence = confidenceHistory[performance.actionId]?.lastOrNull()?.adjustedConfidence ?: 0
                val recommendedConfidence = calculateRecommendedConfidence(performance)
                
                ConfidenceAdjustment(
                    actionId = performance.actionId,
                    currentConfidence = currentConfidence,
                    recommendedConfidence = recommendedConfidence,
                    reason = generateAdjustmentReason(performance)
                )
            }
    }
    
    /**
     * Private helper methods
     */
    private fun calculateAdjustedConfidence(actionId: String, baseConfidence: Int): Int {
        val performance = performanceMetrics[actionId] ?: return baseConfidence
        
        val accuracyWeight = 0.6
        val satisfactionWeight = 0.4
        
        val accuracyScore = performance.averageAccuracy * accuracyWeight
        val satisfactionScore = performance.averageSatisfaction * satisfactionWeight
        val combinedScore = accuracyScore + satisfactionScore
        
        val adjustmentFactor = when {
            combinedScore > 0.8 -> 1.1  // Slight increase
            combinedScore > 0.6 -> 1.0  // No change
            combinedScore > 0.4 -> 0.9  // Slight decrease
            else -> 0.8  // Significant decrease
        }
        
        return (baseConfidence * adjustmentFactor).toInt().coerceIn(0, 100)
    }
    
    private fun recordConfidenceChange(actionId: String, originalConfidence: Int, adjustedConfidence: Int) {
        val record = ConfidenceRecord(
            actionId = actionId,
            originalConfidence = originalConfidence,
            adjustedConfidence = adjustedConfidence,
            timestamp = System.currentTimeMillis(),
            accuracy = performanceMetrics[actionId]?.averageAccuracy ?: 0.0
        )
        
        if (!confidenceHistory.containsKey(actionId)) {
            confidenceHistory[actionId] = mutableListOf()
        }
        confidenceHistory[actionId]?.add(record)
    }
    
    private fun calculateAccuracy(expected: String, actual: String): Double {
        // Simple string similarity for now
        // In a real app, you'd use more sophisticated NLP techniques
        val expectedWords = expected.lowercase().split(" ").toSet()
        val actualWords = actual.lowercase().split(" ").toSet()
        
        val intersection = expectedWords.intersect(actualWords).size
        val union = expectedWords.union(actualWords).size
        
        return if (union > 0) intersection.toDouble() / union else 0.0
    }
    
    private fun calculateUpdatedAverage(
        currentAverage: Double,
        newValue: Double,
        currentCount: Int
    ): Double {
        return if (currentCount == 0) {
            newValue
        } else {
            (currentAverage * currentCount + newValue) / (currentCount + 1)
        }
    }
    
    private fun calculateConfidenceTrend(history: List<ConfidenceRecord>): String {
        if (history.size < 2) return "stable"
        
        val recent = history.takeLast(3)
        val older = history.take(history.size - 3)
        
        if (older.isEmpty()) return "stable"
        
        val recentAverage = recent.map { it.adjustedConfidence }.average()
        val olderAverage = older.map { it.adjustedConfidence }.average()
        
        return when {
            recentAverage > olderAverage * 1.1 -> "increasing"
            recentAverage < olderAverage * 0.9 -> "decreasing"
            else -> "stable"
        }
    }
    
    private fun calculateAccuracyTrend(history: List<ConfidenceRecord>): String {
        if (history.size < 2) return "stable"
        
        val recent = history.takeLast(3)
        val older = history.take(history.size - 3)
        
        if (older.isEmpty()) return "stable"
        
        val recentAverage = recent.map { it.accuracy }.average()
        val olderAverage = older.map { it.accuracy }.average()
        
        return when {
            recentAverage > olderAverage * 1.1 -> "improving"
            recentAverage < olderAverage * 0.9 -> "declining"
            else -> "stable"
        }
    }
    
    private fun generateRecommendation(
        performance: PerformanceMetrics,
        confidenceTrend: String,
        accuracyTrend: String
    ): String {
        return when {
            performance.averageAccuracy < 0.5 -> "Consider reducing confidence due to low accuracy"
            performance.averageSatisfaction < 0.5 -> "User satisfaction is low, review action quality"
            confidenceTrend == "decreasing" -> "Confidence is declining, investigate root cause"
            accuracyTrend == "declining" -> "Accuracy is declining, review recent changes"
            performance.averageAccuracy > 0.8 && performance.averageSatisfaction > 0.8 -> "High performance, consider increasing confidence"
            else -> "Performance is stable, maintain current confidence"
        }
    }
    
    private fun calculateRecommendedConfidence(performance: PerformanceMetrics): Int {
        val baseConfidence = 75
        val accuracyAdjustment = (performance.averageAccuracy - 0.5) * 50
        val satisfactionAdjustment = (performance.averageSatisfaction - 0.5) * 25
        
        return (baseConfidence + accuracyAdjustment + satisfactionAdjustment).toInt().coerceIn(0, 100)
    }
    
    private fun generateAdjustmentReason(performance: PerformanceMetrics): String {
        return when {
            performance.averageAccuracy < 0.6 -> "Low accuracy (${(performance.averageAccuracy * 100).toInt()}%)"
            performance.averageSatisfaction < 0.6 -> "Low user satisfaction (${(performance.averageSatisfaction * 100).toInt()}%)"
            else -> "Performance below optimal threshold"
        }
    }
}

/**
 * Data classes for confidence scoring
 */
data class ConfidenceRecord(
    val actionId: String,
    val originalConfidence: Int,
    val adjustedConfidence: Int,
    val timestamp: Long,
    val accuracy: Double
)

data class PerformanceMetrics(
    val actionId: String,
    val totalAttempts: Int,
    val averageAccuracy: Double,
    val averageSatisfaction: Double,
    val lastUpdated: Long
)

data class PerformanceInsights(
    val actionId: String,
    val currentConfidence: Int,
    val confidenceTrend: String,
    val accuracyTrend: String,
    val recommendation: String,
    val performanceMetrics: PerformanceMetrics
)

data class ConfidenceAdjustment(
    val actionId: String,
    val currentConfidence: Int,
    val recommendedConfidence: Int,
    val reason: String
)
