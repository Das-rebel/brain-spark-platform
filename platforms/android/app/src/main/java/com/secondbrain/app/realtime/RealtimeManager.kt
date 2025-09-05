package com.secondbrain.app.realtime

import android.content.Context
import android.util.Log
import com.secondbrain.app.data.model.Bookmark
import com.secondbrain.app.data.model.Actionable
import com.secondbrain.app.data.model.LearningPath
import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.realtime.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class RealtimeManager @Inject constructor(
    private val context: Context,
    private val supabaseClient: Any // Mock for APK generation
) {

    private val TAG = "RealtimeManager"
    private val coroutineScope = CoroutineScope(Dispatchers.IO + SupervisorJob())

    // Connection state
    private val _connectionState = MutableStateFlow<RealtimeConnectionState>(RealtimeConnectionState.DISCONNECTED)
    val connectionState: StateFlow<RealtimeConnectionState> = _connectionState.asStateFlow()

    // Subscriptions
    private val activeSubscriptions = mutableMapOf<String, RealtimeSubscription>()

    // Data streams
    private val _bookmarksUpdates = MutableSharedFlow<BookmarkUpdate>()
    val bookmarksUpdates: SharedFlow<BookmarkUpdate> = _bookmarksUpdates.asSharedFlow()

    private val _actionablesUpdates = MutableSharedFlow<ActionableUpdate>()
    val actionablesUpdates: SharedFlow<ActionableUpdate> = _actionablesUpdates.asSharedFlow()

    private val _learningPathsUpdates = MutableSharedFlow<LearningPathUpdate>()
    val learningPathsUpdates: SharedFlow<LearningPathUpdate> = _learningPathsUpdates.asSharedFlow()

    init {
        setupConnectionMonitoring()
        connect()
    }

    private fun setupConnectionMonitoring() {
        coroutineScope.launch {
            supabaseClient.realtime.status.collect { status ->
                when (status) {
                    RealtimeStatus.CONNECTED -> {
                        _connectionState.value = RealtimeConnectionState.CONNECTED
                        Log.i(TAG, "Realtime connected")
                    }
                    RealtimeStatus.CONNECTING -> {
                        _connectionState.value = RealtimeConnectionState.CONNECTING
                        Log.i(TAG, "Realtime connecting...")
                    }
                    RealtimeStatus.DISCONNECTED -> {
                        _connectionState.value = RealtimeConnectionState.DISCONNECTED
                        Log.w(TAG, "Realtime disconnected")
                        // Auto-reconnect after delay
                        delay(5000)
                        reconnect()
                    }
                    RealtimeStatus.ERROR -> {
                        _connectionState.value = RealtimeConnectionState.ERROR
                        Log.e(TAG, "Realtime connection error")
                    }
                }
            }
        }
    }

    fun connect() {
        try {
            coroutineScope.launch {
                supabaseClient.realtime.connect()
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to connect to realtime", e)
            _connectionState.value = RealtimeConnectionState.ERROR
        }
    }

    fun disconnect() {
        try {
            coroutineScope.launch {
                supabaseClient.realtime.disconnect()
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to disconnect from realtime", e)
        }
    }

    private fun reconnect() {
        Log.i(TAG, "Attempting to reconnect to realtime...")
        connect()
    }

    // Bookmark subscriptions
    fun subscribeToBookmarks(userId: String): String {
        val subscriptionId = "bookmarks_$userId"

        if (activeSubscriptions.containsKey(subscriptionId)) {
            Log.w(TAG, "Bookmarks subscription already exists: $subscriptionId")
            return subscriptionId
        }

        try {
            val subscription = supabaseClient.realtime.subscribe(
                channel = "bookmarks",
                config = RealtimeSubscribeConfig(
                    filter = "user_id=eq.$userId"
                )
            ) { event ->
                handleBookmarkEvent(event)
            }

            activeSubscriptions[subscriptionId] = subscription
            Log.i(TAG, "Subscribed to bookmarks for user: $userId")
            return subscriptionId

        } catch (e: Exception) {
            Log.e(TAG, "Failed to subscribe to bookmarks", e)
            throw e
        }
    }

    fun unsubscribeFromBookmarks(subscriptionId: String) {
        activeSubscriptions[subscriptionId]?.let { subscription ->
            try {
                subscription.unsubscribe()
                activeSubscriptions.remove(subscriptionId)
                Log.i(TAG, "Unsubscribed from bookmarks: $subscriptionId")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to unsubscribe from bookmarks", e)
            }
        }
    }

    private suspend fun handleBookmarkEvent(event: RealtimeEvent) {
        try {
            when (event) {
                is RealtimeEvent.Insert -> {
                    val bookmark = parseBookmark(event.data)
                    _bookmarksUpdates.emit(BookmarkUpdate.Inserted(bookmark))
                }
                is RealtimeEvent.Update -> {
                    val bookmark = parseBookmark(event.data)
                    _bookmarksUpdates.emit(BookmarkUpdate.Updated(bookmark))
                }
                is RealtimeEvent.Delete -> {
                    val bookmarkId = event.data["id"] as? String
                    if (bookmarkId != null) {
                        _bookmarksUpdates.emit(BookmarkUpdate.Deleted(bookmarkId))
                    }
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to handle bookmark event", e)
        }
    }

    // Actionables subscriptions
    fun subscribeToActionables(userId: String): String {
        val subscriptionId = "actionables_$userId"

        if (activeSubscriptions.containsKey(subscriptionId)) {
            return subscriptionId
        }

        try {
            val subscription = supabaseClient.realtime.subscribe(
                channel = "actionables",
                config = RealtimeSubscribeConfig(
                    filter = "user_id=eq.$userId"
                )
            ) { event ->
                handleActionableEvent(event)
            }

            activeSubscriptions[subscriptionId] = subscription
            Log.i(TAG, "Subscribed to actionables for user: $userId")
            return subscriptionId

        } catch (e: Exception) {
            Log.e(TAG, "Failed to subscribe to actionables", e)
            throw e
        }
    }

    fun unsubscribeFromActionables(subscriptionId: String) {
        activeSubscriptions[subscriptionId]?.let { subscription ->
            try {
                subscription.unsubscribe()
                activeSubscriptions.remove(subscriptionId)
                Log.i(TAG, "Unsubscribed from actionables: $subscriptionId")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to unsubscribe from actionables", e)
            }
        }
    }

    private suspend fun handleActionableEvent(event: RealtimeEvent) {
        try {
            when (event) {
                is RealtimeEvent.Insert -> {
                    val actionable = parseActionable(event.data)
                    _actionablesUpdates.emit(ActionableUpdate.Inserted(actionable))
                }
                is RealtimeEvent.Update -> {
                    val actionable = parseActionable(event.data)
                    _actionablesUpdates.emit(ActionableUpdate.Updated(actionable))
                }
                is RealtimeEvent.Delete -> {
                    val actionableId = event.data["id"] as? String
                    if (actionableId != null) {
                        _actionablesUpdates.emit(ActionableUpdate.Deleted(actionableId))
                    }
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to handle actionable event", e)
        }
    }

    // Learning paths subscriptions
    fun subscribeToLearningPaths(userId: String): String {
        val subscriptionId = "learning_paths_$userId"

        if (activeSubscriptions.containsKey(subscriptionId)) {
            return subscriptionId
        }

        try {
            val subscription = supabaseClient.realtime.subscribe(
                channel = "learning_paths",
                config = RealtimeSubscribeConfig(
                    filter = "user_id=eq.$userId"
                )
            ) { event ->
                handleLearningPathEvent(event)
            }

            activeSubscriptions[subscriptionId] = subscription
            Log.i(TAG, "Subscribed to learning paths for user: $userId")
            return subscriptionId

        } catch (e: Exception) {
            Log.e(TAG, "Failed to subscribe to learning paths", e)
            throw e
        }
    }

    fun unsubscribeFromLearningPaths(subscriptionId: String) {
        activeSubscriptions[subscriptionId]?.let { subscription ->
            try {
                subscription.unsubscribe()
                activeSubscriptions.remove(subscriptionId)
                Log.i(TAG, "Unsubscribed from learning paths: $subscriptionId")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to unsubscribe from learning paths", e)
            }
        }
    }

    private suspend fun handleLearningPathEvent(event: RealtimeEvent) {
        try {
            when (event) {
                is RealtimeEvent.Insert -> {
                    val learningPath = parseLearningPath(event.data)
                    _learningPathsUpdates.emit(LearningPathUpdate.Inserted(learningPath))
                }
                is RealtimeEvent.Update -> {
                    val learningPath = parseLearningPath(event.data)
                    _learningPathsUpdates.emit(LearningPathUpdate.Updated(learningPath))
                }
                is RealtimeEvent.Delete -> {
                    val learningPathId = event.data["id"] as? String
                    if (learningPathId != null) {
                        _learningPathsUpdates.emit(LearningPathUpdate.Deleted(learningPathId))
                    }
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to handle learning path event", e)
        }
    }

    // Utility methods
    fun unsubscribeAll() {
        activeSubscriptions.forEach { (id, subscription) ->
            try {
                subscription.unsubscribe()
                Log.i(TAG, "Unsubscribed: $id")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to unsubscribe: $id", e)
            }
        }
        activeSubscriptions.clear()
    }

    fun getActiveSubscriptionsCount(): Int = activeSubscriptions.size

    fun isConnected(): Boolean = _connectionState.value == RealtimeConnectionState.CONNECTED

    // Data parsing helpers
    private fun parseBookmark(data: Map<String, Any>): Bookmark {
        return Bookmark(
            id = data["id"] as String,
            title = data["title"] as String,
            url = data["url"] as String,
            description = data["description"] as? String,
            platform = data["platform"] as? String,
            tags = (data["tags"] as? List<String>) ?: emptyList(),
            isFavorite = data["is_favorite"] as? Boolean ?: false,
            isRead = data["is_read"] as? Boolean ?: false,
            createdAt = data["created_at"] as String,
            userId = data["user_id"] as String
        )
    }

    private fun parseActionable(data: Map<String, Any>): Actionable {
        return Actionable(
            id = data["id"] as String,
            title = data["title"] as String,
            description = data["description"] as? String,
            priority = data["priority"] as? String ?: "medium",
            status = data["status"] as? String ?: "pending",
            estimatedTime = (data["estimated_time"] as? Number)?.toInt(),
            dueDate = data["due_date"] as? String,
            tags = (data["tags"] as? List<String>) ?: emptyList(),
            createdAt = data["created_at"] as String,
            userId = data["user_id"] as String
        )
    }

    private fun parseLearningPath(data: Map<String, Any>): LearningPath {
        return LearningPath(
            id = data["id"] as String,
            title = data["title"] as String,
            description = data["description"] as? String,
            difficulty = data["difficulty"] as? String ?: "beginner",
            tags = (data["tags"] as? List<String>) ?: emptyList(),
            totalMilestones = (data["total_milestones"] as? Number)?.toInt() ?: 0,
            completedMilestones = (data["completed_milestones"] as? Number)?.toInt() ?: 0,
            isPublic = data["is_public"] as? Boolean ?: false,
            createdAt = data["created_at"] as String,
            userId = data["user_id"] as String
        )
    }
}

// Data classes
enum class RealtimeConnectionState {
    CONNECTED,
    CONNECTING,
    DISCONNECTED,
    ERROR
}

sealed class BookmarkUpdate {
    data class Inserted(val bookmark: Bookmark) : BookmarkUpdate()
    data class Updated(val bookmark: Bookmark) : BookmarkUpdate()
    data class Deleted(val bookmarkId: String) : BookmarkUpdate()
}

sealed class ActionableUpdate {
    data class Inserted(val actionable: Actionable) : ActionableUpdate()
    data class Updated(val actionable: Actionable) : ActionableUpdate()
    data class Deleted(val actionableId: String) : ActionableUpdate()
}

sealed class LearningPathUpdate {
    data class Inserted(val learningPath: LearningPath) : LearningPathUpdate()
    data class Updated(val learningPath: LearningPath) : LearningPathUpdate()
    data class Deleted(val learningPathId: String) : LearningPathUpdate()
}
