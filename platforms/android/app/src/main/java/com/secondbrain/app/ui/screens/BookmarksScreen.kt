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
import com.secondbrain.app.data.model.Bookmark

/**
 * Clean Bookmark Manager Screen - Figma Perfect
 * Features: Clean list layout, category filtering, search functionality
 */
@Composable
fun BookmarksScreen(
    bookmarks: List<Bookmark> = emptyList(),
    onBookmarkClick: (Bookmark) -> Unit = {},
    modifier: Modifier = Modifier
) {
    var selectedFilter by remember { mutableStateOf("All") }
    val filters = listOf("All", "Recent", "Favorites", "Web", "Articles", "Videos")
    
    // Filter bookmarks based on selected filter
    val filteredBookmarks = when (selectedFilter) {
        "All" -> bookmarks
        "Recent" -> bookmarks.take(10)
        "Favorites" -> bookmarks.filter { it.tags.contains("favorite") }
        "Web" -> bookmarks.filter { it.computedDomain.contains("github") || it.computedDomain.contains("medium") }
        "Articles" -> bookmarks.filter { it.computedDomain.contains("medium") }
        "Videos" -> bookmarks.filter { it.computedDomain.contains("youtube") }
        else -> bookmarks
    }

    Column(
        modifier = modifier
            .fillMaxSize()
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
        // Header - Enhanced Glassmorphism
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
                    .padding(horizontal = 20.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Title Section
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .background(
                                color = Color.White.copy(alpha = 0.25f),
                                shape = RoundedCornerShape(14.dp)
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.BookmarkBorder,
                            contentDescription = "Bookmarks",
                            tint = Color.White,
                            modifier = Modifier.size(24.dp)
                        )
                    }
                    
                    Column {
                        Text(
                            text = "Bookmarks",
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                        Text(
                            text = "${filteredBookmarks.size} items",
                            fontSize = 14.sp,
                            color = Color.White.copy(alpha = 0.8f)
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
                        onClick = { /* TODO: Implement search */ },
                        modifier = Modifier.size(44.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Search,
                            contentDescription = "Search Bookmarks",
                            tint = Color.White,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }
            }
        }
        
        // Filter Chips - Clean Design
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(horizontal = 20.dp, vertical = 16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            items(filters) { filter ->
                FilterChip(
                    onClick = { selectedFilter = filter },
                    label = { 
                        Text(
                            text = filter,
                            fontSize = 14.sp,
                            fontWeight = if (filter == selectedFilter) FontWeight.SemiBold else FontWeight.Normal
                        )
                    },
                    selected = filter == selectedFilter,
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = Color(0xFFE91E63), // Brain Spark primary
                        selectedLabelColor = Color.White,
                        containerColor = Color.White,
                        labelColor = Color(0xFF6B645C) // Brain Spark text secondary
                    ),
                    border = FilterChipDefaults.filterChipBorder(
                        enabled = true,
                        selected = filter == selectedFilter,
                        borderColor = if (filter == selectedFilter) Color.Transparent else Color(0xFFE0E0E0)
                    )
                )
            }
        }
        
        // Bookmarks List - Clean Layout
        LazyColumn(
            contentPadding = PaddingValues(horizontal = 20.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            items(filteredBookmarks) { bookmark ->
                BookmarkCard(
                    bookmark = bookmark,
                    onClick = { onBookmarkClick(bookmark) }
                )
            }
            
            // Empty state
            if (filteredBookmarks.isEmpty()) {
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 60.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(16.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.BookmarkBorder,
                                contentDescription = null,
                                tint = Color(0xFFCCCCCC),
                                modifier = Modifier.size(64.dp)
                            )
                            Text(
                                text = "No bookmarks found",
                                fontSize = 18.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFF666666)
                            )
                            Text(
                                text = "Try a different filter or add some bookmarks",
                                fontSize = 14.sp,
                                color = Color(0xFF999999)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun BookmarkCard(
    bookmark: Bookmark,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier
            .fillMaxWidth()
            .clickable { onClick() },
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color.White
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 6.dp
        )
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(20.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Platform Icon
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .background(
                        color = getPlatformColor(bookmark.computedDomain),
                        shape = RoundedCornerShape(12.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = getPlatformIcon(bookmark.computedDomain),
                    contentDescription = bookmark.computedDomain,
                    tint = Color.White,
                    modifier = Modifier.size(24.dp)
                )
            }
            
            Spacer(modifier = Modifier.width(16.dp))
            
            // Content
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text(
                    text = bookmark.title,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF1A1A1A),
                    maxLines = 2
                )
                
                Text(
                    text = bookmark.description ?: "No description available",
                    fontSize = 14.sp,
                    color = Color(0xFF666666),
                    maxLines = 2
                )
                
                // Tags
                if (bookmark.tags.isNotEmpty()) {
                    LazyRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier.padding(top = 8.dp)
                    ) {
                        items(bookmark.tags.take(3)) { tag ->
                            Box(
                                modifier = Modifier
                                    .background(
                                        color = Color(0xFFF8C8D4), // Light pink matching theme
                                        shape = RoundedCornerShape(8.dp)
                                    )
                                    .padding(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Text(
                                    text = tag,
                                    fontSize = 12.sp,
                                    color = Color(0xFF1A1A1A),
                                    fontWeight = FontWeight.Medium
                                )
                            }
                        }
                    }
                }
                
                // Date and Domain
                Row(
                    modifier = Modifier.padding(top = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Text(
                        text = bookmark.computedDomain,
                        fontSize = 12.sp,
                        color = Color(0xFF999999)
                    )
                    Text(
                        text = "2 days ago", // TODO: Use real date
                        fontSize = 12.sp,
                        color = Color(0xFF999999)
                    )
                }
            }
            
            // Action Button
            IconButton(
                onClick = { /* TODO: Implement bookmark actions */ }
            ) {
                Icon(
                    imageVector = Icons.Default.MoreVert,
                    contentDescription = "More actions",
                    tint = Color(0xFF999999)
                )
            }
        }
    }
}

// Platform-specific styling
@Composable
private fun getPlatformColor(domain: String): Color {
    return when {
        domain.contains("github") -> Color(0xFF24292E)
        domain.contains("medium") -> Color(0xFF00AB6C)
        domain.contains("youtube") -> Color(0xFFFF0000)
        domain.contains("twitter") -> Color(0xFF1DA1F2)
        domain.contains("reddit") -> Color(0xFFFF4500)
        else -> Color(0xFFE91E63) // Default to theme pink
    }
}

@Composable
private fun getPlatformIcon(domain: String): androidx.compose.ui.graphics.vector.ImageVector {
    return when {
        domain.contains("github") -> Icons.Default.Code
        domain.contains("medium") -> Icons.Default.Article
        domain.contains("youtube") -> Icons.Default.PlayArrow
        domain.contains("twitter") -> Icons.Default.Share
        domain.contains("reddit") -> Icons.Default.Forum
        else -> Icons.Default.Bookmark
    }
}