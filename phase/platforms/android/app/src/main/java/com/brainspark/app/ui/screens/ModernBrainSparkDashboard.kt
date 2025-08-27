/* Brain Spark Knowledge Management Platform - Modern Dashboard */
package com.brainspark.app.ui.screens

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.lazy.grid.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.brainspark.app.design.*
import com.brainspark.app.ui.components.*
import kotlin.math.*

/**
 * Modern Brain Spark Dashboard Screen
 * Figma-compliant design with Brain Spark theming
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ModernBrainSparkDashboard(
    modifier: Modifier = Modifier,
    onNavigateToBookmarks: () -> Unit = {},
    onNavigateToLearningPaths: () -> Unit = {},
    onNavigateToAnalytics: () -> Unit = {},
    onQuickCapture: () -> Unit = {}
) {
    val configuration = LocalConfiguration.current
    val isTablet = configuration.screenWidthDp > 600
    
    LazyColumn(
        modifier = modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(BrainSparkSpacing.Medium)
    ) {
        // Brain Spark Gradient Header
        item {
            BrainSparkGradientHeader(
                isTablet = isTablet,
                onQuickCapture = onQuickCapture
            )
        }
        
        // Learning Stats Grid
        item {
            LearningStatsGrid(
                modifier = Modifier.padding(horizontal = BrainSparkSpacing.Medium),
                isTablet = isTablet
            )
        }
        
        // Quick Actions Section
        item {
            QuickActionsSection(
                modifier = Modifier.padding(horizontal = BrainSparkSpacing.Medium),
                onNavigateToBookmarks = onNavigateToBookmarks,
                onNavigateToLearningPaths = onNavigateToLearningPaths,
                onNavigateToAnalytics = onNavigateToAnalytics
            )
        }
        
        // Active Learning Paths
        item {
            ActiveLearningPathsSection(
                modifier = Modifier.padding(horizontal = BrainSparkSpacing.Medium)
            )
        }
        
        // Recent Bookmarks
        item {
            RecentBookmarksSection(
                modifier = Modifier.padding(horizontal = BrainSparkSpacing.Medium)
            )
        }
        
        // Smart Actionables
        item {
            SmartActionablesSection(
                modifier = Modifier.padding(horizontal = BrainSparkSpacing.Medium)
            )
        }
        
        // Bottom spacing
        item {
            Spacer(modifier = Modifier.height(BrainSparkSpacing.XXLarge))
        }
    }
}

/**
 * Brain Spark Gradient Header Component
 */
@Composable
private fun BrainSparkGradientHeader(
    isTablet: Boolean,
    onQuickCapture: () -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(if (isTablet) 280.dp else 240.dp)
    ) {
        // Gradient Background with Particles
        BrainSparkGradientBackground(
            modifier = Modifier.fillMaxSize()
        )
        
        // Header Content
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(BrainSparkSpacing.Large),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            // Brain Spark Logo and Title
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                Text(
                    text = "🧠✨",
                    style = MaterialTheme.typography.headlineLarge,
                    fontSize = if (isTablet) 48.sp else 36.sp
                )
                Spacer(modifier = Modifier.width(BrainSparkSpacing.Small))
                Text(
                    text = "Brain Spark",
                    style = MaterialTheme.typography.headlineLarge.copy(
                        fontWeight = FontWeight.Bold,
                        fontSize = if (isTablet) 42.sp else 32.sp
                    ),
                    color = BrainSparkColors.OnPrimary
                )
            }
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Small))
            
            // Subtitle
            Text(
                text = "Your intelligent knowledge management system",
                style = MaterialTheme.typography.titleMedium,
                color = BrainSparkColors.OnPrimary.copy(alpha = 0.9f),
                textAlign = TextAlign.Center
            )
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Large))
            
            // Quick Capture Button
            Button(
                onClick = onQuickCapture,
                modifier = Modifier
                    .brainSparkHover()
                    .brainSparkPulse(),
                colors = ButtonDefaults.buttonColors(
                    containerColor = BrainSparkColors.Actionable,
                    contentColor = BrainSparkColors.OnPrimary
                ),
                shape = RoundedCornerShape(BrainSparkSpacing.Medium)
            ) {
                Icon(
                    imageVector = Icons.Default.Add,
                    contentDescription = null,
                    modifier = Modifier.size(20.dp)
                )
                Spacer(modifier = Modifier.width(BrainSparkSpacing.Small))
                Text(
                    text = "Quick Capture",
                    style = MaterialTheme.typography.labelLarge
                )
            }
        }
    }
}

/**
 * Learning Stats Grid Component
 */
@Composable
private fun LearningStatsGrid(
    modifier: Modifier = Modifier,
    isTablet: Boolean
) {
    val stats = remember {
        listOf(
            StatItem("📚", "127", "Bookmarks", BrainSparkColors.Primary),
            StatItem("🎯", "8", "Learning Paths", BrainSparkColors.Actionable),
            StatItem("⚡", "12", "Day Streak", BrainSparkColors.Secondary),
            StatItem("🏆", "15", "Achievements", BrainSparkColors.SageGreen),
            StatItem("💎", "89", "Completed", BrainSparkColors.Success)
        )
    }
    
    LazyVerticalGrid(
        columns = GridCells.Fixed(if (isTablet) 5 else 2),
        modifier = modifier.height(if (isTablet) 120.dp else 200.dp),
        horizontalArrangement = Arrangement.spacedBy(BrainSparkSpacing.Small),
        verticalArrangement = Arrangement.spacedBy(BrainSparkSpacing.Small)
    ) {
        items(stats) { stat ->
            StatCard(
                stat = stat,
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

/**
 * Individual Stat Card Component
 */
@Composable
private fun StatCard(
    stat: StatItem,
    modifier: Modifier = Modifier
) {
    var isPressed by remember { mutableStateOf(false) }
    
    BrainSparkCompactGlassCard(
        modifier = modifier
            .brainSparkHover()
            .clickable { isPressed = !isPressed }
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxWidth()
                .padding(BrainSparkSpacing.Medium)
        ) {
            Text(
                text = stat.icon,
                style = MaterialTheme.typography.headlineSmall,
                fontSize = 24.sp
            )
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.ExtraSmall))
            
            Text(
                text = stat.value,
                style = MaterialTheme.typography.titleLarge.copy(
                    fontWeight = FontWeight.Bold,
                    color = stat.color
                )
            )
            
            Text(
                text = stat.label,
                style = MaterialTheme.typography.bodySmall,
                color = BrainSparkColors.OnSurfaceVariant,
                textAlign = TextAlign.Center,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

/**
 * Quick Actions Section
 */
@Composable
private fun QuickActionsSection(
    modifier: Modifier = Modifier,
    onNavigateToBookmarks: () -> Unit,
    onNavigateToLearningPaths: () -> Unit,
    onNavigateToAnalytics: () -> Unit
) {
    Column(modifier = modifier) {
        Text(
            text = "⚡ Quick Actions",
            style = MaterialTheme.typography.titleLarge.copy(
                fontWeight = FontWeight.SemiBold
            ),
            color = BrainSparkColors.OnSurface,
            modifier = Modifier.padding(bottom = BrainSparkSpacing.Small)
        )
        
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(BrainSparkSpacing.Small)
        ) {
            QuickActionButton(
                icon = Icons.Default.Star,
                label = "Bookmarks",
                color = BrainSparkColors.Primary,
                onClick = onNavigateToBookmarks,
                modifier = Modifier.weight(1f)
            )
            
            QuickActionButton(
                icon = Icons.Default.Edit,
                label = "Learning",
                color = BrainSparkColors.Actionable,
                onClick = onNavigateToLearningPaths,
                modifier = Modifier.weight(1f)
            )
            
            QuickActionButton(
                icon = Icons.Default.Info,
                label = "Analytics",
                color = BrainSparkColors.SageGreen,
                onClick = onNavigateToAnalytics,
                modifier = Modifier.weight(1f)
            )
        }
    }
}

/**
 * Quick Action Button Component
 */
@Composable
private fun QuickActionButton(
    icon: ImageVector,
    label: String,
    color: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    BrainSparkGlassCard(
        modifier = modifier
            .brainSparkHover()
            .clickable { onClick() }
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxWidth()
                .padding(BrainSparkSpacing.Medium)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = label,
                tint = color,
                modifier = Modifier.size(32.dp)
            )
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Small))
            
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
                color = BrainSparkColors.OnSurface,
                textAlign = TextAlign.Center
            )
        }
    }
}

/**
 * Active Learning Paths Section
 */
@Composable
private fun ActiveLearningPathsSection(
    modifier: Modifier = Modifier
) {
    val learningPaths = remember {
        listOf(
            LearningPath("React Advanced Patterns", 75, "🎯", BrainSparkColors.Primary),
            LearningPath("TypeScript Mastery", 45, "📘", BrainSparkColors.Actionable),
            LearningPath("UI/UX Design", 60, "🎨", BrainSparkColors.Secondary)
        )
    }
    
    Column(modifier = modifier) {
        Text(
            text = "🎓 Active Learning Paths",
            style = MaterialTheme.typography.titleLarge.copy(
                fontWeight = FontWeight.SemiBold
            ),
            color = BrainSparkColors.OnSurface,
            modifier = Modifier.padding(bottom = BrainSparkSpacing.Small)
        )
        
        learningPaths.forEach { path ->
            LearningPathCard(
                path = path,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = BrainSparkSpacing.Small)
            )
        }
    }
}

/**
 * Learning Path Card Component
 */
@Composable
private fun LearningPathCard(
    path: LearningPath,
    modifier: Modifier = Modifier
) {
    BrainSparkGlassCard(
        modifier = modifier.brainSparkHover()
    ) {
        Column {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = path.icon,
                    style = MaterialTheme.typography.headlineSmall,
                    fontSize = 20.sp
                )
                
                Spacer(modifier = Modifier.width(BrainSparkSpacing.Small))
                
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = path.title,
                        style = MaterialTheme.typography.titleMedium.copy(
                            fontWeight = FontWeight.SemiBold
                        ),
                        color = BrainSparkColors.OnSurface
                    )
                    
                    Text(
                        text = "${path.progress}% complete",
                        style = MaterialTheme.typography.bodySmall,
                        color = BrainSparkColors.OnSurfaceVariant
                    )
                }
                
                Text(
                    text = "${path.progress}%",
                    style = MaterialTheme.typography.titleMedium.copy(
                        fontWeight = FontWeight.Bold,
                        color = path.color
                    )
                )
            }
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Small))
            
            LinearProgressIndicator(
                progress = { path.progress / 100f },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .clip(RoundedCornerShape(3.dp)),
                color = path.color,
                trackColor = BrainSparkColors.SurfaceVariant
            )
        }
    }
}

/**
 * Recent Bookmarks Section
 */
@Composable
private fun RecentBookmarksSection(
    modifier: Modifier = Modifier
) {
    val bookmarks = remember {
        listOf(
            Bookmark("React Server Components Guide", "medium.com", "📘"),
            Bookmark("Advanced TypeScript Patterns", "typescript.org", "🔧"),
            Bookmark("UI Design System Best Practices", "figma.com", "🎨")
        )
    }
    
    Column(modifier = modifier) {
        Text(
            text = "📖 Recent Bookmarks",
            style = MaterialTheme.typography.titleLarge.copy(
                fontWeight = FontWeight.SemiBold
            ),
            color = BrainSparkColors.OnSurface,
            modifier = Modifier.padding(bottom = BrainSparkSpacing.Small)
        )
        
        bookmarks.forEach { bookmark ->
            BookmarkCard(
                bookmark = bookmark,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = BrainSparkSpacing.Small)
            )
        }
    }
}

/**
 * Bookmark Card Component
 */
@Composable
private fun BookmarkCard(
    bookmark: Bookmark,
    modifier: Modifier = Modifier
) {
    BrainSparkGlassCard(
        modifier = modifier.brainSparkHover()
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(
                text = bookmark.icon,
                style = MaterialTheme.typography.headlineSmall,
                fontSize = 20.sp
            )
            
            Spacer(modifier = Modifier.width(BrainSparkSpacing.Small))
            
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = bookmark.title,
                    style = MaterialTheme.typography.titleSmall.copy(
                        fontWeight = FontWeight.Medium
                    ),
                    color = BrainSparkColors.OnSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                
                Text(
                    text = bookmark.source,
                    style = MaterialTheme.typography.bodySmall,
                    color = BrainSparkColors.OnSurfaceVariant
                )
            }
            
            Icon(
                imageVector = Icons.Default.KeyboardArrowRight,
                contentDescription = null,
                tint = BrainSparkColors.OnSurfaceVariant,
                modifier = Modifier.size(20.dp)
            )
        }
    }
}

/**
 * Smart Actionables Section
 */
@Composable
private fun SmartActionablesSection(
    modifier: Modifier = Modifier
) {
    val actionables = remember {
        listOf(
            SmartActionable("Review React patterns bookmark", "2 days ago", BrainSparkColors.Primary),
            SmartActionable("Continue TypeScript learning path", "3 days ago", BrainSparkColors.Actionable),
            SmartActionable("Organize design resources", "1 week ago", BrainSparkColors.SageGreen)
        )
    }
    
    Column(modifier = modifier) {
        Text(
            text = "🤖 Smart Actionables",
            style = MaterialTheme.typography.titleLarge.copy(
                fontWeight = FontWeight.SemiBold
            ),
            color = BrainSparkColors.OnSurface,
            modifier = Modifier.padding(bottom = BrainSparkSpacing.Small)
        )
        
        actionables.forEach { actionable ->
            SmartActionableCard(
                actionable = actionable,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = BrainSparkSpacing.Small)
            )
        }
    }
}

/**
 * Smart Actionable Card Component
 */
@Composable
private fun SmartActionableCard(
    actionable: SmartActionable,
    modifier: Modifier = Modifier
) {
    BrainSparkGlassCard(
        modifier = modifier.brainSparkHover()
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth()
        ) {
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .background(
                        actionable.color,
                        RoundedCornerShape(4.dp)
                    )
            )
            
            Spacer(modifier = Modifier.width(BrainSparkSpacing.Small))
            
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = actionable.title,
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontWeight = FontWeight.Medium
                    ),
                    color = BrainSparkColors.OnSurface
                )
                
                Text(
                    text = actionable.timeAgo,
                    style = MaterialTheme.typography.bodySmall,
                    color = BrainSparkColors.OnSurfaceVariant
                )
            }
            
            IconButton(
                onClick = { /* Handle action */ }
            ) {
                Icon(
                    imageVector = Icons.Default.PlayArrow,
                    contentDescription = "Execute action",
                    tint = actionable.color,
                    modifier = Modifier.size(20.dp)
                )
            }
        }
    }
}

/**
 * Data Classes
 */
private data class StatItem(
    val icon: String,
    val value: String,
    val label: String,
    val color: Color
)

private data class LearningPath(
    val title: String,
    val progress: Int,
    val icon: String,
    val color: Color
)

private data class Bookmark(
    val title: String,
    val source: String,
    val icon: String
)

private data class SmartActionable(
    val title: String,
    val timeAgo: String,
    val color: Color
)
