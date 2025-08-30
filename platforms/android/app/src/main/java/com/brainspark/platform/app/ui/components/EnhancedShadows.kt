package com.brainspark.platform.app.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.brainspark.platform.app.design.BrainSparkDesign

/**
 * Enhanced Shadow and Depth System
 * 
 * Provides sophisticated shadow effects including:
 * - Multi-layer shadows with depth
 * - Glassmorphism-specific shadows
 * - Animated shadow transitions
 * - Performance-optimized rendering
 * 
 * Based on Figma design requirements for Brain Spark Platform
 */
object EnhancedShadows {
    
    /**
     * Shadow depth levels for different UI elements
     */
    enum class DepthLevel(
        val elevation: Float,
        val shadowRadius: Dp,
        val shadowOffset: Dp,
        val shadowAlpha: Float,
        val blurRadius: Dp
    ) {
        Level1(4f, 8.dp, 2.dp, 0.08f, 2.dp),
        Level2(8f, 16.dp, 4.dp, 0.12f, 4.dp),
        Level3(16f, 24.dp, 8.dp, 0.16f, 6.dp),
        Level4(24f, 32.dp, 12.dp, 0.20f, 8.dp),
        Level5(32f, 40.dp, 16.dp, 0.24f, 10.dp)
    }
    
    /**
     * Glassmorphism-specific shadow configurations
     */
    enum class GlassmorphismShadow(
        val elevation: Float,
        val shadowRadius: Dp,
        val shadowOffset: Dp,
        val shadowAlpha: Float,
        val blurRadius: Dp,
        val borderAlpha: Float
    ) {
        Subtle(2f, 4.dp, 1.dp, 0.06f, 1.dp, 0.1f),
        Default(6f, 12.dp, 3.dp, 0.10f, 3.dp, 0.15f),
        Elevated(12f, 20.dp, 6.dp, 0.14f, 5.dp, 0.20f),
        Prominent(20f, 28.dp, 10.dp, 0.18f, 7.dp, 0.25f)
    }
    
    /**
     * Shadow color schemes for different themes
     */
    object ShadowColors {
        val Primary = BrainSparkDesign.Colors.Primary.copy(alpha = 0.2f)
        val Secondary = BrainSparkDesign.Colors.Secondary.copy(alpha = 0.15f)
        val Navy = BrainSparkDesign.Colors.Navy.copy(alpha = 0.18f)
        val Sage = BrainSparkDesign.Colors.Sage.copy(alpha = 0.12f)
        val Actionable = BrainSparkDesign.Colors.Actionable.copy(alpha = 0.16f)
        val Default = Color.Black.copy(alpha = 0.12f)
        val Glassmorphism = Color.White.copy(alpha = 0.08f)
    }
}

/**
 * Enhanced shadow modifier with multiple shadow layers
 */
fun Modifier.enhancedShadow(
    depthLevel: EnhancedShadows.DepthLevel = EnhancedShadows.DepthLevel.Level2,
    shadowColor: Color = EnhancedShadows.ShadowColors.Default,
    shape: androidx.compose.ui.graphics.Shape = RoundedCornerShape(16.dp),
    animated: Boolean = true
): Modifier {
    return if (animated) {
        this.graphicsLayer {
            shadowElevation = depthLevel.elevation
        }
    } else {
        this.shadow(
            elevation = depthLevel.elevation.dp,
            shape = shape,
            spotColor = shadowColor,
            ambientColor = shadowColor.copy(alpha = shadowColor.alpha * 0.6f)
        )
    }
}

/**
 * Glassmorphism shadow modifier with specialized effects
 */
fun Modifier.glassmorphismShadow(
    shadowType: EnhancedShadows.GlassmorphismShadow = EnhancedShadows.GlassmorphismShadow.Default,
    shadowColor: Color = EnhancedShadows.ShadowColors.Glassmorphism,
    shape: androidx.compose.ui.graphics.Shape = RoundedCornerShape(16.dp),
    animated: Boolean = true
): Modifier {
    return if (animated) {
        this.graphicsLayer {
            shadowElevation = shadowType.elevation
        }
    } else {
        this.shadow(
            elevation = shadowType.elevation.dp,
            shape = shape,
            spotColor = shadowColor,
            ambientColor = shadowColor.copy(alpha = shadowColor.alpha * 0.5f)
        )
    }
}

/**
 * Multi-layer shadow modifier for complex depth effects
 */
fun Modifier.multiLayerShadow(
    shadows: List<Pair<Float, Color>>,
    shape: androidx.compose.ui.graphics.Shape = RoundedCornerShape(16.dp)
): Modifier {
    var modifiedModifier = this
    
    shadows.forEach { (elevation, color) ->
        modifiedModifier = modifiedModifier.shadow(
            elevation = elevation.dp,
            shape = shape,
            spotColor = color,
            ambientColor = color.copy(alpha = color.alpha * 0.6f)
        )
    }
    
    return modifiedModifier
}

/**
 * Animated shadow modifier with smooth transitions
 */
@Composable
fun Modifier.animatedShadow(
    targetElevation: Float,
    animationDuration: Int = 300,
    shape: androidx.compose.ui.graphics.Shape = RoundedCornerShape(16.dp),
    shadowColor: Color = EnhancedShadows.ShadowColors.Default
): Modifier {
    val animatedElevation by animateFloatAsState(
        targetValue = targetElevation,
        animationSpec = tween(durationMillis = animationDuration),
        label = "shadow_elevation"
    )
    
    return this.graphicsLayer {
        shadowElevation = animatedElevation
    }
}

/**
 * Glassmorphism card with enhanced shadows
 */
@Composable
fun GlassmorphismCardWithShadows(
    modifier: Modifier = Modifier,
    shadowType: EnhancedShadows.GlassmorphismShadow = EnhancedShadows.GlassmorphismShadow.Default,
    shadowColor: Color = EnhancedShadows.ShadowColors.Glassmorphism,
    content: @Composable () -> Unit
) {
    Box(
        modifier = modifier
            .glassmorphismShadow(shadowType, shadowColor)
            .clip(RoundedCornerShape(16.dp))
            .background(
                color = Color.White.copy(alpha = 0.1f),
                shape = RoundedCornerShape(16.dp)
            )
    ) {
        content()
    }
}

/**
 * Depth-aware card with progressive shadows
 */
@Composable
fun DepthAwareCard(
    modifier: Modifier = Modifier,
    depthLevel: EnhancedShadows.DepthLevel = EnhancedShadows.DepthLevel.Level2,
    shadowColor: Color = EnhancedShadows.ShadowColors.Default,
    content: @Composable () -> Unit
) {
    Box(
        modifier = modifier
            .enhancedShadow(depthLevel, shadowColor)
            .clip(RoundedCornerShape(16.dp))
            .background(
                color = Color.White.copy(alpha = 0.95f),
                shape = RoundedCornerShape(16.dp)
            )
    ) {
        content()
    }
}

/**
 * Layered shadow system for complex UI elements
 */
@Composable
fun LayeredShadowCard(
    modifier: Modifier = Modifier,
    primaryShadow: Pair<Float, Color>,
    secondaryShadow: Pair<Float, Color>? = null,
    tertiaryShadow: Pair<Float, Color>? = null,
    content: @Composable () -> Unit
) {
    val shadows = mutableListOf(primaryShadow)
    secondaryShadow?.let { shadows.add(it) }
    tertiaryShadow?.let { shadows.add(it) }
    
    Box(
        modifier = modifier
            .multiLayerShadow(shadows)
            .clip(RoundedCornerShape(16.dp))
            .background(
                color = Color.White.copy(alpha = 0.9f),
                shape = RoundedCornerShape(16.dp)
            )
    ) {
        content()
    }
}

/**
 * Hover effect shadow modifier
 */
@Composable
fun Modifier.hoverShadow(
    isHovered: Boolean,
    defaultElevation: Float = 4f,
    hoverElevation: Float = 12f,
    animationDuration: Int = 200,
    shadowColor: Color = EnhancedShadows.ShadowColors.Default
): Modifier {
    val targetElevation = if (isHovered) hoverElevation else defaultElevation
    
    return this.animatedShadow(
        targetElevation = targetElevation,
        animationDuration = animationDuration,
        shadowColor = shadowColor
    )
}

/**
 * Focus effect shadow modifier
 */
@Composable
fun Modifier.focusShadow(
    isFocused: Boolean,
    defaultElevation: Float = 4f,
    focusElevation: Float = 16f,
    focusColor: Color = BrainSparkDesign.Colors.Primary.copy(alpha = 0.3f),
    animationDuration: Int = 150
): Modifier {
    val targetElevation = if (isFocused) focusElevation else defaultElevation
    val shadowColor = if (isFocused) focusColor else EnhancedShadows.ShadowColors.Default
    
    return this.animatedShadow(
        targetElevation = targetElevation,
        animationDuration = animationDuration,
        shadowColor = shadowColor
    )
}

/**
 * Shadow utilities for common use cases
 */
object ShadowUtils {
    
    /**
     * Create a subtle card shadow
     */
    fun Modifier.subtleCardShadow(): Modifier = 
        this.enhancedShadow(EnhancedShadows.DepthLevel.Level1)
    
    /**
     * Create a prominent card shadow
     */
    fun Modifier.prominentCardShadow(): Modifier = 
        this.enhancedShadow(EnhancedShadows.DepthLevel.Level3)
    
    /**
     * Create a floating element shadow
     */
    fun Modifier.floatingShadow(): Modifier = 
        this.enhancedShadow(EnhancedShadows.DepthLevel.Level4)
    
    /**
     * Create a modal shadow
     */
    fun Modifier.modalShadow(): Modifier = 
        this.enhancedShadow(EnhancedShadows.DepthLevel.Level5)
    
    /**
     * Create a glassmorphism effect shadow
     */
    fun Modifier.glassmorphismEffect(): Modifier = 
        this.glassmorphismShadow(EnhancedShadows.GlassmorphismShadow.Default)
    
    /**
     * Create a prominent glassmorphism shadow
     */
    fun Modifier.prominentGlassmorphism(): Modifier = 
        this.glassmorphismShadow(EnhancedShadows.GlassmorphismShadow.Prominent)
}
