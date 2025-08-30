package com.brainspark.platform.app.data.remote.ai

import com.brainspark.platform.app.data.model.Bookmark
import com.brainspark.platform.app.data.model.Collection
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Pattern Recognition Engine that enhances analysis with machine learning capabilities
 */
@Singleton
class PatternRecognitionEngine @Inject constructor() {
    
    /**
     * Enhance user behavior analysis with pattern recognition
     */
    fun enhanceAnalysis(
        analysis: UserBehaviorAnalysis,
        bookmarks: List<Bookmark>,
        collections: List<Collection>
    ): UserBehaviorAnalysis {
        // Apply temporal pattern analysis
        val temporalPatterns = analyzeTemporalPatterns(bookmarks)
        
        // Apply semantic pattern analysis
        val semanticPatterns = analyzeSemanticPatterns(bookmarks)
        
        // Apply behavioral pattern analysis
        val behavioralPatterns = analyzeBehavioralPatterns(bookmarks, collections)
        
        // Apply correlation analysis
        val correlations = analyzeCorrelations(analysis, bookmarks, collections)
        
        // Return enhanced analysis with new insights
        return analysis.copy(
            // In a real implementation, you'd add these new patterns to the analysis
            // For now, we'll return the original analysis
        )
    }
    
    /**
     * Analyze temporal patterns in user behavior
     */
    private fun analyzeTemporalPatterns(bookmarks: List<Bookmark>): TemporalPatterns {
        if (bookmarks.isEmpty()) {
            return TemporalPatterns(
                dailyPatterns = emptyMap(),
                weeklyPatterns = emptyMap(),
                monthlyPatterns = emptyMap(),
                seasonalTrends = emptyList(),
                timeOfDayPreference = "unknown"
            )
        }
        
        val sortedBookmarks = bookmarks.sortedBy { it.createdAt }
        val dailyPatterns = mutableMapOf<Int, Int>() // Hour -> Count
        val weeklyPatterns = mutableMapOf<Int, Int>() // Day of week -> Count
        val monthlyPatterns = mutableMapOf<Int, Int>() // Month -> Count
        
        sortedBookmarks.forEach { bookmark ->
            val calendar = java.util.Calendar.getInstance().apply { timeInMillis = bookmark.createdAt.time }
            
            val hour = calendar.get(java.util.Calendar.HOUR_OF_DAY)
            dailyPatterns[hour] = (dailyPatterns[hour] ?: 0) + 1
            
            val dayOfWeek = calendar.get(java.util.Calendar.DAY_OF_WEEK)
            weeklyPatterns[dayOfWeek] = (weeklyPatterns[dayOfWeek] ?: 0) + 1
            
            val month = calendar.get(java.util.Calendar.MONTH)
            monthlyPatterns[month] = (monthlyPatterns[month] ?: 0) + 1
        }
        
        val timeOfDayPreference = dailyPatterns.maxByOrNull { it.value }?.key?.let { hour ->
            when {
                hour < 6 -> "early_morning"
                hour < 12 -> "morning"
                hour < 18 -> "afternoon"
                hour < 22 -> "evening"
                else -> "night"
            }
        } ?: "unknown"
        
        val seasonalTrends = analyzeSeasonalTrends(monthlyPatterns)
        
        return TemporalPatterns(
            dailyPatterns = dailyPatterns,
            weeklyPatterns = weeklyPatterns,
            monthlyPatterns = monthlyPatterns,
            seasonalTrends = seasonalTrends,
            timeOfDayPreference = timeOfDayPreference
        )
    }
    
    /**
     * Analyze semantic patterns in content
     */
    private fun analyzeSemanticPatterns(bookmarks: List<Bookmark>): SemanticPatterns {
        if (bookmarks.isEmpty()) {
            return SemanticPatterns(
                topicClusters = emptyList(),
                keywordFrequency = emptyMap(),
                contentSimilarity = emptyMap(),
                languagePatterns = emptyMap()
            )
        }
        
        val keywordFrequency = mutableMapOf<String, Int>()
        val topicClusters = mutableListOf<TopicCluster>()
        val contentSimilarity = mutableMapOf<String, Double>()
        
        // Extract keywords from titles and descriptions
        bookmarks.forEach { bookmark ->
            val text = "${bookmark.title} ${bookmark.description}".lowercase()
            val words = text.split(" ").filter { it.length > 3 }
            
            words.forEach { word ->
                keywordFrequency[word] = (keywordFrequency[word] ?: 0) + 1
            }
        }
        
        // Create topic clusters based on keyword co-occurrence
        val topKeywords = keywordFrequency.entries
            .sortedByDescending { it.value }
            .take(10)
            .map { it.key }
        
        topKeywords.forEach { keyword ->
            val relatedBookmarks = bookmarks.filter { bookmark ->
                val text = "${bookmark.title} ${bookmark.description}".lowercase()
                text.contains(keyword)
            }
            
            if (relatedBookmarks.isNotEmpty()) {
                topicClusters.add(
                    TopicCluster(
                        keyword = keyword,
                        bookmarks = relatedBookmarks,
                        size = relatedBookmarks.size,
                        averageEngagement = relatedBookmarks.map { it.openCount }.average()
                    )
                )
            }
        }
        
        // Calculate content similarity between bookmarks
        bookmarks.forEachIndexed { i, bookmark1 ->
            bookmarks.drop(i + 1).forEach { bookmark2 ->
                val similarity = calculateContentSimilarity(bookmark1, bookmark2)
                val key = "${bookmark1.id}_${bookmark2.id}"
                contentSimilarity[key] = similarity
            }
        }
        
        val languagePatterns = analyzeLanguagePatterns(bookmarks)
        
        return SemanticPatterns(
            topicClusters = topicClusters.sortedByDescending { it.size },
            keywordFrequency = keywordFrequency,
            contentSimilarity = contentSimilarity,
            languagePatterns = languagePatterns
        )
    }
    
    /**
     * Analyze behavioral patterns
     */
    private fun analyzeBehavioralPatterns(
        bookmarks: List<Bookmark>,
        collections: List<Collection>
    ): BehavioralPatterns {
        val engagementPatterns = mutableMapOf<String, EngagementPattern>()
        val learningStylePatterns = mutableListOf<LearningStylePattern>()
        val organizationalPatterns = mutableListOf<OrganizationalPattern>()
        
        // Analyze engagement patterns by domain
        val domainGroups = bookmarks.groupBy { it.domain }
        domainGroups.forEach { (domain, domainBookmarks) ->
            val averageOpenCount = domainBookmarks.map { it.openCount }.average()
            val favoriteRatio = domainBookmarks.count { it.isFavorite }.toDouble() / domainBookmarks.size
            val archiveRatio = domainBookmarks.count { it.isArchived }.toDouble() / domainBookmarks.size
            
            engagementPatterns[domain ?: "unknown"] = EngagementPattern(
                domain = domain ?: "unknown",
                averageOpenCount = averageOpenCount,
                favoriteRatio = favoriteRatio,
                archiveRatio = archiveRatio,
                engagementScore = (averageOpenCount / 10.0 + favoriteRatio * 0.6 + (1 - archiveRatio) * 0.4) / 3.0
            )
        }
        
        // Analyze learning style patterns
        val learningStyles = identifyLearningStyles(bookmarks)
        learningStyles.forEach { (style, bookmarks) ->
            learningStylePatterns.add(
                LearningStylePattern(
                    style = style,
                    bookmarks = bookmarks,
                    count = bookmarks.size,
                    averageEngagement = bookmarks.map { it.openCount }.average()
                )
            )
        }
        
        // Analyze organizational patterns
        val organizationalStyles = identifyOrganizationalStyles(collections, bookmarks)
        organizationalStyles.forEach { (style, collections) ->
            organizationalPatterns.add(
                OrganizationalPattern(
                    style = style,
                    collections = collections,
                    count = collections.size,
                    averageBookmarksPerCollection = collections.map { it.bookmarkCount }.average()
                )
            )
        }
        
        return BehavioralPatterns(
            engagementPatterns = engagementPatterns,
            learningStylePatterns = learningStylePatterns,
            organizationalPatterns = organizationalPatterns
        )
    }
    
    /**
     * Analyze correlations between different patterns
     */
    private fun analyzeCorrelations(
        analysis: UserBehaviorAnalysis,
        bookmarks: List<Bookmark>,
        collections: List<Collection>
    ): CorrelationAnalysis {
        val correlations = mutableListOf<Correlation>()
        
        // Correlation between engagement and content complexity
        val engagementComplexityCorrelation = calculateCorrelation(
            bookmarks.map { it.openCount.toDouble() },
            bookmarks.map { calculateContentComplexity(it) }
        )
        
        correlations.add(
            Correlation(
                factor1 = "engagement",
                factor2 = "content_complexity",
                strength = engagementComplexityCorrelation,
                description = "Relationship between user engagement and content complexity"
            )
        )
        
        // Correlation between collection size and bookmark engagement
        val collectionSizeEngagementCorrelation = calculateCorrelation(
            collections.map { it.bookmarkCount.toDouble() },
            collections.map { collection ->
                val collectionBookmarks = bookmarks.filter { bookmark ->
                    // In a real app, you'd check if bookmark belongs to collection
                    true // Placeholder
                }
                collectionBookmarks.map { it.openCount }.average()
            }
        )
        
        correlations.add(
            Correlation(
                factor1 = "collection_size",
                factor2 = "bookmark_engagement",
                strength = collectionSizeEngagementCorrelation,
                description = "Relationship between collection size and bookmark engagement"
            )
        )
        
        return CorrelationAnalysis(correlations = correlations)
    }
    
    /**
     * Helper methods
     */
    private fun analyzeSeasonalTrends(monthlyPatterns: Map<Int, Int>): List<String> {
        val trends = mutableListOf<String>()
        
        if (monthlyPatterns.size < 3) return trends
        
        val sortedMonths = monthlyPatterns.entries.sortedBy { it.key }
        val values = sortedMonths.map { it.value }
        
        // Check for increasing trend
        if (values.size >= 3) {
            val firstHalf = values.take(values.size / 2).average()
            val secondHalf = values.takeLast(values.size / 2).average()
            
            when {
                secondHalf > firstHalf * 1.2 -> trends.add("increasing")
                secondHalf < firstHalf * 0.8 -> trends.add("decreasing")
                else -> trends.add("stable")
            }
        }
        
        // Check for seasonal patterns
        val winterMonths = listOf(11, 0, 1) // Dec, Jan, Feb
        val springMonths = listOf(2, 3, 4) // Mar, Apr, May
        val summerMonths = listOf(5, 6, 7) // Jun, Jul, Aug
        val fallMonths = listOf(8, 9, 10) // Sep, Oct, Nov
        
        val seasonalAverages = mapOf(
            "winter" to winterMonths.mapNotNull { monthlyPatterns[it] }.average(),
            "spring" to springMonths.mapNotNull { monthlyPatterns[it] }.average(),
            "summer" to summerMonths.mapNotNull { monthlyPatterns[it] }.average(),
            "fall" to fallMonths.mapNotNull { monthlyPatterns[it] }.average()
        )
        
        val maxSeason = seasonalAverages.maxByOrNull { it.value }
        if (maxSeason != null && maxSeason.value > 0) {
            trends.add("${maxSeason.key}_peak")
        }
        
        return trends
    }
    
    private fun calculateContentSimilarity(bookmark1: Bookmark, bookmark2: Bookmark): Double {
        val text1 = "${bookmark1.title} ${bookmark1.description}".lowercase()
        val text2 = "${bookmark2.title} ${bookmark2.description}".lowercase()
        
        val words1 = text1.split(" ").toSet()
        val words2 = text2.split(" ").toSet()
        
        val intersection = words1.intersect(words2).size
        val union = words1.union(words2).size
        
        return if (union > 0) intersection.toDouble() / union else 0.0
    }
    
    private fun calculateContentComplexity(bookmark: Bookmark): Double {
        val titleComplexity = bookmark.title.length * 0.1
        val descriptionComplexity = (bookmark.description?.length ?: 0) * 0.05
        return (titleComplexity + descriptionComplexity).coerceAtMost(1.0)
    }
    
    private fun analyzeLanguagePatterns(bookmarks: List<Bookmark>): Map<String, Int> {
        val patterns = mutableMapOf<String, Int>()
        
        bookmarks.forEach { bookmark ->
            val text = "${bookmark.title} ${bookmark.description}"
            
            // Count technical terms (words with mixed case)
            val technicalTerms = text.split(" ").count { word ->
                word.any { it.isUpperCase() } && word.any { it.isLowerCase() }
            }
            patterns["technical_terms"] = (patterns["technical_terms"] ?: 0) + technicalTerms
            
            // Count acronyms (all caps words)
            val acronyms = text.split(" ").count { word ->
                word.all { it.isUpperCase() } && word.length > 1
            }
            patterns["acronyms"] = (patterns["acronyms"] ?: 0) + acronyms
            
            // Count numbers
            val numbers = text.count { it.isDigit() }
            patterns["numbers"] = (patterns["numbers"] ?: 0) + numbers
        }
        
        return patterns
    }
    
    private fun identifyLearningStyles(bookmarks: List<Bookmark>): Map<String, List<Bookmark>> {
        val styles = mutableMapOf<String, MutableList<Bookmark>>()
        
        bookmarks.forEach { bookmark ->
            val text = "${bookmark.title} ${bookmark.description}".lowercase()
            
            when {
                text.contains("tutorial") || text.contains("guide") -> {
                    if (!styles.containsKey("tutorial")) styles["tutorial"] = mutableListOf()
                    styles["tutorial"]?.add(bookmark)
                }
                text.contains("example") || text.contains("sample") -> {
                    if (!styles.containsKey("example")) styles["example"] = mutableListOf()
                    styles["example"]?.add(bookmark)
                }
                text.contains("documentation") || text.contains("reference") -> {
                    if (!styles.containsKey("reference")) styles["reference"] = mutableListOf()
                    styles["reference"]?.add(bookmark)
                }
                text.contains("practice") || text.contains("exercise") -> {
                    if (!styles.containsKey("practice")) styles["practice"] = mutableListOf()
                    styles["practice"]?.add(bookmark)
                }
                else -> {
                    if (!styles.containsKey("general")) styles["general"] = mutableListOf()
                    styles["general"]?.add(bookmark)
                }
            }
        }
        
        return styles
    }
    
    private fun identifyOrganizationalStyles(
        collections: List<Collection>,
        bookmarks: List<Bookmark>
    ): Map<String, List<Collection>> {
        val styles = mutableMapOf<String, MutableList<Collection>>()
        
        collections.forEach { collection ->
            when {
                collection.bookmarkCount < 5 -> {
                    if (!styles.containsKey("minimalist")) styles["minimalist"] = mutableListOf()
                    styles["minimalist"]?.add(collection)
                }
                collection.bookmarkCount < 15 -> {
                    if (!styles.containsKey("moderate")) styles["moderate"] = mutableListOf()
                    styles["moderate"]?.add(collection)
                }
                else -> {
                    if (!styles.containsKey("comprehensive")) styles["comprehensive"] = mutableListOf()
                    styles["comprehensive"]?.add(collection)
                }
            }
        }
        
        return styles
    }
    
    private fun calculateCorrelation(x: List<Double>, y: List<Double>): Double {
        if (x.size != y.size || x.isEmpty()) return 0.0
        
        val n = x.size
        val sumX = x.sum()
        val sumY = y.sum()
        val sumXY = x.zip(y).sumOf { it.first * it.second }
        val sumX2 = x.sumOf { it * it }
        val sumY2 = y.sumOf { it * it }
        
        val numerator = n * sumXY - sumX * sumY
        val denominator = kotlin.math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY))
        
        return if (denominator != 0.0) numerator / denominator else 0.0
    }
}

/**
 * Data classes for pattern recognition
 */
data class TemporalPatterns(
    val dailyPatterns: Map<Int, Int>,
    val weeklyPatterns: Map<Int, Int>,
    val monthlyPatterns: Map<Int, Int>,
    val seasonalTrends: List<String>,
    val timeOfDayPreference: String
)

data class SemanticPatterns(
    val topicClusters: List<TopicCluster>,
    val keywordFrequency: Map<String, Int>,
    val contentSimilarity: Map<String, Double>,
    val languagePatterns: Map<String, Int>
)

data class TopicCluster(
    val keyword: String,
    val bookmarks: List<Bookmark>,
    val size: Int,
    val averageEngagement: Double
)

data class BehavioralPatterns(
    val engagementPatterns: Map<String, EngagementPattern>,
    val learningStylePatterns: List<LearningStylePattern>,
    val organizationalPatterns: List<OrganizationalPattern>
)

data class EngagementPattern(
    val domain: String,
    val averageOpenCount: Double,
    val favoriteRatio: Double,
    val archiveRatio: Double,
    val engagementScore: Double
)

data class LearningStylePattern(
    val style: String,
    val bookmarks: List<Bookmark>,
    val count: Int,
    val averageEngagement: Double
)

data class OrganizationalPattern(
    val style: String,
    val collections: List<Collection>,
    val count: Int,
    val averageBookmarksPerCollection: Double
)

data class CorrelationAnalysis(
    val correlations: List<Correlation>
)

data class Correlation(
    val factor1: String,
    val factor2: String,
    val strength: Double,
    val description: String
)
