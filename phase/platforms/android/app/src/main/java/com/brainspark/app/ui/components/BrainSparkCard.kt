package com.brainspark.app.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.brainspark.app.design.BrainSparkTokens

/**
 * BrainSparkCard - A reusable card component with Japanese stationery aesthetics
 * and modern Brain Spark branding
 */
@Composable
fun BrainSparkCard(
    title: String,
    description: String? = null,
    icon: String? = null,
    gradient: BrainSparkGradient = BrainSparkGradient.PRIMARY,
    onClick: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    var isPressed by remember { mutableStateOf(false) }
    
    val animatedScale by animateFloatAsState(
        targetValue = if (isPressed) 0.98f else 1f,
        animationSpec = tween(durationMillis = 100),
        label = "scale"
    )
    
    val animatedElevation by animateFloatAsState(
        targetValue = if (isPressed) 2f else 4f,
        animationSpec = tween(durationMillis = 100),
        label = "elevation"
    )
    
    Card(
        modifier = modifier
            .scale(
                scaleX = animatedScale,
                scaleY = animatedScale
            )
            .shadow(
                elevation = animatedElevation.dp,
                shape = BrainSparkTokens.BorderRadius.Md,
                spotColor = BrainSparkTokens.Colors.Japanese.Ink.copy(alpha = 0.15f)
            )
            .clickable(enabled = onClick != null) {
                onClick?.invoke()
            }
            .then(
                if (onClick != null) {
                    Modifier.clickable {
                        isPressed = true
                        onClick.invoke()
                        isPressed = false
                    }
                } else Modifier
            ),
        shape = BrainSparkTokens.BorderRadius.Md,
        colors = CardDefaults.cardColors(
            containerColor = Color.Transparent
        ),
        elevation = CardDefaults.cardElevation(
            defaultElevation = 0.dp // Using custom shadow instead
        )
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    brush = gradient.getBrush(),
                    shape = BrainSparkTokens.BorderRadius.Md
                )
        ) {
            // Subtle washi paper texture overlay
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        brush = Brush.verticalGradient(
                            colors = listOf(
                                BrainSparkTokens.Colors.Japanese.Washi.copy(alpha = 0.1f),
                                Color.Transparent,
                                BrainSparkTokens.Colors.Japanese.Washi.copy(alpha = 0.05f)
                            )
                        )
                    )
            )
            
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(BrainSparkTokens.Spacing.base)
            ) {
                // Header with icon and title
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(BrainSparkTokens.Spacing.sm),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Icon
                    icon?.let { iconText ->
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .background(
                                    color = iconColor.copy(alpha = 0.1f),
                                    shape = BrainSparkTokens.BorderRadius.Sm
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = iconText,
                                fontSize = 20.sp,
                                color = iconColor
                            )
                        }
                    }
                    
                    // Title
                    Text(
                        text = title,
                        style = MaterialTheme.typography.titleMedium.copy(
                            fontWeight = FontWeight.Medium,
                            letterSpacing = 0.5.sp
                        ),
                        color = getTextColor(gradient),
                        modifier = Modifier.weight(1f)
                    )
                }
                
                // Description
                description?.let { desc ->
                    Spacer(modifier = Modifier.height(BrainSparkTokens.Spacing.sm))
                    Text(
                        text = desc,
                        style = MaterialTheme.typography.bodyMedium.copy(
                            lineHeight = 20.sp
                        ),
                        color = getTextColor(gradient).copy(alpha = 0.8f)
                    )
                }
            }
        }
    }
}

/**
 * Gradient types for BrainSparkCard
 */
enum class BrainSparkGradient {
    PRIMARY, SECONDARY, JAPANESE_SAKURA, JAPANESE_BAMBOO, JAPANESE_GOLD, ERROR
}

private fun BrainSparkGradient.getBrush(): Brush {
    return when (this) {
        BrainSparkGradient.PRIMARY -> Brush.linearGradient(
            colors = listOf(
                BrainSparkTokens.Colors.Primary.C500,
                BrainSparkTokens.Colors.Primary.C600
            )
        )
        BrainSparkGradient.SECONDARY -> Brush.linearGradient(
            colors = listOf(
                BrainSparkTokens.Colors.Secondary.C500,
                BrainSparkTokens.Colors.Secondary.Default
            )
        )
        BrainSparkGradient.JAPANESE_SAKURA -> Brush.linearGradient(
            colors = listOf(
                BrainSparkTokens.Colors.Japanese.Sakura,
                BrainSparkTokens.Colors.Japanese.SakuraDark
            )
        )
        BrainSparkGradient.JAPANESE_BAMBOO -> Brush.linearGradient(
            colors = listOf(
                BrainSparkTokens.Colors.Japanese.Bamboo,
                BrainSparkTokens.Colors.Japanese.BambooDark
            )
        )
        BrainSparkGradient.JAPANESE_GOLD -> Brush.linearGradient(
            colors = listOf(
                BrainSparkTokens.Colors.Japanese.Gold,
                BrainSparkTokens.Colors.Japanese.GoldDark
            )
        )
        BrainSparkGradient.ERROR -> Brush.linearGradient(
            colors = listOf(
                BrainSparkTokens.Colors.Destructive.Default,
                BrainSparkTokens.Colors.Destructive.Default.copy(alpha = 0.8f)
            )
        )
    }
}

private fun getTextColor(gradient: BrainSparkGradient): Color {
    return when (gradient) {
        BrainSparkGradient.PRIMARY -> BrainSparkTokens.Colors.Primary.Foreground
        BrainSparkGradient.SECONDARY -> BrainSparkTokens.Colors.Secondary.Foreground
        BrainSparkGradient.JAPANESE_SAKURA -> BrainSparkTokens.Colors.Japanese.Ink
        BrainSparkGradient.JAPANESE_BAMBOO -> BrainSparkTokens.Colors.Japanese.Ink
        BrainSparkGradient.JAPANESE_GOLD -> BrainSparkTokens.Colors.Japanese.Ink
        BrainSparkGradient.ERROR -> BrainSparkTokens.Colors.Destructive.Foreground
    }
}

private val iconColor: Color
    get() = BrainSparkTokens.Colors.Japanese.Ink