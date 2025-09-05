package com.secondbrain.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.util.*

@Entity(tableName = "tasks")
data class Task(
    @PrimaryKey
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val description: String,
    val priority: String = "medium", // "high", "medium", "low"
    val status: String = "pending", // "pending", "in_progress", "completed", "cancelled"
    val progress: Float = 0.0f, // 0.0 to 1.0
    val dueDate: Long? = null, // timestamp
    val tags: List<String> = emptyList(),
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
) {
    companion object {
        fun getSampleTasks(): List<Task> {
            return listOf(
                Task(
                    title = "Review AI research papers",
                    description = "Go through the latest papers on transformer architectures",
                    priority = "high",
                    progress = 0.3f,
                    tags = listOf("research", "ai", "papers")
                ),
                Task(
                    title = "Organize bookmark collection",
                    description = "Sort and categorize saved articles by topic",
                    priority = "medium",
                    progress = 0.7f,
                    tags = listOf("organization", "bookmarks")
                ),
                Task(
                    title = "Plan learning path for React",
                    description = "Create structured learning plan for advanced React concepts",
                    priority = "high",
                    progress = 0.1f,
                    tags = listOf("learning", "react", "frontend")
                ),
                Task(
                    title = "Write technical documentation",
                    description = "Document the new API endpoints and their usage",
                    priority = "medium",
                    progress = 0.5f,
                    tags = listOf("documentation", "api")
                ),
                Task(
                    title = "Prepare presentation slides",
                    description = "Create slides for the upcoming tech talk on AI",
                    priority = "low",
                    progress = 0.0f,
                    tags = listOf("presentation", "ai", "speaking")
                )
            )
        }
    }
}
