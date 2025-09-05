package com.secondbrain.app.data.local

import androidx.room.*
import com.secondbrain.app.data.model.Bookmark
import kotlinx.coroutines.flow.Flow

@Dao
interface BookmarkDao {
    
    @Query("SELECT * FROM bookmarks ORDER BY createdAt DESC")
    fun getAllBookmarks(): Flow<List<Bookmark>>
    
    @Query("SELECT * FROM bookmarks WHERE id = :id")
    suspend fun getBookmarkById(id: String): Bookmark?
    
    @Query("SELECT * FROM bookmarks WHERE isFavorite = 1 ORDER BY createdAt DESC")
    fun getFavoriteBookmarks(): Flow<List<Bookmark>>
    
    @Query("SELECT * FROM bookmarks WHERE isRead = 0 ORDER BY createdAt DESC")
    fun getUnreadBookmarks(): Flow<List<Bookmark>>
    
    @Query("SELECT * FROM bookmarks WHERE collectionId = :collectionId ORDER BY createdAt DESC")
    fun getBookmarksByCollection(collectionId: String): Flow<List<Bookmark>>
    
    @Query("""
        SELECT * FROM bookmarks 
        WHERE title LIKE '%' || :query || '%' 
        OR description LIKE '%' || :query || '%' 
        OR url LIKE '%' || :query || '%'
        ORDER BY createdAt DESC
    """)
    fun searchBookmarks(query: String): Flow<List<Bookmark>>
    
    @Query("SELECT * FROM bookmarks WHERE tags LIKE '%' || :tag || '%' ORDER BY createdAt DESC")
    fun getBookmarksByTag(tag: String): Flow<List<Bookmark>>
    
    @Query("SELECT COUNT(*) FROM bookmarks")
    suspend fun getBookmarkCount(): Int
    
    @Query("SELECT COUNT(*) FROM bookmarks WHERE isFavorite = 1")
    suspend fun getFavoriteCount(): Int
    
    @Query("SELECT COUNT(*) FROM bookmarks WHERE isRead = 0")
    suspend fun getUnreadCount(): Int
    
    @Query("SELECT DISTINCT domain FROM bookmarks")
    suspend fun getAllDomains(): List<String>
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertBookmark(bookmark: Bookmark): Long
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertBookmarks(bookmarks: List<Bookmark>): List<Long>
    
    @Update
    suspend fun updateBookmark(bookmark: Bookmark)
    
    @Query("UPDATE bookmarks SET isFavorite = :isFavorite, updatedAt = :updatedAt WHERE id = :id")
    suspend fun updateFavoriteStatus(id: String, isFavorite: Boolean, updatedAt: Long)
    
    @Query("UPDATE bookmarks SET isRead = :isRead, updatedAt = :updatedAt WHERE id = :id")
    suspend fun updateReadStatus(id: String, isRead: Boolean, updatedAt: Long)
    
    @Query("UPDATE bookmarks SET tags = :tags, updatedAt = :updatedAt WHERE id IN (:ids)")
    suspend fun bulkUpdateTags(ids: List<String>, tags: List<String>, updatedAt: Long)
    
    @Query("UPDATE bookmarks SET collectionId = :collectionId, updatedAt = :updatedAt WHERE id IN (:ids)")
    suspend fun bulkUpdateCollection(ids: List<String>, collectionId: String?, updatedAt: Long)
    
    @Delete
    suspend fun deleteBookmark(bookmark: Bookmark)
    
    @Query("DELETE FROM bookmarks WHERE id = :id")
    suspend fun deleteBookmarkById(id: String)
    
    @Query("DELETE FROM bookmarks WHERE id IN (:ids)")
    suspend fun deleteBookmarksByIds(ids: List<String>)
    
    @Query("DELETE FROM bookmarks")
    suspend fun deleteAllBookmarks()
    
    // Sync operations
    @Query("SELECT * FROM bookmarks WHERE needsSync = 1")
    suspend fun getBookmarksNeedingSync(): List<Bookmark>
    
    @Query("UPDATE bookmarks SET needsSync = 0 WHERE id = :id")
    suspend fun markAsSynced(id: String)
    
    @Query("UPDATE bookmarks SET needsSync = 1 WHERE id = :id")
    suspend fun markAsNeedingSync(id: String)
    
    // Cleanup operations
    @Query("DELETE FROM bookmarks WHERE updatedAt < :cutoffTime")
    suspend fun deleteOldBookmarks(cutoffTime: Long)
}
