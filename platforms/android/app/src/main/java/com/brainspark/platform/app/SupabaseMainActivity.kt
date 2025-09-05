package com.brainspark.platform.app

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.brainspark.platform.app.data.remote.supabase.ConnectionState
import com.brainspark.platform.app.data.remote.supabase.AuthState
import com.brainspark.platform.app.ui.viewmodel.BrainSparkViewModel
import com.brainspark.platform.app.ui.theme.BrainSparkTheme
import com.secondbrain.app.data.model.Bookmark
import com.secondbrain.app.data.model.LearningPath
import com.secondbrain.app.ui.screens.SimpleBrainSparkDashboard
import com.secondbrain.app.ui.screens.BookmarksScreen
import com.secondbrain.app.ui.screens.LearningPathsScreen
import com.secondbrain.app.ui.screens.SearchScreen
import com.secondbrain.app.ui.screens.ActionablesScreenSimple
import com.secondbrain.app.ui.screens.StatsScreenSimple
import com.secondbrain.app.ui.screens.SettingsScreenSimple
import com.secondbrain.app.ui.screens.AuthenticationScreen
import dagger.hilt.android.AndroidEntryPoint

/**
 * Main activity with Supabase integration for Brain Spark production app
 * Handles authentication flow and live data from Supabase backend
 */
@AndroidEntryPoint
class SupabaseMainActivity : ComponentActivity() {
    
    private val viewModel: BrainSparkViewModel by viewModels()
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        setContent {
            BrainSparkTheme {
                BrainSparkApp(viewModel = viewModel)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BrainSparkApp(viewModel: BrainSparkViewModel) {
    val context = LocalContext.current
    
    // Collect states from ViewModel
    val connectionState by viewModel.connectionState.collectAsState()
    val authState by viewModel.authState.collectAsState()
    val isInitializing by viewModel.isInitializing.collectAsState()
    val error by viewModel.error.collectAsState()
    val bookmarks by viewModel.bookmarks.collectAsState()
    val learningPaths by viewModel.learningPaths.collectAsState()
    val quickStats by viewModel.quickStats.collectAsState()
    
    // UI state
    var selectedTab by remember { mutableIntStateOf(0) }
    var showAuthenticationScreen by remember { mutableStateOf(true) }
    
    // Handle authentication state changes
    LaunchedEffect(authState) {
        showAuthenticationScreen = authState != AuthState.AUTHENTICATED
    }
    
    // Show authentication screen if not authenticated
    if (showAuthenticationScreen) {
        AuthenticationScreen(
            onSignInSuccess = { 
                showAuthenticationScreen = false
            },
            onSkipForNow = {
                // For demo purposes, allow skip
                showAuthenticationScreen = false
            }
        )
        return
    }
    
    // Show connection status if there are issues
    if (connectionState == ConnectionState.ERROR && error != null) {
        ConnectionErrorScreen(
            error = error!!,
            onRetry = { viewModel.refresh() },
            onDismiss = { viewModel.clearError() }
        )
        return
    }
    
    // Main app UI
    Scaffold(
        topBar = {
            TopAppBar(
                title = { 
                    Text(
                        text = when (selectedTab) {
                            0 -> "Brain Spark"
                            1 -> "Bookmarks"
                            2 -> "Learning Paths"
                            3 -> "Actionables"
                            4 -> "Search"
                            5 -> "Stats"
                            6 -> "Settings"
                            else -> "Brain Spark"
                        }
                    )
                },
                actions = {
                    // Connection status indicator
                    ConnectionStatusIndicator(
                        connectionState = connectionState,
                        isLoading = isInitializing
                    )
                    
                    IconButton(onClick = { selectedTab = 6 }) {
                        Icon(Icons.Default.Settings, contentDescription = "Settings")
                    }
                }
            )
        },
        bottomBar = {
            NavigationBar {
                NavigationBarItem(
                    selected = selectedTab == 0,
                    onClick = { selectedTab = 0 },
                    icon = { Icon(Icons.Default.Home, contentDescription = "Home") },
                    label = { Text("Home") }
                )
                NavigationBarItem(
                    selected = selectedTab == 1,
                    onClick = { selectedTab = 1 },
                    icon = { Icon(Icons.Default.Bookmark, contentDescription = "Bookmarks") },
                    label = { Text("Bookmarks") }
                )
                NavigationBarItem(
                    selected = selectedTab == 2,
                    onClick = { selectedTab = 2 },
                    icon = { Icon(Icons.Default.School, contentDescription = "Learning") },
                    label = { Text("Learning") }
                )
                NavigationBarItem(
                    selected = selectedTab == 3,
                    onClick = { selectedTab = 3 },
                    icon = { Icon(Icons.Default.Assignment, contentDescription = "Tasks") },
                    label = { Text("Tasks") }
                )
                NavigationBarItem(
                    selected = selectedTab == 4,
                    onClick = { selectedTab = 4 },
                    icon = { Icon(Icons.Default.Search, contentDescription = "Search") },
                    label = { Text("Search") }
                )
            }
        },
        floatingActionButton = {
            when (selectedTab) {
                1 -> FloatingActionButton(
                    onClick = { 
                        // TODO: Show add bookmark dialog
                    }
                ) {
                    Icon(Icons.Default.Add, contentDescription = "Add Bookmark")
                }
                2 -> FloatingActionButton(
                    onClick = { 
                        // TODO: Show create learning path dialog
                    }
                ) {
                    Icon(Icons.Default.Add, contentDescription = "Create Learning Path")
                }
            }
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            when (selectedTab) {
                0 -> DashboardScreen(
                    bookmarks = bookmarks,
                    learningPaths = learningPaths,
                    quickStats = quickStats,
                    isLoading = isInitializing,
                    onBookmarkClick = { bookmark ->
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(bookmark.url))
                        context.startActivity(intent)
                    },
                    onLearningPathClick = { path ->
                        // TODO: Navigate to learning path details
                    }
                )
                1 -> BookmarksScreen(
                    bookmarks = bookmarks,
                    isLoading = isInitializing,
                    onBookmarkClick = { bookmark ->
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(bookmark.url))
                        context.startActivity(intent)
                        viewModel.markBookmarkAsRead(bookmark.id)
                    },
                    onFavoriteClick = { bookmark ->
                        viewModel.toggleBookmarkFavorite(bookmark.id, !bookmark.isFavorite)
                    }
                )
                2 -> LearningPathsScreen(
                    learningPaths = learningPaths,
                    isLoading = isInitializing,
                    onLearningPathClick = { path ->
                        // TODO: Navigate to learning path details
                    },
                    onBookmarkToggle = { pathId, isBookmarked ->
                        viewModel.toggleLearningPathBookmark(pathId, isBookmarked)
                    }
                )
                3 -> ActionablesScreenSimple()
                4 -> SearchScreen(
                    onSearch = { query ->
                        viewModel.search(query)
                    }
                )
                5 -> StatsScreenSimple()
                6 -> SettingsScreenSimple()
            }
            
            // Show loading overlay when initializing
            if (isInitializing) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    Card(
                        modifier = Modifier.padding(32.dp)
                    ) {
                        Column(
                            modifier = Modifier.padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(16.dp)
                        ) {
                            CircularProgressIndicator()
                            Text(
                                text = "Loading your data...",
                                style = MaterialTheme.typography.titleMedium
                            )
                            Text(
                                text = "Connecting to Supabase",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun DashboardScreen(
    bookmarks: List<Bookmark>,
    learningPaths: List<LearningPath>,
    quickStats: com.brainspark.platform.app.ui.viewmodel.QuickStats,
    isLoading: Boolean,
    onBookmarkClick: (Bookmark) -> Unit,
    onLearningPathClick: (LearningPath) -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Quick stats
        item {
            Card {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = "Quick Stats",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        StatItem("Bookmarks", quickStats.totalBookmarks)
                        StatItem("Favorites", quickStats.favoriteBookmarks)
                        StatItem("Unread", quickStats.unreadBookmarks)
                    }
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        StatItem("Learning Paths", quickStats.totalLearningPaths)
                        StatItem("Completed", quickStats.completedLearningPaths)
                        StatItem("In Progress", quickStats.inProgressLearningPaths)
                    }
                }
            }
        }
        
        // Recent bookmarks
        item {
            Text(
                text = "Recent Bookmarks",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold
            )
        }
        
        items(bookmarks.take(5)) { bookmark ->
            BookmarkCard(
                bookmark = bookmark,
                onBookmarkClick = onBookmarkClick
            )
        }
        
        // Learning paths
        item {
            Text(
                text = "Learning Paths",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold
            )
        }
        
        items(learningPaths.take(3)) { path ->
            LearningPathCard(
                learningPath = path,
                onLearningPathClick = onLearningPathClick
            )
        }
    }
}

@Composable
fun StatItem(label: String, value: Int) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = value.toString(),
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = label,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
fun BookmarkCard(
    bookmark: Bookmark,
    onBookmarkClick: (Bookmark) -> Unit
) {
    Card(
        onClick = { onBookmarkClick(bookmark) },
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp)
        ) {
            Text(
                text = bookmark.title,
                style = MaterialTheme.typography.titleSmall,
                maxLines = 2
            )
            bookmark.description?.let { desc ->
                Text(
                    text = desc,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    modifier = Modifier.padding(top = 4.dp)
                )
            }
            Text(
                text = bookmark.url,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.primary,
                maxLines = 1,
                modifier = Modifier.padding(top = 8.dp)
            )
        }
    }
}

@Composable
fun LearningPathCard(
    learningPath: LearningPath,
    onLearningPathClick: (LearningPath) -> Unit
) {
    Card(
        onClick = { onLearningPathClick(learningPath) },
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp)
        ) {
            Text(
                text = learningPath.title,
                style = MaterialTheme.typography.titleSmall,
                maxLines = 2
            )
            Text(
                text = learningPath.description,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 2,
                modifier = Modifier.padding(vertical = 4.dp)
            )
            
            // Progress bar
            LinearProgressIndicator(
                progress = { learningPath.progressPercentage },
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 8.dp)
            )
            
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "${(learningPath.progressPercentage * 100).toInt()}% complete",
                    style = MaterialTheme.typography.labelSmall
                )
                Text(
                    text = learningPath.difficulty,
                    style = MaterialTheme.typography.labelSmall
                )
            }
        }
    }
}

@Composable
fun ConnectionStatusIndicator(
    connectionState: ConnectionState,
    isLoading: Boolean
) {
    when (connectionState) {
        ConnectionState.CONNECTED -> {
            Icon(
                Icons.Default.CloudDone,
                contentDescription = "Connected",
                tint = Color.Green,
                modifier = Modifier.size(20.dp)
            )
        }
        ConnectionState.CONNECTING, ConnectionState.RECONNECTING -> {
            if (isLoading) {
                CircularProgressIndicator(
                    modifier = Modifier.size(20.dp),
                    strokeWidth = 2.dp
                )
            } else {
                Icon(
                    Icons.Default.Sync,
                    contentDescription = "Connecting",
                    tint = Color.Orange,
                    modifier = Modifier.size(20.dp)
                )
            }
        }
        ConnectionState.ERROR -> {
            Icon(
                Icons.Default.CloudOff,
                contentDescription = "Connection error",
                tint = Color.Red,
                modifier = Modifier.size(20.dp)
            )
        }
        ConnectionState.DISCONNECTED -> {
            Icon(
                Icons.Default.CloudOff,
                contentDescription = "Disconnected",
                tint = Color.Gray,
                modifier = Modifier.size(20.dp)
            )
        }
    }
}

@Composable
fun ConnectionErrorScreen(
    error: String,
    onRetry: () -> Unit,
    onDismiss: () -> Unit
) {
    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.Center
    ) {
        Card(
            modifier = Modifier.padding(32.dp)
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Icon(
                    Icons.Default.Error,
                    contentDescription = "Error",
                    tint = MaterialTheme.colorScheme.error,
                    modifier = Modifier.size(48.dp)
                )
                
                Text(
                    text = "Connection Error",
                    style = MaterialTheme.typography.titleLarge
                )
                
                Text(
                    text = error,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    TextButton(onClick = onDismiss) {
                        Text("Dismiss")
                    }
                    
                    Button(onClick = onRetry) {
                        Text("Retry")
                    }
                }
            }
        }
    }
}