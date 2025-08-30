package com.brainspark.platform.app.data.remote.ai

import com.brainspark.platform.app.data.model.Bookmark
import com.brainspark.platform.app.data.remote.BookmarkInsights
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Content Analysis Engine for analyzing bookmark content and extracting insights
 */
@Singleton
class ContentAnalysisEngine @Inject constructor() {

    /**
     * Analyze bookmark content and extract insights
     */
    suspend fun analyzeBookmarkContent(bookmark: Bookmark): BookmarkInsights = withContext(Dispatchers.IO) {
        // Extract key topics from bookmark content
        val keyTopics = extractKeyTopics(bookmark)

        // Estimate difficulty level
        val difficulty = estimateDifficulty(bookmark)

        // Estimate reading time
        val estimatedReadTime = estimateReadingTime(bookmark)

        // Extract related concepts
        val relatedConcepts = extractRelatedConcepts(bookmark)

        // Determine actionability score
        val actionability = determineActionability(bookmark)

        // Calculate confidence score based on content analysis
        val confidence = calculateConfidence(bookmark, keyTopics)

        return@withContext BookmarkInsights(
            keyTopics = keyTopics,
            difficulty = difficulty,
            estimatedReadTime = estimatedReadTime,
            relatedConcepts = relatedConcepts,
            actionability = actionability
        )
    }

    /**
     * Extract key topics from bookmark content
     */
    private fun extractKeyTopics(bookmark: Bookmark): List<String> {
        val topics = mutableListOf<String>()
        val content = "${bookmark.title} ${bookmark.description ?: ""} ${bookmark.tags.joinToString(" ")}".lowercase()

        // Technical topics
        if (content.contains("kotlin") || content.contains("android")) topics.add("Android Development")
        if (content.contains("react") || content.contains("typescript")) topics.add("Web Development")
        if (content.contains("python") || content.contains("machine learning")) topics.add("Data Science")
        if (content.contains("design") || content.contains("ui") || content.contains("ux")) topics.add("Design")
        if (content.contains("productivity") || content.contains("workflow")) topics.add("Productivity")

        // Learning topics
        if (content.contains("tutorial") || content.contains("guide")) topics.add("Tutorial")
        if (content.contains("best practices")) topics.add("Best Practices")
        if (content.contains("tips") || content.contains("tricks")) topics.add("Tips & Tricks")

        // Content types
        if (content.contains("article") || content.contains("blog")) topics.add("Article")
        if (content.contains("video") || content.contains("youtube")) topics.add("Video")
        if (content.contains("documentation")) topics.add("Documentation")

        // If no topics found, add general category
        if (topics.isEmpty()) {
            topics.add("General")
        }

        return topics.take(5) // Limit to top 5 topics
    }

    /**
     * Estimate difficulty level based on content
     */
    private fun estimateDifficulty(bookmark: Bookmark): String {
        val content = "${bookmark.title} ${bookmark.description ?: ""}".lowercase()

        // Beginner indicators
        val beginnerKeywords = listOf("introduction", "basics", "getting started", "beginner", "overview")
        val beginnerCount = beginnerKeywords.count { content.contains(it) }

        // Advanced indicators
        val advancedKeywords = listOf("advanced", "expert", "complex", "architecture", "optimization", "performance")
        val advancedCount = advancedKeywords.count { content.contains(it) }

        return when {
            beginnerCount > advancedCount -> "Beginner"
            advancedCount > beginnerCount -> "Advanced"
            else -> "Intermediate"
        }
    }

    /**
     * Estimate reading time in minutes
     */
    private fun estimateReadingTime(bookmark: Bookmark): Int {
        val content = "${bookmark.title} ${bookmark.description ?: ""}"

        // Average reading speed: 200-250 words per minute
        val wordCount = content.split("\\s+".toRegex()).size
        val readingTimeMinutes = (wordCount / 200.0).toInt()

        // Ensure minimum 1 minute, maximum 30 minutes
        return readingTimeMinutes.coerceIn(1, 30)
    }

    /**
     * Extract related concepts from bookmark
     */
    private fun extractRelatedConcepts(bookmark: Bookmark): List<String> {
        val concepts = mutableListOf<String>()
        val content = "${bookmark.title} ${bookmark.description ?: ""}".lowercase()

        // Programming languages and frameworks
        val techConcepts = listOf(
            "Kotlin", "Java", "React", "TypeScript", "Python", "JavaScript",
            "Android", "iOS", "Web Development", "Mobile Development",
            "Machine Learning", "AI", "Database", "API"
        )

        techConcepts.forEach { concept ->
            if (content.contains(concept.lowercase())) {
                concepts.add(concept)
            }
        }

        // Learning concepts
        val learningConcepts = listOf(
            "Tutorial", "Course", "Workshop", "Certification",
            "Best Practices", "Design Patterns", "Architecture"
        )

        learningConcepts.forEach { concept ->
            if (content.contains(concept.lowercase())) {
                concepts.add(concept)
            }
        }

        return concepts.take(3) // Limit to top 3 concepts
    }

    /**
     * Determine how actionable the content is
     */
    private fun determineActionability(bookmark: Bookmark): Int {
        val content = "${bookmark.title} ${bookmark.description ?: ""}".lowercase()

        var score = 5 // Base score

        // Increase score for actionable keywords
        val actionableKeywords = listOf(
            "tutorial", "guide", "how to", "step by step", "implement",
            "create", "build", "develop", "practice", "exercise",
            "tips", "best practices", "workflow", "productivity"
        )

        actionableKeywords.forEach { keyword ->
            if (content.contains(keyword)) {
                score += 1
            }
        }

        // Decrease score for passive content
        val passiveKeywords = listOf(
            "news", "announcement", "blog", "article", "opinion"
        )

        passiveKeywords.forEach { keyword ->
            if (content.contains(keyword)) {
                score -= 1
            }
        }

        // Ensure score is between 1-10
        return score.coerceIn(1, 10)
    }

    /**
     * Calculate confidence score for the analysis
     */
    private fun calculateConfidence(bookmark: Bookmark, topics: List<String>): Double {
        var confidence = 0.5 // Base confidence

        // Increase confidence based on content quality
        if (bookmark.description?.isNotBlank() == true) {
            confidence += 0.2
        }

        if (bookmark.tags.isNotEmpty()) {
            confidence += 0.1
        }

        if (topics.isNotEmpty()) {
            confidence += 0.2
        }

        // Increase confidence for well-known domains
        val trustedDomains = listOf(
            "github.com", "stackoverflow.com", "medium.com",
            "dev.to", "android.com", "developer.android.com"
        )

        if (bookmark.domain != null && trustedDomains.any { bookmark.domain.contains(it) }) {
            confidence += 0.1
        }

        return confidence.coerceIn(0.0, 1.0)
    }

    /**
     * Batch analyze multiple bookmarks
     */
    suspend fun analyzeMultipleBookmarks(bookmarks: List<Bookmark>): Map<Long, BookmarkInsights> {
        val results = mutableMapOf<Long, BookmarkInsights>()

        bookmarks.forEach { bookmark ->
            try {
                val insights = analyzeBookmarkContent(bookmark)
                results[bookmark.id] = insights
            } catch (e: Exception) {
                // Log error and continue with other bookmarks
                println("Error analyzing bookmark ${bookmark.id}: ${e.message}")
            }
        }

        return results
    }

    /**
     * Get content statistics for a collection of bookmarks
     */
    fun getContentStatistics(bookmarks: List<Bookmark>): ContentStatistics {
        if (bookmarks.isEmpty()) {
            return ContentStatistics(0, 0.0, 0.0, emptyList())
        }

        val totalBookmarks = bookmarks.size
        val averageActionability = bookmarks.map { determineActionability(it) }.average()
        val averageConfidence = bookmarks.map { calculateConfidence(it, extractKeyTopics(it)) }.average()

        val topTopics = bookmarks.flatMap { extractKeyTopics(it) }
            .groupingBy { it }
            .eachCount()
            .entries
            .sortedByDescending { it.value }
            .take(5)
            .map { it.key }

        return ContentStatistics(
            totalBookmarks = totalBookmarks,
            averageActionability = averageActionability,
            averageConfidence = averageConfidence,
            topTopics = topTopics
        )
    }
}

/**
 * Content Statistics data class
 */
data class ContentStatistics(
    val totalBookmarks: Int,
    val averageActionability: Double,
    val averageConfidence: Double,
    val topTopics: List<String>
)