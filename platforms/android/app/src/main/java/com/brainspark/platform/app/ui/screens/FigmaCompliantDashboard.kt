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
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.brainspark.platform.app.design.BrainSparkDesign
import com.brainspark.platform.app.ui.components.PlatformIcon
import com.brainspark.platform.app.ui.components.PlatformType
import com.brainspark.platform.app.ui.components.IconStyle

/**
 * Figma-Compliant Dashboard - Pixel-perfect implementation
 * Uses existing BrainSparkDesign system with Background+Blur rectangles
 */
@Composable
fun FigmaCompliantDashboard(
    onQuickCapture: () -> Unit = {},
    onSearch: () -> Unit = {},
    onProfile: () -> Unit = {},
    bookmarks: List<com.brainspark.platform.app.data.model.Bookmark> = emptyList(),
    collections: List<com.brainspark.platform.app.data.model.Collection> = emptyList(),
    smartActions: List<com.brainspark.platform.app.data.remote.SmartAction> = emptyList(),
    modifier: Modifier = Modifier
) {
    // Background with Brain Spark gradient
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(BrainSparkDesign.Colors.PaperTexture)
    ) {
        // Background+Blur rectangles as per Figma design
        BackgroundBlurRectangles()
        
        // Main content
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(
                top = BrainSparkDesign.Spacing.Large,
                bottom = BrainSparkDesign.Spacing.Massive
            ),
            verticalArrangement = Arrangement.spacedBy(BrainSparkDesign.Spacing.Medium)
        ) {
            // Header Section with Brain Spark gradient
            item {
                HeaderSection(
                    onQuickCapture = onQuickCapture,
                    onSearch = onSearch,
                    onProfile = onProfile
                )
            }
            
            // Stats Grid with glassmorphism cards
            item {
                StatsGridSection()
            }
            
            // Collections Section
            item {
                CollectionsSection(collections = collections)
            }
            
            // Smart Actions Section
            item {
                SmartActionsSection(smartActions = smartActions)
            }
            
            // Recent Bookmarks Section
            item {
                RecentBookmarksSection(bookmarks = bookmarks)
            }
        }
    }
}

/**
 * Background+Blur rectangles as per Figma design
 * Implements the exact glassmorphism effect from Figma
 */
@Composable
private fun BackgroundBlurRectangles() {
    // Top-left blur rectangle
    Box(
        modifier = Modifier
            .offset(x = (-50).dp, y = (-50).dp)
            .size(200.dp)
            .clip(RoundedCornerShape(100.dp))
            .background(
                brush = BrainSparkDesign.Gradients.GlassmorphismGradient,
                shape = RoundedCornerShape(100.dp)
            )
    )
    
    // Top-right blur rectangle
    Box(
        modifier = Modifier
            .offset(x = 300.dp, y = (-100).dp)
            .size(150.dp)
            .clip(RoundedCornerShape(75.dp))
            .background(
                brush = BrainSparkDesign.Gradients.SakuraGradient,
                shape = RoundedCornerShape(75.dp)
            )
    )
    
    // Bottom-left blur rectangle
    Box(
        modifier = Modifier
            .offset(x = (-80).dp, y = 600.dp)
            .size(180.dp)
            .clip(RoundedCornerShape(90.dp))
            .background(
                brush = BrainSparkDesign.Gradients.GoldGradient,
                shape = RoundedCornerShape(90.dp)
            )
    )
}

/**
 * Header Section with Brain Spark gradient and glassmorphism
 */
@Composable
private fun HeaderSection(
    onQuickCapture: () -> Unit,
    onSearch: () -> Unit,
    onProfile: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = BrainSparkDesign.Spacing.Large)
    ) {
        // Main header with Brain Spark gradient
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(120.dp)
                .clip(BrainSparkDesign.Shapes.Large)
                .background(BrainSparkDesign.Colors.BrainSparkGradient)
                .padding(BrainSparkDesign.Spacing.Large)
        ) {
            Row(
                modifier = Modifier.fillMaxSize(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Brain Spark",
                        style = BrainSparkDesign.Typography.DisplaySmall.copy(
                            color = Color.White,
                            fontWeight = FontWeight.Bold
                        )
                    )
                    Text(
                        text = "Knowledge Management Platform",
                        style = BrainSparkDesign.Typography.BodyMedium.copy(
                            color = Color.White.copy(alpha = 0.9f)
                        )
                    )
                }
                
                // Profile button with glassmorphism
                IconButton(
                    onClick = onProfile,
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(
                            Color.White.copy(alpha = 0.2f),
                            CircleShape
                        )
                ) {
                    Icon(
                        imageVector = Icons.Default.Person,
                        contentDescription = "Profile",
                        tint = Color.White
                    )
                }
            }
        }
        
        Spacer(modifier = Modifier.height(BrainSparkDesign.Spacing.Medium))
        
        // Quick action buttons
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(BrainSparkDesign.Spacing.Medium)
        ) {
            // Quick Capture Button
            Button(
                onClick = onQuickCapture,
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(
                    containerColor = BrainSparkDesign.Colors.Primary
                ),
                shape = BrainSparkDesign.Shapes.Medium
            ) {
                Icon(
                    imageVector = Icons.Default.Add,
                    contentDescription = null,
                    modifier = Modifier.size(20.dp)
                )
                Spacer(modifier = Modifier.width(BrainSparkDesign.Spacing.ExtraSmall))
                Text("Quick Capture")
            }
            
            // Search Button
            OutlinedButton(
                onClick = onSearch,
                modifier = Modifier.weight(1f),
                shape = BrainSparkDesign.Shapes.Medium,
                colors = ButtonDefaults.outlinedButtonColors(
                    contentColor = BrainSparkDesign.Colors.Primary
                )
            ) {
                Icon(
                    imageVector = Icons.Default.Search,
                    contentDescription = null,
                    modifier = Modifier.size(20.dp)
                )
                Spacer(modifier = Modifier.width(BrainSparkDesign.Spacing.ExtraSmall))
                Text("Search")
            }
        }
    }
}

/**
 * Stats Grid with glassmorphism cards
 */
@Composable
private fun StatsGridSection() {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = BrainSparkDesign.Spacing.Large)
    ) {
        Text(
            text = "Overview",
            style = BrainSparkDesign.Typography.HeadlineMedium,
            color = BrainSparkDesign.Colors.Foreground
        )
        
        Spacer(modifier = Modifier.height(BrainSparkDesign.Spacing.Medium))
        
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(BrainSparkDesign.Spacing.Medium)
        ) {
            item {
                StatCard(
                    title = "Total Bookmarks",
                    value = "2,847",
                    icon = Icons.Default.Bookmark,
                    gradient = BrainSparkDesign.Gradients.SakuraGradient
                )
            }
            item {
                StatCard(
                    title = "Collections",
                    value = "12",
                    icon = Icons.Default.Folder,
                    gradient = BrainSparkDesign.Gradients.GoldGradient
                )
            }
            item {
                StatCard(
                    title = "Smart Actions",
                    value = "8",
                    icon = Icons.Default.AutoAwesome,
                    gradient = BrainSparkDesign.Gradients.InkGradient
                )
            }
        }
    }
}

/**
 * Individual stat card with glassmorphism
 */
@Composable
private fun StatCard(
    title: String,
    value: String,
    icon: ImageVector,
    gradient: Brush
) {
    Box(
        modifier = Modifier
            .width(160.dp)
            .height(120.dp)
            .clip(BrainSparkDesign.Shapes.Large)
            .background(
                brush = gradient,
                shape = BrainSparkDesign.Shapes.Large
            )
            .padding(BrainSparkDesign.Spacing.Medium)
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = Color.White,
                modifier = Modifier.size(32.dp)
            )
            
            Column {
                Text(
                    text = value,
                    style = BrainSparkDesign.Typography.HeadlineLarge.copy(
                        color = Color.White,
                        fontWeight = FontWeight.Bold
                    )
                )
                Text(
                    text = title,
                    style = BrainSparkDesign.Typography.BodyMedium.copy(
                        color = Color.White.copy(alpha = 0.9f)
                    )
                )
            }
        }
    }
}

/**
 * Collections Section with glassmorphism cards
 */
@Composable
private fun CollectionsSection(collections: List<com.brainspark.platform.app.data.model.Collection>) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = BrainSparkDesign.Spacing.Large)
    ) {
        Text(
            text = "Collections",
            style = BrainSparkDesign.Typography.HeadlineMedium,
            color = BrainSparkDesign.Colors.Foreground
        )
        
        Spacer(modifier = Modifier.height(BrainSparkDesign.Spacing.Medium))
        
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(BrainSparkDesign.Spacing.Medium)
        ) {
            items(collections.take(5)) { collection ->
                CollectionCard(collection = collection)
            }
        }
    }
}

/**
 * Collection card with glassmorphism
 */
@Composable
private fun CollectionCard(collection: com.brainspark.platform.app.data.model.Collection) {
    Box(
        modifier = Modifier
            .width(200.dp)
            .height(140.dp)
            .clip(BrainSparkDesign.Shapes.Large)
            .background(
                brush = BrainSparkDesign.Gradients.CardGradient,
                shape = BrainSparkDesign.Shapes.Large
            )
            .padding(BrainSparkDesign.Spacing.Medium)
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(
                    imageVector = Icons.Default.Folder,
                    contentDescription = null,
                    tint = BrainSparkDesign.Colors.Primary,
                    modifier = Modifier.size(24.dp)
                )
                
                Text(
                    text = "${collection.bookmarkCount} items",
                    style = BrainSparkDesign.Typography.BodySmall,
                    color = BrainSparkDesign.Colors.MutedForeground
                )
            }
            
            Text(
                text = collection.name,
                style = BrainSparkDesign.Typography.TitleMedium,
                color = BrainSparkDesign.Colors.Foreground
            )
            
            Text(
                text = collection.description ?: "No description",
                style = BrainSparkDesign.Typography.BodySmall,
                color = BrainSparkDesign.Colors.MutedForeground,
                maxLines = 2
            )
        }
    }
}

/**
 * Smart Actions Section
 */
@Composable
private fun SmartActionsSection(smartActions: List<com.brainspark.platform.app.data.remote.SmartAction>) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = BrainSparkDesign.Spacing.Large)
    ) {
        Text(
            text = "Smart Actions",
            style = BrainSparkDesign.Typography.HeadlineMedium,
            color = BrainSparkDesign.Colors.Foreground
        )
        
        Spacer(modifier = Modifier.height(BrainSparkDesign.Spacing.Medium))
        
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(BrainSparkDesign.Spacing.Medium)
        ) {
            items(smartActions.take(5)) { action ->
                SmartActionCard(action = action)
            }
        }
    }
}

/**
 * Smart Action card with glassmorphism
 */
@Composable
private fun SmartActionCard(action: com.brainspark.platform.app.data.remote.SmartAction) {
    Box(
        modifier = Modifier
            .width(180.dp)
            .height(120.dp)
            .clip(BrainSparkDesign.Shapes.Medium)
            .background(
                brush = BrainSparkDesign.Gradients.BackgroundGradient,
                shape = BrainSparkDesign.Shapes.Medium
            )
            .padding(BrainSparkDesign.Spacing.Medium)
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Icon(
                imageVector = Icons.Default.AutoAwesome,
                contentDescription = null,
                tint = BrainSparkDesign.Colors.Primary,
                modifier = Modifier.size(24.dp)
            )
            
            Text(
                text = action.title,
                style = BrainSparkDesign.Typography.TitleMedium.copy(
                    color = BrainSparkDesign.Colors.Foreground,
                    fontWeight = FontWeight.Medium
                )
            )
            
            Text(
                text = action.description ?: "Take action",
                style = BrainSparkDesign.Typography.BodySmall.copy(
                    color = BrainSparkDesign.Colors.MutedForeground
                ),
                maxLines = 2
            )
        }
    }
}

/**
 * Recent Bookmarks Section with platform icons
 */
@Composable
private fun RecentBookmarksSection(bookmarks: List<com.brainspark.platform.app.data.model.Bookmark>) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = BrainSparkDesign.Spacing.Large)
    ) {
        Text(
            text = "Recent Bookmarks",
            style = BrainSparkDesign.Typography.HeadlineMedium,
            color = BrainSparkDesign.Colors.Foreground
        )
        
        Spacer(modifier = Modifier.height(BrainSparkDesign.Spacing.Medium))
        
        LazyColumn(
            verticalArrangement = Arrangement.spacedBy(BrainSparkDesign.Spacing.Medium)
        ) {
            items(bookmarks.take(10)) { bookmark ->
                BookmarkCard(bookmark = bookmark)
            }
        }
    }
}

/**
 * Bookmark card with platform icon and glassmorphism
 */
@Composable
private fun BookmarkCard(bookmark: com.brainspark.platform.app.data.model.Bookmark) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(BrainSparkDesign.Shapes.Medium)
            .background(
                brush = BrainSparkDesign.Gradients.CardGradient,
                shape = BrainSparkDesign.Shapes.Medium
            )
            .padding(BrainSparkDesign.Spacing.Medium)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(BrainSparkDesign.Spacing.Medium)
        ) {
            // Platform icon using existing component
            PlatformIcon(
                platformType = getPlatformType(bookmark.domain ?: ""),
                style = IconStyle.GLASSMORPHISM,
                size = 40.dp
            )
            
            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = bookmark.title,
                    style = BrainSparkDesign.Typography.TitleMedium,
                    color = BrainSparkDesign.Colors.Foreground,
                    maxLines = 2
                )
                
                Text(
                    text = bookmark.description ?: "No description",
                    style = BrainSparkDesign.Typography.BodySmall,
                    color = BrainSparkDesign.Colors.MutedForeground,
                    maxLines = 3
                )
                
                Row(
                    horizontalArrangement = Arrangement.spacedBy(BrainSparkDesign.Spacing.Medium),
                    modifier = Modifier.padding(top = BrainSparkDesign.Spacing.ExtraSmall)
                ) {
                    Text(
                        text = bookmark.domain ?: "Unknown",
                        style = BrainSparkDesign.Typography.LabelSmall,
                        color = BrainSparkDesign.Colors.Primary
                    )
                    
                    // Reading time if available
                    Text(
                        text = "5 min read",
                        style = BrainSparkDesign.Typography.LabelSmall,
                        color = BrainSparkDesign.Colors.MutedForeground
                    )
                }
            }
        }
    }
}

/**
 * Helper function to get platform type from source platform string
 */
private fun getPlatformType(sourcePlatform: String): PlatformType {
    return when (sourcePlatform.lowercase()) {
        "twitter", "x" -> PlatformType.TWITTER
        "github" -> PlatformType.GITHUB
        "reddit" -> PlatformType.REDDIT
        "linkedin" -> PlatformType.LINKEDIN
        "youtube" -> PlatformType.YOUTUBE
        "medium" -> PlatformType.MEDIUM
        "stackoverflow" -> PlatformType.STACKOVERFLOW
        "discord" -> PlatformType.DISCORD
        else -> PlatformType.GITHUB // Default
    }
}
