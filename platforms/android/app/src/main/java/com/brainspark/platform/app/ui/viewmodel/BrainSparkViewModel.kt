package com.brainspark.platform.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.brainspark.platform.app.data.repository.SupabaseBookmarkRepository
import com.brainspark.platform.app.data.repository.SupabaseLearningPathRepository
import com.brainspark.platform.app.data.remote.supabase.SupabaseClient
import com.brainspark.platform.app.data.remote.supabase.ConnectionState
import com.brainspark.platform.app.data.remote.supabase.AuthState
import com.secondbrain.app.data.model.Bookmark
import com.secondbrain.app.data.model.Collection
import com.secondbrain.app.data.model.LearningPath
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.launch
import javax.inject.Inject
import android.util.Log

/**
 * Main ViewModel for Brain Spark app with Supabase integration
 * Manages app state, authentication, and data synchronization
 */
@HiltViewModel
class BrainSparkViewModel @Inject constructor(
    private val supabaseClient: SupabaseClient,
    private val bookmarkRepository: SupabaseBookmarkRepository,
    private val learningPathRepository: SupabaseLearningPathRepository
) : ViewModel() {
    
    // Connection and auth states
    val connectionState: StateFlow<ConnectionState> = supabaseClient.connectionState
    val authState: StateFlow<AuthState> = supabaseClient.authState
    
    // Data states
    val bookmarks: StateFlow<List<Bookmark>> = bookmarkRepository.bookmarks
    val collections: StateFlow<List<Collection>> = bookmarkRepository.collections
    val learningPaths: StateFlow<List<LearningPath>> = learningPathRepository.learningPaths
    
    // Loading states
    private val _isInitializing = MutableStateFlow(false)
    val isInitializing: StateFlow<Boolean> = _isInitializing.asStateFlow()
    
    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()
    
    // Search state
    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()
    
    private val _searchResults = MutableStateFlow<SearchResults?>(null)
    val searchResults: StateFlow<SearchResults?> = _searchResults.asStateFlow()
    
    // Quick stats for dashboard
    private val _quickStats = MutableStateFlow(QuickStats())
    val quickStats: StateFlow<QuickStats> = _quickStats.asStateFlow()
    
    init {
        // Initialize app data when authenticated
        viewModelScope.launch {
            combine(connectionState, authState) { connection, auth ->
                Pair(connection, auth)
            }.collect { (connection, auth) ->
                if (connection == ConnectionState.CONNECTED && 
                    auth == AuthState.AUTHENTICATED) {
                    initializeAppData()
                }
            }
        }
        
        // Calculate quick stats when data changes
        viewModelScope.launch {
            combine(bookmarks, learningPaths) { bookmarksList, pathsList ->
                calculateQuickStats(bookmarksList, pathsList)
            }.collect { stats ->
                _quickStats.value = stats
            }
        }
    }
    
    /**
     * Initialize all app data from Supabase
     */
    private suspend fun initializeAppData() {
        if (_isInitializing.value) return
        
        _isInitializing.value = true
        _error.value = null
        
        try {
            Log.d(TAG, "Initializing app data from Supabase...")
            
            // Load all data in parallel
            val bookmarksResult = bookmarkRepository.loadBookmarks()
            val collectionsResult = bookmarkRepository.loadCollections()
            val learningPathsResult = learningPathRepository.loadLearningPaths()
            
            // Handle any errors
            listOf(bookmarksResult, collectionsResult, learningPathsResult).forEach { result ->
                result.onFailure { exception ->
                    Log.e(TAG, "Failed to load data", exception)
                    _error.value = "Failed to load data: ${exception.message}"
                }
            }
            
            Log.d(TAG, "Successfully initialized app data")
            
        } catch (e: Exception) {
            Log.e(TAG, "Error during app initialization", e)
            _error.value = "Failed to initialize app: ${e.message}"
        } finally {
            _isInitializing.value = false
        }
    }
    
    /**
     * Search across bookmarks and learning paths
     */
    fun search(query: String) {
        _searchQuery.value = query
        
        if (query.isBlank()) {
            _searchResults.value = null
            return
        }
        
        viewModelScope.launch {
            try {
                val bookmarkResults = bookmarkRepository.searchBookmarks(query)
                val learningPathResults = learningPathRepository.searchLearningPaths(query)
                
                _searchResults.value = SearchResults(
                    bookmarks = bookmarkResults.getOrDefault(emptyList()),
                    learningPaths = learningPathResults.getOrDefault(emptyList()),
                    query = query
                )
                
                Log.d(TAG, "Search '$query' completed")
                
            } catch (e: Exception) {
                Log.e(TAG, "Search failed", e)
                _error.value = "Search failed: ${e.message}"
            }
        }
    }
    
    /**
     * Create a new bookmark
     */
    fun createBookmark(
        title: String,
        url: String,
        description: String? = null,
        collectionId: String? = null,
        tags: List<String> = emptyList()
    ) {
        viewModelScope.launch {
            bookmarkRepository.createBookmark(
                title = title,
                url = url,
                description = description,
                collectionId = collectionId,
                tags = tags
            ).onFailure { exception ->
                _error.value = "Failed to create bookmark: ${exception.message}"
            }
        }
    }
    
    /**
     * Toggle bookmark favorite status
     */
    fun toggleBookmarkFavorite(bookmarkId: String, isFavorite: Boolean) {
        viewModelScope.launch {
            bookmarkRepository.updateBookmark(
                bookmarkId = bookmarkId,
                isFavorite = isFavorite
            ).onFailure { exception ->
                _error.value = "Failed to update bookmark: ${exception.message}"
            }
        }
    }
    
    /**
     * Mark bookmark as read
     */
    fun markBookmarkAsRead(bookmarkId: String) {
        viewModelScope.launch {
            bookmarkRepository.updateBookmark(
                bookmarkId = bookmarkId,
                isRead = true
            ).onFailure { exception ->
                _error.value = "Failed to mark bookmark as read: ${exception.message}"
            }
        }
    }
    
    /**
     * Toggle learning path bookmark status
     */
    fun toggleLearningPathBookmark(pathId: String, isBookmarked: Boolean) {
        viewModelScope.launch {
            learningPathRepository.toggleBookmark(pathId, isBookmarked)
                .onFailure { exception ->
                    _error.value = "Failed to update learning path: ${exception.message}"
                }
        }
    }
    
    /**
     * Update learning path progress
     */
    fun updateLearningPathProgress(pathId: String, completedMilestones: Int) {
        viewModelScope.launch {
            learningPathRepository.updateLearningPathProgress(pathId, completedMilestones)
                .onFailure { exception ->
                    _error.value = "Failed to update progress: ${exception.message}"
                }
        }
    }
    
    /**
     * Clear current error
     */
    fun clearError() {
        _error.value = null
    }
    
    /**
     * Refresh all data
     */
    fun refresh() {
        if (authState.value == AuthState.AUTHENTICATED && 
            connectionState.value == ConnectionState.CONNECTED) {
            viewModelScope.launch {
                initializeAppData()
            }
        }
    }
    
    /**
     * Get trending learning paths
     */
    fun loadTrendingLearningPaths() {
        viewModelScope.launch {
            learningPathRepository.getTrendingLearningPaths()
                .onFailure { exception ->
                    _error.value = "Failed to load trending paths: ${exception.message}"
                }
        }
    }
    
    /**
     * Get bookmarks by collection
     */
    fun getBookmarksByCollection(collectionId: String) {
        viewModelScope.launch {
            bookmarkRepository.getBookmarksByCollection(collectionId)
                .onFailure { exception ->
                    _error.value = "Failed to load collection bookmarks: ${exception.message}"
                }
        }
    }
    
    private fun calculateQuickStats(
        bookmarks: List<Bookmark>, 
        learningPaths: List<LearningPath>
    ): QuickStats {
        return QuickStats(
            totalBookmarks = bookmarks.size,
            favoriteBookmarks = bookmarks.count { it.isFavorite },
            unreadBookmarks = bookmarks.count { !it.isRead },
            totalLearningPaths = learningPaths.size,
            completedLearningPaths = learningPaths.count { 
                it.completedMilestones >= it.totalMilestones && it.totalMilestones > 0 
            },
            inProgressLearningPaths = learningPaths.count { 
                it.completedMilestones > 0 && it.completedMilestones < it.totalMilestones 
            },
            bookmarkedLearningPaths = learningPaths.count { it.isBookmarked },
            averageLearningProgress = if (learningPaths.isNotEmpty()) {
                learningPaths.map { it.progressPercentage }.average().toFloat()
            } else 0f
        )
    }
    
    companion object {
        private const val TAG = "BrainSparkViewModel"
    }
}

/**
 * Data classes for ViewModel state
 */
data class SearchResults(
    val bookmarks: List<Bookmark>,
    val learningPaths: List<LearningPath>,
    val query: String
)

data class QuickStats(
    val totalBookmarks: Int = 0,
    val favoriteBookmarks: Int = 0,
    val unreadBookmarks: Int = 0,
    val totalLearningPaths: Int = 0,
    val completedLearningPaths: Int = 0,
    val inProgressLearningPaths: Int = 0,
    val bookmarkedLearningPaths: Int = 0,
    val averageLearningProgress: Float = 0f
)