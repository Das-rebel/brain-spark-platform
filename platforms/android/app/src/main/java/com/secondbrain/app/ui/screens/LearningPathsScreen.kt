package com.secondbrain.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.secondbrain.app.data.model.LearningPath
import com.secondbrain.app.design.BrainSparkDesign

@Composable
fun LearningPathsScreen(
    learningPaths: List<LearningPath> = emptyList(),
    onPathClick: (LearningPath) -> Unit = {},
    onCategoryChanged: (String) -> Unit = {},
    modifier: Modifier = Modifier
) {
    var selectedCategory by remember { mutableStateOf("Active") }
    
    val categories = listOf("Active", "Recommended", "Completed", "Bookmarked", "AI Suggested")
    
    // Clean Figma-style learning paths interface matching Search screen quality
    Column(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFFF8F9FA))
    ) {
        // Header with learning icon and title
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Icon(
                Icons.Default.School,
                contentDescription = "Learning",
                tint = Color(0xFF7C9885),
                modifier = Modifier.size(24.dp)
            )
            Spacer(modifier = Modifier.width(12.dp))
            Text(
                text = "Learning Paths",
                fontSize = 18.sp,
                fontWeight = FontWeight.SemiBold,
                color = Color(0xFF1A1A1A)
            )
        }
        
        // Category chips - horizontal scrollable (matching Search screen)
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(horizontal = 16.dp),
            modifier = Modifier.padding(bottom = 16.dp)
        ) {
            items(categories) { category ->
                val isSelected = category == selectedCategory
                Box(
                    modifier = Modifier
                        .background(
                            color = if (isSelected) Color(0xFF7C9885) else Color.Transparent,
                            shape = RoundedCornerShape(20.dp)
                        )
                        .clickable { 
                            selectedCategory = category
                            onCategoryChanged(category)
                        }
                        .padding(horizontal = 16.dp, vertical = 8.dp)
                ) {
                    Text(
                        text = category,
                        fontSize = 14.sp,
                        fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Normal,
                        color = if (isSelected) Color.White else Color(0xFF666666)
                    )
                }
            }
        }
        
        // Results count (matching Search screen)
        Text(
            text = "Active paths: ${learningPaths.size}",
            fontSize = 14.sp,
            color = Color(0xFF666666),
            modifier = Modifier.padding(horizontal = 16.dp).padding(bottom = 16.dp)
        )
        
        // Learning paths list with milestone visuals
        LazyColumn(
            contentPadding = PaddingValues(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            items(learningPaths) { path ->
                LearningPathCard(
                    learningPath = path,
                    onClick = { onPathClick(path) }
                )
            }
        }
    }
}

@Composable
private fun LearningPathCard(
    learningPath: LearningPath,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier
            .fillMaxWidth()
            .clickable { onClick() },
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color(0x80FFFFFF)
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
    ) {
        Column(
            modifier = Modifier.padding(20.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = learningPath.title,
                    fontSize = 16.sp,
fontWeight = FontWeight.Medium,
                    color = Color(0xFF1A1A1A),
                    modifier = Modifier.weight(1f)
                )
                
                // Trending indicator for popular paths
                if (learningPath.isTrending) {
                    Icon(
                        Icons.Default.TrendingUp,
                        contentDescription = "Trending",
                        tint = Color(0xFFE91E63),
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
            
            Spacer(modifier = Modifier.height(8.dp))
            
            Text(
                text = learningPath.description,
                fontSize = 14.sp,
                color = Color(0xFF666666),
                maxLines = 2
            )
            
            Spacer(modifier = Modifier.height(16.dp))
            
            // Milestone progress visualization
            Column {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Progress",
                        fontSize = 12.sp,
                        color = Color(0xFF666666)
                    )
                    Text(
                        text = "${learningPath.completedMilestones}/${learningPath.totalMilestones} milestones",
                        fontSize = 12.sp,
fontWeight = FontWeight.Medium,
                        color = Color(0xFF7C9885)
                    )
                }
                
                Spacer(modifier = Modifier.height(12.dp))
                
                // Milestone circles
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    repeat(learningPath.totalMilestones.coerceAtMost(8)) { index ->
                        val isCompleted = index < learningPath.completedMilestones
                        val isCurrent = index == learningPath.completedMilestones
                        
                        Box(
                            modifier = Modifier
                                .size(if (isCurrent) 16.dp else 12.dp)
                                .background(
                                    color = when {
                                        isCompleted -> Color(0xFF059669)
                                        isCurrent -> Color(0xFFE91E63)
                                        else -> Color(0xFFE0E0E0)
                                    },
                                    shape = CircleShape
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            if (isCurrent) {
                                Box(
                                    modifier = Modifier
                                        .size(6.dp)
                                        .background(
                                            color = Color.White,
                                            shape = CircleShape
                                        )
                                )
                            }
                        }
                    }
                    
                    if (learningPath.totalMilestones > 8) {
                        Text(
                            text = "+${learningPath.totalMilestones - 8}",
                            fontSize = 12.sp,
                            color = Color(0xFF666666)
                        )
                    }
                }
            }
            
            Spacer(modifier = Modifier.height(16.dp))
            
            // Tags and difficulty
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Tags
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    items(learningPath.tags.take(2)) { tag ->
                        Box(
                            modifier = Modifier
                                .background(
                                    color = Color(0xFFF8C8D4),
                                    shape = RoundedCornerShape(12.dp)
                                )
                                .padding(horizontal = 10.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = tag,
                                fontSize = 12.sp,
                                color = Color(0xFF1A1A1A)
                            )
                        }
                    }
                }
                
                // Difficulty indicator
                Box(
                    modifier = Modifier
                        .background(
                            color = when (learningPath.difficulty) {
                                "Beginner" -> Color(0xFF059669)
                                "Intermediate" -> Color(0xFF2196F3)
                                "Advanced" -> Color(0xFFE91E63)
                                else -> Color(0xFF7C9885)
                            },
                            shape = RoundedCornerShape(8.dp)
                        )
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = learningPath.difficulty,
                        fontSize = 12.sp,
fontWeight = FontWeight.Medium,
                        color = Color.White
                    )
                }
            }
        }
    }
}
