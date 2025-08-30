package com.brainspark.platform.app.design

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.draw.blur
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Brain Spark Design System - Exact match to Figma design
 * Features: Primary pink (#e91e63), Secondary pink (#f8c8d4), Navy dark (#2c3e50), 
 * Sage green (#7c9885), Actionable green (#059669) with glassmorphism effects
 */
object BrainSparkDesign {
    
    // Brain Spark Color Palette - Exact match to Figma design
    object Colors {
        // Base Colors
        val Background = Color(0xFFFBF9F5)      // Warm cream paper
        val Foreground = Color(0xFF1A1412)      // Deep ink black
        val Card = Color(0xFFFFFDF7)            // Paper white
        val CardForeground = Color(0xFF1A1412)  // Ink on paper
        val Popover = Color(0xFFFFFDF7)         // Paper white
        val PopoverForeground = Color(0xFF1A1412) // Ink on paper
        
        // Primary Colors - Brain Spark Pink
        val Primary = Color(0xFFE91E63)         // Primary pink (#e91e63)
        val PrimaryForeground = Color(0xFFFBF9F5) // Paper on pink
        
        // Secondary Colors - Brain Spark Secondary Pink
        val Secondary = Color(0xFFF8C8D4)       // Secondary pink (#f8c8d4)
        val SecondaryForeground = Color(0xFF1A1412) // Ink on secondary pink
        
        // Navy Colors - Brain Spark Navy Dark
        val Navy = Color(0xFF2C3E50)            // Navy dark (#2c3e50)
        val NavyForeground = Color(0xFFFBF9F5)  // Paper on navy
        
        // Sage Colors - Brain Spark Sage Green
        val Sage = Color(0xFF7C9885)            // Sage green (#7c9885)
        val SageForeground = Color(0xFFFBF9F5)  // Paper on sage
        
        // Actionable Colors - Brain Spark Actionable Green
        val Actionable = Color(0xFF059669)      // Actionable green (#059669)
        val ActionableForeground = Color(0xFFFBF9F5) // Paper on actionable
        
        // Muted Colors
        val Muted = Color(0xFFF2F0EA)           // Muted paper
        val MutedForeground = Color(0xFF6B645C) // Faded ink
        
        // Accent Colors
        val Accent = Color(0xFFE91E63)          // Primary pink accent
        val AccentForeground = Color(0xFFFBF9F5) // Paper on accent
        
        // Destructive Colors
        val Destructive = Color(0xFFDC2626)     // Traditional red
        val DestructiveForeground = Color(0xFFFBF9F5) // Paper on red
        
        // Border and Input Colors
        val Border = Color(0xFFE8E4DB)          // Soft paper edge
        val Input = Color(0xFFE8E4DB)           // Input paper edge
        val Ring = Color(0xFFE91E63)            // Pink ring focus
        
        // Japanese Stationery Colors (for accents)
        val Sakura = Color(0xFFE2A3A3)          // Cherry blossom pink
        val Bamboo = Color(0xFF568F56)          // Bamboo green
        val Gold = Color(0xFFF0D175)            // Traditional gold
        val Washi = Color(0xFFF7F3E9)           // Washi paper texture
        val Ink = Color(0xFF1A202C)             // Pure ink black
        val SealRed = Color(0xFFB85450)         // Seal stamp red
        
        // Gradient Backgrounds - Brain Spark Gradients
        val BrainSparkGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFFE91E63), // Primary pink
                Color(0xFFF8C8D4), // Secondary pink
                Color(0xFF2C3E50)  // Navy dark
            )
        )
        
        val BrainSparkPinkGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFFE91E63), // Primary pink
                Color(0xFFF8C8D4)  // Secondary pink
            )
        )
        
        val BrainSparkNavyGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFF2C3E50), // Navy dark
                Color(0xFF7C9885)  // Sage green
            )
        )
        
        val BrainSparkSageGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFF7C9885), // Sage green
                Color(0xFF059669)  // Actionable green
            )
        )
        
        val PaperTexture = Brush.linearGradient(
            colors = listOf(
                Color(0xFFFBF9F5), // Warm cream
                Color(0xFFF7F3E9)  // Washi beige
            )
        )
        
        val CardGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFFFFFDF7), // Paper white
                Color(0xFFFBF9F5)  // Cream edge
            )
        )
        
        val GlassmorphismGradient = Brush.linearGradient(
            colors = listOf(
                Color(0x80FFFFFF), // Semi-transparent white
                Color(0x40FFFFFF)  // More transparent white
            )
        )
    }
    
    // Brain Spark Typography System
    object Typography {
        val DisplayLarge = TextStyle(
            fontSize = 48.sp,
            fontWeight = FontWeight.Bold,
            lineHeight = 56.sp,
            letterSpacing = (-0.025).sp
        )
        
        val DisplayMedium = TextStyle(
            fontSize = 36.sp,
            fontWeight = FontWeight.Bold,
            lineHeight = 44.sp,
            letterSpacing = (-0.025).sp
        )
        
        val DisplaySmall = TextStyle(
            fontSize = 30.sp,
            fontWeight = FontWeight.Bold,
            lineHeight = 38.sp,
            letterSpacing = (-0.025).sp
        )
        
        val HeadlineLarge = TextStyle(
            fontSize = 28.sp,
            fontWeight = FontWeight.SemiBold,
            lineHeight = 36.sp,
            letterSpacing = (-0.025).sp
        )
        
        val HeadlineMedium = TextStyle(
            fontSize = 24.sp,
            fontWeight = FontWeight.SemiBold,
            lineHeight = 32.sp,
            letterSpacing = (-0.025).sp
        )
        
        val HeadlineSmall = TextStyle(
            fontSize = 20.sp,
            fontWeight = FontWeight.SemiBold,
            lineHeight = 28.sp,
            letterSpacing = (-0.025).sp
        )
        
        val TitleLarge = TextStyle(
            fontSize = 18.sp,
            fontWeight = FontWeight.Medium,
            lineHeight = 26.sp,
            letterSpacing = (-0.025).sp
        )
        
        val TitleMedium = TextStyle(
            fontSize = 16.sp,
            fontWeight = FontWeight.Medium,
            lineHeight = 24.sp,
            letterSpacing = (-0.025).sp
        )
        
        val TitleSmall = TextStyle(
            fontSize = 14.sp,
            fontWeight = FontWeight.Medium,
            lineHeight = 20.sp,
            letterSpacing = (-0.025).sp
        )
        
        val BodyLarge = TextStyle(
            fontSize = 16.sp,
            fontWeight = FontWeight.Normal,
            lineHeight = 24.sp,
            letterSpacing = 0.sp
        )
        
        val BodyMedium = TextStyle(
            fontSize = 14.sp,
            fontWeight = FontWeight.Normal,
            lineHeight = 20.sp,
            letterSpacing = 0.sp
        )
        
        val BodySmall = TextStyle(
            fontSize = 12.sp,
            fontWeight = FontWeight.Normal,
            lineHeight = 16.sp,
            letterSpacing = 0.sp
        )
        
        val LabelLarge = TextStyle(
            fontSize = 14.sp,
            fontWeight = FontWeight.Medium,
            lineHeight = 20.sp,
            letterSpacing = 0.1.sp
        )
        
        val LabelMedium = TextStyle(
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
            lineHeight = 16.sp,
            letterSpacing = 0.1.sp
        )
        
        val LabelSmall = TextStyle(
            fontSize = 10.sp,
            fontWeight = FontWeight.Medium,
            lineHeight = 14.sp,
            letterSpacing = 0.1.sp
        )
    }
    
    // Brain Spark Spacing System
    object Spacing {
        val ExtraSmall = 4.dp
        val Small = 8.dp
        val Medium = 16.dp
        val Large = 24.dp
        val ExtraLarge = 32.dp
        val Huge = 48.dp
        val Massive = 64.dp
    }
    
    // Brain Spark Shape System
    object Shapes {
        val ExtraSmall = RoundedCornerShape(4.dp)
        val Small = RoundedCornerShape(8.dp)
        val Medium = RoundedCornerShape(12.dp)
        val Large = RoundedCornerShape(16.dp)
        val ExtraLarge = RoundedCornerShape(24.dp)
        val Full = RoundedCornerShape(50)
        val Stamp = RoundedCornerShape(50.dp)
    }
    
    // Brain Spark Elevation System
    object Elevation {
        val None = 0.dp
        val Small = 2.dp
        val Medium = 4.dp
        val Large = 8.dp
        val ExtraLarge = 16.dp
        val Card = 4.dp
        val Paper = 2.dp
        val Floating = 8.dp
        val Modal = 24.dp
    }
    
    // Brain Spark Animation System
    object Animation {
        val Fast = 150
        val Normal = 250
        val Slow = 500
        val Slower = 1000
        
        val EasingLinear = androidx.compose.animation.core.LinearEasing
        val EasingIn = androidx.compose.animation.core.FastOutSlowInEasing
        val EasingOut = androidx.compose.animation.core.LinearOutSlowInEasing
        val EasingInOut = androidx.compose.animation.core.FastOutLinearInEasing
    }
    
    // Brain Spark Glassmorphism Effects
    object Glassmorphism {
        val BackdropBlur = 10.dp
        val SemiTransparent = 0.8f
        val MoreTransparent = 0.6f
        val MostTransparent = 0.4f
    }
    
    // Brain Spark Paper Effects (for compatibility)
    object PaperEffects {
        val WashiTexture = Color(0xFFF7F3E9)
        val SealImprint = Color(0xFFB85450)
        val InkShadow = Color(0xFF1A202C)
        val PaperGrain = Color(0xFFF2F0EA)
        val PaperShadow = Color(0xFFE8E4DB)
        val SoftShadow = Color(0xFFF2F0EA)
    }
    
    // Brain Spark Gradients (for compatibility)
    object Gradients {
        val BackgroundGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFFFBF9F5),
                Color(0xFFF7F3E9)
            )
        )
        
        val WashiGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFFF7F3E9),
                Color(0xFFFBF9F5)
            )
        )
        
        val InkGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFF1A202C),
                Color(0xFF2C3E50)
            )
        )
        
        val SakuraGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFFE91E63),
                Color(0xFFF8C8D4)
            )
        )
        
        val GoldGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFFF0D175),
                Color(0xFFE2A3A3)
            )
        )
        
        // Glassmorphism-specific gradients
        val GlassmorphismGradient = Brush.linearGradient(
            colors = listOf(
                Color(0x80FFFFFF), // Semi-transparent white
                Color(0x40FFFFFF), // More transparent white
                Color(0x20FFFFFF)  // Most transparent white
            )
        )
        
        val GlassmorphismBorderGradient = Brush.linearGradient(
            colors = listOf(
                Color(0x40FFFFFF), // Semi-transparent white border
                Color(0x20FFFFFF)  // More transparent white border
            )
        )
        
        val CardGradient = Brush.linearGradient(
            colors = listOf(
                Color(0xCCFFFFFF), // Semi-transparent white card
                Color(0x99FFFFFF)  // More transparent white card
            )
        )
    }
    

    
    // Brain Spark Component Sizes
    object ComponentSizes {
        val ButtonHeight = 48.dp
        val ButtonHeightSmall = 36.dp
        val ButtonHeightLarge = 56.dp
        
        val CardPadding = 16.dp
        val CardPaddingSmall = 12.dp
        val CardPaddingLarge = 24.dp
        
        val IconSize = 24.dp
        val IconSizeSmall = 16.dp
        val IconSizeLarge = 32.dp
        
        val AvatarSize = 40.dp
        val AvatarSizeSmall = 32.dp
        val AvatarSizeLarge = 56.dp
    }
}
