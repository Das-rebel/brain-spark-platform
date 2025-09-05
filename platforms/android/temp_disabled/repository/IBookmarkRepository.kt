package com.secondbrain.app.data.repository

import com.secondbrain.app.data.model.Bookmark
import kotlinx.coroutines.flow.Flow

interface IBookmarkRepository {
    val bookmarks: Flow<List<Bookmark>>
    val isLoading: Flow<Boolean>
    val error: Flow<Throwable?>
    
    suspend fun createBookmark(
        title: String,
        url: String,
        description: String? = null,
        tags: List<String> = emptyList(),
        collectionId: String? = null
    ): Result<Bookmark>
    
    suspend fun getBookmarkById(id: String): Bookmark?
    suspend fun updateBookmark(
        id: String,
        title: String? = null,
        url: String? = null,
        description: String? = null,
        tags: List<String>? = null,
        isFavorite: Boolean? = null,
        isRead: Boolean? = null,
        collectionId: String? = null
    ): Result<Bookmark>
    
    suspend fun deleteBookmark(id: String): Result<Unit>
    suspend fun deleteBookmarks(ids: List<String>): Result<Unit>
    suspend fun toggleFavorite(id: String): Result<Bookmark>
    suspend fun toggleReadStatus(id: String): Result<Bookmark>
    
    fun searchBookmarks(query: String): Flow<List<Bookmark>>
    fun getBookmarksByTag(tag: String): Flow<List<Bookmark>>
    fun getFavoriteBookmarks(): Flow<List<Bookmark>>
    fun getUnreadBookmarks(): Flow<List<Bookmark>>
    
    suspend fun syncWithServer(): Result<Unit>
    fun clearError()
}

data class BookmarkStats(
    val totalBookmarks: Int,
    val favoriteBookmarks: Int,
    val unreadBookmarks: Int,
    val totalTags: Int,
    val totalDomains: Int
)
