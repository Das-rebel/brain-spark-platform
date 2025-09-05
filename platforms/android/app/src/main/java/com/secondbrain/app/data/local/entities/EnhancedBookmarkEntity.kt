package com.secondbrain.app.data.local.entities

import androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.TypeConverters
import com.secondbrain.app.data.local.Converters
import com.secondbrain.app.sync.SyncStatus
import java.util.Date

@Entity(tableName = "bookmarks")
@TypeConverters(Converters::class)
data class EnhancedBookmarkEntity(
    @PrimaryKey
    val id: String,
    val userId: String,
    val title: String,
    val url: String,
    val description: String? = null,
    val platform: String? = null,
    val tags: List<String> = emptyList(),
    val isFavorite: Boolean = false,
    val isRead: Boolean = false,
    val createdAt: String,
    val updatedAt: String = createdAt,

    // Sync-related fields
    val syncStatus: SyncStatus = SyncStatus.SYNCED,
    val lastSyncAttempt: Long? = null,
    val syncError: String? = null,

    // Offline metadata
    val isOfflineCreated: Boolean = false,
    val offlineCreatedAt: Long? = null,
    val localVersion: Int = 1,
    val serverVersion: Int? = null,

    // Cache metadata
    val lastAccessed: Long = System.currentTimeMillis(),
    val accessCount: Int = 0,
    val cachePriority: CachePriority = CachePriority.NORMAL,

    // Additional metadata
    val wordCount: Int? = null,
    val readingTimeMinutes: Int? = null,
    val thumbnailUrl: String? = null,
    val faviconUrl: String? = null
) {
    fun needsSync(): Boolean {
        return syncStatus != SyncStatus.SYNCED
    }

    fun hasSyncError(): Boolean {
        return syncError != null
    }

    fun isStale(): Boolean {
        return lastAccessed < System.currentTimeMillis() - CACHE_STALE_TIME_MS
    }

    fun shouldKeepInCache(): Boolean {
        val timeSinceAccess = System.currentTimeMillis() - lastAccessed
        return when (cachePriority) {
            CachePriority.HIGH -> timeSinceAccess < HIGH_PRIORITY_CACHE_TIME_MS
            CachePriority.NORMAL -> timeSinceAccess < NORMAL_CACHE_TIME_MS
            CachePriority.LOW -> timeSinceAccess < LOW_PRIORITY_CACHE_TIME_MS
        }
    }

    fun incrementAccess() = copy(
        lastAccessed = System.currentTimeMillis(),
        accessCount = accessCount + 1,
        cachePriority = when {
            accessCount >= HIGH_ACCESS_THRESHOLD -> CachePriority.HIGH
            accessCount >= NORMAL_ACCESS_THRESHOLD -> CachePriority.NORMAL
            else -> CachePriority.LOW
        }
    )

    companion object {
        private const val CACHE_STALE_TIME_MS = 7 * 24 * 60 * 60 * 1000L // 7 days
        private const val HIGH_PRIORITY_CACHE_TIME_MS = 30 * 24 * 60 * 60 * 1000L // 30 days
        private const val NORMAL_CACHE_TIME_MS = 7 * 24 * 60 * 60 * 1000L // 7 days
        private const val LOW_PRIORITY_CACHE_TIME_MS = 24 * 60 * 60 * 1000L // 1 day

        private const val HIGH_ACCESS_THRESHOLD = 10
        private const val NORMAL_ACCESS_THRESHOLD = 3
    }
}

enum class CachePriority {
    HIGH,
    NORMAL,
    LOW
}

// Migration entity for handling schema changes
@Entity(tableName = "bookmark_migrations")
data class BookmarkMigrationEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val bookmarkId: String,
    val fromVersion: Int,
    val toVersion: Int,
    val migrationType: MigrationType,
    val appliedAt: Long = System.currentTimeMillis(),
    val success: Boolean = true,
    val errorMessage: String? = null
)

enum class MigrationType {
    SCHEMA_UPDATE,
    DATA_MIGRATION,
    CONFLICT_RESOLUTION
}

// Conflict resolution entity
@Entity(tableName = "sync_conflicts")
data class SyncConflictEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val bookmarkId: String,
    val localVersion: EnhancedBookmarkEntity,
    val remoteVersion: EnhancedBookmarkEntity,
    val conflictType: ConflictType,
    val detectedAt: Long = System.currentTimeMillis(),
    val resolved: Boolean = false,
    val resolution: ConflictResolution? = null,
    val resolvedAt: Long? = null
)

enum class ConflictType {
    CONTENT_CONFLICT,
    DELETION_CONFLICT,
    CREATION_CONFLICT
}

enum class ConflictResolution {
    USE_LOCAL,
    USE_REMOTE,
    MERGE,
    MANUAL_RESOLUTION
}
