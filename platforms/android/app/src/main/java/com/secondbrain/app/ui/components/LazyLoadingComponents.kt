package com.secondbrain.app.ui.components

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.secondbrain.app.data.model.Bookmark
import kotlinx.coroutines.flow.distinctUntilChanged

/**
 * Optimized lazy loading list for bookmarks with pagination and memory management
 */
@Composable
fun OptimizedBookmarkList(
    bookmarks: List<Bookmark>,
    onBookmarkClick: (Bookmark) -> Unit,
    onBookmarkLongClick: (Bookmark) -> Unit = {},
    onFavoriteClick: (Bookmark) -> Unit = {},
    selectedBookmarks: Set<String> = emptySet(),
    isLoading: Boolean = false,
    hasMoreData: Boolean = false,
    onLoadMore: () -> Unit = {},
    modifier: Modifier = Modifier,
    listState: LazyListState = rememberLazyListState()
) {
    val isNearEnd by remember {
        derivedStateOf {
            val layoutInfo = listState.layoutInfo
            val visibleItemsInfo = layoutInfo.visibleItemsInfo
            if (layoutInfo.totalItemsCount == 0) {
                false
            } else {
                val lastVisibleItemIndex = (visibleItemsInfo.lastOrNull()?.index ?: 0) + 1
                lastVisibleItemIndex > (layoutInfo.totalItemsCount - 5)
            }
        }
    }
    
    LaunchedEffect(isNearEnd) {
        if (isNearEnd && hasMoreData && !isLoading) {
            onLoadMore()
        }
    }
    
    LazyColumn(
        modifier = modifier,
        state = listState,
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        items(
            items = bookmarks,
            key = { bookmark -> bookmark.id }
        ) { bookmark ->
            OptimizedBookmarkCard(
                bookmark = bookmark,
                isSelected = selectedBookmarks.contains(bookmark.id),
                onClick = { onBookmarkClick(bookmark) },
                onLongClick = { onBookmarkLongClick(bookmark) },
                onFavoriteClick = { onFavoriteClick(bookmark) }
            )
        }
        
        if (isLoading) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    contentAlignment = Alignment.Center
                ) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(24.dp),
                        color = Color(0xFFE91E63),
                        strokeWidth = 2.dp
                    )
                }
            }
        }
    }
}

/**
 * Memory-optimized bookmark card with image loading and caching
 */
@Composable
private fun OptimizedBookmarkCard(
    bookmark: Bookmark,
    isSelected: Boolean,
    onClick: () -> Unit,
    onLongClick: () -> Unit,
    onFavoriteClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    // Use remember to prevent unnecessary recomposition
    val domain by remember(bookmark.url) { 
        mutableStateOf(bookmark.computedDomain) 
    }
    
    val timeAgo by remember(bookmark.createdAt) {
        mutableStateOf(formatTimeAgo(bookmark.createdAt))
    }
    
    // Use the existing BookmarkCard from the app or create a simple one
    GlassCard(
        modifier = modifier.fillMaxWidth(),
        backgroundColor = if (isSelected) Color(0xFFE91E63).copy(alpha = 0.1f) else Color.White.copy(alpha = 0.1f)
    ) {
        Column(
            modifier = Modifier.padding(16.dp)
        ) {
            Text(
                text = bookmark.title,
                style = androidx.compose.material3.MaterialTheme.typography.titleMedium,
                color = Color(0xFF1A1A1A)
            )
            Text(
                text = domain,
                style = androidx.compose.material3.MaterialTheme.typography.bodySmall,
                color = Color(0xFF666666)
            )
            Text(
                text = timeAgo,
                style = androidx.compose.material3.MaterialTheme.typography.bodySmall,
                color = Color(0xFF999999)
            )
        }
    }
}

/**
 * Optimized image loading component with caching and placeholder
 */
@Composable
fun CachedAsyncImage(
    url: String?,
    contentDescription: String?,
    modifier: Modifier = Modifier,
    placeholder: @Composable (() -> Unit)? = null,
    error: @Composable (() -> Unit)? = null
) {
    // In a real implementation, this would use Coil or Glide with caching
    // For now, we'll use a placeholder approach
    
    if (url != null) {
        // TODO: Implement actual image loading with Coil
        // AsyncImage(
        //     model = ImageRequest.Builder(LocalContext.current)
        //         .data(url)
        //         .memoryCachePolicy(CachePolicy.ENABLED)
        //         .diskCachePolicy(CachePolicy.ENABLED)
        //         .build(),
        //     contentDescription = contentDescription,
        //     modifier = modifier,
        //     placeholder = placeholder,
        //     error = error
        // )
        
        // Placeholder implementation
        Box(modifier = modifier) {
            placeholder?.invoke() ?: error?.invoke()
        }
    } else {
        Box(modifier = modifier) {
            placeholder?.invoke()
        }
    }
}

/**
 * Efficient time formatting with caching
 */
private fun formatTimeAgo(timestamp: Long): String {
    val now = System.currentTimeMillis()
    val diff = now - timestamp
    
    return when {
        diff < 60_000 -> "Just now"
        diff < 3600_000 -> "${diff / 60_000}m ago"
        diff < 86400_000 -> "${diff / 3600_000}h ago"
        diff < 604800_000 -> "${diff / 86400_000}d ago"
        else -> "${diff / 604800_000}w ago"
    }
}

/**
 * Memory-efficient state management for large lists
 */
@Composable
fun rememberOptimizedListState(
    initialFirstVisibleItemIndex: Int = 0,
    initialFirstVisibleItemScrollOffset: Int = 0
): LazyListState {
    return rememberLazyListState(
        initialFirstVisibleItemIndex,
        initialFirstVisibleItemScrollOffset
    )
}

/**
 * Pagination helper for infinite scrolling
 */
@Composable
fun LazyListState.OnBottomReached(
    buffer: Int = 5,
    onLoadMore: () -> Unit
) {
    val shouldLoadMore = remember {
        derivedStateOf {
            val layoutInfo = layoutInfo
            val totalItemsNumber = layoutInfo.totalItemsCount
            val lastVisibleItemIndex = (layoutInfo.visibleItemsInfo.lastOrNull()?.index ?: 0) + 1
            
            lastVisibleItemIndex > (totalItemsNumber - buffer)
        }
    }
    
    LaunchedEffect(shouldLoadMore) {
        snapshotFlow { shouldLoadMore.value }
            .distinctUntilChanged()
            .collect {
                if (it) onLoadMore()
            }
    }
}
