/* Brain Spark Knowledge Management Platform - Android Design System */
package com.brainspark.app.design

import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.*

/**
 * Brain Spark Color Palette
 * Matching the web platform's design system
 */
object BrainSparkColors {
    // Primary Brand Colors
    val Primary = Color(0xFFE91E63)           // Brain Spark Pink
    val PrimaryVariant = Color(0xFFC2185B)    // Darker Pink
    val Secondary = Color(0xFFF8C8D4)         // Light Pink
    val SecondaryVariant = Color(0xFFF48FB1)  // Medium Pink
    
    // Accent Colors
    val Actionable = Color(0xFF059669)        // Green for actions
    val ActionableHover = Color(0xFF047857)   // Darker green
    val Success = Color(0xFF10B981)           // Success green
    val Warning = Color(0xFFF59E0B)           // Warning amber
    val Error = Color(0xFFEF4444)             // Error red
    
    // Neutral Colors
    val NavyDark = Color(0xFF2C3E50)          // Navy dark
    val SageGreen = Color(0xFF7C9885)         // Sage green
    val Background = Color(0xFFF8FAFC)        // Light background
    val Surface = Color(0xFFFFFFFF)           // White surface
    val SurfaceVariant = Color(0xFFF1F5F9)    // Light gray
    
    // Text Colors
    val OnPrimary = Color(0xFFFFFFFF)         // White on primary
    val OnSecondary = Color(0xFF2C3E50)       // Dark on secondary
    val OnSurface = Color(0xFF1E293B)         // Dark gray
    val OnSurfaceVariant = Color(0xFF64748B)  // Medium gray
    val OnBackground = Color(0xFF0F172A)      // Almost black
    
    // Glassmorphism Colors
    val GlassWhite = Color(0xCCFFFFFF)        // 80% white
    val GlassLight = Color(0x80FFFFFF)        // 50% white
    val GlassOverlay = Color(0x1A000000)      // 10% black overlay
}

/**
 * Brain Spark Typography System
 * Using system fonts with Brain Spark styling
 */
object BrainSparkTypography {
    private val defaultFontFamily = FontFamily.Default
    
    val displayLarge = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 57.sp,
        lineHeight = 64.sp,
        letterSpacing = (-0.25).sp
    )
    
    val displayMedium = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 45.sp,
        lineHeight = 52.sp,
        letterSpacing = 0.sp
    )
    
    val displaySmall = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 36.sp,
        lineHeight = 44.sp,
        letterSpacing = 0.sp
    )
    
    val headlineLarge = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 32.sp,
        lineHeight = 40.sp,
        letterSpacing = 0.sp
    )
    
    val headlineMedium = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 28.sp,
        lineHeight = 36.sp,
        letterSpacing = 0.sp
    )
    
    val headlineSmall = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 24.sp,
        lineHeight = 32.sp,
        letterSpacing = 0.sp
    )
    
    val titleLarge = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 22.sp,
        lineHeight = 28.sp,
        letterSpacing = 0.sp
    )
    
    val titleMedium = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 16.sp,
        lineHeight = 24.sp,
        letterSpacing = 0.15.sp
    )
    
    val titleSmall = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.1.sp
    )
    
    val bodyLarge = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 16.sp,
        lineHeight = 24.sp,
        letterSpacing = 0.5.sp
    )
    
    val bodyMedium = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.25.sp
    )
    
    val bodySmall = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.4.sp
    )
    
    val labelLarge = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.1.sp
    )
    
    val labelMedium = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.5.sp
    )
    
    val labelSmall = androidx.compose.ui.text.TextStyle(
        fontFamily = defaultFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.5.sp
    )
}

/**
 * Brain Spark Shapes System
 */
object BrainSparkShapes {
    val ExtraSmall = RoundedCornerShape(4.dp)
    val Small = RoundedCornerShape(8.dp)
    val Medium = RoundedCornerShape(12.dp)
    val Large = RoundedCornerShape(16.dp)
    val ExtraLarge = RoundedCornerShape(24.dp)
    val Full = RoundedCornerShape(50)
}

/**
 * Brain Spark Custom Color Scheme
 */
private val BrainSparkLightColorScheme = lightColorScheme(
    primary = BrainSparkColors.Primary,
    onPrimary = BrainSparkColors.OnPrimary,
    primaryContainer = BrainSparkColors.Secondary,
    onPrimaryContainer = BrainSparkColors.OnSecondary,
    
    secondary = BrainSparkColors.Actionable,
    onSecondary = BrainSparkColors.OnPrimary,
    secondaryContainer = BrainSparkColors.SageGreen,
    onSecondaryContainer = BrainSparkColors.OnPrimary,
    
    tertiary = BrainSparkColors.SecondaryVariant,
    onTertiary = BrainSparkColors.OnSecondary,
    
    error = BrainSparkColors.Error,
    onError = BrainSparkColors.OnPrimary,
    
    background = BrainSparkColors.Background,
    onBackground = BrainSparkColors.OnBackground,
    
    surface = BrainSparkColors.Surface,
    onSurface = BrainSparkColors.OnSurface,
    surfaceVariant = BrainSparkColors.SurfaceVariant,
    onSurfaceVariant = BrainSparkColors.OnSurfaceVariant,
    
    outline = BrainSparkColors.OnSurfaceVariant,
    outlineVariant = BrainSparkColors.SurfaceVariant
)

private val BrainSparkDarkColorScheme = darkColorScheme(
    primary = BrainSparkColors.Primary,
    onPrimary = BrainSparkColors.OnPrimary,
    primaryContainer = BrainSparkColors.PrimaryVariant,
    onPrimaryContainer = BrainSparkColors.OnPrimary,
    
    secondary = BrainSparkColors.Actionable,
    onSecondary = BrainSparkColors.OnPrimary,
    secondaryContainer = BrainSparkColors.ActionableHover,
    onSecondaryContainer = BrainSparkColors.OnPrimary,
    
    tertiary = BrainSparkColors.SecondaryVariant,
    onTertiary = BrainSparkColors.OnSecondary,
    
    error = BrainSparkColors.Error,
    onError = BrainSparkColors.OnPrimary,
    
    background = BrainSparkColors.NavyDark,
    onBackground = BrainSparkColors.OnPrimary,
    
    surface = Color(0xFF1E293B),
    onSurface = BrainSparkColors.OnPrimary,
    surfaceVariant = Color(0xFF334155),
    onSurfaceVariant = Color(0xFFCBD5E1),
    
    outline = Color(0xFF94A3B8),
    outlineVariant = Color(0xFF475569)
)

/**
 * Brain Spark Typography Theme
 */
private val BrainSparkTypographyTheme = Typography(
    displayLarge = BrainSparkTypography.displayLarge,
    displayMedium = BrainSparkTypography.displayMedium,
    displaySmall = BrainSparkTypography.displaySmall,
    headlineLarge = BrainSparkTypography.headlineLarge,
    headlineMedium = BrainSparkTypography.headlineMedium,
    headlineSmall = BrainSparkTypography.headlineSmall,
    titleLarge = BrainSparkTypography.titleLarge,
    titleMedium = BrainSparkTypography.titleMedium,
    titleSmall = BrainSparkTypography.titleSmall,
    bodyLarge = BrainSparkTypography.bodyLarge,
    bodyMedium = BrainSparkTypography.bodyMedium,
    bodySmall = BrainSparkTypography.bodySmall,
    labelLarge = BrainSparkTypography.labelLarge,
    labelMedium = BrainSparkTypography.labelMedium,
    labelSmall = BrainSparkTypography.labelSmall
)

/**
 * Brain Spark Shapes Theme
 */
private val BrainSparkShapesTheme = Shapes(
    extraSmall = BrainSparkShapes.ExtraSmall,
    small = BrainSparkShapes.Small,
    medium = BrainSparkShapes.Medium,
    large = BrainSparkShapes.Large,
    extraLarge = BrainSparkShapes.ExtraLarge
)

/**
 * Brain Spark Theme Composable
 * Main theme wrapper that applies Brain Spark design system
 */
@Composable
fun BrainSparkTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false, // Set to true to enable Material You dynamic colors
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.S -> {
            val context = androidx.compose.ui.platform.LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> BrainSparkDarkColorScheme
        else -> BrainSparkLightColorScheme
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = BrainSparkTypographyTheme,
        shapes = BrainSparkShapesTheme,
        content = content
    )
}

/**
 * Brain Spark Gradient Brushes
 */
object BrainSparkGradients {
    val PrimaryGradient = Brush.linearGradient(
        colors = listOf(
            BrainSparkColors.Primary,
            BrainSparkColors.PrimaryVariant
        )
    )
    
    val ActionableGradient = Brush.linearGradient(
        colors = listOf(
            BrainSparkColors.Actionable,
            BrainSparkColors.ActionableHover
        )
    )
    
    val HeaderGradient = Brush.linearGradient(
        colors = listOf(
            BrainSparkColors.Primary,
            BrainSparkColors.Secondary,
            BrainSparkColors.Actionable
        )
    )
    
    val CardGradient = Brush.linearGradient(
        colors = listOf(
            BrainSparkColors.GlassWhite,
            BrainSparkColors.GlassLight
        )
    )
}

/**
 * Glassmorphism Modifier Extensions
 */
fun Modifier.glassmorphism(
    alpha: Float = 0.8f,
    blurRadius: Float = 12f
): Modifier = this
    .background(
        BrainSparkColors.GlassWhite.copy(alpha = alpha),
        RoundedCornerShape(16.dp)
    )
    .blur(blurRadius.dp)

fun Modifier.glassmorphismCard(
    alpha: Float = 0.9f
): Modifier = this
    .background(
        BrainSparkColors.Surface.copy(alpha = alpha),
        RoundedCornerShape(16.dp)
    )

/**
 * Brain Spark Spacing System
 */
object BrainSparkSpacing {
    val ExtraSmall = 4.dp
    val Small = 8.dp
    val Medium = 16.dp
    val Large = 24.dp
    val ExtraLarge = 32.dp
    val XXLarge = 48.dp
    val XXXLarge = 64.dp
}

/**
 * Brain Spark Elevation System
 */
object BrainSparkElevation {
    val None = 0.dp
    val Small = 2.dp
    val Medium = 4.dp
    val Large = 8.dp
    val ExtraLarge = 16.dp
}
