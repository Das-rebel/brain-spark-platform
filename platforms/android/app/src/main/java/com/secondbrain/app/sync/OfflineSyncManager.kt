package com.secondbrain.app.sync

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.util.Log
import com.secondbrain.app.data.local.BookmarkDao
import com.secondbrain.app.data.local.entities.BookmarkEntity
import com.secondbrain.app.data.model.Bookmark
import com.secondbrain.app.data.remote.SupabaseBookmarkRepository
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class OfflineSyncManager @Inject constructor(
    @ApplicationContext private val context: Context,
    private val bookmarkDao: BookmarkDao,
    private val supabaseRepository: Any // Mock for APK generation
) {

    private val TAG = "OfflineSyncManager"
    private val coroutineScope = CoroutineScope(Dispatchers.IO + SupervisorJob())

    // Sync states
    private val _syncState = MutableStateFlow<SyncState>(SyncState.Idle)
    val syncState: StateFlow<SyncState> = _syncState.asStateFlow()

    private val _syncProgress = MutableStateFlow<SyncProgress?>(null)
    val syncProgress: StateFlow<SyncProgress?> = _syncProgress.asStateFlow()

    // Network monitoring
    private val connectivityManager = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
    private val _isNetworkAvailable = MutableStateFlow(isNetworkAvailable())
    val isNetworkAvailable: StateFlow<Boolean> = _isNetworkAvailable.asStateFlow()

    // Sync queue for pending operations
    private val syncQueue = mutableListOf<SyncOperation>()

    init {
        setupNetworkMonitoring()
        setupAutoSync()
    }

    private fun setupNetworkMonitoring() {
        connectivityManager.registerDefaultNetworkCallback(object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                Log.i(TAG, "Network available")
                _isNetworkAvailable.value = true
                // Trigger sync when network becomes available
                coroutineScope.launch {
                    delay(2000) // Wait for connection to stabilize
                    performFullSync()
                }
            }

            override fun onLost(network: Network) {
                Log.w(TAG, "Network lost")
                _isNetworkAvailable.value = false
            }
        })
    }

    private fun setupAutoSync() {
        coroutineScope.launch {
            while (isActive) {
                delay(5 * 60 * 1000) // Auto-sync every 5 minutes
                if (isNetworkAvailable.value && syncState.value == SyncState.Idle) {
                    performIncrementalSync()
                }
            }
        }
    }

    private fun isNetworkAvailable(): Boolean {
        val network = connectivityManager.activeNetwork
        val capabilities = connectivityManager.getNetworkCapabilities(network)
        return capabilities?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
    }

    // Public sync methods

    suspend fun performFullSync(): Result<SyncResult> {
        if (!isNetworkAvailable.value) {
            return Result.failure(Exception("No network connection"))
        }

        _syncState.value = SyncState.Syncing
        _syncProgress.value = SyncProgress(0, "Starting full sync...")

        return try {
            val result = withContext(Dispatchers.IO) {
                syncBookmarksFull()
            }

            _syncState.value = SyncState.Idle
            _syncProgress.value = null

            Result.success(result)
        } catch (e: Exception) {
            Log.e(TAG, "Full sync failed", e)
            _syncState.value = SyncState.Error(e.message ?: "Sync failed")
            _syncProgress.value = null
            Result.failure(e)
        }
    }

    suspend fun performIncrementalSync(): Result<SyncResult> {
        if (!isNetworkAvailable.value) {
            return Result.failure(Exception("No network connection"))
        }

        _syncState.value = SyncState.Syncing
        _syncProgress.value = SyncProgress(0, "Starting incremental sync...")

        return try {
            val result = withContext(Dispatchers.IO) {
                syncBookmarksIncremental()
            }

            _syncState.value = SyncState.Idle
            _syncProgress.value = null

            Result.success(result)
        } catch (e: Exception) {
            Log.e(TAG, "Incremental sync failed", e)
            _syncState.value = SyncState.Error(e.message ?: "Sync failed")
            _syncProgress.value = null
            Result.failure(e)
        }
    }

    suspend fun syncPendingOperations(): Result<Unit> {
        if (!isNetworkAvailable.value) {
            return Result.failure(Exception("No network connection"))
        }

        return try {
            withContext(Dispatchers.IO) {
                processSyncQueue()
            }
            Result.success(Unit)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to sync pending operations", e)
            Result.failure(e)
        }
    }

    // Bookmark sync implementations

    private suspend fun syncBookmarksFull(): SyncResult {
        Log.i(TAG, "Starting full bookmark sync")

        _syncProgress.value = SyncProgress(10, "Fetching remote bookmarks...")

        // Fetch all remote bookmarks
        val remoteBookmarks = supabaseRepository.getAllBookmarks()
            .getOrElse { throw it }

        _syncProgress.value = SyncProgress(30, "Updating local database...")

        // Clear local data and insert remote data
        bookmarkDao.clearAllBookmarks()
        val localEntities = remoteBookmarks.map { it.toEntity() }
        bookmarkDao.insertBookmarks(localEntities)

        _syncProgress.value = SyncProgress(100, "Sync completed")

        Log.i(TAG, "Full sync completed: ${remoteBookmarks.size} bookmarks")
        return SyncResult(
            syncedItems = remoteBookmarks.size,
            conflictsResolved = 0,
            errors = emptyList()
        )
    }

    private suspend fun syncBookmarksIncremental(): SyncResult {
        Log.i(TAG, "Starting incremental bookmark sync")

        _syncProgress.value = SyncProgress(20, "Checking for local changes...")

        // Get locally modified bookmarks
        val locallyModified = bookmarkDao.getModifiedBookmarks()

        _syncProgress.value = SyncProgress(40, "Syncing changes to remote...")

        var syncedCount = 0
        val errors = mutableListOf<String>()

        for (localBookmark in locallyModified) {
            try {
                val bookmark = localBookmark.toModel()

                when (localBookmark.syncStatus) {
                    SyncStatus.PENDING_CREATE -> {
                        supabaseRepository.createBookmark(bookmark)
                        bookmarkDao.updateSyncStatus(localBookmark.id, SyncStatus.SYNCED)
                    }
                    SyncStatus.PENDING_UPDATE -> {
                        supabaseRepository.updateBookmark(bookmark)
                        bookmarkDao.updateSyncStatus(localBookmark.id, SyncStatus.SYNCED)
                    }
                    SyncStatus.PENDING_DELETE -> {
                        supabaseRepository.deleteBookmark(localBookmark.id)
                        bookmarkDao.deleteBookmark(localBookmark.id)
                    }
                    else -> {}
                }

                syncedCount++
            } catch (e: Exception) {
                Log.e(TAG, "Failed to sync bookmark ${localBookmark.id}", e)
                errors.add("Failed to sync bookmark ${localBookmark.id}: ${e.message}")
                bookmarkDao.updateSyncStatus(localBookmark.id, SyncStatus.SYNC_ERROR)
            }
        }

        _syncProgress.value = SyncProgress(100, "Incremental sync completed")

        Log.i(TAG, "Incremental sync completed: $syncedCount items synced")
        return SyncResult(
            syncedItems = syncedCount,
            conflictsResolved = 0,
            errors = errors
        )
    }

    private suspend fun processSyncQueue() {
        Log.i(TAG, "Processing sync queue: ${syncQueue.size} operations")

        val operationsToProcess = syncQueue.toList()
        syncQueue.clear()

        for (operation in operationsToProcess) {
            try {
                when (operation) {
                    is SyncOperation.CreateBookmark -> {
                        supabaseRepository.createBookmark(operation.bookmark)
                        bookmarkDao.updateSyncStatus(operation.bookmark.id, SyncStatus.SYNCED)
                    }
                    is SyncOperation.UpdateBookmark -> {
                        supabaseRepository.updateBookmark(operation.bookmark)
                        bookmarkDao.updateSyncStatus(operation.bookmark.id, SyncStatus.SYNCED)
                    }
                    is SyncOperation.DeleteBookmark -> {
                        supabaseRepository.deleteBookmark(operation.bookmarkId)
                        bookmarkDao.deleteBookmark(operation.bookmarkId)
                    }
                }
                Log.d(TAG, "Processed queued operation: ${operation::class.simpleName}")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to process queued operation", e)
                // Re-queue failed operations
                syncQueue.add(operation)
            }
        }
    }

    // Queue operations for offline scenarios

    fun queueBookmarkCreate(bookmark: Bookmark) {
        syncQueue.add(SyncOperation.CreateBookmark(bookmark))
        Log.d(TAG, "Queued bookmark creation: ${bookmark.id}")
    }

    fun queueBookmarkUpdate(bookmark: Bookmark) {
        syncQueue.add(SyncOperation.UpdateBookmark(bookmark))
        Log.d(TAG, "Queued bookmark update: ${bookmark.id}")
    }

    fun queueBookmarkDelete(bookmarkId: String) {
        syncQueue.add(SyncOperation.DeleteBookmark(bookmarkId))
        Log.d(TAG, "Queued bookmark deletion: $bookmarkId")
    }

    // Utility methods

    fun getPendingSyncOperationsCount(): Int = syncQueue.size

    fun clearSyncQueue() {
        syncQueue.clear()
        Log.i(TAG, "Sync queue cleared")
    }

    fun getLastSyncTime(): Long? {
        // This would be stored in SharedPreferences in a real implementation
        return null
    }

    fun resetSyncState() {
        _syncState.value = SyncState.Idle
        _syncProgress.value = null
    }
}

// Data classes and enums

enum class SyncState {
    Idle,
    Syncing,
    Error
}

data class SyncProgress(
    val percentage: Int,
    val message: String
)

data class SyncResult(
    val syncedItems: Int,
    val conflictsResolved: Int,
    val errors: List<String>
)

// Sync operation types for queuing
sealed class SyncOperation {
    data class CreateBookmark(val bookmark: Bookmark) : SyncOperation()
    data class UpdateBookmark(val bookmark: Bookmark) : SyncOperation()
    data class DeleteBookmark(val bookmarkId: String) : SyncOperation()
}

// Extension functions
fun Bookmark.toEntity(): BookmarkEntity {
    return BookmarkEntity(
        id = this.id,
        userId = this.userId,
        title = this.title,
        url = this.url,
        description = this.description,
        platform = this.platform,
        tags = this.tags,
        isFavorite = this.isFavorite,
        isRead = this.isRead,
        createdAt = this.createdAt,
        syncStatus = SyncStatus.SYNCED
    )
}

enum class SyncStatus {
    SYNCED,
    PENDING_CREATE,
    PENDING_UPDATE,
    PENDING_DELETE,
    SYNC_ERROR
}
