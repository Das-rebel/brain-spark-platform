/* Brain Spark Knowledge Management Platform - Glassmorphism Components */
package com.brainspark.app.ui.components

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.brainspark.app.design.BrainSparkColors
import com.brainspark.app.design.BrainSparkGradients
import com.brainspark.app.design.BrainSparkSpacing
import kotlin.math.*
import kotlin.random.Random

/**
 * Brain Spark Glass Card Component
 * Glassmorphism effect with backdrop blur and transparency
 */
@Composable
fun BrainSparkGlassCard(
    modifier: Modifier = Modifier,
    alpha: Float = 0.9f,
    blurRadius: Float = 12f,
    borderWidth: Float = 1f,
    elevation: Float = 8f,
    content: @Composable () -> Unit
) {
    Card(
        modifier = modifier
            .shadow(
                elevation = elevation.dp,
                shape = RoundedCornerShape(16.dp),
                ambientColor = BrainSparkColors.Primary.copy(alpha = 0.1f),
                spotColor = BrainSparkColors.Primary.copy(alpha = 0.2f)
            ),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = BrainSparkColors.Surface.copy(alpha = alpha)
        ),
        border = BorderStroke(
            width = borderWidth.dp,
            color = BrainSparkColors.GlassLight
        )
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    Brush.linearGradient(
                        colors = listOf(
                            BrainSparkColors.GlassWhite.copy(alpha = 0.1f),
                            BrainSparkColors.GlassLight.copy(alpha = 0.05f)
                        )
                    )
                )
                .padding(BrainSparkSpacing.Medium)
        ) {
            content()
        }
    }
}

/**
 * Brain Spark Compact Glass Card
 * Smaller glassmorphism card for stats and metrics
 */
@Composable
fun BrainSparkCompactGlassCard(
    modifier: Modifier = Modifier,
    alpha: Float = 0.95f,
    content: @Composable () -> Unit
) {
    Card(
        modifier = modifier,
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(
            containerColor = BrainSparkColors.Surface.copy(alpha = alpha)
        ),
        border = BorderStroke(
            width = 0.5.dp,
            color = BrainSparkColors.GlassLight
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    Brush.radialGradient(
                        colors = listOf(
                            BrainSparkColors.GlassWhite.copy(alpha = 0.08f),
                            BrainSparkColors.GlassLight.copy(alpha = 0.03f)
                        ),
                        radius = 100f
                    )
                )
                .padding(BrainSparkSpacing.Small)
        ) {
            content()
        }
    }
}

/**
 * Brain Spark Hero Glass Card
 * Large glassmorphism card for main dashboard sections
 */
@Composable
fun BrainSparkHeroGlassCard(
    modifier: Modifier = Modifier,
    alpha: Float = 0.85f,
    content: @Composable () -> Unit
) {
    Card(
        modifier = modifier
            .shadow(
                elevation = 16.dp,
                shape = RoundedCornerShape(20.dp),
                ambientColor = BrainSparkColors.Primary.copy(alpha = 0.15f),
                spotColor = BrainSparkColors.Primary.copy(alpha = 0.25f)
            ),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(
            containerColor = BrainSparkColors.Surface.copy(alpha = alpha)
        ),
        border = BorderStroke(
            width = 1.5.dp,
            brush = Brush.linearGradient(
                colors = listOf(
                    BrainSparkColors.Primary.copy(alpha = 0.3f),
                    BrainSparkColors.Secondary.copy(alpha = 0.2f),
                    BrainSparkColors.Actionable.copy(alpha = 0.3f)
                )
            )
        )
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    Brush.linearGradient(
                        colors = listOf(
                            BrainSparkColors.GlassWhite.copy(alpha = 0.12f),
                            BrainSparkColors.GlassLight.copy(alpha = 0.08f),
                            BrainSparkColors.Primary.copy(alpha = 0.02f)
                        ),
                        start = Offset(0f, 0f),
                        end = Offset(1000f, 1000f)
                    )
                )
                .padding(BrainSparkSpacing.Large)
        ) {
            content()
        }
    }
}

/**
 * Floating Particle System
 * Animated particles for Brain Spark background
 */
@Composable
fun FloatingParticles(
    modifier: Modifier = Modifier,
    particleCount: Int = 12,
    colors: List<Color> = listOf(
        BrainSparkColors.Primary.copy(alpha = 0.3f),
        BrainSparkColors.Secondary.copy(alpha = 0.2f),
        BrainSparkColors.Actionable.copy(alpha = 0.25f),
        BrainSparkColors.SageGreen.copy(alpha = 0.2f)
    )
) {
    val particles = remember {
        (0 until particleCount).map { index ->
            ParticleState(
                x = Random.nextFloat(),
                y = Random.nextFloat(),
                size = Random.nextFloat() * 8f + 4f,
                speedX = (Random.nextFloat() - 0.5f) * 0.02f,
                speedY = (Random.nextFloat() - 0.5f) * 0.02f,
                color = colors[index % colors.size],
                rotation = Random.nextFloat() * 360f,
                rotationSpeed = (Random.nextFloat() - 0.5f) * 2f
            )
        }
    }
    
    val infiniteTransition = rememberInfiniteTransition(label = "particles")
    val animationTime by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(10000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "particle_animation"
    )
    
    Canvas(modifier = modifier.fillMaxSize()) {
        particles.forEach { particle ->
            // Update particle position
            val newX = (particle.x + particle.speedX * animationTime) % 1f
            val newY = (particle.y + particle.speedY * animationTime) % 1f
            val newRotation = particle.rotation + particle.rotationSpeed * animationTime
            
            // Draw particle
            val x = newX * size.width
            val y = newY * size.height
            
            rotate(newRotation, Offset(x, y)) {
                drawCircle(
                    color = particle.color,
                    radius = particle.size,
                    center = Offset(x, y),
                    alpha = 0.6f + 0.4f * sin(animationTime * 2 * PI).toFloat()
                )
            }
        }
    }
}

/**
 * Particle State Data Class
 */
private data class ParticleState(
    val x: Float,
    val y: Float,
    val size: Float,
    val speedX: Float,
    val speedY: Float,
    val color: Color,
    val rotation: Float,
    val rotationSpeed: Float
)

/**
 * Brain Spark Gradient Header Background
 * Animated gradient background for dashboard header
 */
@Composable
fun BrainSparkGradientBackground(
    modifier: Modifier = Modifier,
    isAnimated: Boolean = true
) {
    val infiniteTransition = rememberInfiniteTransition(label = "gradient")
    
    val animatedOffset by if (isAnimated) {
        infiniteTransition.animateFloat(
            initialValue = 0f,
            targetValue = 1f,
            animationSpec = infiniteRepeatable(
                animation = tween(8000, easing = LinearEasing),
                repeatMode = RepeatMode.Reverse
            ),
            label = "gradient_animation"
        )
    } else {
        remember { mutableStateOf(0f) }
    }
    
    Box(
        modifier = modifier
            .fillMaxWidth()
            .background(
                Brush.linearGradient(
                    colors = listOf(
                        BrainSparkColors.Primary,
                        BrainSparkColors.Secondary.copy(alpha = 0.9f),
                        BrainSparkColors.Actionable,
                        BrainSparkColors.Primary.copy(alpha = 0.8f)
                    ),
                    start = Offset(0f, animatedOffset * 500f),
                    end = Offset(1000f, 1000f + animatedOffset * 500f)
                )
            )
    ) {
        // Overlay floating particles
        FloatingParticles(
            modifier = Modifier.fillMaxSize(),
            particleCount = 8
        )
        
        // Subtle overlay for text readability
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        colors = listOf(
                            Color.Transparent,
                            BrainSparkColors.GlassOverlay
                        )
                    )
                )
        )
    }
}

/**
 * Brain Spark Hover Effect Modifier
 * Adds hover/press animation effects
 */
@Composable
fun Modifier.brainSparkHover(
    enabled: Boolean = true,
    scaleEffect: Float = 0.98f,
    elevationChange: Float = 2f
): Modifier {
    var isPressed by remember { mutableStateOf(false) }
    
    val scale by animateFloatAsState(
        targetValue = if (isPressed && enabled) scaleEffect else 1f,
        animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
        label = "scale"
    )
    
    val elevation by animateFloatAsState(
        targetValue = if (isPressed && enabled) elevationChange else 0f,
        animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
        label = "elevation"
    )
    
    return this
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
            shadowElevation = elevation
        }
        .clickable(
            interactionSource = remember { MutableInteractionSource() },
            indication = null
        ) {
            isPressed = !isPressed
        }
}

/**
 * Brain Spark Loading Shimmer Effect
 */
@Composable
fun BrainSparkShimmer(
    modifier: Modifier = Modifier,
    isLoading: Boolean = true
) {
    val infiniteTransition = rememberInfiniteTransition(label = "shimmer")
    
    val shimmerOffset by infiniteTransition.animateFloat(
        initialValue = -1000f,
        targetValue = 1000f,
        animationSpec = infiniteRepeatable(
            animation = tween(1500, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "shimmer_offset"
    )
    
    if (isLoading) {
        Box(
            modifier = modifier
                .background(
                    Brush.linearGradient(
                        colors = listOf(
                            BrainSparkColors.SurfaceVariant.copy(alpha = 0.3f),
                            BrainSparkColors.Primary.copy(alpha = 0.1f),
                            BrainSparkColors.SurfaceVariant.copy(alpha = 0.3f)
                        ),
                        start = Offset(shimmerOffset - 100f, 0f),
                        end = Offset(shimmerOffset + 100f, 100f)
                    ),
                    RoundedCornerShape(8.dp)
                )
        )
    }
}

/**
 * Brain Spark Pulse Animation
 * Subtle pulse effect for active elements
 */
@Composable
fun Modifier.brainSparkPulse(
    enabled: Boolean = true,
    minAlpha: Float = 0.7f,
    maxAlpha: Float = 1f,
    duration: Int = 2000
): Modifier {
    val infiniteTransition = rememberInfiniteTransition(label = "pulse")
    
    val alpha by if (enabled) {
        infiniteTransition.animateFloat(
            initialValue = minAlpha,
            targetValue = maxAlpha,
            animationSpec = infiniteRepeatable(
                animation = tween(duration, easing = FastOutSlowInEasing),
                repeatMode = RepeatMode.Reverse
            ),
            label = "pulse_alpha"
        )
    } else {
        remember { mutableStateOf(1f) }
    }
    
    return this.alpha(alpha)
}
