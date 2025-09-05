package com.secondbrain.app.data.local

import androidx.room.*
import com.secondbrain.app.data.local.entities.BookmarkEntity
import com.secondbrain.app.sync.SyncStatus
import kotlinx.coroutines.flow.Flow

@Dao
interface EnhancedBookmarkDao {

    // Basic CRUD operations
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertBookmark(bookmark: BookmarkEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertBookmarks(bookmarks: List<BookmarkEntity>)

    @Update
    suspend fun updateBookmark(bookmark: BookmarkEntity)

    @Delete
    suspend fun deleteBookmark(bookmark: BookmarkEntity)

    @Query("DELETE FROM bookmarks WHERE id = :bookmarkId")
    suspend fun deleteBookmark(bookmarkId: String)

    @Query("DELETE FROM bookmarks")
    suspend fun clearAllBookmarks()

    // Query operations with Flow for reactive updates
    @Query("SELECT * FROM bookmarks ORDER BY created_at DESC")
    fun getAllBookmarks(): Flow<List<BookmarkEntity>>

    @Query("SELECT * FROM bookmarks WHERE id = :bookmarkId")
    fun getBookmarkById(bookmarkId: String): Flow<BookmarkEntity?>

    @Query("SELECT * FROM bookmarks WHERE user_id = :userId ORDER BY created_at DESC")
    fun getBookmarksByUser(userId: String): Flow<List<BookmarkEntity>>

    // Filtered queries
    @Query("SELECT * FROM bookmarks WHERE is_favorite = 1 ORDER BY created_at DESC")
    fun getFavoriteBookmarks(): Flow<List<BookmarkEntity>>

    @Query("SELECT * FROM bookmarks WHERE is_read = 0 ORDER BY created_at DESC")
    fun getUnreadBookmarks(): Flow<List<BookmarkEntity>>

    @Query("SELECT * FROM bookmarks WHERE platform = :platform ORDER BY created_at DESC")
    fun getBookmarksByPlatform(platform: String): Flow<List<BookmarkEntity>>

    @Query("SELECT * FROM bookmarks WHERE tags @> ARRAY[:tag] ORDER BY created_at DESC")
    fun getBookmarksByTag(tag: String): Flow<List<BookmarkEntity>>

    // Search functionality
    @Query("""
        SELECT * FROM bookmarks
        WHERE title ILIKE '%' || :query || '%'
           OR description ILIKE '%' || :query || '%'
           OR url ILIKE '%' || :query || '%'
        ORDER BY created_at DESC
    """)
    fun searchBookmarks(query: String): Flow<List<BookmarkEntity>>

    // Pagination support
    @Query("""
        SELECT * FROM bookmarks
        ORDER BY created_at DESC
        LIMIT :limit OFFSET :offset
    """)
    fun getBookmarksPaged(limit: Int, offset: Int): Flow<List<BookmarkEntity>>

    // Sync-related queries
    @Query("SELECT * FROM bookmarks WHERE sync_status IN (:statuses)")
    suspend fun getBookmarksBySyncStatus(vararg statuses: SyncStatus): List<BookmarkEntity>

    @Query("SELECT * FROM bookmarks WHERE sync_status != :syncedStatus")
    suspend fun getModifiedBookmarks(syncedStatus: SyncStatus = SyncStatus.SYNCED): List<BookmarkEntity>

    @Query("UPDATE bookmarks SET sync_status = :status WHERE id = :bookmarkId")
    suspend fun updateSyncStatus(bookmarkId: String, status: SyncStatus)

    @Query("UPDATE bookmarks SET sync_status = :status WHERE sync_status IN (:oldStatuses)")
    suspend fun updateSyncStatuses(oldStatuses: List<SyncStatus>, status: SyncStatus)

    // Statistics queries
    @Query("SELECT COUNT(*) FROM bookmarks")
    fun getTotalBookmarkCount(): Flow<Int>

    @Query("SELECT COUNT(*) FROM bookmarks WHERE is_favorite = 1")
    fun getFavoriteCount(): Flow<Int>

    @Query("SELECT COUNT(*) FROM bookmarks WHERE is_read = 1")
    fun getReadCount(): Flow<Int>

    @Query("SELECT COUNT(*) FROM bookmarks WHERE sync_status != :syncedStatus")
    fun getPendingSyncCount(syncedStatus: SyncStatus = SyncStatus.SYNCED): Flow<Int>

    // Platform statistics
    @Query("""
        SELECT platform, COUNT(*) as count
        FROM bookmarks
        WHERE platform IS NOT NULL
        GROUP BY platform
        ORDER BY count DESC
    """)
    fun getPlatformStatistics(): Flow<List<PlatformStat>>

    // Recent activity
    @Query("""
        SELECT * FROM bookmarks
        WHERE created_at >= datetime('now', '-7 days')
        ORDER BY created_at DESC
    """)
    fun getRecentBookmarks(): Flow<List<BookmarkEntity>>

    // Bulk operations
    @Query("UPDATE bookmarks SET is_read = 1 WHERE id IN (:bookmarkIds)")
    suspend fun markAsRead(bookmarkIds: List<String>)

    @Query("UPDATE bookmarks SET is_favorite = CASE WHEN is_favorite = 1 THEN 0 ELSE 1 END WHERE id = :bookmarkId")
    suspend fun toggleFavorite(bookmarkId: String)

    // Data cleanup
    @Query("DELETE FROM bookmarks WHERE created_at < datetime('now', '-365 days')")
    suspend fun deleteOldBookmarks()

    @Query("UPDATE bookmarks SET sync_status = :status WHERE sync_status = :oldStatus")
    suspend fun resetSyncStatus(oldStatus: SyncStatus, status: SyncStatus)

    // Full-text search with ranking
    @Query("""
        SELECT *,
               CASE
                   WHEN title ILIKE '%' || :query || '%' THEN 3
                   WHEN description ILIKE '%' || :query || '%' THEN 2
                   WHEN url ILIKE '%' || :query || '%' THEN 1
                   ELSE 0
               END as relevance_score
        FROM bookmarks
        WHERE title ILIKE '%' || :query || '%'
           OR description ILIKE '%' || :query || '%'
           OR url ILIKE '%' || :query || '%'
        ORDER BY relevance_score DESC, created_at DESC
    """)
    fun searchBookmarksWithRanking(query: String): Flow<List<BookmarkWithScore>>

    // Complex queries for smart collections
    @Query("""
        SELECT * FROM bookmarks
        WHERE (tags @> ARRAY['tutorial'] OR tags @> ARRAY['guide'])
          AND platform IN ('medium', 'devto', 'github')
        ORDER BY created_at DESC
    """)
    fun getLearningResources(): Flow<List<BookmarkEntity>>

    @Query("""
        SELECT * FROM bookmarks
        WHERE platform IN ('twitter', 'linkedin')
          AND created_at >= datetime('now', '-1 day')
        ORDER BY created_at DESC
    """)
    fun getRecentSocialBookmarks(): Flow<List<BookmarkEntity>>
}

// Supporting data classes
data class PlatformStat(
    val platform: String,
    val count: Int
)

data class BookmarkWithScore(
    val id: String,
    val userId: String,
    val title: String,
    val url: String,
    val description: String?,
    val platform: String?,
    val tags: List<String>,
    val isFavorite: Boolean,
    val isRead: Boolean,
    val createdAt: String,
    val syncStatus: SyncStatus,
    val relevanceScore: Int
)
