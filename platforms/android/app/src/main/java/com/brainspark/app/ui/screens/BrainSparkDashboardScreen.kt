package com.brainspark.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.brainspark.app.design.BrainSparkTokens
import com.brainspark.app.ui.components.BrainSparkCard
import com.brainspark.app.ui.components.BrainSparkGradient

data class DashboardStat(
    val title: String,
    val value: String,
    val icon: String,
    val gradient: BrainSparkGradient
)

@Composable
fun BrainSparkDashboardScreen() {
    val stats = remember {
        listOf(
            DashboardStat(
                title = "Total Bookmarks",
                value = "1,247",
                icon = "📚",
                gradient = BrainSparkGradient.JAPANESE_SAKURA
            ),
            DashboardStat(
                title = "Collections",
                value = "23",
                icon = "📁",
                gradient = BrainSparkGradient.JAPANESE_BAMBOO
            ),
            DashboardStat(
                title = "Reading Time",
                value = "24h",
                icon = "📊",
                gradient = BrainSparkGradient.JAPANESE_GOLD
            ),
            DashboardStat(
                title = "AI Insights",
                value = "156",
                icon = "🤖",
                gradient = BrainSparkGradient.PRIMARY
            )
        )
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(BrainSparkTokens.Colors.Base.Background),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            HeaderSection()
        }
        
        item {
            QuickStatsSection(stats)
        }
        
        items(stats) { stat ->
            BrainSparkCard(
                title = stat.title,
                description = stat.value,
                icon = stat.icon,
                gradient = stat.gradient,
                onClick = { /* Handle click */ }
            )
        }
        
        item {
            Spacer(modifier = Modifier.height(32.dp))
        }
    }
}

@Composable
private fun HeaderSection() {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(200.dp)
            .background(
                brush = Brush.verticalGradient(
                    colors = listOf(
                        BrainSparkTokens.Colors.Primary.P600,
                        BrainSparkTokens.Colors.Primary.P700
                    )
                ),
                shape = RoundedCornerShape(16.dp)
            )
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(BrainSparkTokens.Spacing.Xl),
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
            .padding(BrainSparkTokens.Spacing.Xl)
    ) {
        Text(
            text = "Quick Overview",
            style = MaterialTheme.typography.titleLarge.copy(
                fontWeight = FontWeight.Medium
            ),
            color = BrainSparkTokens.Colors.Primary.Default
        )
        
        Spacer(modifier = Modifier.height(16.dp))
        
        Text(
            text = "Your knowledge at a glance",
            style = MaterialTheme.typography.bodyMedium.copy(
                lineHeight = 20.sp
            ),
            color = BrainSparkTokens.Colors.Muted.Foreground
        )
    }
}