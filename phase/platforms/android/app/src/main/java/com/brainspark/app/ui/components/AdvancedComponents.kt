/* Brain Spark Knowledge Management Platform - Advanced Components */
package com.brainspark.app.ui.components

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.brainspark.app.design.*
import kotlin.math.*

/**
 * Multi-Platform Bookmark Manager Component
 */
@Composable
fun MultiPlatformBookmarkManager(
    modifier: Modifier = Modifier,
    bookmarks: List<PlatformBookmark> = sampleBookmarks(),
    onBookmarkClick: (PlatformBookmark) -> Unit = {},
    onPlatformFilter: (BookmarkPlatform?) -> Unit = {}
) {
    var selectedPlatform by remember { mutableStateOf<BookmarkPlatform?>(null) }
    val filteredBookmarks = remember(bookmarks, selectedPlatform) {
        if (selectedPlatform == null) bookmarks else bookmarks.filter { it.platform == selectedPlatform }
    }
    
    BrainSparkHeroGlassCard(modifier = modifier) {
        Column {
            // Header with Platform Filters
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "🔗 Multi-Platform Bookmarks",
                    style = MaterialTheme.typography.titleLarge.copy(
                        fontWeight = FontWeight.SemiBold
                    ),
                    color = BrainSparkColors.OnSurface
                )
                
                Text(
                    text = "${filteredBookmarks.size} items",
                    style = MaterialTheme.typography.bodySmall,
                    color = BrainSparkColors.OnSurfaceVariant
                )
            }
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Medium))
            
            // Platform Filter Chips
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(BrainSparkSpacing.Small)
            ) {
                item {
                    PlatformFilterChip(
                        platform = null,
                        isSelected = selectedPlatform == null,
                        onClick = { 
                            selectedPlatform = null
                            onPlatformFilter(null)
                        }
                    )
                }
                
                items(BookmarkPlatform.values()) { platform ->
                    PlatformFilterChip(
                        platform = platform,
                        isSelected = selectedPlatform == platform,
                        onClick = { 
                            selectedPlatform = if (selectedPlatform == platform) null else platform
                            onPlatformFilter(selectedPlatform)
                        }
                    )
                }
            }
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Medium))
            
            // Bookmarks List
            LazyColumn(
                modifier = Modifier.height(300.dp),
                verticalArrangement = Arrangement.spacedBy(BrainSparkSpacing.Small)
            ) {
                items(filteredBookmarks) { bookmark ->
                    PlatformBookmarkCard(
                        bookmark = bookmark,
                        onClick = { onBookmarkClick(bookmark) }
                    )
                }
            }
        }
    }
}

/**
 * Platform Filter Chip Component
 */
@Composable
private fun PlatformFilterChip(
    platform: BookmarkPlatform?,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    val backgroundColor = if (isSelected) {
        BrainSparkColors.Primary
    } else {
        BrainSparkColors.SurfaceVariant
    }
    
    val textColor = if (isSelected) {
        BrainSparkColors.OnPrimary
    } else {
        BrainSparkColors.OnSurfaceVariant
    }
    
    FilterChip(
        onClick = onClick,
        label = {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(BrainSparkSpacing.ExtraSmall)
            ) {
                Text(
                    text = platform?.icon ?: "🌐",
                    fontSize = 12.sp
                )
                Text(
                    text = platform?.displayName ?: "All",
                    style = MaterialTheme.typography.labelSmall,
                    color = textColor
                )
            }
        },
        selected = isSelected,
        colors = FilterChipDefaults.filterChipColors(
            containerColor = backgroundColor,
            selectedContainerColor = backgroundColor
        ),
        modifier = Modifier.brainSparkHover()
    )
}

/**
 * Platform Bookmark Card Component
 */
@Composable
private fun PlatformBookmarkCard(
    bookmark: PlatformBookmark,
    onClick: () -> Unit
) {
    BrainSparkCompactGlassCard(
        modifier = Modifier
            .fillMaxWidth()
            .brainSparkHover()
            .clickable { onClick() }
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth()
        ) {
            // Platform Icon
            Box(
                modifier = Modifier
                    .size(32.dp)
                    .background(
                        bookmark.platform.color.copy(alpha = 0.1f),
                        CircleShape
                    ),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = bookmark.platform.icon,
                    fontSize = 16.sp
                )
            }
            
            Spacer(modifier = Modifier.width(BrainSparkSpacing.Medium))
            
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
                    text = bookmark.description,
                    style = MaterialTheme.typography.bodySmall,
                    color = BrainSparkColors.OnSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                
                Text(
                    text = bookmark.platform.displayName,
                    style = MaterialTheme.typography.labelSmall,
                    color = bookmark.platform.color
                )
            }
            
            // AI Summary Indicator
            if (bookmark.hasAISummary) {
                Box(
                    modifier = Modifier
                        .size(24.dp)
                        .background(
                            BrainSparkColors.Actionable.copy(alpha = 0.1f),
                            CircleShape
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "🤖",
                        fontSize = 12.sp
                    )
                }
            }
        }
    }
}

/**
 * AI Content Summarizer Component
 */
@Composable
fun AIContentSummarizer(
    modifier: Modifier = Modifier,
    content: String = "",
    onSummarize: (String) -> Unit = {},
    isLoading: Boolean = false,
    summary: AISummary? = null
) {
    var inputText by remember { mutableStateOf(content) }
    
    BrainSparkHeroGlassCard(modifier = modifier) {
        Column {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "🤖 AI Content Summarizer",
                    style = MaterialTheme.typography.titleLarge.copy(
                        fontWeight = FontWeight.SemiBold
                    ),
                    color = BrainSparkColors.OnSurface
                )
                
                if (isLoading) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(20.dp),
                        color = BrainSparkColors.Primary,
                        strokeWidth = 2.dp
                    )
                }
            }
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Medium))
            
            // Content Input
            OutlinedTextField(
                value = inputText,
                onValueChange = { inputText = it },
                label = { Text("Content to summarize") },
                placeholder = { Text("Paste your content here...") },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(120.dp),
                maxLines = 5,
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = BrainSparkColors.Primary,
                    focusedLabelColor = BrainSparkColors.Primary
                )
            )
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Medium))
            
            // Summarize Button
            Button(
                onClick = { onSummarize(inputText) },
                enabled = inputText.isNotBlank() && !isLoading,
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(
                    containerColor = BrainSparkColors.Primary
                )
            ) {
                if (isLoading) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(16.dp),
                        color = BrainSparkColors.OnPrimary,
                        strokeWidth = 2.dp
                    )
                    Spacer(modifier = Modifier.width(BrainSparkSpacing.Small))
                }
                Text(
                    text = if (isLoading) "Analyzing..." else "Generate Summary"
                )
            }
            
            // Summary Results
            summary?.let { summaryData ->
                Spacer(modifier = Modifier.height(BrainSparkSpacing.Large))
                
                AISummaryDisplay(summary = summaryData)
            }
        }
    }
}

/**
 * AI Summary Display Component
 */
@Composable
private fun AISummaryDisplay(
    summary: AISummary
) {
    Column {
        // Summary Text
        Text(
            text = "📝 Summary",
            style = MaterialTheme.typography.titleMedium.copy(
                fontWeight = FontWeight.SemiBold
            ),
            color = BrainSparkColors.OnSurface
        )
        
        Spacer(modifier = Modifier.height(BrainSparkSpacing.Small))
        
        BrainSparkCompactGlassCard {
            Text(
                text = summary.text,
                style = MaterialTheme.typography.bodyMedium,
                color = BrainSparkColors.OnSurface
            )
        }
        
        Spacer(modifier = Modifier.height(BrainSparkSpacing.Medium))
        
        // Key Points
        Text(
            text = "🎯 Key Points",
            style = MaterialTheme.typography.titleMedium.copy(
                fontWeight = FontWeight.SemiBold
            ),
            color = BrainSparkColors.OnSurface
        )
        
        Spacer(modifier = Modifier.height(BrainSparkSpacing.Small))
        
        summary.keyPoints.forEachIndexed { index, point ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = BrainSparkSpacing.ExtraSmall)
            ) {
                Box(
                    modifier = Modifier
                        .size(20.dp)
                        .background(
                            BrainSparkColors.Primary,
                            CircleShape
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "${index + 1}",
                        style = MaterialTheme.typography.labelSmall,
                        color = BrainSparkColors.OnPrimary,
                        fontSize = 10.sp
                    )
                }
                
                Spacer(modifier = Modifier.width(BrainSparkSpacing.Small))
                
                Text(
                    text = point,
                    style = MaterialTheme.typography.bodySmall,
                    color = BrainSparkColors.OnSurface,
                    modifier = Modifier.weight(1f)
                )
            }
        }
        
        Spacer(modifier = Modifier.height(BrainSparkSpacing.Medium))
        
        // Metadata
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            MetadataChip(
                icon = when (summary.sentiment) {
                    "positive" -> "😊"
                    "negative" -> "😞"
                    else -> "😐"
                },
                label = summary.sentiment.replaceFirstChar { it.uppercase() },
                color = when (summary.sentiment) {
                    "positive" -> BrainSparkColors.Success
                    "negative" -> BrainSparkColors.Error
                    else -> BrainSparkColors.OnSurfaceVariant
                }
            )
            
            MetadataChip(
                icon = when (summary.complexity) {
                    "beginner" -> "🌱"
                    "intermediate" -> "🌿"
                    else -> "🌳"
                },
                label = summary.complexity.replaceFirstChar { it.uppercase() },
                color = when (summary.complexity) {
                    "beginner" -> BrainSparkColors.Success
                    "intermediate" -> BrainSparkColors.Warning
                    else -> BrainSparkColors.Error
                }
            )
            
            MetadataChip(
                icon = "⏱️",
                label = "${summary.readingTime} min",
                color = BrainSparkColors.OnSurfaceVariant
            )
            
            MetadataChip(
                icon = "🎯",
                label = "${(summary.confidence * 100).toInt()}%",
                color = BrainSparkColors.Primary
            )
        }
    }
}

/**
 * Metadata Chip Component
 */
@Composable
private fun MetadataChip(
    icon: String,
    label: String,
    color: Color
) {
    BrainSparkCompactGlassCard {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(BrainSparkSpacing.Small)
        ) {
            Text(
                text = icon,
                fontSize = 16.sp
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = color,
                textAlign = TextAlign.Center
            )
        }
    }
}

/**
 * Interactive Learning Progress Tracker
 */
@Composable
fun LearningProgressTracker(
    modifier: Modifier = Modifier,
    pathTitle: String = "React Advanced Patterns",
    milestones: List<LearningMilestone> = sampleMilestones(),
    overallProgress: Float = 0.75f
) {
    BrainSparkHeroGlassCard(modifier = modifier) {
        Column {
            // Header
            Text(
                text = "📊 $pathTitle",
                style = MaterialTheme.typography.titleLarge.copy(
                    fontWeight = FontWeight.SemiBold
                ),
                color = BrainSparkColors.OnSurface
            )
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Small))
            
            // Overall Progress
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Overall Progress",
                    style = MaterialTheme.typography.bodyMedium,
                    color = BrainSparkColors.OnSurface
                )
                
                Text(
                    text = "${(overallProgress * 100).toInt()}%",
                    style = MaterialTheme.typography.titleMedium.copy(
                        fontWeight = FontWeight.Bold,
                        color = BrainSparkColors.Primary
                    )
                )
            }
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Small))
            
            LinearProgressIndicator(
                progress = { overallProgress },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .clip(RoundedCornerShape(4.dp)),
                color = BrainSparkColors.Primary,
                trackColor = BrainSparkColors.SurfaceVariant
            )
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Large))
            
            // Milestones
            Text(
                text = "🎯 Milestones",
                style = MaterialTheme.typography.titleMedium.copy(
                    fontWeight = FontWeight.SemiBold
                ),
                color = BrainSparkColors.OnSurface
            )
            
            Spacer(modifier = Modifier.height(BrainSparkSpacing.Medium))
            
            LazyColumn(
                modifier = Modifier.height(200.dp),
                verticalArrangement = Arrangement.spacedBy(BrainSparkSpacing.Small)
            ) {
                items(milestones) { milestone ->
                    MilestoneCard(milestone = milestone)
                }
            }
        }
    }
}

/**
 * Milestone Card Component
 */
@Composable
private fun MilestoneCard(
    milestone: LearningMilestone
) {
    val backgroundColor = if (milestone.completed) {
        BrainSparkColors.Success.copy(alpha = 0.1f)
    } else {
        BrainSparkColors.SurfaceVariant
    }
    
    val iconColor = if (milestone.completed) {
        BrainSparkColors.Success
    } else {
        BrainSparkColors.OnSurfaceVariant
    }
    
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .background(backgroundColor, RoundedCornerShape(8.dp))
            .padding(BrainSparkSpacing.Small)
    ) {
        Box(
            modifier = Modifier
                .size(24.dp)
                .background(iconColor.copy(alpha = 0.2f), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            if (milestone.completed) {
                Icon(
                    imageVector = Icons.Default.Check,
                    contentDescription = null,
                    tint = iconColor,
                    modifier = Modifier.size(16.dp)
                )
            } else {
                Text(
                    text = milestone.icon,
                    fontSize = 12.sp
                )
            }
        }
        
        Spacer(modifier = Modifier.width(BrainSparkSpacing.Small))
        
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = milestone.title,
                style = MaterialTheme.typography.bodyMedium.copy(
                    fontWeight = FontWeight.Medium
                ),
                color = BrainSparkColors.OnSurface
            )
            
            Text(
                text = milestone.description,
                style = MaterialTheme.typography.bodySmall,
                color = BrainSparkColors.OnSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
        
        if (milestone.completed) {
            Text(
                text = milestone.date ?: "",
                style = MaterialTheme.typography.labelSmall,
                color = BrainSparkColors.OnSurfaceVariant
            )
        } else {
            CircularProgressIndicator(
                progress = { milestone.progress / 100f },
                modifier = Modifier.size(20.dp),
                color = BrainSparkColors.Primary,
                strokeWidth = 2.dp
            )
        }
    }
}

/**
 * Data Classes
 */
enum class BookmarkPlatform(
    val displayName: String,
    val icon: String,
    val color: Color
) {
    TWITTER("Twitter", "🐦", Color(0xFF1DA1F2)),
    GITHUB("GitHub", "🐙", Color(0xFF333333)),
    REDDIT("Reddit", "🤖", Color(0xFFFF4500)),
    MEDIUM("Medium", "📘", Color(0xFF00AB6C)),
    LINKEDIN("LinkedIn", "💼", Color(0xFF0077B5)),
    NOTION("Notion", "📝", Color(0xFF000000))
}

data class PlatformBookmark(
    val id: String,
    val title: String,
    val description: String,
    val platform: BookmarkPlatform,
    val url: String,
    val hasAISummary: Boolean = false
)

data class AISummary(
    val text: String,
    val keyPoints: List<String>,
    val sentiment: String, // "positive", "neutral", "negative"
    val complexity: String, // "beginner", "intermediate", "advanced"
    val readingTime: Int, // in minutes
    val confidence: Float // 0.0 to 1.0
)

data class LearningMilestone(
    val id: String,
    val title: String,
    val description: String,
    val completed: Boolean,
    val progress: Int, // 0-100
    val icon: String,
    val date: String? = null
)

/**
 * Sample Data Functions
 */
private fun sampleBookmarks() = listOf(
    PlatformBookmark(
        id = "1",
        title = "Advanced React Patterns",
        description = "Comprehensive guide to React patterns and best practices",
        platform = BookmarkPlatform.MEDIUM,
        url = "https://medium.com/react-patterns",
        hasAISummary = true
    ),
    PlatformBookmark(
        id = "2",
        title = "TypeScript Deep Dive",
        description = "Everything you need to know about TypeScript",
        platform = BookmarkPlatform.GITHUB,
        url = "https://github.com/typescript-deep-dive",
        hasAISummary = true
    ),
    PlatformBookmark(
        id = "3",
        title = "UI/UX Design Principles",
        description = "Essential design principles for modern applications",
        platform = BookmarkPlatform.TWITTER,
        url = "https://twitter.com/design-thread",
        hasAISummary = false
    )
)

private fun sampleMilestones() = listOf(
    LearningMilestone(
        id = "1",
        title = "Higher-Order Components",
        description = "Master HOC patterns and best practices",
        completed = true,
        progress = 100,
        icon = "🎯",
        date = "2 days ago"
    ),
    LearningMilestone(
        id = "2",
        title = "Render Props Pattern",
        description = "Implement flexible component composition",
        completed = true,
        progress = 100,
        icon = "🔄",
        date = "1 day ago"
    ),
    LearningMilestone(
        id = "3",
        title = "Custom Hooks",
        description = "Build reusable stateful logic",
        completed = false,
        progress = 60,
        icon = "🪝"
    ),
    LearningMilestone(
        id = "4",
        title = "Performance Optimization",
        description = "React.memo, useMemo, and useCallback",
        completed = false,
        progress = 20,
        icon = "⚡"
    )
)
