package com.brainspark.platform.app.ui.theme

import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Simple BrainSparkTheme object to fix compilation errors
 * This provides basic theme values that components can reference
 */
object BrainSparkTheme {
    object Colors {
        val Primary = Color(0xFF3B82F6)
        val PrimaryForeground = Color(0xFFFFFFFF)
        val Secondary = Color(0xFF6B7280)
        val SecondaryForeground = Color(0xFFFFFFFF)
        val Accent = Color(0xFF10B981)
        val AccentForeground = Color(0xFFFFFFFF)
        val Background = Color(0xFFFBF9F5)
        val Foreground = Color(0xFF1A1412)
        val Card = Color(0xFFFFFDF7)
        val CardForeground = Color(0xFF1A1412)
        val Muted = Color(0xFFF2F0EA)
        val MutedForeground = Color(0xFF6B7280)
        val Border = Color(0xFFE8E4DD)
        val Input = Color(0xFFE8E4DD)
        val Destructive = Color(0xFFEF4444)
        val DestructiveForeground = Color(0xFFFFFFFF)
        
        // Additional colors
        val Sakura = Color(0xFFFFB3D9)
        val Bamboo = Color(0xFF86C166)
        val Gold = Color(0xFFFFD700)
        val Washi = Color(0xFFF5F5DC)
        val Ink = Color(0xFF2C1810)
        val SealRed = Color(0xFFDC143C)
    }
    
    object Typography {
        val DisplayLarge = TextStyle(fontSize = 57.sp)
        val DisplayMedium = TextStyle(fontSize = 45.sp)
        val DisplaySmall = TextStyle(fontSize = 36.sp)
        val HeadlineLarge = TextStyle(fontSize = 32.sp)
        val HeadlineMedium = TextStyle(fontSize = 28.sp)
        val HeadlineSmall = TextStyle(fontSize = 24.sp)
        val TitleLarge = TextStyle(fontSize = 22.sp)
        val TitleMedium = TextStyle(fontSize = 16.sp)
        val TitleSmall = TextStyle(fontSize = 14.sp)
        val BodyLarge = TextStyle(fontSize = 16.sp)
        val BodyMedium = TextStyle(fontSize = 14.sp)
        val BodySmall = TextStyle(fontSize = 12.sp)
        val LabelLarge = TextStyle(fontSize = 14.sp)
        val LabelMedium = TextStyle(fontSize = 12.sp)
        val LabelSmall = TextStyle(fontSize = 11.sp)
    }
    
    object Spacing {
        val xs = 4.dp
        val sm = 8.dp
        val md = 16.dp
        val lg = 24.dp
        val xl = 32.dp
        val xxl = 48.dp
    }
}

/**
 * Composable wrapper for BrainSparkTheme
 */
@Composable
fun BrainSparkTheme(content: @Composable () -> Unit) {
    content()
}
