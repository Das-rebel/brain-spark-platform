package com.secondbrain.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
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

@Composable
fun ActionablesScreenSimple(
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFFF8F9FA))
    ) {
        // Actionables Header
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .height(64.dp),
            shape = RoundedCornerShape(0.dp),
            colors = CardDefaults.cardColors(
                containerColor = Color.White
            ),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 16.dp)
            ) {
                Icon(
                    Icons.Default.Assignment,
                    contentDescription = "Actionables",
                    tint = Color(0xFF666666),
                    modifier = Modifier.size(24.dp)
                )
                Spacer(modifier = Modifier.width(12.dp))
                Text(
                    text = "Actionables",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF1A1A1A)
                )
            }
        }
        
        LazyColumn(
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Today's Tasks
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = Color.White
                    ),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp)
                    ) {
                        Text(
                            text = "Today's Tasks",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF1A1A1A)
                        )
                        
                        Spacer(modifier = Modifier.height(12.dp))
                        
                        ActionableItem(
                            title = "Review React 18 Features",
                            description = "Based on your recent bookmark",
                            priority = "High",
                            estimatedTime = "30 min"
                        )
                        
                        Spacer(modifier = Modifier.height(8.dp))
                        
                        ActionableItem(
                            title = "Complete TypeScript Tutorial",
                            description = "Part of your learning path",
                            priority = "Medium",
                            estimatedTime = "45 min"
                        )
                        
                        Spacer(modifier = Modifier.height(8.dp))
                        
                        ActionableItem(
                            title = "Organize Research Notes",
                            description = "Clean up saved articles",
                            priority = "Low",
                            estimatedTime = "20 min"
                        )
                    }
                }
            }
            
            // Upcoming
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = Color.White
                    ),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp)
                    ) {
                        Text(
                            text = "Upcoming",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF1A1A1A)
                        )
                        
                        Spacer(modifier = Modifier.height(12.dp))
                        
                        ActionableItem(
                            title = "System Design Study",
                            description = "Prepare for interviews",
                            priority = "Medium",
                            estimatedTime = "2 hours"
                        )
                        
                        Spacer(modifier = Modifier.height(8.dp))
                        
                        ActionableItem(
                            title = "JavaScript Practice",
                            description = "Algorithm problems",
                            priority = "Medium",
                            estimatedTime = "1 hour"
                        )
                    }
                }
            }
            
            // Completed
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = Color.White
                    ),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp)
                    ) {
                        Text(
                            text = "Recently Completed",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF1A1A1A)
                        )
                        
                        Spacer(modifier = Modifier.height(12.dp))
                        
                        CompletedActionableItem(
                            title = "Read Clean Code Article",
                            description = "Software engineering principles",
                            completedTime = "Yesterday"
                        )
                        
                        Spacer(modifier = Modifier.height(8.dp))
                        
                        CompletedActionableItem(
                            title = "Watch React Conference Talk",
                            description = "New features in React 19",
                            completedTime = "2 days ago"
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun ActionableItem(
    title: String,
    description: String,
    priority: String,
    estimatedTime: String
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Priority indicator
        Box(
            modifier = Modifier
                .size(8.dp)
                .background(
                    color = when (priority) {
                        "High" -> Color(0xFFE91E63)
                        "Medium" -> Color(0xFF7C9885)
                        "Low" -> Color(0xFFF2F0EA)
                        else -> Color(0xFFF2F0EA)
                    },
                    shape = RoundedCornerShape(4.dp)
                )
        )
        
        Spacer(modifier = Modifier.width(12.dp))
        
        Column(
            modifier = Modifier.weight(1f)
        ) {
            Text(
                text = title,
                fontSize = 16.sp,
                fontWeight = FontWeight.Medium,
                color = Color(0xFF1A1A1A)
            )
            
            Text(
                text = description,
                fontSize = 14.sp,
                color = Color(0xFF666666)
            )
            
            Spacer(modifier = Modifier.height(4.dp))
            
            Row {
                Card(
                    colors = CardDefaults.cardColors(
                        containerColor = Color(0xFFF8C8D4)
                    ),
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Text(
                        text = priority,
                        fontSize = 10.sp,
                        color = Color(0xFF1A1A1A),
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
                
                Spacer(modifier = Modifier.width(8.dp))
                
                Text(
                    text = estimatedTime,
                    fontSize = 12.sp,
                    color = Color(0xFF666666)
                )
            }
        }
        
        IconButton(onClick = { /* Mark as done */ }) {
            Icon(
                Icons.Default.CheckCircle,
                contentDescription = "Mark as done",
                tint = Color(0xFF059669)
            )
        }
    }
}

@Composable
private fun CompletedActionableItem(
    title: String,
    description: String,
    completedTime: String
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            Icons.Default.CheckCircle,
            contentDescription = "Completed",
            tint = Color(0xFF059669),
            modifier = Modifier.size(16.dp)
        )
        
        Spacer(modifier = Modifier.width(12.dp))
        
        Column(
            modifier = Modifier.weight(1f)
        ) {
            Text(
                text = title,
                fontSize = 16.sp,
                fontWeight = FontWeight.Medium,
                color = Color(0xFF666666)
            )
            
            Text(
                text = description,
                fontSize = 14.sp,
                color = Color(0xFF999999)
            )
        }
        
        Text(
            text = completedTime,
            fontSize = 12.sp,
            color = Color(0xFF666666)
        )
    }
}