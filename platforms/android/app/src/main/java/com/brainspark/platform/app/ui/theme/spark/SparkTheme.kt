package com.brainspark.platform.app.ui.theme.spark

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import com.brainspark.platform.app.design.BrainSparkDesign

/**
 * Spark Thread Japanese Stationery inspired theme system
 * Provides authentic Japanese stationery aesthetics with washi paper textures,
 * ink gradients, sakura accents, and traditional design elements
 */
object SparkTheme {
    val colorScheme: SparkColorScheme
        @Composable
        get() = LocalSparkColorScheme.current
    
    val typography: SparkTypographyScheme
        @Composable
        get() = LocalSparkTypography.current
    
    val shapes: SparkShapes
        @Composable
        get() = LocalSparkShapes.current
    
    val spacing: SparkSpacing
        @Composable
        get() = LocalSparkSpacing.current
}

/**
 * Spark color scheme based on Japanese stationery design
 * Features traditional colors like Sakura, Bamboo, Gold, Washi paper, Ink, and Seal Red
 */
@Immutable
data class SparkColorScheme(
    val primary: Color = BrainSparkDesign.Colors.Primary,
    val onPrimary: Color = BrainSparkDesign.Colors.PrimaryForeground,
    val secondary: Color = BrainSparkDesign.Colors.Secondary,
    val onSecondary: Color = BrainSparkDesign.Colors.SecondaryForeground,
    val tertiary: Color = BrainSparkDesign.Colors.Accent,
    val onTertiary: Color = BrainSparkDesign.Colors.AccentForeground,
    val background: Color = BrainSparkDesign.Colors.Background,
    val onBackground: Color = BrainSparkDesign.Colors.Foreground,
    val surface: Color = BrainSparkDesign.Colors.Card,
    val onSurface: Color = BrainSparkDesign.Colors.CardForeground,
    val surfaceVariant: Color = BrainSparkDesign.Colors.Muted,
    val onSurfaceVariant: Color = BrainSparkDesign.Colors.MutedForeground,
    val outline: Color = BrainSparkDesign.Colors.Border,
    val outlineVariant: Color = BrainSparkDesign.Colors.Input,
    val error: Color = BrainSparkDesign.Colors.Destructive,
    val onError: Color = BrainSparkDesign.Colors.DestructiveForeground,
    
    // Japanese-specific colors
    val sakura: Color = BrainSparkDesign.Colors.Sakura,
    val bamboo: Color = BrainSparkDesign.Colors.Bamboo,
    val gold: Color = BrainSparkDesign.Colors.Gold,
    val washi: Color = BrainSparkDesign.Colors.Washi,
    val ink: Color = BrainSparkDesign.Colors.Ink,
    val sealRed: Color = BrainSparkDesign.Colors.SealRed,
    
    // Paper textures and gradients
    val paperTexture: Brush = BrainSparkDesign.Gradients.BackgroundGradient,
    val cardGradient: Brush = BrainSparkDesign.Colors.CardGradient,
    val inkGradient: Brush = BrainSparkDesign.Gradients.InkGradient,
    val sakuraGradient: Brush = BrainSparkDesign.Gradients.SakuraGradient,
    val goldGradient: Brush = BrainSparkDesign.Gradients.GoldGradient,
    val washiGradient: Brush = BrainSparkDesign.Gradients.WashiGradient
)

/**
 * Spark typography system inspired by Japanese calligraphy
 * Features elegant, readable styles with proper spacing for traditional aesthetic
 */
@Immutable
data class SparkTypographyScheme(
    val displayLarge: TextStyle = BrainSparkDesign.Typography.DisplayLarge,
    val displayMedium: TextStyle = BrainSparkDesign.Typography.DisplayMedium,
    val displaySmall: TextStyle = BrainSparkDesign.Typography.DisplaySmall,
    val headlineLarge: TextStyle = BrainSparkDesign.Typography.HeadlineLarge,
    val headlineMedium: TextStyle = BrainSparkDesign.Typography.HeadlineMedium,
    val headlineSmall: TextStyle = BrainSparkDesign.Typography.HeadlineSmall,
    val titleLarge: TextStyle = BrainSparkDesign.Typography.TitleLarge,
    val titleMedium: TextStyle = BrainSparkDesign.Typography.TitleMedium,
    val titleSmall: TextStyle = BrainSparkDesign.Typography.TitleSmall,
    val bodyLarge: TextStyle = BrainSparkDesign.Typography.BodyLarge,
    val bodyMedium: TextStyle = BrainSparkDesign.Typography.BodyMedium,
    val bodySmall: TextStyle = BrainSparkDesign.Typography.BodySmall,
    val labelLarge: TextStyle = BrainSparkDesign.Typography.LabelLarge,
    val labelMedium: TextStyle = BrainSparkDesign.Typography.LabelMedium,
    val labelSmall: TextStyle = BrainSparkDesign.Typography.LabelSmall
)

/**
 * Spark shapes system with traditional paper aesthetics
 * Soft, organic curves that mimic traditional Japanese paper documents
 */
@Immutable
data class SparkShapes(
    val extraSmall: RoundedCornerShape = BrainSparkDesign.Shapes.ExtraSmall,
    val small: RoundedCornerShape = BrainSparkDesign.Shapes.Small,
    val medium: RoundedCornerShape = BrainSparkDesign.Shapes.Medium,
    val large: RoundedCornerShape = BrainSparkDesign.Shapes.Large,
    val extraLarge: RoundedCornerShape = BrainSparkDesign.Shapes.ExtraLarge,
    val stamp: RoundedCornerShape = BrainSparkDesign.Shapes.Stamp
)

/**
 * Spark spacing system with harmonious Japanese proportions
 * Based on traditional Japanese design principles for balanced layouts
 */
@Immutable
data class SparkSpacing(
    val extraSmall: androidx.compose.ui.unit.Dp = BrainSparkDesign.Spacing.ExtraSmall,
    val small: androidx.compose.ui.unit.Dp = BrainSparkDesign.Spacing.Small,
    val medium: androidx.compose.ui.unit.Dp = BrainSparkDesign.Spacing.Medium,
    val large: androidx.compose.ui.unit.Dp = BrainSparkDesign.Spacing.Large,
    val extraLarge: androidx.compose.ui.unit.Dp = BrainSparkDesign.Spacing.ExtraLarge,
    val huge: androidx.compose.ui.unit.Dp = BrainSparkDesign.Spacing.Huge,
    val massive: androidx.compose.ui.unit.Dp = BrainSparkDesign.Spacing.Massive
)

// Composition locals
val LocalSparkColorScheme = staticCompositionLocalOf { SparkColorScheme() }
val LocalSparkTypography = staticCompositionLocalOf { SparkTypographyScheme() }
val LocalSparkShapes = staticCompositionLocalOf { SparkShapes() }
val LocalSparkSpacing = staticCompositionLocalOf { SparkSpacing() }

/**
 * Main Spark theme composable with Japanese stationery aesthetics
 * Provides authentic paper textures, ink gradients, and traditional design elements
 */
@Composable
fun SparkTheme(
    darkTheme: Boolean = false,
    colorScheme: SparkColorScheme = SparkColorScheme(),
    typography: SparkTypographyScheme = SparkTypographyScheme(),
    shapes: SparkShapes = SparkShapes(),
    spacing: SparkSpacing = SparkSpacing(),
    content: @Composable () -> Unit
) {
    CompositionLocalProvider(
        LocalSparkColorScheme provides colorScheme,
        LocalSparkTypography provides typography,
        LocalSparkShapes provides shapes,
        LocalSparkSpacing provides spacing
    ) {
        MaterialTheme(
            colorScheme = if (darkTheme) {
                darkColorScheme(
                    primary = colorScheme.primary,
                    onPrimary = colorScheme.onPrimary,
                    secondary = colorScheme.sakura,
                    onSecondary = colorScheme.ink,
                    tertiary = colorScheme.gold,
                    onTertiary = colorScheme.ink,
                    background = colorScheme.ink,
                    onBackground = colorScheme.washi,
                    surface = colorScheme.primary,
                    onSurface = colorScheme.onPrimary,
                    surfaceVariant = colorScheme.surfaceVariant,
                    onSurfaceVariant = colorScheme.onSurfaceVariant,
                    outline = colorScheme.outline,
                    error = colorScheme.sealRed,
                    onError = colorScheme.washi
                )
            } else {
                lightColorScheme(
                    primary = colorScheme.primary,
                    onPrimary = colorScheme.onPrimary,
                    secondary = colorScheme.sakura,
                    onSecondary = colorScheme.ink,
                    tertiary = colorScheme.gold,
                    onTertiary = colorScheme.ink,
                    background = colorScheme.background,
                    onBackground = colorScheme.onBackground,
                    surface = colorScheme.surface,
                    onSurface = colorScheme.onSurface,
                    surfaceVariant = colorScheme.washi,
                    onSurfaceVariant = colorScheme.onSurfaceVariant,
                    outline = colorScheme.outline,
                    error = colorScheme.sealRed,
                    onError = colorScheme.onError
                )
            }
        ) {
            // Enhanced gradient background with paper texture overlay
            Box(
                modifier = Modifier.fillMaxSize()
            ) {
                // Primary gradient background
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(
                            brush = if (darkTheme) {
                                colorScheme.inkGradient
                            } else {
                                colorScheme.paperTexture
                            }
                        )
                )
                
                // Paper texture overlay for authentic washi feel
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(
                            color = if (darkTheme) {
                                BrainSparkDesign.PaperEffects.InkShadow
                            } else {
                                BrainSparkDesign.PaperEffects.WashiTexture
                            }
                        )
                )
                
                // Content with subtle paper grain effect
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(
                            color = BrainSparkDesign.PaperEffects.PaperGrain
                        )
                ) {
                    content()
                }
            }
        }
    }
}