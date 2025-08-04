package com.brainspark.app.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.brainspark.app.design.BrainSparkTokens
import com.brainspark.app.ui.components.BrainSparkCard
import com.brainspark.app.ui.components.BrainSparkGradient
import kotlinx.coroutines.delay

/**
 * Brain Spark Dashboard Screen - Main dashboard with Japanese stationery aesthetics
 * and modern Brain Spark branding
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BrainSparkDashboardScreen(
    onSearchClick: () -> Unit = {},
    onChatClick: () -> Unit = {},
    onCollectionsClick: () -> Unit = {},
    onAnalyticsClick: () -> Unit = {},
    modifier: Modifier = Modifier
) {
    val listState = rememberLazyListState()
    
    // Mock data for dashboard
    val stats = remember {
        listOf(
            DashboardStat("2.8k", "Total Items", "+18%", "📚"),
            DashboardStat("47", "This Week", "+8%", "⭐"),
            DashboardStat("24h", "Reading Time", "+2.5h", "⏱️"),
            DashboardStat("94%", "AI Trained", "+5%", "🧠")
        )
    }
    
    val features = remember {
        listOf(
            FeatureCard(
                "Smart Collections",
                "AI-curated bookmark collections with learning paths",
                "📚",
                BrainSparkGradient.Sakura,
                onCollectionsClick
            ),
            FeatureCard(
                "AI Knowledge Assistant",
                "Chat with your saved knowledge using natural language",
                "💬",
                BrainSparkGradient.Primary,
                onChatClick
            ),
            FeatureCard(
                "Semantic Search",
                "Find anything with AI-powered understanding",
                "🔍",
                BrainSparkGradient.Gold,
                onSearchClick
            ),
            FeatureCard(
                "Analytics Dashboard",
                "Insights into your learning patterns and progress",
                "📊",
                BrainSparkGradient.Bamboo,
                onAnalyticsClick
            )
        )
    }

    LazyColumn(
        state = listState,
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(0.dp),
        verticalArrangement = Arrangement.spacedBy(0.dp)
    ) {
        // Hero Section
        item {
            BrainSparkHeroSection()
        }
        
        // Quick Stats Section
        item {
            QuickStatsSection(stats = stats)
        }
        
        // Feature Highlights Section
        item {
            FeatureHighlightsSection(features = features)
        }
        
        // Japanese Quote Section
        item {
            JapaneseQuoteSection()
        }
        
        // Bottom Spacing
        item {
            Spacer(modifier = Modifier.height(100.dp))
        }
    }
}

@Composable
private fun BrainSparkHeroSection() {
    var isVisible by remember { mutableStateOf(false) }
    
    val fadeInAnimation by animateFloatAsState(
        targetValue = if (isVisible) 1f else 0f,
        animationSpec = tween(durationMillis = 1000, easing = FastOutSlowInEasing),
        label = "heroFadeIn"
    )
    
    LaunchedEffect(Unit) {
        delay(300)
        isVisible = true
    }
    
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(
                brush = Brush.verticalGradient(
                    colors = listOf(
                        BrainSparkTokens.Colors.Primary.Default,
                        BrainSparkTokens.Colors.Primary.Default.copy(alpha = 0.8f)
                    )
                )
            )
            .graphicsLayer { alpha = fadeInAnimation }
    ) {
        // Background pattern overlay
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    brush = Brush.radialGradient(
                        colors = listOf(
                            BrainSparkTokens.Colors.Japanese.Washi.copy(alpha = 0.1f),
                            Color.Transparent
                        ),
                        radius = 800f
                    )
                )
        )
        
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(BrainSparkTokens.Spacing.Large),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // App Icon
            Row(
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .background(
                            color = BrainSparkTokens.Colors.Japanese.Sakura.copy(alpha = 0.2f),
                            shape = RoundedCornerShape(12.dp)
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "🧠",
                        fontSize = 24.sp
                    )
                }
                
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .background(
                            color = Color.White.copy(alpha = 0.2f),
                            shape = RoundedCornerShape(12.dp)
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "✨",
                        fontSize = 24.sp
                    )
                }
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            // Title
            Text(
                text = "Brain Spark",
                style = MaterialTheme.typography.displayMedium.copy(
                    fontWeight = FontWeight.Light,
                    letterSpacing = 1.sp
                ),
                color = Color.White,
                textAlign = TextAlign.Center
            )
            
            Spacer(modifier = Modifier.height(8.dp))
            
            // Subtitle
            Text(
                text = "Knowledge Management",
                style = MaterialTheme.typography.titleLarge.copy(
                    fontWeight = FontWeight.Medium
                ),
                color = BrainSparkTokens.Colors.Japanese.Sakura,
                textAlign = TextAlign.Center
            )
            
            Spacer(modifier = Modifier.height(16.dp))
            
            // Description
            Text(
                text = "Your digital knowledge companion. Organize, discover, and connect your thoughts with Japanese stationery elegance.",
                style = MaterialTheme.typography.bodyLarge.copy(
                    lineHeight = 24.sp
                ),
                color = Color.White.copy(alpha = 0.9f),
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(horizontal = 16.dp)
            )
            
            Spacer(modifier = Modifier.height(32.dp))
        }
    }
}

@Composable
private fun QuickStatsSection(stats: List<DashboardStat>) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(BrainSparkTokens.Colors.Base.Background)
            .padding(BrainSparkTokens.Spacing.Large)
    ) {
        Text(
            text = "Quick Overview",
            style = MaterialTheme.typography.titleLarge.copy(
                fontWeight = FontWeight.Medium
            ),
            color = BrainSparkTokens.Colors.Base.Foreground,
            modifier = Modifier.padding(bottom = 16.dp)
        )
        
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(horizontal = 4.dp)
        ) {
            items(stats.size) { index ->
                val stat = stats[index]
                StatCard(stat = stat)
            }
        }
    }
}

@Composable
private fun StatCard(stat: DashboardStat) {
    BrainSparkCard(
        title = stat.value,
        description = stat.label,
        icon = stat.icon,
        gradient = BrainSparkGradient.Washi,
        modifier = Modifier.width(140.dp)
    ) {
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = stat.change,
            style = MaterialTheme.typography.labelSmall,
            color = if (stat.change.startsWith("+")) {
                BrainSparkTokens.Colors.Japanese.Bamboo
            } else {
                BrainSparkTokens.Colors.Japanese.SealRed
            },
            modifier = Modifier
                .background(
                    color = if (stat.change.startsWith("+")) {
                        BrainSparkTokens.Colors.Japanese.Bamboo.copy(alpha = 0.1f)
                    } else {
                        BrainSparkTokens.Colors.Japanese.SealRed.copy(alpha = 0.1f)
                    },
                    shape = RoundedCornerShape(4.dp)
                )
                .padding(horizontal = 6.dp, vertical = 2.dp)
        )
    }
}

@Composable 
private fun FeatureHighlightsSection(features: List<FeatureCard>) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(BrainSparkTokens.Spacing.Large)
    ) {
        Text(
            text = "✨ Explore Features",
            style = MaterialTheme.typography.titleLarge.copy(
                fontWeight = FontWeight.Medium
            ),
            color = BrainSparkTokens.Colors.Base.Foreground,
            modifier = Modifier.padding(bottom = 16.dp)
        )
        
        features.forEach { feature ->
            BrainSparkCard(
                title = feature.title,
                description = feature.description,
                icon = feature.icon,
                gradient = feature.gradient,
                onClick = feature.onClick,
                modifier = Modifier.padding(bottom = 12.dp)
            )
        }
    }
}

@Composable
private fun JapaneseQuoteSection() {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(BrainSparkTokens.Spacing.Large)
    ) {
        BrainSparkCard(
            title = "\"知識は力なり\"",
            description = "Knowledge is power",
            gradient = BrainSparkGradient.Gold,
            modifier = Modifier.fillMaxWidth()
        ) {
            Spacer(modifier = Modifier.height(8.dp))
            Box(
                modifier = Modifier
                    .size(60.dp)
                    .background(
                        color = BrainSparkTokens.Colors.Japanese.SealRed,
                        shape = RoundedCornerShape(50.dp)
                    )
                    .align(Alignment.CenterHorizontally),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "智",
                    fontSize = 24.sp,
                    color = Color.White,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

// Data classes
data class DashboardStat(
    val value: String,
    val label: String,
    val change: String,
    val icon: String
)

data class FeatureCard(
    val title: String,
    val description: String,
    val icon: String,
    val gradient: BrainSparkGradient,
    val onClick: () -> Unit
)

@Preview(showBackground = true)
@Composable
private fun BrainSparkDashboardPreview() {
    MaterialTheme {
        BrainSparkDashboardScreen()
    }
}