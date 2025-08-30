package com.brainspark.platform.app.data.remote.ai

import retrofit2.http.Body
import retrofit2.http.Header
import retrofit2.http.POST

/**
 * Anthropic API service interface
 */
interface AnthropicService {
    
    @POST("messages")
    suspend fun createMessage(
        @Header("x-api-key") apiKey: String,
        @Header("anthropic-version") version: String = "2023-06-01",
        @Body request: MessageRequest
    ): MessageResponse
}

/**
 * Message request model
 */
data class MessageRequest(
    val model: String = "claude-3-5-sonnet-20241022",
    val max_tokens: Int = 1000,
    val messages: List<AnthropicMessage>,
    val system: String? = null,
    val temperature: Double = 0.7
)

/**
 * Anthropic message model
 */
data class AnthropicMessage(
    val role: String, // "user" or "assistant"
    val content: List<MessageContent>
)

/**
 * Message content model
 */
data class MessageContent(
    val type: String = "text",
    val text: String
)

/**
 * Message response model
 */
data class MessageResponse(
    val id: String,
    val type: String,
    val role: String,
    val content: List<MessageContent>,
    val model: String,
    val stop_reason: String,
    val stop_sequence: String?,
    val usage: AnthropicTokenUsage
)

/**
 * Anthropic token usage model
 */
data class AnthropicTokenUsage(
    val input_tokens: Int,
    val output_tokens: Int
)
