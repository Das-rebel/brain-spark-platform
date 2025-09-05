package com.secondbrain.app.data.repository

import com.secondbrain.app.data.local.EnhancedBookmarkDao
import com.secondbrain.app.data.local.entities.EnhancedBookmarkEntity
import com.secondbrain.app.data.model.Bookmark
import com.secondbrain.app.data.remote.SupabaseBookmarkRepository
import com.secondbrain.app.sync.OfflineSyncManager
import com.secondbrain.app.sync.SyncStatus
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class OfflineFirstBookmarkRepository @Inject constructor(
    private val localDao: EnhancedBookmarkDao,
    private val remoteRepository: Any, // Mock for APK generation
    private val syncManager: OfflineSyncManager
) {

    // Get all bookmarks - offline first
    fun getAllBookmarks(): Flow<List<Bookmark>> {
        return localDao.getAllBookmarks().map { entities ->
            entities.map { it.toModel() }
        }
    }

    // Get bookmark by ID - offline first
    fun getBookmarkById(bookmarkId: String): Flow<Bookmark?> {
        return localDao.getBookmarkById(bookmarkId).map { entity ->
            entity?.toModel()
        }
    }

    // Create bookmark - offline first with sync
    suspend fun createBookmark(bookmark: Bookmark): Result<Bookmark> {
        return try {
            // Create local copy first
            val localEntity = bookmark.toEnhancedEntity().copy(
                syncStatus = SyncStatus.PENDING_CREATE,
                isOfflineCreated = true,
                offlineCreatedAt = System.currentTimeMillis()
            )

            localDao.insertBookmark(localEntity)

            // Try to sync if network is available
            if (syncManager.isNetworkAvailable.value) {
                try {
                    val remoteResult = remoteRepository.createBookmark(bookmark)
                    remoteResult.fold(
                        onSuccess = { remoteBookmark ->
                            // Update local with remote data
                            val syncedEntity = remoteBookmark.toEnhancedEntity().copy(
                                syncStatus = SyncStatus.SYNCED
                            )
                            localDao.insertBookmark(syncedEntity)
                            Result.success(remoteBookmark)
                        },
                        onFailure = { error ->
                            // Keep local copy as pending
                            Result.success(bookmark)
                        }
                    )
                } catch (e: Exception) {
                    // Network failed, keep local copy
                    Result.success(bookmark)
                }
            } else {
                // Queue for later sync
                syncManager.queueBookmarkCreate(bookmark)
                Result.success(bookmark)
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Update bookmark - offline first with conflict resolution
    suspend fun updateBookmark(bookmark: Bookmark): Result<Bookmark> {
        return try {
            // Get current local version
            val currentEntity = localDao.getBookmarkById(bookmark.id).first()

            if (currentEntity == null) {
                return Result.failure(Exception("Bookmark not found"))
            }

            // Update local copy
            val updatedEntity = bookmark.toEnhancedEntity().copy(
                syncStatus = SyncStatus.PENDING_UPDATE,
                localVersion = currentEntity.localVersion + 1,
                lastAccessed = System.currentTimeMillis()
            )

            localDao.updateBookmark(updatedEntity)

            // Try to sync if network is available
            if (syncManager.isNetworkAvailable.value) {
                try {
                    val remoteResult = remoteRepository.updateBookmark(bookmark)
                    remoteResult.fold(
                        onSuccess = { remoteBookmark ->
                            // Update local with remote data
                            val syncedEntity = remoteBookmark.toEnhancedEntity().copy(
                                syncStatus = SyncStatus.SYNCED,
                                serverVersion = updatedEntity.localVersion
                            )
                            localDao.insertBookmark(syncedEntity)
                            Result.success(remoteBookmark)
                        },
                        onFailure = { error ->
                            // Check for conflicts
                            if (error.message?.contains("conflict") == true) {
                                handleUpdateConflict(bookmark, updatedEntity)
                            }
                            Result.success(bookmark) // Return local version
                        }
                    )
                } catch (e: Exception) {
                    // Network failed, keep local copy
                    Result.success(bookmark)
                }
            } else {
                // Queue for later sync
                syncManager.queueBookmarkUpdate(bookmark)
                Result.success(bookmark)
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Delete bookmark - offline first
    suspend fun deleteBookmark(bookmarkId: String): Result<Unit> {
        return try {
            // Mark as pending delete locally
            localDao.updateSyncStatus(bookmarkId, SyncStatus.PENDING_DELETE)

            // Try to sync if network is available
            if (syncManager.isNetworkAvailable.value) {
                try {
                    val remoteResult = remoteRepository.deleteBookmark(bookmarkId)
                    remoteResult.fold(
                        onSuccess = {
                            // Actually delete locally
                            localDao.deleteBookmark(bookmarkId)
                            Result.success(Unit)
                        },
                        onFailure = { error ->
                            // Keep as pending delete
                            Result.success(Unit)
                        }
                    )
                } catch (e: Exception) {
                    // Network failed, keep as pending
                    Result.success(Unit)
                }
            } else {
                // Queue for later sync
                syncManager.queueBookmarkDelete(bookmarkId)
                Result.success(Unit)
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Search bookmarks - offline first
    fun searchBookmarks(query: String): Flow<List<Bookmark>> {
        return localDao.searchBookmarks(query).map { entities ->
            entities.map { it.toModel() }
        }
    }

    // Get bookmarks by platform - offline first
    fun getBookmarksByPlatform(platform: String): Flow<List<Bookmark>> {
        return localDao.getBookmarksByPlatform(platform).map { entities ->
            entities.map { it.toModel() }
        }
    }

    // Get favorite bookmarks - offline first
    fun getFavoriteBookmarks(): Flow<List<Bookmark>> {
        return localDao.getFavoriteBookmarks().map { entities ->
            entities.map { it.toModel() }
        }
    }

    // Sync operations
    suspend fun syncWithRemote(): Result<Unit> {
        return syncManager.performFullSync().map { Unit }
    }

    suspend fun syncPendingChanges(): Result<Unit> {
        return syncManager.syncPendingOperations()
    }

    // Utility methods
    fun getPendingSyncCount(): Flow<Int> {
        return localDao.getPendingSyncCount()
    }

    suspend fun clearOldData() {
        localDao.deleteOldBookmarks()
    }

    suspend fun resetSyncErrors() {
        localDao.resetSyncStatus(SyncStatus.SYNC_ERROR, SyncStatus.PENDING_UPDATE)
    }

    // Private helper methods
    private suspend fun handleUpdateConflict(
        localBookmark: Bookmark,
        localEntity: EnhancedBookmarkEntity
    ) {
        // For now, keep local version and mark for manual resolution
        // In a more sophisticated implementation, you could:
        // 1. Show conflict resolution UI
        // 2. Implement merge strategies
        // 3. Use timestamps or version numbers

        localDao.updateSyncStatus(localEntity.id, SyncStatus.SYNC_ERROR)
        // TODO: Implement conflict resolution UI
    }
}

// Extension functions
private fun Bookmark.toEnhancedEntity(): EnhancedBookmarkEntity {
    return EnhancedBookmarkEntity(
        id = this.id,
        userId = this.userId,
        title = this.title,
        url = this.url,
        description = this.description,
        platform = this.platform,
        tags = this.tags,
        isFavorite = this.isFavorite,
        isRead = this.isRead,
        createdAt = this.createdAt
    )
}

private fun EnhancedBookmarkEntity.toModel(): Bookmark {
    return Bookmark(
        id = this.id,
        userId = this.userId,
        title = this.title,
        url = this.url,
        description = this.description,
        platform = this.platform,
        tags = this.tags,
        isFavorite = this.isFavorite,
        isRead = this.isRead,
        createdAt = this.createdAt
    )
}
