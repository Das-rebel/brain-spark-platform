package com.brainspark.platform.app.ui.theme.spark

import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp
import com.brainspark.platform.app.design.BrainSparkDesign

/**
 * Glassmorphism Background Component
 * Creates a modern glassmorphism background with animated gradients and blur effects
 */
@Composable
fun GlassmorphismBackground(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    val infiniteTransition = rememberInfiniteTransition(label = "background")
    
    // Animated gradient rotation
    val gradientRotation by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(20000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "gradient_rotation"
    )
    
    // Subtle floating animation
    val floatingOffset by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(8000, easing = EaseInOut),
            repeatMode = RepeatMode.Reverse
        ),
        label = "floating"
    )
    
    Box(
        modifier = modifier.fillMaxSize()
    ) {
        // Animated gradient background
        Box(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer {
                    rotationZ = gradientRotation
                }
                .background(
                    brush = BrainSparkDesign.Gradients.BackgroundGradient,
                    shape = RoundedCornerShape(0.dp)
                )
        )
        
        // Floating glassmorphism orbs
        FloatingGlassmorphismOrb(
            modifier = Modifier
                .size(200.dp)
                .offset(
                    x = (floatingOffset * 100).dp,
                    y = (floatingOffset * 50).dp
                )
                .graphicsLayer {
                    alpha = 0.3f
                }
        )
        
        FloatingGlassmorphismOrb(
            modifier = Modifier
                .size(150.dp)
                .offset(
                    x = ((1f - floatingOffset) * 150).dp,
                    y = ((1f - floatingOffset) * 100).dp
                )
                .graphicsLayer {
                    alpha = 0.2f
                }
        )
        
        // Main content with glassmorphism overlay
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    color = Color.White.copy(alpha = 0.05f)
                )
        ) {
            content()
        }
    }
}

@Composable
private fun FloatingGlassmorphismOrb(
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(50))
            .background(
                brush = BrainSparkDesign.Gradients.GlassmorphismGradient
            )
            .blur(BrainSparkDesign.Glassmorphism.BackdropBlur)
    )
}

/**
 * Glassmorphism Header Background
 * Specialized glassmorphism background for headers with enhanced effects
 */
@Composable
fun GlassmorphismHeaderBackground(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    val infiniteTransition = rememberInfiniteTransition(label = "header_background")
    
    // Subtle shimmer effect
    val shimmerOffset by infiniteTransition.animateFloat(
        initialValue = -1f,
        targetValue = 2f,
        animationSpec = infiniteRepeatable(
            animation = tween(3000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "shimmer"
    )
    
    Box(
        modifier = modifier
    ) {
        // Base gradient background
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    brush = BrainSparkDesign.Gradients.SakuraGradient
                )
        )
        
        // Shimmer effect overlay
        Box(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer {
                    translationX = shimmerOffset * 300f
                }
                .background(
                    brush = Brush.linearGradient(
                        colors = listOf(
                            Color.Transparent,
                            Color.White.copy(alpha = 0.1f),
                            Color.Transparent
                        )
                    )
                )
        )
        
        // Glassmorphism overlay
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    color = Color.White.copy(alpha = 0.1f)
                )
                .blur(BrainSparkDesign.Glassmorphism.BackdropBlur)
        )
        
        // Content
        content()
    }
}

/**
 * Glassmorphism Card Background
 * Background component for individual cards with glassmorphism effects
 */
@Composable
fun GlassmorphismCardBackground(
    modifier: Modifier = Modifier,
    shape: RoundedCornerShape = RoundedCornerShape(16.dp),
    content: @Composable () -> Unit
) {
    Box(
        modifier = modifier
            .clip(shape)
            .background(
                color = Color.White.copy(alpha = 0.1f)
            )
            .blur(BrainSparkDesign.Glassmorphism.BackdropBlur)
    ) {
        // Subtle inner glow
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    brush = BrainSparkDesign.Gradients.GlassmorphismBorderGradient,
                    shape = shape
                )
        )
        
        // Content
        content()
    }
}
