package com.secondbrain.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.secondbrain.app.data.model.Bookmark
import com.secondbrain.app.realtime.*
import com.secondbrain.app.ui.components.RealtimeConnectionBanner
import com.secondbrain.app.ui.components.RealtimeStatusIndicator
import com.secondbrain.app.ui.components.RealtimeUpdateToast
import com.secondbrain.app.viewmodel.RealtimeViewModel
import kotlinx.coroutines.launch

/**
 * Real-time Enhanced Bookmark Manager Screen
 * Features: Real-time updates, connection status, optimistic updates
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RealtimeBookmarksScreen(
    onBookmarkClick: (Bookmark) -> Unit = {},
    viewModel: RealtimeViewModel = hiltViewModel(),
    modifier: Modifier = Modifier
) {
    val connectionState by viewModel.connectionState.collectAsState()
    val uiState by viewModel.uiState.collectAsState()
    val scope = rememberCoroutineScope()

    // Real-time update handling
    val bookmarksUpdates by viewModel.bookmarksUpdates.collectAsState(null)
    var showUpdateToast by remember { mutableStateOf(false) }
    var updateMessage by remember { mutableStateOf("") }

    // Handle real-time bookmark updates
    LaunchedEffect(bookmarksUpdates) {
        when (val update = bookmarksUpdates) {
            is BookmarkUpdate.Inserted -> {
                updateMessage = "New bookmark added: ${update.bookmark.title}"
                showUpdateToast = true
            }
            is BookmarkUpdate.Updated -> {
                updateMessage = "Bookmark updated: ${update.bookmark.title}"
                showUpdateToast = true
            }
            is BookmarkUpdate.Deleted -> {
                updateMessage = "Bookmark removed"
                showUpdateToast = true
            }
            null -> {}
        }
    }

    var selectedFilter by remember { mutableStateOf("All") }
    val filters = listOf("All", "Recent", "Favorites", "Web", "Articles", "Videos")

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("Bookmarks")
                        Spacer(modifier = Modifier.width(8.dp))
                        RealtimeStatusIndicator(
                            connectionState = connectionState,
                            showText = false
                        )
                    }
                },
                actions = {
                    Text(
                        text = "${viewModel.getActiveSubscriptionsCount()} active",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            )
        }
    ) { paddingValues ->
        Column(
            modifier = modifier
                .fillMaxSize()
                .padding(paddingValues)
        ) {
            // Real-time connection banner
            RealtimeConnectionBanner(
                connectionState = connectionState,
                onRetry = { viewModel.reconnect() }
            )

            // Filter chips
            LazyRow(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(filters) { filter ->
                    FilterChip(
                        selected = selectedFilter == filter,
                        onClick = { selectedFilter = filter },
                        label = { Text(filter) }
                    )
                }
            }

            // Real-time update toast
            if (showUpdateToast) {
                RealtimeUpdateToast(
                    message = updateMessage,
                    onDismiss = { showUpdateToast = false }
                )
            }

            // Connection status indicator (compact)
            if (connectionState == RealtimeConnectionState.CONNECTED) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    RealtimeStatusIndicator(
                        connectionState = connectionState,
                        showText = true
                    )
                    Spacer(modifier = Modifier.weight(1f))
                    Text(
                        text = "Live updates active",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
            }

            // Bookmarks list would go here
            // This is a placeholder - actual implementation would integrate with
            // RealtimeBookmarkRepository to get real-time bookmark data
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                item {
                    Text(
                        text = "Real-time Bookmarks",
                        style = MaterialTheme.typography.headlineSmall,
                        modifier = Modifier.padding(vertical = 16.dp)
                    )
                }

                // Placeholder items - replace with actual bookmark data
                items(10) { index ->
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { /* Handle bookmark click */ },
                        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            // Bookmark icon
                            Icon(
                                Icons.Default.Bookmark,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary
                            )

                            Spacer(modifier = Modifier.width(12.dp))

                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "Sample Bookmark ${index + 1}",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Medium
                                )
                                Text(
                                    text = "https://example.com/bookmark-${index + 1}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Text(
                                    text = "Updated in real-time",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }

                            // Favorite indicator
                            IconButton(onClick = { /* Toggle favorite */ }) {
                                Icon(
                                    if (index % 2 == 0) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                                    contentDescription = "Favorite",
                                    tint = if (index % 2 == 0) Color.Red else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }

                item {
                    Spacer(modifier = Modifier.height(16.dp))
                }
            }
        }
    }
}

// Enhanced bookmark item with real-time indicators
@Composable
fun RealtimeBookmarkItem(
    bookmark: Bookmark,
    onClick: (Bookmark) -> Unit,
    onFavoriteToggle: (Bookmark) -> Unit,
    isRecentlyUpdated: Boolean = false,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier
            .fillMaxWidth()
            .clickable { onClick(bookmark) },
        elevation = CardDefaults.cardElevation(
            defaultElevation = if (isRecentlyUpdated) 8.dp else 2.dp
        )
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Platform icon
            Icon(
                Icons.Default.Web,
                contentDescription = bookmark.platform ?: "Web",
                tint = MaterialTheme.colorScheme.primary
            )

            Spacer(modifier = Modifier.width(12.dp))

            Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = bookmark.title,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Medium,
                        modifier = Modifier.weight(1f)
                    )

                    if (isRecentlyUpdated) {
                        Spacer(modifier = Modifier.width(8.dp))
                        Badge(
                            contentColor = MaterialTheme.colorScheme.primary
                        ) {
                            Text("NEW")
                        }
                    }
                }

                if (bookmark.description?.isNotEmpty() == true) {
                    Text(
                        text = bookmark.description!!,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 2
                    )
                }

                Text(
                    text = bookmark.url,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.primary
                )
            }

            // Favorite and read status
            Row {
                if (bookmark.isRead) {
                    Icon(
                        Icons.Default.CheckCircle,
                        contentDescription = "Read",
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(16.dp)
                    )
                }

                IconButton(onClick = { onFavoriteToggle(bookmark) }) {
                    Icon(
                        if (bookmark.isFavorite) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                        contentDescription = "Favorite",
                        tint = if (bookmark.isFavorite) Color.Red else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}
