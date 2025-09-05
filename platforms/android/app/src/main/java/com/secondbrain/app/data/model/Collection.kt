package com.secondbrain.app.data.model

import java.util.*

/**
 * Domain model representing a bookmark collection in the Second Brain app.
 */
data class Collection(
    val id: String = UUID.randomUUID().toString(),
    val name: String,
    val description: String? = null,
    val color: String = "#6366F1", // Default indigo color
    val isDefault: Boolean = false,
    val bookmarkCount: Int = 0,
    val isShared: Boolean = false,
    val createdAt: Date = Date(),
    val updatedAt: Date = Date()
) {
    companion object {
        /**
         * Creates a new collection with default values.
         */
        fun create(
            name: String,
            description: String? = null,
            color: String = "#6366F1"
        ): Collection {
            return Collection(
                name = name.trim(),
                description = description?.trim(),
                color = color,
                createdAt = Date(),
                updatedAt = Date()
            )
        }
        
        /**
         * Sample collections for demonstration.
         */
        fun getSampleCollections(): List<Collection> {
            return listOf(
                Collection(
                    id = "1",
                    name = "Work Resources",
                    description = "Professional bookmarks and references",
                    color = "#0F172A",
                    isDefault = false,
                    bookmarkCount = 15
                ),
                Collection(
                    id = "2",
                    name = "Tech Learning",
                    description = "Programming tutorials and documentation",
                    color = "#06B6D4",
                    isDefault = false,
                    bookmarkCount = 28
                ),
                Collection(
                    id = "3",
                    name = "Design Inspiration",
                    description = "UI/UX design examples and tools",
                    color = "#8B5CF6",
                    isDefault = false,
                    bookmarkCount = 42
                ),
                Collection(
                    id = "4",
                    name = "Research Papers",
                    description = "Academic papers and studies",
                    color = "#EC4899",
                    isDefault = false,
                    bookmarkCount = 8
                ),
                Collection(
                    id = "5",
                    name = "Recipe Collection",
                    description = "Favorite cooking recipes",
                    color = "#10B981",
                    isDefault = false,
                    bookmarkCount = 22
                )
            )
        }
    }
}