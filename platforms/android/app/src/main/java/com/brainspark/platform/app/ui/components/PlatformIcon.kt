package com.brainspark.platform.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.vectorResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.brainspark.platform.app.design.BrainSparkDesign

/**
 * Platform Icon System for Brain Spark Platform
 * 
 * Provides custom icons for different content platforms:
 * - Twitter, GitHub, Reddit, LinkedIn, YouTube, Medium
 * - Multiple icon variants (filled, outline, glassmorphism)
 * - Consistent sizing and spacing
 * - Platform-specific color schemes
 */
enum class PlatformType(
    val displayName: String,
    val primaryColor: Color,
    val secondaryColor: Color,
    val iconName: String
) {
    TWITTER("Twitter", Color(0xFF1DA1F2), Color(0xFF0D8BD9), "twitter"),
    GITHUB("GitHub", Color(0xFF333333), Color(0xFF24292E), "github"),
    REDDIT("Reddit", Color(0xFFFF4500), Color(0xFFFF6B35), "reddit"),
    LINKEDIN("LinkedIn", Color(0xFF0077B5), Color(0xFF005885), "linkedin"),
    YOUTUBE("YouTube", Color(0xFFFF0000), Color(0xFFCC0000), "youtube"),
    MEDIUM("Medium", Color(0xFF00AB6C), Color(0xFF008F5A), "medium"),
    STACKOVERFLOW("Stack Overflow", Color(0xFFF48024), Color(0xFFF48024), "stackoverflow"),
    DISCORD("Discord", Color(0xFF7289DA), Color(0xFF5865F2), "discord")
}

/**
 * Icon style variants
 */
enum class IconStyle(
    val cornerRadius: Dp,
    val backgroundAlpha: Float,
    val borderAlpha: Float
) {
    FILLED(0.dp, 1.0f, 0.0f),
    OUTLINE(8.dp, 0.1f, 0.3f),
    GLASSMORPHISM(12.dp, 0.15f, 0.2f),
    ROUNDED(16.dp, 0.8f, 0.2f)
}

/**
 * Platform Icon Component
 */
@Composable
fun PlatformIcon(
    platformType: PlatformType,
    style: IconStyle = IconStyle.FILLED,
    size: Dp = 32.dp,
    onClick: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val iconColor = when (style) {
        IconStyle.FILLED -> platformType.primaryColor
        IconStyle.OUTLINE -> platformType.primaryColor
        IconStyle.GLASSMORPHISM -> platformType.primaryColor.copy(alpha = 0.9f)
        IconStyle.ROUNDED -> platformType.primaryColor
    }
    
    val backgroundColor = when (style) {
        IconStyle.FILLED -> platformType.primaryColor
        IconStyle.OUTLINE -> Color.Transparent
        IconStyle.GLASSMORPHISM -> Color.White.copy(alpha = 0.1f)
        IconStyle.ROUNDED -> platformType.primaryColor.copy(alpha = 0.9f)
    }
    
    val borderColor = when (style) {
        IconStyle.FILLED -> Color.Transparent
        IconStyle.OUTLINE -> platformType.primaryColor.copy(alpha = style.borderAlpha)
        IconStyle.GLASSMORPHISM -> platformType.primaryColor.copy(alpha = style.borderAlpha)
        IconStyle.ROUNDED -> platformType.primaryColor.copy(alpha = 0.3f)
    }
    
    Box(
        modifier = modifier
            .size(size)
            .clip(
                when (style) {
                    IconStyle.FILLED -> CircleShape
                    IconStyle.OUTLINE -> RoundedCornerShape(style.cornerRadius)
                    IconStyle.GLASSMORPHISM -> RoundedCornerShape(style.cornerRadius)
                    IconStyle.ROUNDED -> RoundedCornerShape(style.cornerRadius)
                }
            )
            .background(backgroundColor)
            .then(
                if (onClick != null) {
                    Modifier.clickable { onClick() }
                } else Modifier
            ),
        contentAlignment = Alignment.Center
    ) {
        // Icon content
        Text(
            text = getPlatformEmoji(platformType),
            style = MaterialTheme.typography.bodyLarge,
            color = when (style) {
                IconStyle.FILLED -> Color.White
                IconStyle.OUTLINE -> platformType.primaryColor
                IconStyle.GLASSMORPHISM -> platformType.primaryColor
                IconStyle.ROUNDED -> Color.White
            }
        )
        
        // Border for outline styles
        if (style == IconStyle.OUTLINE || style == IconStyle.GLASSMORPHISM) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .clip(
                        when (style) {
                            IconStyle.FILLED -> CircleShape
                            IconStyle.OUTLINE -> RoundedCornerShape(style.cornerRadius)
                            IconStyle.GLASSMORPHISM -> RoundedCornerShape(style.cornerRadius)
                            IconStyle.ROUNDED -> RoundedCornerShape(style.cornerRadius)
                        }
                    )
                    .background(
                        color = Color.Transparent,
                        shape = when (style) {
                            IconStyle.FILLED -> CircleShape
                            IconStyle.OUTLINE -> RoundedCornerShape(style.cornerRadius)
                            IconStyle.GLASSMORPHISM -> RoundedCornerShape(style.cornerRadius)
                            IconStyle.ROUNDED -> RoundedCornerShape(style.cornerRadius)
                        }
                    )
            )
        }
    }
}

/**
 * Get platform emoji representation
 */
private fun getPlatformEmoji(platformType: PlatformType): String {
    return when (platformType) {
        PlatformType.TWITTER -> "🐦"
        PlatformType.GITHUB -> "🐙"
        PlatformType.REDDIT -> "🤖"
        PlatformType.LINKEDIN -> "💼"
        PlatformType.YOUTUBE -> "📺"
        PlatformType.MEDIUM -> "📝"
        PlatformType.STACKOVERFLOW -> "📚"
        PlatformType.DISCORD -> "💬"
    }
}

/**
 * Platform Icon with Label
 */
@Composable
fun PlatformIconWithLabel(
    platformType: PlatformType,
    style: IconStyle = IconStyle.FILLED,
    iconSize: Dp = 24.dp,
    showLabel: Boolean = true,
    labelStyle: TextStyle = MaterialTheme.typography.bodySmall,
    onClick: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier,
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        PlatformIcon(
            platformType = platformType,
            style = style,
            size = iconSize,
            onClick = onClick
        )
        
        if (showLabel) {
            Text(
                text = platformType.displayName,
                style = labelStyle,
                color = BrainSparkDesign.Colors.Foreground
            )
        }
    }
}

/**
 * Platform Icon Grid
 */
@Composable
fun PlatformIconGrid(
    platforms: List<PlatformType>,
    style: IconStyle = IconStyle.FILLED,
    iconSize: Dp = 32.dp,
    spacing: Dp = 8.dp,
    onPlatformClick: (PlatformType) -> Unit,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(spacing)
    ) {
        platforms.forEach { platform ->
            PlatformIcon(
                platformType = platform,
                style = style,
                size = iconSize,
                onClick = { onPlatformClick(platform) }
            )
        }
    }
}
