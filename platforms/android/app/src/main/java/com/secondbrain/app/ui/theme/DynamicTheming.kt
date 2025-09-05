package com.secondbrain.app.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext

/**
 * Dynamic theming support for Android 12+ Material You
 */
@Composable
fun BrainSparkTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> DarkColorScheme
        else -> LightColorScheme
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = BrainSparkTypography,
        content = content
    )
}

private val LightColorScheme = lightColorScheme(
    primary = Color(0xFFE91E63),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFFFE0E8),
    onPrimaryContainer = Color(0xFF3E001A),
    secondary = Color(0xFF667EEA),
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFE8EEFF),
    onSecondaryContainer = Color(0xFF001A41),
    tertiary = Color(0xFF764BA2),
    onTertiary = Color.White,
    tertiaryContainer = Color(0xFFF0E8FF),
    onTertiaryContainer = Color(0xFF2A1A3E),
    error = Color(0xFFE53E3E),
    errorContainer = Color(0xFFFFE0E0),
    onError = Color.White,
    onErrorContainer = Color(0xFF410002),
    background = Color(0xFFFFFBFE),
    onBackground = Color(0xFF1C1B1F),
    surface = Color(0xFFFFFBFE),
    onSurface = Color(0xFF1C1B1F),
    surfaceVariant = Color(0xFFE7E0EC),
    onSurfaceVariant = Color(0xFF49454F),
    outline = Color(0xFF79747E),
    inverseOnSurface = Color(0xFFF4EFF4),
    inverseSurface = Color(0xFF313033),
    inversePrimary = Color(0xFFFFB3C1),
    surfaceTint = Color(0xFFE91E63),
    outlineVariant = Color(0xFFCAC4D0),
    scrim = Color(0xFF000000)
)

private val DarkColorScheme = darkColorScheme(
    primary = Color(0xFFFFB3C1),
    onPrimary = Color(0xFF5E002E),
    primaryContainer = Color(0xFF7D0043),
    onPrimaryContainer = Color(0xFFFFE0E8),
    secondary = Color(0xFFADC6FF),
    onSecondary = Color(0xFF002E69),
    secondaryContainer = Color(0xFF004494),
    onSecondaryContainer = Color(0xFFE8EEFF),
    tertiary = Color(0xFFD0BCFF),
    onTertiary = Color(0xFF3F2844),
    tertiaryContainer = Color(0xFF573E5C),
    onTertiaryContainer = Color(0xFFF0E8FF),
    error = Color(0xFFFFB4AB),
    errorContainer = Color(0xFF93000A),
    onError = Color(0xFF690005),
    onErrorContainer = Color(0xFFFFDAD6),
    background = Color(0xFF1C1B1F),
    onBackground = Color(0xFFE6E1E5),
    surface = Color(0xFF1C1B1F),
    onSurface = Color(0xFFE6E1E5),
    surfaceVariant = Color(0xFF49454F),
    onSurfaceVariant = Color(0xFFCAC4D0),
    outline = Color(0xFF938F99),
    inverseOnSurface = Color(0xFF1C1B1F),
    inverseSurface = Color(0xFFE6E1E5),
    inversePrimary = Color(0xFFE91E63),
    surfaceTint = Color(0xFFFFB3C1),
    outlineVariant = Color(0xFF49454F),
    scrim = Color(0xFF000000)
)

/**
 * Extended color palette for Brain Spark brand colors
 */
object BrainSparkColors {
    val Pink = Color(0xFFE91E63)
    val PinkLight = Color(0xFFFFE0E8)
    val PinkDark = Color(0xFF7D0043)
    
    val Purple = Color(0xFF667EEA)
    val PurpleLight = Color(0xFFE8EEFF)
    val PurpleDark = Color(0xFF004494)
    
    val Gradient1 = Color(0xFF667eea)
    val Gradient2 = Color(0xFF764ba2)
    val Gradient3 = Color(0xFFF093FB)
    
    val Success = Color(0xFF059669)
    val Warning = Color(0xFFFF9800)
    val Error = Color(0xFFE53E3E)
    val Info = Color(0xFF2196F3)
    
    val Glass = Color.White.copy(alpha = 0.1f)
    val GlassBorder = Color.White.copy(alpha = 0.3f)
    
    // Platform specific colors
    val GitHub = Color(0xFF24292E)
    val Twitter = Color(0xFF1DA1F2)
    val LinkedIn = Color(0xFF0077B5)
    val YouTube = Color(0xFFFF0000)
    val Medium = Color(0xFF000000)
    val Reddit = Color(0xFFFF4500)
}

/**
 * Adaptive colors that respond to system theme and dynamic color settings
 */
@Composable
fun adaptiveColor(
    lightColor: Color,
    darkColor: Color,
    isDark: Boolean = isSystemInDarkTheme()
): Color {
    return if (isDark) darkColor else lightColor
}

/**
 * Glass morphism colors that adapt to theme
 */
@Composable
fun glassColors(isDark: Boolean = isSystemInDarkTheme()): GlassColors {
    return if (isDark) {
        GlassColors(
            background = Color.Black.copy(alpha = 0.2f),
            border = Color.White.copy(alpha = 0.2f),
            content = Color.White
        )
    } else {
        GlassColors(
            background = Color.White.copy(alpha = 0.1f),
            border = Color.White.copy(alpha = 0.3f),
            content = Color.Black
        )
    }
}

data class GlassColors(
    val background: Color,
    val border: Color,
    val content: Color
)

/**
 * Theme-aware elevation and shadow colors
 */
@Composable
fun elevationColors(isDark: Boolean = isSystemInDarkTheme()): ElevationColors {
    return if (isDark) {
        ElevationColors(
            surface1 = Color(0xFF1F1F1F),
            surface2 = Color(0xFF2A2A2A),
            surface3 = Color(0xFF353535),
            shadow = Color.Black.copy(alpha = 0.5f)
        )
    } else {
        ElevationColors(
            surface1 = Color(0xFFFAFAFA),
            surface2 = Color(0xFFF5F5F5),
            surface3 = Color(0xFFF0F0F0),
            shadow = Color.Black.copy(alpha = 0.1f)
        )
    }
}

data class ElevationColors(
    val surface1: Color,
    val surface2: Color,
    val surface3: Color,
    val shadow: Color
)
