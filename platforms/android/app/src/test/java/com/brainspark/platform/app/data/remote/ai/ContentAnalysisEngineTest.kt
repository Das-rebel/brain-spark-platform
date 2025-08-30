package com.brainspark.platform.app.data.remote.ai

import com.brainspark.platform.app.data.model.Bookmark
import junit.framework.TestCase.assertEquals
import junit.framework.TestCase.assertNotNull
import junit.framework.TestCase.assertTrue
import kotlinx.coroutines.runBlocking
import org.junit.Test

class ContentAnalysisEngineTest {

    private val engine = ContentAnalysisEngine()

    @Test
    fun testAnalyzeBookmarkContent() = runBlocking {
        // Create a test bookmark
        val bookmark = Bookmark(
            id = 1L,
            url = "https://developer.android.com/kotlin",
            title = "Learn Kotlin for Android Development - Official Guide",
            description = "Complete guide to Kotlin programming for Android development including coroutines, data classes, and null safety",
            domain = "developer.android.com",
            tags = listOf("kotlin", "android", "tutorial"),
            isFavorite = true,
            isArchived = false,
            openCount = 5
        )

        // Analyze the bookmark
        val insights = engine.analyzeBookmarkContent(bookmark)

        // Verify the analysis results
        assertNotNull(insights)
        assertTrue(insights.keyTopics.isNotEmpty())
        assertTrue(insights.difficulty.isNotBlank())
        assertTrue(insights.estimatedReadTime > 0)
        assertTrue(insights.relatedConcepts.isNotEmpty())
        assertTrue(insights.actionability in 1..10)
    }

    @Test
    fun testExtractKeyTopics() {
        val bookmark = Bookmark(
            id = 2L,
            url = "https://reactjs.org/tutorial/tutorial.html",
            title = "React Tutorial: Learn React in 10 Minutes",
            description = "Official React tutorial covering components, props, state, and lifecycle methods",
            domain = "reactjs.org",
            tags = listOf("react", "javascript", "frontend"),
            isFavorite = false,
            isArchived = false,
            openCount = 3
        )

        val topics = engine.extractKeyTopics(bookmark)

        assertTrue(topics.contains("Web Development") || topics.contains("Tutorial"))
        assertTrue(topics.size <= 5) // Should limit to 5 topics
    }

    @Test
    fun testEstimateDifficulty() {
        // Beginner content
        val beginnerBookmark = Bookmark(
            id = 3L,
            url = "https://example.com",
            title = "Introduction to Programming Basics",
            description = "Learn the fundamentals of programming including variables, loops, and basic syntax",
            domain = "example.com",
            tags = listOf("beginner", "basics"),
            isFavorite = false,
            isArchived = false,
            openCount = 1
        )

        val beginnerDifficulty = engine.estimateDifficulty(beginnerBookmark)
        assertEquals("Beginner", beginnerDifficulty)

        // Advanced content
        val advancedBookmark = Bookmark(
            id = 4L,
            url = "https://example.com",
            title = "Advanced Architecture Patterns",
            description = "Complex architectural patterns including microservices, event sourcing, and CQRS",
            domain = "example.com",
            tags = listOf("advanced", "architecture", "complex"),
            isFavorite = false,
            isArchived = false,
            openCount = 1
        )

        val advancedDifficulty = engine.estimateDifficulty(advancedBookmark)
        assertEquals("Advanced", advancedDifficulty)
    }

    @Test
    fun testEstimateReadingTime() {
        val bookmark = Bookmark(
            id = 5L,
            url = "https://example.com",
            title = "Sample Article",
            description = "This is a sample description that should be around 50 words long to test the reading time estimation functionality properly and ensure it works correctly",
            domain = "example.com",
            tags = emptyList(),
            isFavorite = false,
            isArchived = false,
            openCount = 1
        )

        val readingTime = engine.estimateReadingTime(bookmark)

        assertTrue(readingTime >= 1) // At least 1 minute
        assertTrue(readingTime <= 30) // At most 30 minutes
    }

    @Test
    fun testDetermineActionability() {
        // High actionability content
        val actionableBookmark = Bookmark(
            id = 6L,
            url = "https://example.com",
            title = "How to Implement Authentication in 5 Steps",
            description = "Step-by-step guide to implement user authentication with best practices",
            domain = "example.com",
            tags = listOf("tutorial", "guide", "implementation"),
            isFavorite = false,
            isArchived = false,
            openCount = 1
        )

        val actionability = engine.determineActionability(actionableBookmark)
        assertTrue(actionability >= 5) // Should be reasonably actionable

        // Low actionability content
        val passiveBookmark = Bookmark(
            id = 7L,
            url = "https://example.com",
            title = "Company News Announcement",
            description = "We are excited to announce our latest product release and upcoming features",
            domain = "example.com",
            tags = listOf("news", "announcement"),
            isFavorite = false,
            isArchived = false,
            openCount = 1
        )

        val lowActionability = engine.determineActionability(passiveBookmark)
        assertTrue(lowActionability <= 5) // Should be less actionable
    }
}
