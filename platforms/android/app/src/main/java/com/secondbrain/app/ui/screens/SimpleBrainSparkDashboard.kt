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
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier.fillMaxSize()
    ) {
        // Brain Spark Header
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(80.dp)
                .background(
                    brush = androidx.compose.ui.graphics.Brush.linearGradient(
                        colors = listOf(
                            Color(0xFFE91E63), // Primary pink
                            Color(0xFFF8C8D4), // Secondary pink
                            Color(0xFF2C3E50)  // Navy dark
                        )
                    )
                )
        ) {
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
                
                // Quick actions
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    FloatingActionButton(
                        onClick = onQuickCapture,
                        modifier = Modifier.size(48.dp),
                        containerColor = Color.White.copy(alpha = 0.2f),
                        contentColor = Color.White
                    ) {
                        Icon(
                            imageVector = Icons.Default.Add,
                            contentDescription = "Quick Capture",
                            modifier = Modifier.size(24.dp)
                        )
                    }
                    
                    IconButton(
                        onClick = onSearch,
                        modifier = Modifier
                            .size(40.dp)
                            .background(
                                color = Color.White.copy(alpha = 0.1f),
                                shape = androidx.compose.foundation.shape.CircleShape
                            )
                    ) {
                        Icon(
                            imageVector = Icons.Default.Search,
                            contentDescription = "Search",
                            tint = Color.White,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                    
                    IconButton(
                        onClick = onProfile,
                        modifier = Modifier
                            .size(40.dp)
                            .background(
                                color = Color.White.copy(alpha = 0.1f),
                                shape = androidx.compose.foundation.shape.CircleShape
                            )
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
        
        // Main dashboard content
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(24.dp)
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
                
                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(recentBookmarks) { bookmark ->
                        BookmarkCard(bookmark = bookmark)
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
                
                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(smartActionables) { actionable ->
                        ActionableCard(actionable = actionable)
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
            .width(120.dp)
            .height(100.dp),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color(0xFFFFFDF7)
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 4.dp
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
        modifier = modifier.width(200.dp),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color(0xFFFFFDF7)
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 4.dp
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
                color = Color(0xFFE91E63),
                trackColor = Color(0xFFF2F0EA)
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
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color(0xFFFFFDF7)
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 4.dp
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
                Text(
                    text = getPlatformIcon(bookmark.platform),
                    fontSize = 16.sp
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
fun ActionableCard(
    actionable: ActionableItem,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color(0xFFFFFDF7)
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 4.dp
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

fun getPlatformIcon(platform: String): String {
    return when (platform.lowercase()) {
        "medium" -> "📝"
        "github" -> "⚡"
        "youtube" -> "📺"
        "twitter" -> "🐦"
        else -> "🔗"
    }
}
