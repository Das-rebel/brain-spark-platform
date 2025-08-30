package com.brainspark.platform.app.data.remote.ai

import com.brainspark.platform.app.data.model.Bookmark
import com.brainspark.platform.app.data.model.Collection
import com.brainspark.platform.app.data.remote.AIService
import com.brainspark.platform.app.data.remote.SmartAction
import com.brainspark.platform.app.data.remote.LearningAnalysis
import com.brainspark.platform.app.data.remote.LearningRecommendation
import com.brainspark.platform.app.data.remote.BookmarkInsights
import com.brainspark.platform.app.data.remote.AIServiceImpl
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.runBlocking
import javax.inject.Inject
import javax.inject.Singleton

/**
 * AI Service Manager that coordinates between different AI providers
 * and handles the actual AI API calls
 */
@Singleton
class AIServiceManager @Inject constructor(
    private val aiServiceConfig: AIServiceConfig,
    private val openAIService: OpenAIService,
    private val anthropicService: AnthropicService,
    private val googleGeminiService: GoogleGeminiService,
    private val smartActionsAIEngine: SmartActionsAIEngine,
    private val contentAnalysisEngine: ContentAnalysisEngine
) : AIService {
    
    override suspend fun generateSmartActions(
        bookmarks: List<Bookmark>,
        collections: List<Collection>
    ): List<SmartAction> = withContext(Dispatchers.IO) {
        // First, try to use the local AI engine for immediate response
        val localActions = smartActionsAIEngine.analyzeAndGenerateActions(bookmarks, collections)
        
        // If AI service is enabled and has valid API key, try to enhance with external AI
        if (aiServiceConfig.isAIEnabled() && aiServiceConfig.hasValidApiKey()) {
            try {
                val prompt = buildSmartActionsPrompt(bookmarks, collections)
                val response = when (aiServiceConfig.getCurrentProvider()) {
                    AIProvider.OPENAI -> callOpenAI(prompt)
                    AIProvider.ANTHROPIC -> callAnthropic(prompt)
                    AIProvider.GOOGLE -> callGoogleGemini(prompt)
                }
                
                // Try to parse external AI response, fallback to local if parsing fails
                val externalActions = parseSmartActionsResponse(response)
                if (externalActions.isNotEmpty()) {
                    return@withContext externalActions
                }
            } catch (e: Exception) {
                // Continue with local actions on external AI failure
            }
        }
        
        // Return local AI-generated actions
        return@withContext localActions
    }
    
    override suspend fun analyzeLearningPatterns(
        bookmarks: List<Bookmark>,
        collections: List<Collection>
    ): LearningAnalysis = withContext(Dispatchers.IO) {
        if (!aiServiceConfig.isAIEnabled() || !aiServiceConfig.hasValidApiKey()) {
            return@withContext generateFallbackLearningAnalysis(bookmarks, collections)
        }
        
        try {
            val prompt = buildLearningAnalysisPrompt(bookmarks, collections)
            val response = when (aiServiceConfig.getCurrentProvider()) {
                AIProvider.OPENAI -> callOpenAI(prompt)
                AIProvider.ANTHROPIC -> callAnthropic(prompt)
                AIProvider.GOOGLE -> callGoogleGemini(prompt)
            }
            
            parseLearningAnalysisResponse(response)
        } catch (e: Exception) {
            generateFallbackLearningAnalysis(bookmarks, collections)
        }
    }
    
    override suspend fun generateLearningRecommendations(
        bookmarks: List<Bookmark>,
        collections: List<Collection>
    ): List<LearningRecommendation> = withContext(Dispatchers.IO) {
        if (!aiServiceConfig.isAIEnabled() || !aiServiceConfig.hasValidApiKey()) {
            return@withContext generateFallbackLearningRecommendations(bookmarks, collections)
        }
        
        try {
            val prompt = buildLearningRecommendationsPrompt(bookmarks, collections)
            val response = when (aiServiceConfig.getCurrentProvider()) {
                AIProvider.OPENAI -> callOpenAI(prompt)
                AIProvider.ANTHROPIC -> callAnthropic(prompt)
                AIProvider.GOOGLE -> callGoogleGemini(prompt)
            }
            
            parseLearningRecommendationsResponse(response)
        } catch (e: Exception) {
            generateFallbackLearningRecommendations(bookmarks, collections)
        }
    }
    
    override suspend fun extractBookmarkInsights(bookmark: Bookmark): BookmarkInsights = withContext(Dispatchers.IO) {
        // First, use the local content analysis engine for immediate response
        val localInsights = contentAnalysisEngine.analyzeBookmarkContent(bookmark)
        
        // If AI service is enabled and has valid API key, try to enhance with external AI
        if (aiServiceConfig.isAIEnabled() && aiServiceConfig.hasValidApiKey()) {
            try {
                val prompt = buildBookmarkInsightsPrompt(bookmark)
                val response = when (aiServiceConfig.getCurrentProvider()) {
                    AIProvider.OPENAI -> callOpenAI(prompt)
                    AIProvider.ANTHROPIC -> callAnthropic(prompt)
                    AIProvider.GOOGLE -> callGoogleGemini(prompt)
                }
                
                // Try to parse external AI response, fallback to local if parsing fails
                val externalInsights = parseBookmarkInsightsResponse(response)
                if (externalInsights.keyTopics.isNotEmpty()) {
                    return@withContext externalInsights
                }
            } catch (e: Exception) {
                // Continue with local insights on external AI failure
            }
        }
        
        // Return local AI-generated insights
        return@withContext localInsights
    }
    
    private suspend fun callOpenAI(prompt: String): String {
        val apiKey = aiServiceConfig.getApiKey(AIProvider.OPENAI) ?: throw IllegalStateException("No API key")
        val request = ChatCompletionRequest(
            model = "gpt-4o-mini",
            messages = listOf(
                ChatMessage("system", "You are an AI assistant that helps with learning and knowledge management."),
                ChatMessage("user", prompt)
            ),
            max_tokens = 1000,
            temperature = 0.7
        )
        
        val response = openAIService.createChatCompletion("Bearer $apiKey", request)
        return response.choices.firstOrNull()?.message?.content ?: ""
    }
    
    private suspend fun callAnthropic(prompt: String): String {
        val apiKey = aiServiceConfig.getApiKey(AIProvider.ANTHROPIC) ?: throw IllegalStateException("No API key")
        val request = MessageRequest(
            model = "claude-3-5-sonnet-20241022",
            max_tokens = 1000,
            messages = listOf(
                AnthropicMessage(
                    role = "user",
                    content = listOf(MessageContent(text = prompt))
                )
            ),
            system = "You are an AI assistant that helps with learning and knowledge management."
        )
        
        val response = anthropicService.createMessage(apiKey, request = request)
        return response.content.firstOrNull()?.text ?: ""
    }
    
    private suspend fun callGoogleGemini(prompt: String): String {
        val apiKey = aiServiceConfig.getApiKey(AIProvider.GOOGLE) ?: throw IllegalStateException("No API key")
        val request = GenerateContentRequest(
            contents = listOf(
                GeminiContent(
                    parts = listOf(ContentPart(text = prompt))
                )
            ),
            generationConfig = GenerationConfig(
                temperature = 0.7,
                maxOutputTokens = 1000
            )
        )
        
        val response = googleGeminiService.generateContent(apiKey, request)
        return response.candidates.firstOrNull()?.content?.parts?.firstOrNull()?.text ?: ""
    }
    
    // Prompt building methods
    private fun buildSmartActionsPrompt(bookmarks: List<Bookmark>, collections: List<Collection>): String {
        return """
            Based on the following user data, generate 3-5 smart action suggestions:
            
            Bookmarks (${bookmarks.size}):
            ${bookmarks.take(5).joinToString("\n") { "- ${it.title} (${it.domain})" }}
            
            Collections (${collections.size}):
            ${collections.joinToString("\n") { "- ${it.name} (${it.bookmarkCount} bookmarks)" }}
            
            Generate actionable suggestions that would help the user learn and organize their knowledge better.
            Format the response as a JSON array of actions with fields: title, description, priority, category, estimatedTime, confidence.
        """.trimIndent()
    }
    
    private fun buildLearningAnalysisPrompt(bookmarks: List<Bookmark>, collections: List<Collection>): String {
        return """
            Analyze the following learning data and provide insights:
            
            Bookmarks (${bookmarks.size}):
            ${bookmarks.take(10).joinToString("\n") { "- ${it.title} (${it.domain})" }}
            
            Collections (${collections.size}):
            ${collections.joinToString("\n") { "- ${it.name} (${it.bookmarkCount} bookmarks)" }}
            
            Provide analysis in JSON format with fields: totalLearningTime, averageSessionLength, preferredTopics, learningStreak, areasForImprovement, recommendedFocus.
        """.trimIndent()
    }
    
    private fun buildLearningRecommendationsPrompt(bookmarks: List<Bookmark>, collections: List<Collection>): String {
        return """
            Based on the user's learning data, suggest personalized learning recommendations:
            
            Bookmarks (${bookmarks.size}):
            ${bookmarks.take(10).joinToString("\n") { "- ${it.title} (${it.domain})" }}
            
            Collections (${collections.size}):
            ${collections.joinToString("\n") { "- ${it.name} (${it.bookmarkCount} bookmarks)" }}
            
            Generate 3-5 learning recommendations in JSON format with fields: title, description, difficulty, estimatedTime, reason, confidence.
        """.trimIndent()
    }
    
    private fun buildBookmarkInsightsPrompt(bookmark: Bookmark): String {
        return """
            Analyze this bookmark and extract insights:
            
            Title: ${bookmark.title}
            Description: ${bookmark.description ?: "No description"}
            Domain: ${bookmark.domain ?: "Unknown"}
            
            Provide insights in JSON format with fields: keyTopics, difficulty, estimatedReadTime, relatedConcepts, actionability.
        """.trimIndent()
    }
    
    // Response parsing methods (simplified for now)
    private fun parseSmartActionsResponse(response: String): List<SmartAction> {
        // TODO: Implement proper JSON parsing
        return generateFallbackSmartActions(emptyList(), emptyList())
    }
    
    private fun parseLearningAnalysisResponse(response: String): LearningAnalysis {
        // TODO: Implement proper JSON parsing
        return generateFallbackLearningAnalysis(emptyList(), emptyList())
    }
    
    private fun parseLearningRecommendationsResponse(response: String): List<LearningRecommendation> {
        // TODO: Implement proper JSON parsing
        return generateFallbackLearningRecommendations(emptyList(), emptyList())
    }
    
    private fun parseBookmarkInsightsResponse(response: String): BookmarkInsights {
        // TODO: Implement proper JSON parsing
        return generateFallbackBookmarkInsights(Bookmark(title = "Sample", url = "https://example.com"))
    }
    
    // Fallback methods using the existing mock implementation
    private fun generateFallbackSmartActions(bookmarks: List<Bookmark>, collections: List<Collection>): List<SmartAction> {
        // Use the existing mock implementation from AIServiceImpl
        val mockService = AIServiceImpl()
        return runBlocking { mockService.generateSmartActions(bookmarks, collections) }
    }
    
    private fun generateFallbackLearningAnalysis(bookmarks: List<Bookmark>, collections: List<Collection>): LearningAnalysis {
        val mockService = AIServiceImpl()
        return runBlocking { mockService.analyzeLearningPatterns(bookmarks, collections) }
    }
    
    private fun generateFallbackLearningRecommendations(bookmarks: List<Bookmark>, collections: List<Collection>): List<LearningRecommendation> {
        val mockService = AIServiceImpl()
        return runBlocking { mockService.generateLearningRecommendations(bookmarks, collections) }
    }
    
    private fun generateFallbackBookmarkInsights(bookmark: Bookmark): BookmarkInsights {
        val mockService = AIServiceImpl()
        return runBlocking { mockService.extractBookmarkInsights(bookmark) }
    }
}
