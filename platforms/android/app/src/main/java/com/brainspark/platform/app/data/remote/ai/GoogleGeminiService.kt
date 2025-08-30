package com.brainspark.platform.app.data.remote.ai

import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Query

/**
 * Google Gemini API service interface
 */
interface GoogleGeminiService {
    
    @POST("models/gemini-pro:generateContent")
    suspend fun generateContent(
        @Query("key") apiKey: String,
        @Body request: GenerateContentRequest
    ): GenerateContentResponse
    
    @GET("models")
    suspend fun listModels(
        @Query("key") apiKey: String
    ): ModelsResponse
}

/**
 * Generate content request model
 */
data class GenerateContentRequest(
    val contents: List<GeminiContent>,
    val generationConfig: GenerationConfig? = null,
    val safetySettings: List<SafetySetting>? = null
)

/**
 * Gemini content model
 */
data class GeminiContent(
    val parts: List<ContentPart>
)

/**
 * Content part model
 */
data class ContentPart(
    val text: String
)

/**
 * Generation config model
 */
data class GenerationConfig(
    val temperature: Double = 0.7,
    val topK: Int = 40,
    val topP: Double = 0.95,
    val maxOutputTokens: Int = 1000
)

/**
 * Safety setting model
 */
data class SafetySetting(
    val category: String,
    val threshold: String
)

/**
 * Generate content response model
 */
data class GenerateContentResponse(
    val candidates: List<Candidate>,
    val promptFeedback: PromptFeedback? = null
)

/**
 * Candidate model
 */
data class Candidate(
    val content: GeminiContent,
    val finishReason: String,
    val index: Int,
    val safetyRatings: List<SafetyRating>? = null
)

/**
 * Safety rating model
 */
data class SafetyRating(
    val category: String,
    val probability: String
)

/**
 * Prompt feedback model
 */
data class PromptFeedback(
    val safetyRatings: List<SafetyRating>? = null
)

/**
 * Models response model
 */
data class ModelsResponse(
    val models: List<GeminiModel>
)

/**
 * Gemini model model
 */
data class GeminiModel(
    val name: String,
    val version: String,
    val displayName: String,
    val description: String,
    val inputTokenLimit: Long,
    val outputTokenLimit: Long,
    val supportedGenerationMethods: List<String>
)
