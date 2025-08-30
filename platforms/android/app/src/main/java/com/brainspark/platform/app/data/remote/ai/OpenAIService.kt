package com.brainspark.platform.app.data.remote.ai

import retrofit2.http.Body
import retrofit2.http.Header
import retrofit2.http.POST

/**
 * OpenAI API service interface
 */
interface OpenAIService {
    
    @POST("chat/completions")
    suspend fun createChatCompletion(
        @Header("Authorization") authorization: String,
        @Body request: ChatCompletionRequest
    ): ChatCompletionResponse
    
    @POST("completions")
    suspend fun createCompletion(
        @Header("Authorization") authorization: String,
        @Body request: CompletionRequest
    ): CompletionResponse
}

/**
 * Chat completion request model
 */
data class ChatCompletionRequest(
    val model: String = "gpt-4o-mini",
    val messages: List<ChatMessage>,
    val max_tokens: Int = 1000,
    val temperature: Double = 0.7,
    val stream: Boolean = false
)

/**
 * Chat message model
 */
data class ChatMessage(
    val role: String, // "system", "user", "assistant"
    val content: String
)

/**
 * Chat completion response model
 */
data class ChatCompletionResponse(
    val id: String,
    val object_type: String,
    val created: Long,
    val model: String,
    val choices: List<ChatChoice>,
    val usage: TokenUsage
)

/**
 * Chat choice model
 */
data class ChatChoice(
    val index: Int,
    val message: ChatMessage,
    val finish_reason: String
)

/**
 * Token usage model
 */
data class TokenUsage(
    val prompt_tokens: Int,
    val completion_tokens: Int,
    val total_tokens: Int
)

/**
 * Completion request model
 */
data class CompletionRequest(
    val model: String = "text-davinci-003",
    val prompt: String,
    val max_tokens: Int = 1000,
    val temperature: Double = 0.7
)

/**
 * Completion response model
 */
data class CompletionResponse(
    val id: String,
    val object_type: String,
    val created: Long,
    val model: String,
    val choices: List<CompletionChoice>,
    val usage: TokenUsage
)

/**
 * Completion choice model
 */
data class CompletionChoice(
    val text: String,
    val index: Int,
    val logprobs: Any?,
    val finish_reason: String
)
