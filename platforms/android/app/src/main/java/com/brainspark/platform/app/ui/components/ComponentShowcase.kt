package com.brainspark.platform.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.brainspark.platform.app.design.BrainSparkDesign
import com.brainspark.platform.app.ui.theme.spark.GlassmorphismCard

/**
 * Component Showcase Screen
 * 
 * Demonstrates all the new glassmorphism and enhanced UI components:
 * - GlassmorphismCard variants
 * - Enhanced shadows and depth
 * - Platform icons
 * - Micro-interactions and animations
 * - Loading states and effects
 */
@Composable
fun ComponentShowcase(
    modifier: Modifier = Modifier
) {
    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(BrainSparkDesign.Colors.Background)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp)
    ) {
        item {
            ShowcaseHeader()
        }
        
        item {
            GlassmorphismShowcase()
        }
        
        item {
            ShadowSystemShowcase()
        }
        
        item {
            PlatformIconsShowcase()
        }
        
        item {
            MicroInteractionsShowcase()
        }
        
        item {
            LoadingStatesShowcase()
        }
    }
}

@Composable
private fun ShowcaseHeader() {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = BrainSparkDesign.Colors.Primary.copy(alpha = 0.1f)
        )
    ) {
        Column(
            modifier = Modifier.padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = "🎨 Component Showcase",
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = BrainSparkDesign.Colors.Primary
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Explore the new glassmorphism and enhanced UI components",
                style = MaterialTheme.typography.bodyMedium,
                color = BrainSparkDesign.Colors.Foreground
            )
        }
    }
}

@Composable
private fun GlassmorphismShowcase() {
    Column {
        Text(
            text = "Glassmorphism Cards",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = BrainSparkDesign.Colors.Foreground
        )
        Spacer(modifier = Modifier.height(16.dp))
        
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            GlassmorphismCard(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = "Default",
                    style = MaterialTheme.typography.bodyMedium,
                    color = BrainSparkDesign.Colors.Foreground
                )
            }
            
            GlassmorphismCard(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = "Elevated",
                    style = MaterialTheme.typography.bodyMedium,
                    color = BrainSparkDesign.Colors.Foreground
                )
            }
        }
        
        Spacer(modifier = Modifier.height(16.dp))
        
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            GlassmorphismCard(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = "Primary",
                    style = MaterialTheme.typography.bodyMedium,
                    color = BrainSparkDesign.Colors.Foreground
                )
            }
            
            GlassmorphismCard(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = "Secondary",
                    style = MaterialTheme.typography.bodyMedium,
                    color = BrainSparkDesign.Colors.Foreground
                )
            }
        }
    }
}

@Composable
private fun ShadowSystemShowcase() {
    Column {
        Text(
            text = "Enhanced Shadow System",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = BrainSparkDesign.Colors.Foreground
        )
        Spacer(modifier = Modifier.height(16.dp))
        
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            GlassmorphismCard(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = "Level 1",
                    style = MaterialTheme.typography.bodyMedium,
                    modifier = Modifier.padding(16.dp)
                )
            }
            
            GlassmorphismCard(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = "Level 3",
                    style = MaterialTheme.typography.bodyMedium,
                    modifier = Modifier.padding(16.dp)
                )
            }
        }
        
        Spacer(modifier = Modifier.height(16.dp))
        
        GlassmorphismCard(
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(
                text = "Glassmorphism with Prominent Shadow",
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.padding(16.dp)
            )
        }
    }
}

@Composable
private fun PlatformIconsShowcase() {
    Column {
        Text(
            text = "Platform Icons",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = BrainSparkDesign.Colors.Foreground
        )
        Spacer(modifier = Modifier.height(16.dp))
        
        // Icon styles
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            PlatformType.values().take(4).forEach { platform ->
                PlatformIcon(
                    platformType = platform,
                    style = IconStyle.FILLED,
                    size = 40.dp
                )
            }
        }
        
        Spacer(modifier = Modifier.height(16.dp))
        
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            PlatformType.values().take(4).forEach { platform ->
                PlatformIcon(
                    platformType = platform,
                    style = IconStyle.GLASSMORPHISM,
                    size = 40.dp
                )
            }
        }
        
        Spacer(modifier = Modifier.height(16.dp))
        
        PlatformIconGrid(
            platforms = PlatformType.values().toList(),
            style = IconStyle.OUTLINE,
            iconSize = 32.dp,
            spacing = 12.dp,
            onPlatformClick = { /* Handle click */ }
        )
    }
}

@Composable
private fun MicroInteractionsShowcase() {
    Column {
        Text(
            text = "Micro-interactions & Animations",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = BrainSparkDesign.Colors.Foreground
        )
        Spacer(modifier = Modifier.height(16.dp))
        
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Loading Spinner
            Column(
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                LoadingSpinner(size = 32.dp)
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Spinner",
                    style = MaterialTheme.typography.bodySmall
                )
            }
            
            // Pulse
            Column(
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Pulse(
                    modifier = Modifier.size(32.dp),
                    color = BrainSparkDesign.Colors.Primary
                )
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Pulse",
                    style = MaterialTheme.typography.bodySmall
                )
            }
            
            // Bounce
            Column(
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                BounceAnimation {
                    Box(
                        modifier = Modifier
                            .size(32.dp)
                            .background(
                                color = BrainSparkDesign.Colors.Secondary,
                                shape = RoundedCornerShape(16.dp)
                            )
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Bounce",
                    style = MaterialTheme.typography.bodySmall
                )
            }
        }
        
        Spacer(modifier = Modifier.height(16.dp))
        
        // Progress Bar
        Column {
            Text(
                text = "Progress: 75%",
                style = MaterialTheme.typography.bodyMedium
            )
            Spacer(modifier = Modifier.height(8.dp))
            ProgressBar(
                progress = 0.75f,
                modifier = Modifier.fillMaxWidth(),
                height = 12.dp
            )
        }
    }
}

@Composable
private fun LoadingStatesShowcase() {
    Column {
        Text(
            text = "Loading States & Effects",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = BrainSparkDesign.Colors.Foreground
        )
        Spacer(modifier = Modifier.height(16.dp))
        
        // Skeleton Loaders
        Column(
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Skeleton(height = 20.dp)
            Skeleton(width = 200.dp, height = 16.dp)
            Skeleton(width = 150.dp, height = 16.dp)
        }
        
        Spacer(modifier = Modifier.height(16.dp))
        
        // Shimmer Effect
        ShimmerEffect {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(80.dp),
                colors = CardDefaults.cardColors(
                    containerColor = BrainSparkDesign.Colors.Card
                )
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(16.dp)
                ) {
                    Text(
                        text = "Shimmer Effect Card",
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        }
    }
}
