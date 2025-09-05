package com.brainspark.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Simple Platform Icons Component
 * Basic implementation that compiles successfully
 */
enum class SimplePlatformType {
    TWITTER, GITHUB, REDDIT, MEDIUM, LINKEDIN, NOTION, YOUTUBE, 
    STACKOVERFLOW, DEV_TO, HACKER_NEWS, SUBSTACK, BLOG, ARTICLE,
    VIDEO, COURSE, PODCAST, BOOK, PAPER, RESEARCH, CUSTOM
}

@Composable
fun SimplePlatformIcon(
    platform: SimplePlatformType,
    modifier: Modifier = Modifier,
    size: Int = 24
) {
    val iconData = getSimplePlatformIconData(platform)
    
    Box(
        modifier = modifier
            .size(size.dp)
            .clip(CircleShape)
            .background(iconData.backgroundColor),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = iconData.icon,
            contentDescription = "${platform.name.lowercase()} icon",
            tint = iconData.iconColor,
            modifier = Modifier.size((size * 0.6).dp)
        )
    }
}

data class SimplePlatformIconData(
    val icon: androidx.compose.ui.graphics.vector.ImageVector,
    val backgroundColor: Color,
    val iconColor: Color
)

fun getSimplePlatformIconData(platform: SimplePlatformType): SimplePlatformIconData {
    return when (platform) {
        SimplePlatformType.TWITTER -> SimplePlatformIconData(
            icon = Icons.Filled.Chat,
            backgroundColor = Color(0xFF1DA1F2),
            iconColor = Color.White
        )
        SimplePlatformType.GITHUB -> SimplePlatformIconData(
            icon = Icons.Filled.Code,
            backgroundColor = Color(0xFF333333),
            iconColor = Color.White
        )
        SimplePlatformType.REDDIT -> SimplePlatformIconData(
            icon = Icons.Filled.Forum,
            backgroundColor = Color(0xFFFF4500),
            iconColor = Color.White
        )
        SimplePlatformType.MEDIUM -> SimplePlatformIconData(
            icon = Icons.Filled.Article,
            backgroundColor = Color(0xFF00AB6C),
            iconColor = Color.White
        )
        SimplePlatformType.LINKEDIN -> SimplePlatformIconData(
            icon = Icons.Filled.Business,
            backgroundColor = Color(0xFF0077B5),
            iconColor = Color.White
        )
        SimplePlatformType.NOTION -> SimplePlatformIconData(
            icon = Icons.Filled.Note,
            backgroundColor = Color(0xFF000000),
            iconColor = Color.White
        )
        SimplePlatformType.YOUTUBE -> SimplePlatformIconData(
            icon = Icons.Filled.PlayArrow,
            backgroundColor = Color(0xFFFF0000),
            iconColor = Color.White
        )
        SimplePlatformType.STACKOVERFLOW -> SimplePlatformIconData(
            icon = Icons.Filled.Help,
            backgroundColor = Color(0xFFF48024),
            iconColor = Color.White
        )
        SimplePlatformType.DEV_TO -> SimplePlatformIconData(
            icon = Icons.Filled.DeveloperMode,
            backgroundColor = Color(0xFF0A0A0A),
            iconColor = Color.White
        )
        SimplePlatformType.HACKER_NEWS -> SimplePlatformIconData(
            icon = Icons.Filled.Newspaper,
            backgroundColor = Color(0xFFFF6600),
            iconColor = Color.White
        )
        SimplePlatformType.SUBSTACK -> SimplePlatformIconData(
            icon = Icons.Filled.Email,
            backgroundColor = Color(0xFFFEFEFE),
            iconColor = Color.Black
        )
        SimplePlatformType.BLOG -> SimplePlatformIconData(
            icon = Icons.Filled.Article,
            backgroundColor = Color(0xFF6C5CE7),
            iconColor = Color.White
        )
        SimplePlatformType.ARTICLE -> SimplePlatformIconData(
            icon = Icons.Filled.Article,
            backgroundColor = Color(0xFF00B894),
            iconColor = Color.White
        )
        SimplePlatformType.VIDEO -> SimplePlatformIconData(
            icon = Icons.Filled.VideoLibrary,
            backgroundColor = Color(0xFFE17055),
            iconColor = Color.White
        )
        SimplePlatformType.COURSE -> SimplePlatformIconData(
            icon = Icons.Filled.School,
            backgroundColor = Color(0xFF74B9FF),
            iconColor = Color.White
        )
        SimplePlatformType.PODCAST -> SimplePlatformIconData(
            icon = Icons.Filled.Headphones,
            backgroundColor = Color(0xFFA29BFE),
            iconColor = Color.White
        )
        SimplePlatformType.BOOK -> SimplePlatformIconData(
            icon = Icons.Filled.Book,
            backgroundColor = Color(0xFFFD79A8),
            iconColor = Color.White
        )
        SimplePlatformType.PAPER -> SimplePlatformIconData(
            icon = Icons.Filled.Description,
            backgroundColor = Color(0xFFFDCB6E),
            iconColor = Color.Black
        )
        SimplePlatformType.RESEARCH -> SimplePlatformIconData(
            icon = Icons.Filled.Science,
            backgroundColor = Color(0xFF00B894),
            iconColor = Color.White
        )
        SimplePlatformType.CUSTOM -> SimplePlatformIconData(
            icon = Icons.Filled.Link,
            backgroundColor = Color(0xFF636E72),
            iconColor = Color.White
        )
    }
}
