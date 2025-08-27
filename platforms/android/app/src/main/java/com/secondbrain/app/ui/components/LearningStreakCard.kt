package com.secondbrain.app.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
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
 * Learning Streak Card Component
 * Displays user's current learning streak with Japanese stationery aesthetic
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LearningStreakCard(
    currentStreak: Int,
    longestStreak: Int = 0,
    isActive: Boolean = true,
    modifier: Modifier = Modifier
) {
    // Animation for fire emoji bounce
    val infiniteTransition = rememberInfiniteTransition(label = "streak_animation")
    val bounceScale by infiniteTransition.animateFloat(
        initialValue = 1f,
        targetValue = 1.15f,
        animationSpec = infiniteRepeatable(
            animation = tween(1000, easing = EaseInOutSine),
            repeatMode = RepeatMode.Reverse
        ),
        label = "bounce_scale"
    )

    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 8.dp),
        colors = CardDefaults.cardColors(
            containerColor = Color.Transparent
        )
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    brush = Brush.verticalGradient(
                        colors = listOf(
                            BrainSparkTheme.colors.pink.copy(alpha = 0.1f),
                            BrainSparkTheme.colors.pink.copy(alpha = 0.05f)
                        )
                    ),
                    shape = RoundedCornerShape(16.dp)
                )
                .padding(20.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                // Fire emoji with animation
                Text(
                    text = if (isActive) "🔥" else "⭐",
                    fontSize = (28 * if (isActive) bounceScale else 1f).sp,
                    modifier = Modifier.padding(4.dp)
                )
                
                Column(
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    // Current streak number
                    Text(
                        text = currentStreak.toString(),
                        style = BrainSparkTheme.typography.headline1.copy(
                            fontSize = 32.sp,
                            fontWeight = FontWeight.Bold,
                            color = BrainSparkTheme.colors.navy
                        )
                    )
                    
                    // Label
                    Text(
                        text = "Learning Streak",
                        style = BrainSparkTheme.typography.body2.copy(
                            color = BrainSparkTheme.colors.onSurfaceVariant,
                            fontSize = 12.sp
                        )
                    )
                    
                    // Best streak if different
                    if (longestStreak > currentStreak) {
                        Text(
                            text = "Best: $longestStreak days",
                            style = BrainSparkTheme.typography.caption.copy(
                                color = BrainSparkTheme.colors.onSurfaceVariant.copy(alpha = 0.7f),
                                fontSize = 10.sp
                            )
                        )
                    }
                }
            }
            
            // Status indicator
            Row(
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(top = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .clip(RoundedCornerShape(4.dp))
                        .background(
                            if (isActive) BrainSparkTheme.colors.success 
                            else BrainSparkTheme.colors.warning
                        )
                )
                
                Text(
                    text = if (isActive) "Active today" else "Add content to continue",
                    style = BrainSparkTheme.typography.caption.copy(
                        color = BrainSparkTheme.colors.onSurfaceVariant,
                        fontSize = 10.sp
                    )
                )
            }
        }
    }
}

/**
 * Loading state for Learning Streak Card
 */
@Composable
fun LearningStreakCardLoading(
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 8.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(20.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                // Placeholder for emoji
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(RoundedCornerShape(18.dp))
                        .background(Color.Gray.copy(alpha = 0.3f))
                )
                
                Column(
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    // Placeholder for number
                    Box(
                        modifier = Modifier
                            .width(48.dp)
                            .height(32.dp)
                            .clip(RoundedCornerShape(4.dp))
                            .background(Color.Gray.copy(alpha = 0.3f))
                    )
                    
                    // Placeholder for label
                    Box(
                        modifier = Modifier
                            .width(80.dp)
                            .height(16.dp)
                            .clip(RoundedCornerShape(4.dp))
                            .background(Color.Gray.copy(alpha = 0.3f))
                    )
                }
            }
        }
    }
}
