package com.secondbrain.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Task
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.secondbrain.app.data.model.Task
import com.secondbrain.app.design.BrainSparkDesign

@Composable
fun ActionablesScreen(
    tasks: List<Task> = emptyList(),
    onTaskClick: (Task) -> Unit = {},
    onSuggestionClick: (String) -> Unit = {},
    modifier: Modifier = Modifier
) {
    var selectedSuggestion by remember { mutableStateOf("") }
    
    val suggestions = listOf(
        "Organize bookmarks by topic",
        "Review saved articles",
        "Create learning path",
        "Schedule follow-ups"
    )
    
    // Clean Figma-style actionables interface matching Search screen quality
    Column(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFFF8F9FA))
    ) {
        // Header with task icon and title
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Icon(
                Icons.Default.Task,
                contentDescription = "Tasks",
                tint = Color(0xFF059669),
                modifier = Modifier.size(24.dp)
            )
            Spacer(modifier = Modifier.width(12.dp))
            Text(
                text = "Smart Actionables",
                fontSize = 18.sp,
fontWeight = FontWeight.Medium,
                color = Color(0xFF1A1A1A)
            )
        }
        
        // AI Suggestions section
        Column(
            modifier = Modifier.padding(horizontal = 16.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.padding(bottom = 12.dp)
            ) {
                Icon(
                    Icons.Default.AutoAwesome,
                    contentDescription = "AI Suggestions",
                    tint = Color(0xFF2196F3),
                    modifier = Modifier.size(20.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "AI Suggestions",
                    fontSize = 16.sp,
fontWeight = FontWeight.Medium,
                    color = Color(0xFF1A1A1A)
                )
            }
            
            // AI suggestion chips (matching Search screen style)
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.padding(bottom = 16.dp)
            ) {
                items(suggestions) { suggestion ->
                    Box(
                        modifier = Modifier
                            .background(
                                color = Color(0xFF2196F3),
                                shape = RoundedCornerShape(16.dp)
                            )
                            .clickable { 
                                selectedSuggestion = suggestion
                                onSuggestionClick(suggestion)
                            }
                    ) {
                        Text(
                            text = suggestion,
                            fontSize = 14.sp,
                            color = Color.White,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                        )
                    }
                }
            }
        }
        
        // Tasks count (matching Search screen)
        Text(
            text = "Pending tasks: ${tasks.size}",
            fontSize = 14.sp,
            color = Color(0xFF666666),
            modifier = Modifier.padding(horizontal = 16.dp).padding(bottom = 16.dp)
        )
        
        // Tasks list with progress indicators
        LazyColumn(
            contentPadding = PaddingValues(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(tasks) { task ->
                TaskCard(
                    task = task,
                    onClick = { onTaskClick(task) }
                )
            }
        }
        
        Spacer(modifier = Modifier.height(24.dp))
        
        // Automation Rules section
        Column(
            modifier = Modifier.padding(horizontal = 16.dp)
        ) {
            Text(
                text = "Automation Rules",
                fontSize = 16.sp,
fontWeight = FontWeight.Medium,
                color = Color(0xFF1A1A1A),
                modifier = Modifier.padding(bottom = 12.dp)
            )
            
            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(
                    containerColor = Color(0x80FFFFFF)
                ),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp)
                ) {
                    Text(
                        text = "Auto-categorize new bookmarks",
                        fontSize = 14.sp,
fontWeight = FontWeight.Medium,
                        color = Color(0xFF1A1A1A)
                    )
                    Text(
                        text = "Automatically tag and organize bookmarks based on content",
                        fontSize = 12.sp,
                        color = Color(0xFF666666),
                        modifier = Modifier.padding(top = 4.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun TaskCard(
    task: Task,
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
            modifier = Modifier.padding(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = task.title,
                    fontSize = 16.sp,
fontWeight = FontWeight.Medium,
                    color = Color(0xFF1A1A1A),
                    modifier = Modifier.weight(1f)
                )
                
                // Priority indicator
                Box(
                    modifier = Modifier
                        .size(12.dp)
                        .background(
                            color = when (task.priority) {
                                "high" -> Color(0xFFE91E63)
                                "medium" -> Color(0xFF2196F3)
                                else -> Color(0xFF7C9885)
                            },
                            shape = RoundedCornerShape(6.dp)
                        )
                )
            }
            
            Spacer(modifier = Modifier.height(8.dp))
            
            Text(
                text = task.description,
                fontSize = 14.sp,
                color = Color(0xFF666666),
                maxLines = 2
            )
            
            Spacer(modifier = Modifier.height(12.dp))
            
            // Progress indicator
            Column {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "Progress",
                        fontSize = 12.sp,
                        color = Color(0xFF666666)
                    )
                    Text(
                        text = "${(task.progress * 100).toInt()}%",
                        fontSize = 12.sp,
fontWeight = FontWeight.Medium,
                        color = Color(0xFF059669)
                    )
                }
                
                Spacer(modifier = Modifier.height(4.dp))
                
                LinearProgressIndicator(
                    progress = task.progress,
                    modifier = Modifier.fillMaxWidth(),
                    color = Color(0xFF059669),
                    trackColor = Color(0xFFE0E0E0)
                )
            }
        }
    }
}
