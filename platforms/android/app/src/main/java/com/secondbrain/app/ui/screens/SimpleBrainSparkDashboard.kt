package com.secondbrain.app.ui.screens

import androidx.compose.foundation.background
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

/**
 * Simple Brain Spark Dashboard Screen
 * Main dashboard with Brain Spark gradient header and key components
 */
@Composable
fun SimpleBrainSparkDashboard(
    onQuickCapture: () -> Unit = {},
    onSearch: () -> Unit = {},
    onProfile: () -> Unit = {},
    bookmarks: List<com.secondbrain.app.data.model.Bookmark> = emptyList(),
    learningPaths: List<LearningPath> = LearningPath.getSampleLearningPaths(),
    isLoading: Boolean = false,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier.fillMaxSize()
    ) {
        // Brain Spark Header - Enhanced Glassmorphism
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(120.dp)
                .background(
                    brush = androidx.compose.ui.graphics.Brush.linearGradient(
                        colors = listOf(
                            Color(0xFF2C3E50), // Navy dark - exact Figma
                            Color(0xFF34495E), // Navy gradient
                            Color(0xFF2C3E50)  // Navy dark
                        )
                    )
                )
        ) {
            // Glassmorphism overlay effects
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.White.copy(alpha = 0.05f))
            )
            // Radial gradient overlay
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        brush = androidx.compose.ui.graphics.Brush.radialGradient(
                            colors = listOf(
                                Color(0x1AE91E63), // Pink accent with transparency
                                Color.Transparent
                            ),
                            center = androidx.compose.ui.geometry.Offset(0.7f, 0.8f)
                        )
                    )
            )
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Logo and branding
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .background(
                                color = Color.White.copy(alpha = 0.2f),
                                shape = RoundedCornerShape(12.dp)
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "🧠",
                            fontSize = 20.sp
                        )
                    }
                    
                    Column {
                        Text(
                            text = "Brain Spark",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                        Text(
                            text = "Knowledge Management",
                            fontSize = 12.sp,
                            color = Color.White.copy(alpha = 0.8f)
                        )
                    }
                }
                
                // Quick actions - Figma Perfect Glass Morphism
                Row(
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Add Button - Primary Action
                    Box(
                        modifier = Modifier
                            .size(56.dp)
                            .background(
                                color = Color.White.copy(alpha = 0.25f),
                                shape = RoundedCornerShape(16.dp)
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        IconButton(
                            onClick = onQuickCapture,
                            modifier = Modifier.size(56.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.Add,
                                contentDescription = "Quick Capture",
                                tint = Color.White,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                    }
                    
                    // Search Button
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .background(
                                color = Color.White.copy(alpha = 0.2f),
                                shape = RoundedCornerShape(12.dp)
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        IconButton(
                            onClick = onSearch,
                            modifier = Modifier.size(44.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.Search,
                                contentDescription = "Search",
                                tint = Color.White,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                    
                    // Profile Button
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .background(
                                color = Color.White.copy(alpha = 0.2f),
                                shape = RoundedCornerShape(12.dp)
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        IconButton(
                            onClick = onProfile,
                            modifier = Modifier.size(44.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.Person,
                                contentDescription = "Profile",
                                tint = Color.White,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                }
            }
        }
        
        // Main dashboard content with Brain Spark background
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .background(
                    brush = androidx.compose.ui.graphics.Brush.linearGradient(
                        colors = listOf(
                            Color(0xFFFBF9F5), // Background primary
                            Color(0xFFF7F3E9), // Background secondary
                            Color(0xFFF2F0EA)  // Background tertiary
                        )
                    )
                )
        ) {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(24.dp),
                verticalArrangement = Arrangement.spacedBy(32.dp)
            ) {
            // Quick Access Grid
            item {
                Text(
                    text = "Quick Access",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(bottom = 16.dp)
                )
                
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(quickAccessItems) { item ->
                        QuickAccessCard(item = item)
                    }
                }
            }
            
            // Learning Paths Section
            item {
                Text(
                    text = "Learning Paths",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(bottom = 16.dp)
                )
                
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(learningPaths) { path ->
                        LearningPathCard(path = path)
                    }
                }
            }
            
            // Recent Bookmarks Section
            item {
                Text(
                    text = "Recent Bookmarks",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(bottom = 16.dp)
                )
                
                if (isLoading) {
                    repeat(3) {
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(16.dp),
                            colors = CardDefaults.cardColors(
                                containerColor = Color(0xFFF8F6F0)
                            )
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(80.dp)
                                    .padding(16.dp),
                                contentAlignment = Alignment.CenterStart
                            ) {
                                Text(
                                    "Loading bookmarks...",
                                    color = Color(0xFF6B645C)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                    }
                } else {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        bookmarks.take(3).forEach { bookmark ->
                            SupabaseBookmarkCard(bookmark = bookmark)
                        }
                        
                        if (bookmarks.isEmpty()) {
                            Card(
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(16.dp),
                                colors = CardDefaults.cardColors(
                                    containerColor = Color(0xFFF8F6F0)
                                )
                            ) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(80.dp)
                                        .padding(16.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        "No bookmarks yet. Start adding some!",
                                        color = Color(0xFF6B645C),
                                        textAlign = androidx.compose.ui.text.style.TextAlign.Center
                                    )
                                }
                            }
                        }
                    }
                }
            }
            
            // Smart Actionables Section
            item {
                Text(
                    text = "Smart Actionables",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(bottom = 16.dp)
                )
                
                Column(
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    smartActionables.forEach { actionable ->
                        ActionableCard(actionable = actionable)
                    }
                }
            }
            }
        }
    }
}

@Composable
fun QuickAccessCard(
    item: QuickAccessItem,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier
            .width(130.dp)
            .height(110.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color(0xFFFFFFFF) // Pure white for Figma match
        ),
        border = androidx.compose.foundation.BorderStroke(
            width = 1.dp,
            color = Color(0xFFE8E4DB) // Brain Spark border color
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 8.dp // Enhanced depth for better visual hierarchy
        )
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Icon(
                imageVector = item.icon,
                contentDescription = item.title,
                tint = getColorForType(item.color),
                modifier = Modifier.size(32.dp)
            )
            
            Spacer(modifier = Modifier.height(8.dp))
            
            Text(
                text = item.title,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center
            )
        }
    }
}

@Composable
fun LearningPathCard(
    path: LearningPath,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.width(220.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color(0xFFFFFFFF) // Pure white for Figma match
        ),
        border = androidx.compose.foundation.BorderStroke(
            width = 1.dp,
            color = Color(0xFFE8E4DB) // Brain Spark border color
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 8.dp // Enhanced depth
        )
    ) {
        Column(
            modifier = Modifier.padding(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = path.title,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold
                )
                
                Badge(
                    containerColor = getColorForDifficulty(path.difficulty),
                    contentColor = Color.White
                ) {
                    Text(path.difficulty)
                }
            }
            
            Spacer(modifier = Modifier.height(8.dp))
            
            Text(
                text = path.description,
                fontSize = 12.sp,
                color = Color(0xFF6B645C)
            )
            
            Spacer(modifier = Modifier.height(12.dp))
            
            LinearProgressIndicator(
                progress = path.progress,
                modifier = Modifier.fillMaxWidth(),
                color = Color(0xFFE91E63), // Brain Spark primary
                trackColor = Color(0xFFF2F0EA) // Brain Spark background
            )
            
            Spacer(modifier = Modifier.height(8.dp))
            
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "${(path.progress * 100).toInt()}% Complete",
                    fontSize = 10.sp,
                    color = Color(0xFF6B645C)
                )
                
                Text(
                    text = "${path.estimatedTime} min",
                    fontSize = 10.sp,
                    color = Color(0xFF6B645C)
                )
            }
        }
    }
}

@Composable
fun BookmarkCard(
    bookmark: BookmarkItem,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color(0xFFFFFFFF) // Pure white for Figma match
        ),
        border = androidx.compose.foundation.BorderStroke(
            width = 1.dp,
            color = Color(0xFFE8E4DB) // Brain Spark border color
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 6.dp // Consistent depth for list cards
        )
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .background(
                        color = getColorForPlatform(bookmark.platform),
                        shape = RoundedCornerShape(8.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                                            Icon(
                                imageVector = com.secondbrain.app.ui.components.PlatformIconProvider.getPlatformIcon(bookmark.platform),
                                contentDescription = bookmark.platform,
                                tint = com.secondbrain.app.ui.components.PlatformIconProvider.getPlatformColor(bookmark.platform),
                                modifier = Modifier.size(16.dp)
                            )
            }
            
            Spacer(modifier = Modifier.width(12.dp))
            
            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = bookmark.title,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium
                )
                
                Text(
                    text = bookmark.summary,
                    fontSize = 12.sp,
                    color = Color(0xFF6B645C),
                    maxLines = 2
                )
                
                Spacer(modifier = Modifier.height(4.dp))
                
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = bookmark.platform,
                        fontSize = 10.sp,
                        color = Color(0xFF6B645C)
                    )
                    
                    Text(
                        text = bookmark.date,
                        fontSize = 10.sp,
                        color = Color(0xFF6B645C)
                    )
                }
            }
        }
    }
}

@Composable
fun SupabaseBookmarkCard(
    bookmark: com.secondbrain.app.data.model.Bookmark,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color(0xFFFFFFFF)
        ),
        border = androidx.compose.foundation.BorderStroke(
            width = 1.dp,
            color = Color(0xFFE8E4DB)
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 6.dp
        )
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Platform icon placeholder
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .background(
                        color = getColorForPlatform("article"),
                        shape = RoundedCornerShape(8.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = bookmark.title.take(2).uppercase(),
                    color = Color.White,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold
                )
            }
            
            Spacer(modifier = Modifier.width(12.dp))
            
            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = bookmark.title,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium,
                    maxLines = 2
                )
                
                bookmark.description?.let { desc ->
                    if (desc.isNotBlank()) {
                        Text(
                            text = desc,
                            fontSize = 12.sp,
                            color = Color(0xFF6B645C),
                            maxLines = 1
                        )
                    }
                }
                
                Spacer(modifier = Modifier.height(4.dp))
                
                Text(
                    text = bookmark.url.take(30) + if (bookmark.url.length > 30) "..." else "",
                    fontSize = 10.sp,
                    color = Color(0xFF6B645C)
                )
            }
            
            Column(
                horizontalAlignment = Alignment.End
            ) {
                if (bookmark.isFavorite) {
                    Icon(
                        imageVector = Icons.Default.Favorite,
                        contentDescription = "Favorite",
                        tint = Color(0xFFE91E63),
                        modifier = Modifier.size(16.dp)
                    )
                }
                
                Text(
                    text = java.text.SimpleDateFormat("MMM dd", java.util.Locale.getDefault())
                        .format(java.util.Date(bookmark.createdAt)),
                    fontSize = 10.sp,
                    color = Color(0xFF6B645C)
                )
            }
        }
    }
}

@Composable
fun ActionableCard(
    actionable: ActionableItem,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color(0xFFFFFFFF) // Pure white for Figma match
        ),
        border = androidx.compose.foundation.BorderStroke(
            width = 1.dp,
            color = Color(0xFFE8E4DB) // Brain Spark border color
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 6.dp // Consistent depth for list cards
        )
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .background(
                        color = getColorForPriority(actionable.priority),
                        shape = RoundedCornerShape(4.dp)
                    )
            )
            
            Spacer(modifier = Modifier.width(12.dp))
            
            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = actionable.title,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium
                )
                
                Text(
                    text = actionable.description,
                    fontSize = 12.sp,
                    color = Color(0xFF6B645C)
                )
                
                Spacer(modifier = Modifier.height(4.dp))
                
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Badge(
                        containerColor = getColorForCategory(actionable.category),
                        contentColor = Color.White
                    ) {
                        Text(actionable.category)
                    }
                    
                    Text(
                        text = "${actionable.estimatedTime} min",
                        fontSize = 10.sp,
                        color = Color(0xFF6B645C)
                    )
                }
            }
            
            Column(
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "${actionable.aiConfidence}%",
                    fontSize = 10.sp,
                    color = Color(0xFF6B645C)
                )
                Text(
                    text = "AI",
                    fontSize = 10.sp,
                    color = Color(0xFF6B645C)
                )
            }
        }
    }
}

// Data classes
data class QuickAccessItem(
    val id: String,
    val title: String,
    val icon: androidx.compose.ui.graphics.vector.ImageVector,
    val color: String
)

data class LearningPath(
    val id: String,
    val title: String,
    val description: String,
    val difficulty: String,
    val progress: Float,
    val estimatedTime: Int
)

data class BookmarkItem(
    val id: String,
    val title: String,
    val summary: String,
    val platform: String,
    val date: String
)

data class ActionableItem(
    val id: String,
    val title: String,
    val description: String,
    val priority: String,
    val category: String,
    val estimatedTime: Int,
    val aiConfidence: Int
)

// Sample data
val quickAccessItems = listOf(
    QuickAccessItem("quick-capture", "Quick Capture", Icons.Default.Add, "primary"),
    QuickAccessItem("learning-paths", "Learning Paths", Icons.Default.MenuBook, "navy"),
    QuickAccessItem("collections", "Collections", Icons.Default.Folder, "sage"),
    QuickAccessItem("smart-search", "Smart Search", Icons.Default.Search, "secondary"),
    QuickAccessItem("analytics", "Analytics", Icons.Default.Analytics, "actionable"),
    QuickAccessItem("ai-assistant", "AI Assistant", Icons.Default.Chat, "primary")
)

val learningPaths = listOf(
    LearningPath("1", "React Fundamentals", "Master React basics and hooks", "Beginner", 0.75f, 120),
    LearningPath("2", "Advanced TypeScript", "Deep dive into TypeScript", "Intermediate", 0.45f, 180),
    LearningPath("3", "System Design", "Learn scalable architecture", "Advanced", 0.25f, 240)
)

val recentBookmarks = listOf(
    BookmarkItem("1", "React 18 New Features", "Comprehensive guide to React 18 updates", "Medium", "2 hours ago"),
    BookmarkItem("2", "TypeScript Best Practices", "Essential TypeScript patterns", "GitHub", "1 day ago"),
    BookmarkItem("3", "System Design Interview", "Complete system design preparation", "YouTube", "3 days ago")
)

val smartActionables = listOf(
    ActionableItem("1", "Review React 18 features", "Based on your recent bookmark", "high", "learning", 30, 95),
    ActionableItem("2", "Practice TypeScript patterns", "From your learning path", "medium", "practice", 45, 88),
    ActionableItem("3", "Create system design notes", "Organize your learning", "low", "organize", 20, 92)
)

// Utility functions
@Composable
fun getColorForType(type: String): Color {
    return when (type) {
        "primary" -> Color(0xFFE91E63)
        "secondary" -> Color(0xFFF8C8D4)
        "navy" -> Color(0xFF2C3E50)
        "sage" -> Color(0xFF7C9885)
        "actionable" -> Color(0xFF059669)
        else -> Color(0xFFE91E63)
    }
}

@Composable
fun getColorForDifficulty(difficulty: String): Color {
    return when (difficulty.lowercase()) {
        "beginner" -> Color(0xFF059669)
        "intermediate" -> Color(0xFF7C9885)
        "advanced" -> Color(0xFFE91E63)
        else -> Color(0xFFF2F0EA)
    }
}

@Composable
fun getColorForPlatform(platform: String): Color {
    return when (platform.lowercase()) {
        "medium" -> Color(0xFF00AB6C)
        "github" -> Color(0xFF24292E)
        "youtube" -> Color(0xFFFF0000)
        "twitter" -> Color(0xFF1DA1F2)
        else -> Color(0xFFF2F0EA)
    }
}

@Composable
fun getColorForPriority(priority: String): Color {
    return when (priority.lowercase()) {
        "high" -> Color(0xFFE91E63)
        "medium" -> Color(0xFF7C9885)
        "low" -> Color(0xFFF2F0EA)
        else -> Color(0xFFF2F0EA)
    }
}

@Composable
fun getColorForCategory(category: String): Color {
    return when (category.lowercase()) {
        "learning" -> Color(0xFF059669)
        "practice" -> Color(0xFF7C9885)
        "organize" -> Color(0xFF2C3E50)
        else -> Color(0xFFF2F0EA)
    }
}

// Removed - now using PlatformIconProvider
