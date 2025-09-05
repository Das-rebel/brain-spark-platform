package com.secondbrain.app.data.repository

import com.secondbrain.app.data.model.Collection
import com.secondbrain.app.realtime.RealtimeManager
import com.brainspark.platform.app.data.repository.CollectionRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class RealtimeCollectionRepository @Inject constructor(
    private val localRepository: CollectionRepository,
    private val remoteRepository: Any, // Mock for APK generation
    private val realtimeManager: RealtimeManager
) {

    // Local cache of collections
    private val _collectionsCache = MutableStateFlow<List<Collection>>(emptyList())

    // Combined flow that merges local data with real-time updates
    val collections: Flow<List<Collection>> = combine(
        localRepository.getAllCollections(),
        realtimeManager.collectionsUpdates // Assuming we add collection updates to RealtimeManager
    ) { localCollections, realtimeUpdate ->
        // Handle collection real-time updates similar to bookmarks
        localCollections // Placeholder - implement based on CollectionUpdate events
    }

    // Get collections by type
    fun getSmartCollections(): Flow<List<Collection>> {
        return collections.map { collectionList ->
            collectionList.filter { it.isSmart }
        }
    }

    fun getRegularCollections(): Flow<List<Collection>> {
        return collections.map { collectionList ->
            collectionList.filter { !it.isSmart }
        }
    }

    fun getPublicCollections(): Flow<List<Collection>> {
        return collections.map { collectionList ->
            collectionList.filter { it.isPublic }
        }
    }

    // CRUD operations with real-time sync
    suspend fun createCollection(collection: Collection): Result<Collection> {
        return try {
            val result = remoteRepository.createCollection(collection)
            result
        } catch (e: Exception) {
            try {
                localRepository.insertCollection(collection)
                Result.success(collection)
            } catch (localException: Exception) {
                Result.failure(e)
            }
        }
    }

    suspend fun updateCollection(collection: Collection): Result<Collection> {
        return try {
            val result = remoteRepository.updateCollection(collection)
            result
        } catch (e: Exception) {
            try {
                localRepository.updateCollection(collection)
                Result.success(collection)
            } catch (localException: Exception) {
                Result.failure(e)
            }
        }
    }

    suspend fun deleteCollection(collectionId: String): Result<Unit> {
        return try {
            val result = remoteRepository.deleteCollection(collectionId)
            result
        } catch (e: Exception) {
            try {
                localRepository.deleteCollection(collectionId)
                Result.success(Unit)
            } catch (localException: Exception) {
                Result.failure(e)
            }
        }
    }

    // Collection-bookmark relationships
    suspend fun addBookmarkToCollection(bookmarkId: String, collectionId: String): Result<Unit> {
        return try {
            remoteRepository.addBookmarkToCollection(bookmarkId, collectionId)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun removeBookmarkFromCollection(bookmarkId: String, collectionId: String): Result<Unit> {
        return try {
            remoteRepository.removeBookmarkFromCollection(bookmarkId, collectionId)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Get bookmarks in collection
    fun getBookmarksInCollection(collectionId: String): Flow<List<String>> {
        return collections.map { collectionList ->
            collectionList.find { it.id == collectionId }?.bookmarkIds ?: emptyList()
        }
    }

    // Sync operations
    suspend fun syncWithRemote(): Result<Unit> {
        return try {
            val localCollections = localRepository.getAllCollections().first()

            for (collection in localCollections) {
                try {
                    remoteRepository.createCollection(collection)
                } catch (e: Exception) {
                    println("Failed to sync collection ${collection.id}: ${e.message}")
                }
            }

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Get current cached data
    fun getCachedCollections(): List<Collection> = _collectionsCache.value

    // Check if real-time is connected
    fun isRealtimeConnected(): Boolean = realtimeManager.isConnected()
}
