package com.secondbrain.app.data.repository

import com.secondbrain.app.data.model.Bookmark
import com.secondbrain.app.realtime.BookmarkUpdate
import com.secondbrain.app.realtime.RealtimeManager
import com.brainspark.platform.app.data.repository.BookmarkRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class RealtimeBookmarkRepository @Inject constructor(
    private val localRepository: BookmarkRepository,
    private val remoteRepository: Any, // Mock for APK generation
    private val realtimeManager: RealtimeManager
) {

    // Local cache of bookmarks
    private val _bookmarksCache = MutableStateFlow<List<Bookmark>>(emptyList())

    // Combined flow that merges local data with real-time updates
    val bookmarks: Flow<List<Bookmark>> = combine(
        localRepository.getAllBookmarks(),
        realtimeManager.bookmarksUpdates
    ) { localBookmarks, realtimeUpdate ->
        when (realtimeUpdate) {
            is BookmarkUpdate.Inserted -> {
                if (localBookmarks.none { it.id == realtimeUpdate.bookmark.id }) {
                    localBookmarks + realtimeUpdate.bookmark
                } else {
                    localBookmarks
                }
            }
            is BookmarkUpdate.Updated -> {
                localBookmarks.map { bookmark ->
                    if (bookmark.id == realtimeUpdate.bookmark.id) realtimeUpdate.bookmark else bookmark
                }
            }
            is BookmarkUpdate.Deleted -> {
                localBookmarks.filter { it.id != realtimeUpdate.bookmarkId }
            }
        }.also { updatedBookmarks ->
            _bookmarksCache.value = updatedBookmarks
        }
    }

    // Get bookmarks by platform with real-time updates
    fun getBookmarksByPlatform(platform: String): Flow<List<Bookmark>> {
        return bookmarks.map { bookmarkList ->
            bookmarkList.filter { it.platform == platform }
        }
    }

    // Get favorite bookmarks with real-time updates
    fun getFavoriteBookmarks(): Flow<List<Bookmark>> {
        return bookmarks.map { bookmarkList ->
            bookmarkList.filter { it.isFavorite }
        }
    }

    // Get unread bookmarks with real-time updates
    fun getUnreadBookmarks(): Flow<List<Bookmark>> {
        return bookmarks.map { bookmarkList ->
            bookmarkList.filter { !it.isRead }
        }
    }

    // Search bookmarks with real-time updates
    fun searchBookmarks(query: String): Flow<List<Bookmark>> {
        val searchTerm = query.lowercase()
        return bookmarks.map { bookmarkList ->
            bookmarkList.filter { bookmark ->
                bookmark.title.lowercase().contains(searchTerm) ||
                bookmark.description?.lowercase()?.contains(searchTerm) == true ||
                bookmark.tags.any { it.lowercase().contains(searchTerm) }
            }
        }
    }

    // CRUD operations that sync with real-time updates

    suspend fun createBookmark(bookmark: Bookmark): Result<Bookmark> {
        return try {
            // Create in remote first (will trigger real-time update)
            val result = remoteRepository.createBookmark(bookmark)

            // Local cache will be updated via real-time subscription
            result
        } catch (e: Exception) {
            // Fallback to local creation if remote fails
            try {
                localRepository.insertBookmark(bookmark)
                Result.success(bookmark)
            } catch (localException: Exception) {
                Result.failure(e)
            }
        }
    }

    suspend fun updateBookmark(bookmark: Bookmark): Result<Bookmark> {
        return try {
            // Update in remote first (will trigger real-time update)
            val result = remoteRepository.updateBookmark(bookmark)

            // Local cache will be updated via real-time subscription
            result
        } catch (e: Exception) {
            // Fallback to local update if remote fails
            try {
                localRepository.updateBookmark(bookmark)
                Result.success(bookmark)
            } catch (localException: Exception) {
                Result.failure(e)
            }
        }
    }

    suspend fun deleteBookmark(bookmarkId: String): Result<Unit> {
        return try {
            // Delete from remote first (will trigger real-time update)
            val result = remoteRepository.deleteBookmark(bookmarkId)

            // Local cache will be updated via real-time subscription
            result
        } catch (e: Exception) {
            // Fallback to local deletion if remote fails
            try {
                localRepository.deleteBookmark(bookmarkId)
                Result.success(Unit)
            } catch (localException: Exception) {
                Result.failure(e)
            }
        }
    }

    // Bulk operations with real-time sync
    suspend fun toggleFavorite(bookmarkId: String): Result<Bookmark> {
        return try {
            val currentBookmark = _bookmarksCache.value.find { it.id == bookmarkId }
                ?: return Result.failure(Exception("Bookmark not found"))

            val updatedBookmark = currentBookmark.copy(isFavorite = !currentBookmark.isFavorite)
            updateBookmark(updatedBookmark)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun markAsRead(bookmarkId: String): Result<Bookmark> {
        return try {
            val currentBookmark = _bookmarksCache.value.find { it.id == bookmarkId }
                ?: return Result.failure(Exception("Bookmark not found"))

            val updatedBookmark = currentBookmark.copy(isRead = true)
            updateBookmark(updatedBookmark)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Sync operations
    suspend fun syncWithRemote(): Result<Unit> {
        return try {
            // Sync local changes to remote
            val localBookmarks = localRepository.getAllBookmarks().first()

            for (bookmark in localBookmarks) {
                try {
                    remoteRepository.createBookmark(bookmark)
                } catch (e: Exception) {
                    // Log but continue with other bookmarks
                    println("Failed to sync bookmark ${bookmark.id}: ${e.message}")
                }
            }

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Get current cached data
    fun getCachedBookmarks(): List<Bookmark> = _bookmarksCache.value

    // Check if real-time is connected
    fun isRealtimeConnected(): Boolean = realtimeManager.isConnected()
}
