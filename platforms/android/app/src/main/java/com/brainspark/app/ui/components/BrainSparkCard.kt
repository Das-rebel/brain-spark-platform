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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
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
    modifier: Modifier = Modifier,
    description: String? = null,
    icon: String? = null,
    iconColor: Color = BrainSparkTokens.Colors.Primary.Default,
    gradient: BrainSparkGradient = BrainSparkGradient.Primary,
    onClick: (() -> Unit)? = null,
    elevation: Int = 2,
    content: @Composable ColumnScope.() -> Unit = {}
) {
    var isPressed by remember { mutableStateOf(false) }
    
    val animatedElevation by animateFloatAsState(
        targetValue = if (isPressed) elevation - 1f else elevation.toFloat(),
        animationSpec = tween(durationMillis = 150),
        label = "elevation"
    )
    
    val animatedScale by animateFloatAsState(
        targetValue = if (isPressed) 0.98f else 1f,
        animationSpec = tween(durationMillis = 150),
        label = "scale"
    )

    Card(
        modifier = modifier
            .fillMaxWidth()
            .graphicsLayer {
                scaleX = animatedScale
                scaleY = animatedScale
            }
            .shadow(
                elevation = animatedElevation.dp,
                shape = RoundedCornerShape(BrainSparkTokens.BorderRadius.Medium),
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
        shape = RoundedCornerShape(BrainSparkTokens.BorderRadius.Medium),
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
                    shape = RoundedCornerShape(BrainSparkTokens.BorderRadius.Medium)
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
                    .padding(BrainSparkTokens.Spacing.Medium)
            ) {
                // Header with icon and title
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(BrainSparkTokens.Spacing.Small),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Icon
                    icon?.let { iconText ->
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .background(
                                    color = iconColor.copy(alpha = 0.1f),
                                    shape = RoundedCornerShape(BrainSparkTokens.BorderRadius.Small)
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
                    Spacer(modifier = Modifier.height(BrainSparkTokens.Spacing.Small))
                    Text(
                        text = desc,
                        style = MaterialTheme.typography.bodyMedium.copy(
                            lineHeight = 20.sp
                        ),
                        color = getTextColor(gradient).copy(alpha = 0.8f)
                    )
                }
                
                // Custom content
                content()
            }
        }
    }
}

/**
 * Gradient types for BrainSparkCard
 */
enum class BrainSparkGradient {
    Primary,
    Sakura,
    Washi,
    Gold,
    Bamboo;
    
    @Composable
    fun getBrush(): Brush {
        return when (this) {
            Primary -> Brush.linearGradient(
                colors = listOf(
                    BrainSparkTokens.Colors.Primary.Default,
                    BrainSparkTokens.Colors.Primary.Default.copy(alpha = 0.8f)
                )
            )
            Sakura -> Brush.linearGradient(
                colors = listOf(
                    BrainSparkTokens.Colors.Japanese.Sakura,
                    BrainSparkTokens.Colors.Japanese.SakuraDark
                )
            )
            Washi -> Brush.linearGradient(
                colors = listOf(
                    BrainSparkTokens.Colors.Japanese.Washi,
                    BrainSparkTokens.Colors.Japanese.WashiDark
                )
            )
            Gold -> Brush.linearGradient(
                colors = listOf(
                    BrainSparkTokens.Colors.Japanese.Gold,
                    BrainSparkTokens.Colors.Japanese.GoldDark
                )
            )
            Bamboo -> Brush.linearGradient(
                colors = listOf(
                    BrainSparkTokens.Colors.Japanese.Bamboo,
                    BrainSparkTokens.Colors.Japanese.BambooDark
                )
            )
        }
    }
}

@Composable
private fun getTextColor(gradient: BrainSparkGradient): Color {
    return when (gradient) {
        BrainSparkGradient.Primary -> Color.White
        BrainSparkGradient.Sakura -> BrainSparkTokens.Colors.Japanese.Ink
        BrainSparkGradient.Washi -> BrainSparkTokens.Colors.Japanese.Ink
        BrainSparkGradient.Gold -> BrainSparkTokens.Colors.Japanese.Ink
        BrainSparkGradient.Bamboo -> Color.White
    }
}

// Preview composables
@Preview(showBackground = true)
@Composable
private fun BrainSparkCardPreview() {
    MaterialTheme {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            BrainSparkCard(
                title = "Smart Collections",
                description = "AI-curated bookmark collections with learning paths",
                icon = "📚",
                gradient = BrainSparkGradient.Sakura,
                onClick = { }
            )
            
            BrainSparkCard(
                title = "Reading Progress",
                description = "24h reading time this week",
                icon = "📊",
                gradient = BrainSparkGradient.Gold,
                onClick = { }
            ) {
                Spacer(modifier = Modifier.height(8.dp))
                LinearProgressIndicator(
                    progress = 0.75f,
                    modifier = Modifier.fillMaxWidth(),
                    color = BrainSparkTokens.Colors.Japanese.Ink,
                    trackColor = BrainSparkTokens.Colors.Japanese.Ink.copy(alpha = 0.2f)
                )
            }
            
            BrainSparkCard(
                title = "AI Assistant",
                description = "Ask about your knowledge",
                icon = "🤖",
                gradient = BrainSparkGradient.Primary,
                onClick = { }
            )
        }
    }
}