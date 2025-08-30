package com.brainspark.platform.app.ui.components

import androidx.compose.animation.core.*
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.brainspark.platform.app.design.BrainSparkDesign

/**
 * Micro-interactions and Animations Component
 * 
 * Provides smooth animations, hover effects, loading states, and micro-interactions:
 * - Hover effects with scale and elevation
 * - Smooth transitions and loading animations
 * - Loading spinners and skeleton loaders
 * - Performance-optimized animations
 * 
 * Based on Figma design requirements for Brain Spark Platform
 */

/**
 * Loading Spinner Component
 */
@Composable
fun LoadingSpinner(
    modifier: Modifier = Modifier,
    size: Dp = 32.dp,
    color: Color = BrainSparkDesign.Colors.Primary,
    strokeWidth: Dp = 3.dp
) {
    val infiniteTransition = rememberInfiniteTransition(label = "spinner")
    val rotation by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(1000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "rotation"
    )
    
    Box(
        modifier = modifier
            .size(size)
            .graphicsLayer {
                rotationZ = rotation
            },
        contentAlignment = Alignment.Center
    ) {
        CircularProgressIndicator(
            modifier = Modifier.fillMaxSize(),
            color = color,
            strokeWidth = strokeWidth,
            trackColor = color.copy(alpha = 0.2f)
        )
    }
}

/**
 * Skeleton Loader Component
 */
@Composable
fun Skeleton(
    modifier: Modifier = Modifier,
    width: Dp? = null,
    height: Dp = 16.dp,
    cornerRadius: Dp = 8.dp
) {
    val infiniteTransition = rememberInfiniteTransition(label = "skeleton")
    val alpha by infiniteTransition.animateFloat(
        initialValue = 0.3f,
        targetValue = 0.7f,
        animationSpec = infiniteRepeatable(
            animation = tween(1000, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "alpha"
    )
    
    Box(
        modifier = modifier
            .then(
                if (width != null) Modifier.width(width) else Modifier.fillMaxWidth()
            )
            .height(height)
            .clip(RoundedCornerShape(cornerRadius))
            .background(
                color = BrainSparkDesign.Colors.Muted.copy(alpha = alpha)
            )
    )
}

/**
 * Progress Bar Component
 */
@Composable
fun ProgressBar(
    progress: Float,
    modifier: Modifier = Modifier,
    height: Dp = 8.dp,
    backgroundColor: Color = BrainSparkDesign.Colors.Muted,
    progressColor: Color = BrainSparkDesign.Colors.Primary,
    cornerRadius: Dp = 4.dp
) {
    Box(
        modifier = modifier
            .height(height)
            .clip(RoundedCornerShape(cornerRadius))
            .background(backgroundColor)
    ) {
        Box(
            modifier = Modifier
                .fillMaxHeight()
                .fillMaxWidth(progress)
                .clip(RoundedCornerShape(cornerRadius))
                .background(progressColor)
        )
    }
}

/**
 * Pulse Animation Component
 */
@Composable
fun Pulse(
    modifier: Modifier = Modifier,
    color: Color = BrainSparkDesign.Colors.Primary,
    duration: Int = 1000
) {
    val infiniteTransition = rememberInfiniteTransition(label = "pulse")
    val scale by infiniteTransition.animateFloat(
        initialValue = 1f,
        targetValue = 1.2f,
        animationSpec = infiniteRepeatable(
            animation = tween(duration, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "scale"
    )
    
    val alpha by infiniteTransition.animateFloat(
        initialValue = 1f,
        targetValue = 0.5f,
        animationSpec = infiniteRepeatable(
            animation = tween(duration, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "alpha"
    )
    
    Box(
        modifier = modifier
            .scale(scale)
            .graphicsLayer {
                this.alpha = alpha
            }
            .background(
                color = color,
                shape = CircleShape
            )
    )
}

/**
 * Hover Effect Modifier
 */
@Composable
fun Modifier.hoverEffect(
    isHovered: Boolean,
    scale: Float = 1.05f,
    elevation: Float = 8f,
    animationDuration: Int = 200
): Modifier {
    val animatedScale by animateFloatAsState(
        targetValue = if (isHovered) scale else 1f,
        animationSpec = tween(animationDuration),
        label = "hover_scale"
    )
    
    val animatedElevation by animateFloatAsState(
        targetValue = if (isHovered) elevation else 0f,
        animationSpec = tween(animationDuration),
        label = "hover_elevation"
    )
    
    return this
        .scale(animatedScale)
        .graphicsLayer {
            shadowElevation = animatedElevation
        }
}

/**
 * Focus Effect Modifier
 */
@Composable
fun Modifier.focusEffect(
    isFocused: Boolean,
    scale: Float = 1.02f,
    elevation: Float = 4f,
    animationDuration: Int = 150
): Modifier {
    val animatedScale by animateFloatAsState(
        targetValue = if (isFocused) scale else 1f,
        animationSpec = tween(animationDuration),
        label = "focus_scale"
    )
    
    val animatedElevation by animateFloatAsState(
        targetValue = if (isFocused) elevation else 0f,
        animationSpec = tween(animationDuration),
        label = "focus_elevation"
    )
    
    return this
        .scale(animatedScale)
        .graphicsLayer {
            shadowElevation = animatedElevation
        }
}

/**
 * Shimmer Effect Component
 */
@Composable
fun ShimmerEffect(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    val infiniteTransition = rememberInfiniteTransition(label = "shimmer")
    val translateAnim by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1000f,
        animationSpec = infiniteRepeatable(
            animation = tween(1000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "shimmer_translate"
    )
    
    Box(modifier = modifier) {
        content()
        
        // Shimmer overlay
        Box(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer {
                    translationX = translateAnim
                }
                .background(
                    brush = Brush.linearGradient(
                        colors = listOf(
                            Color.Transparent,
                            Color.White.copy(alpha = 0.3f),
                            Color.Transparent
                        )
                    )
                )
        )
    }
}

/**
 * Bounce Animation Component
 */
@Composable
fun BounceAnimation(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    val infiniteTransition = rememberInfiniteTransition(label = "bounce")
    val scale by infiniteTransition.animateFloat(
        initialValue = 1f,
        targetValue = 1.1f,
        animationSpec = infiniteRepeatable(
            animation = tween(500, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "bounce_scale"
    )
    
    Box(
        modifier = modifier.scale(scale)
    ) {
        content()
    }
}

/**
 * Fade In Animation Component
 */
@Composable
fun FadeInAnimation(
    visible: Boolean,
    modifier: Modifier = Modifier,
    duration: Int = 300,
    content: @Composable () -> Unit
) {
    val alpha by animateFloatAsState(
        targetValue = if (visible) 1f else 0f,
        animationSpec = tween(duration),
        label = "fade_alpha"
    )
    
    Box(
        modifier = modifier.graphicsLayer {
            this.alpha = alpha
        }
    ) {
        content()
    }
}

/**
 * Slide In Animation Component
 */
@Composable
fun SlideInAnimation(
    visible: Boolean,
    modifier: Modifier = Modifier,
    duration: Int = 300,
    slideDirection: SlideDirection = SlideDirection.Up,
    content: @Composable () -> Unit
) {
    val offset by animateDpAsState(
        targetValue = if (visible) 0.dp else when (slideDirection) {
            SlideDirection.Up -> 50.dp
            SlideDirection.Down -> -50.dp
            SlideDirection.Left -> 50.dp
            SlideDirection.Right -> -50.dp
        },
        animationSpec = tween(duration),
        label = "slide_offset"
    )
    
    Box(
        modifier = modifier.offset(
            x = when (slideDirection) {
                SlideDirection.Left, SlideDirection.Right -> offset
                else -> 0.dp
            },
            y = when (slideDirection) {
                SlideDirection.Up, SlideDirection.Down -> offset
                else -> 0.dp
            }
        )
    ) {
        content()
    }
}

/**
 * Slide direction enum
 */
enum class SlideDirection {
    Up, Down, Left, Right
}
