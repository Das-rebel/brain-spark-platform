package com.secondbrain.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.secondbrain.app.design.BrainSparkDesign.BrainSparkTheme

/**
 * Data class for dashboard statistics
 */
data class DashboardStats(
    val thisWeekBookmarks: Int = 0,
    val thisWeekReadingTime: Int = 0, // in minutes
    val avgProgress: Float = 0f, // 0-1
    val collectionsCount: Int = 0,
    val unreadCount: Int = 0
)

/**
 * Individual stat card component
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StatCard(
    title: String,
    value: String,
    subtitle: String? = null,
    icon: String,
    progress: Float? = null,
    color: Color = BrainSparkTheme.colors.primary,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier
            .fillMaxWidth()
            .height(120.dp),
        shape = RoundedCornerShape(12.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 4.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color.Transparent
        )
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    brush = Brush.verticalGradient(
                        colors = listOf(
                            color.copy(alpha = 0.1f),
                            color.copy(alpha = 0.05f)
                        )
                    ),
                    shape = RoundedCornerShape(12.dp)
                )
                .padding(12.dp)
        ) {
            Column(
                modifier = Modifier.fillMaxSize(),
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                // Header with title and icon
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Top
                ) {
                    Column(
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(
                            text = title,
                            style = BrainSparkTheme.typography.body2.copy(
                                color = BrainSparkTheme.colors.onSurfaceVariant,
                                fontSize = 11.sp
                            )
                        )
                        
                        Spacer(modifier = Modifier.height(4.dp))
                        
                        Text(
                            text = value,
                            style = BrainSparkTheme.typography.headline2.copy(
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Bold,
                                color = BrainSparkTheme.colors.navy
                            )
                        )
                        
                        if (subtitle != null) {
                            Text(
                                text = subtitle,
                                style = BrainSparkTheme.typography.caption.copy(
                                    color = BrainSparkTheme.colors.onSurfaceVariant.copy(alpha = 0.7f),
                                    fontSize = 9.sp
                                )
                            )
                        }
                    }
                    
                    Text(
                        text = icon,
                        fontSize = 18.sp
                    )
                }
                
                // Progress bar if provided
                if (progress != null) {
                    LinearProgressIndicator(
                        progress = { progress.coerceIn(0f, 1f) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(4.dp)
                            .clip(RoundedCornerShape(2.dp)),
                        color = color,
                        trackColor = color.copy(alpha = 0.2f)
                    )
                }
            }
        }
    }
}

/**
 * 5-card stats grid as identified in Figma designs
 */
@Composable
fun StatsGrid(
    stats: DashboardStats,
    currentStreak: Int = 0,
    longestStreak: Int = 0,
    isStreakActive: Boolean = true,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // First row: Learning Streak (full width)
        LearningStreakCard(
            currentStreak = currentStreak,
            longestStreak = longestStreak,
            isActive = isStreakActive
        )
        
        // Second row: 4 stat cards in 2x2 grid
        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.height(250.dp)
        ) {
            // This Week bookmarks
            item {
                StatCard(
                    title = "This Week",
                    value = stats.thisWeekBookmarks.toString(),
                    subtitle = "bookmarks added",
                    icon = "📚",
                    progress = (stats.thisWeekBookmarks / 10f).coerceAtMost(1f),
                    color = BrainSparkTheme.colors.blue
                )
            }
            
            // Reading Time
            item {
                val hours = stats.thisWeekReadingTime / 60
                val minutes = stats.thisWeekReadingTime % 60
                StatCard(
                    title = "Reading Time",
                    value = if (hours > 0) "${hours}h ${minutes}m" else "${minutes}m",
                    subtitle = "this week",
                    icon = "⏱️",
                    progress = (stats.thisWeekReadingTime / 420f).coerceAtMost(1f), // 7h per week target
                    color = BrainSparkTheme.colors.green
                )
            }
            
            // Average Progress
            item {
                StatCard(
                    title = "Avg. Progress",
                    value = "${(stats.avgProgress * 100).toInt()}%",
                    subtitle = "focus score",
                    icon = "📈",
                    progress = stats.avgProgress,
                    color = BrainSparkTheme.colors.purple
                )
            }
            
            // Collections
            item {
                StatCard(
                    title = "Collections",
                    value = stats.collectionsCount.toString(),
                    subtitle = "${stats.unreadCount} unread",
                    icon = "📁",
                    color = BrainSparkTheme.colors.yellow
                )
            }
        }
    }
}

/**
 * Loading state for Stats Grid
 */
@Composable
fun StatsGridLoading(
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Learning streak loading
        LearningStreakCardLoading()
        
        // Stat cards loading
        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.height(250.dp)
        ) {
            items(4) {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(120.dp),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(12.dp)
                    ) {
                        Column(
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            // Title placeholder
                            Box(
                                modifier = Modifier
                                    .width(60.dp)
                                    .height(12.dp)
                                    .clip(RoundedCornerShape(4.dp))
                                    .background(Color.Gray.copy(alpha = 0.3f))
                            )
                            
                            // Value placeholder
                            Box(
                                modifier = Modifier
                                    .width(40.dp)
                                    .height(20.dp)
                                    .clip(RoundedCornerShape(4.dp))
                                    .background(Color.Gray.copy(alpha = 0.3f))
                            )
                            
                            // Progress placeholder
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(4.dp)
                                    .clip(RoundedCornerShape(2.dp))
                                    .background(Color.Gray.copy(alpha = 0.3f))
                            )
                        }
                    }
                }
            }
        }
    }
}
