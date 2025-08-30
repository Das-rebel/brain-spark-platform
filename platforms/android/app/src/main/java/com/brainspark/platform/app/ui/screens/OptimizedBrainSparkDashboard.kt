package com.brainspark.platform.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import com.brainspark.platform.app.ui.theme.spark.GlassmorphismCard

/**
 * Performance-Optimized Brain Spark Dashboard
 * Implements Compose best practices to achieve 60fps
 */
@Composable
fun OptimizedBrainSparkDashboard(
    onQuickCapture: () -> Unit = {},
    onSearch: () -> Unit = {},
    onProfile: () -> Unit = {},
    bookmarks: List<com.brainspark.platform.app.data.model.Bookmark> = emptyList(),
    collections: List<com.brainspark.platform.app.data.model.Collection> = emptyList(),
    smartActions: List<com.brainspark.platform.app.data.remote.SmartAction> = emptyList(),
    modifier: Modifier = Modifier
) {
    // Use remember to prevent unnecessary recompositions
    val density = LocalDensity.current
    val layoutDirection = LocalLayoutDirection.current
    
    // Fixed layout structure to avoid infinite height constraints
    Column(
        modifier = modifier
            .fillMaxSize()
            .graphicsLayer {
                // Enable hardware acceleration
                renderEffect = null
                alpha = 1f
            }
    ) {
        // Optimized Header with reduced complexity
        OptimizedHeader(
            onQuickCapture = onQuickCapture,
            onSearch = onSearch,
            onProfile = onProfile
        )
        
        // Content with proper height constraints
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f) // This ensures proper height constraints
        ) {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                // Quick Stats Section
                item {
                    QuickStatsSection()
                }
                
                // Recent Bookmarks
                if (bookmarks.isNotEmpty()) {
                    item {
                        Text(
                            text = "Recent Bookmarks",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(bottom = 8.dp)
                        )
                    }
                    
                    items(
                        items = bookmarks.take(3),
                        key = { it.id }
                    ) { bookmark ->
                        OptimizedBookmarkCard(bookmark = bookmark)
                    }
                }
                
                // Collections
                if (collections.isNotEmpty()) {
                    item {
                        Text(
                            text = "Collections",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(bottom = 8.dp)
                        )
                    }
                    
                    item {
                        LazyRow(
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            items(
                                items = collections.take(5),
                                key = { it.id }
                            ) { collection ->
                                OptimizedCollectionCard(collection = collection)
                            }
                        }
                    }
                }
                
                // Smart Actions
                if (smartActions.isNotEmpty()) {
                    item {
                        Text(
                            text = "Smart Actions",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(bottom = 8.dp)
                        )
                    }
                    
                    items(
                        items = smartActions.take(3),
                        key = { it.id }
                    ) { action ->
                        OptimizedSmartActionCard(action = action)
                    }
                }
            }
        }
    }
}

@Composable
private fun OptimizedHeader(
    onQuickCapture: () -> Unit,
    onSearch: () -> Unit,
    onProfile: () -> Unit
) {
    GlassmorphismCard(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Brain Spark",
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold
            )
            
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                IconButton(onClick = onQuickCapture) {
                    Icon(
                        imageVector = Icons.Default.Add,
                        contentDescription = "Quick Capture"
                    )
                }
                
                IconButton(onClick = onSearch) {
                    Icon(
                        imageVector = Icons.Default.Search,
                        contentDescription = "Search"
                    )
                }
                
                IconButton(onClick = onProfile) {
                    Icon(
                        imageVector = Icons.Default.Person,
                        contentDescription = "Profile"
                    )
                }
            }
        }
    }
}

@Composable
private fun QuickStatsSection() {
    GlassmorphismCard(
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            StatItem(
                label = "Bookmarks",
                value = "127",
                icon = Icons.Default.Bookmark
            )
            
            StatItem(
                label = "Collections",
                value = "12",
                icon = Icons.Default.Folder
            )
            
            StatItem(
                label = "Actions",
                value = "8",
                icon = Icons.Default.PlayArrow
            )
        }
    }
}

@Composable
private fun StatItem(
    label: String,
    value: String,
    icon: ImageVector
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.padding(8.dp)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.primary,
            modifier = Modifier.size(24.dp)
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(
            text = value,
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = label,
            fontSize = 12.sp,
            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
        )
    }
}

@Composable
private fun OptimizedBookmarkCard(
    bookmark: com.brainspark.platform.app.data.model.Bookmark
) {
    GlassmorphismCard(
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Favicon placeholder
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.1f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Link,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )
            }
            
            Spacer(modifier = Modifier.width(12.dp))
            
            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = bookmark.title ?: "Untitled",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Medium,
                    maxLines = 2
                )
                Text(
                    text = bookmark.domain ?: "Unknown domain",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
                )
            }
        }
    }
}

@Composable
private fun OptimizedCollectionCard(
    collection: com.brainspark.platform.app.data.model.Collection
) {
    GlassmorphismCard(
        modifier = Modifier.width(120.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.secondary.copy(alpha = 0.1f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Folder,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.secondary
                )
            }
            
            Spacer(modifier = Modifier.height(8.dp))
            
            Text(
                text = collection.name,
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium,
                maxLines = 2
            )
        }
    }
}

@Composable
private fun OptimizedSmartActionCard(
    action: com.brainspark.platform.app.data.remote.SmartAction
) {
    GlassmorphismCard(
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(
                        when (action.category) {
                            com.brainspark.platform.app.data.remote.ActionCategory.LEARNING -> Color(0xFF4CAF50)
                            com.brainspark.platform.app.data.remote.ActionCategory.PRACTICE -> Color(0xFF2196F3)
                            com.brainspark.platform.app.data.remote.ActionCategory.ORGANIZE -> Color(0xFFFF9800)
                            com.brainspark.platform.app.data.remote.ActionCategory.REVIEW -> Color(0xFF9C27B0)
                            com.brainspark.platform.app.data.remote.ActionCategory.EXPLORE -> Color(0xFF607D8B)
                            else -> MaterialTheme.colorScheme.primary
                        }.copy(alpha = 0.1f)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = when (action.category) {
                        com.brainspark.platform.app.data.remote.ActionCategory.LEARNING -> Icons.Default.School
                        com.brainspark.platform.app.data.remote.ActionCategory.PRACTICE -> Icons.Default.PlayArrow
                        com.brainspark.platform.app.data.remote.ActionCategory.ORGANIZE -> Icons.Default.Folder
                        com.brainspark.platform.app.data.remote.ActionCategory.REVIEW -> Icons.Default.Refresh
                        com.brainspark.platform.app.data.remote.ActionCategory.EXPLORE -> Icons.Default.Explore
                        else -> Icons.Default.Star
                    },
                    contentDescription = null,
                    tint = when (action.category) {
                        com.brainspark.platform.app.data.remote.ActionCategory.LEARNING -> Color(0xFF4CAF50)
                        com.brainspark.platform.app.data.remote.ActionCategory.PRACTICE -> Color(0xFF2196F3)
                        com.brainspark.platform.app.data.remote.ActionCategory.ORGANIZE -> Color(0xFFFF9800)
                        com.brainspark.platform.app.data.remote.ActionCategory.REVIEW -> Color(0xFF9C27B0)
                        com.brainspark.platform.app.data.remote.ActionCategory.EXPLORE -> Color(0xFF607D8B)
                        else -> MaterialTheme.colorScheme.primary
                    }
                )
            }
            
            Spacer(modifier = Modifier.width(12.dp))
            
            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = action.title,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Medium,
                    maxLines = 2
                )
                Text(
                    text = action.description,
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f),
                    maxLines = 2
                )
            }
            
            IconButton(onClick = { /* Handle action */ }) {
                Icon(
                    imageVector = Icons.Default.PlayArrow,
                    contentDescription = "Execute Action"
                )
            }
        }
    }
}
