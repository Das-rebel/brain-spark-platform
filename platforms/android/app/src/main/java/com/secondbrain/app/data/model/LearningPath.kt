package com.secondbrain.app.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.util.*

@Entity(tableName = "learning_paths")
data class LearningPath(
    @PrimaryKey
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val description: String,
    val difficulty: String = "Beginner", // "Beginner", "Intermediate", "Advanced"
    val totalMilestones: Int = 0,
    val completedMilestones: Int = 0,
    val estimatedHours: Int = 0,
    val tags: List<String> = emptyList(),
    val isTrending: Boolean = false,
    val isBookmarked: Boolean = false,
    val category: String = "General", // "Programming", "Design", "Data Science", etc.
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
) {
    val progressPercentage: Float
        get() = if (totalMilestones > 0) completedMilestones.toFloat() / totalMilestones else 0f

    companion object {
        fun getSampleLearningPaths(): List<LearningPath> {
            return listOf(
                LearningPath(
                    title = "Advanced React Development",
                    description = "Master advanced React concepts including hooks, context, and performance optimization",
                    difficulty = "Advanced",
                    totalMilestones = 12,
                    completedMilestones = 8,
                    estimatedHours = 40,
                    tags = listOf("React", "JavaScript", "Frontend", "Hooks"),
                    isTrending = true,
                    category = "Programming"
                ),
                LearningPath(
                    title = "Machine Learning Fundamentals",
                    description = "Learn the basics of machine learning algorithms and their applications",
                    difficulty = "Beginner",
                    totalMilestones = 15,
                    completedMilestones = 3,
                    estimatedHours = 60,
                    tags = listOf("ML", "Python", "Data Science", "Algorithms"),
                    isTrending = true,
                    category = "Data Science"
                ),
                LearningPath(
                    title = "UI/UX Design Principles",
                    description = "Understand core design principles and user experience best practices",
                    difficulty = "Intermediate",
                    totalMilestones = 10,
                    completedMilestones = 6,
                    estimatedHours = 30,
                    tags = listOf("Design", "UX", "UI", "Figma"),
                    isBookmarked = true,
                    category = "Design"
                ),
                LearningPath(
                    title = "Android Development with Jetpack Compose",
                    description = "Build modern Android apps using Jetpack Compose and Material Design",
                    difficulty = "Intermediate",
                    totalMilestones = 18,
                    completedMilestones = 12,
                    estimatedHours = 50,
                    tags = listOf("Android", "Kotlin", "Compose", "Mobile"),
                    category = "Mobile Development"
                ),
                LearningPath(
                    title = "Data Structures & Algorithms",
                    description = "Master fundamental computer science concepts for technical interviews",
                    difficulty = "Advanced",
                    totalMilestones = 20,
                    completedMilestones = 2,
                    estimatedHours = 80,
                    tags = listOf("Algorithms", "Data Structures", "Computer Science"),
                    category = "Computer Science"
                ),
                LearningPath(
                    title = "Web API Development",
                    description = "Learn to build robust REST APIs with authentication and database integration",
                    difficulty = "Intermediate",
                    totalMilestones = 14,
                    completedMilestones = 9,
                    estimatedHours = 45,
                    tags = listOf("API", "Backend", "REST", "Database"),
                    category = "Backend Development"
                )
            )
        }
    }
}
