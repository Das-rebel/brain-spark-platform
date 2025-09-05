package com.secondbrain.app.ui.components

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import com.secondbrain.app.ui.icons.PlatformIcons

/**
 * Provider for platform-specific icons and colors
 * Matches Figma design specifications for social media platforms
 */
object PlatformIconProvider {
    
    data class PlatformInfo(
        val icon: ImageVector,
        val color: Color,
        val name: String
    )
    
    /**
     * Get platform information by platform name
     */
    fun getPlatformInfo(platform: String): PlatformInfo {
        return when (platform.lowercase()) {
            "twitter", "x" -> PlatformInfo(
                icon = PlatformIcons.Twitter,
                color = Color(0xFF1DA1F2), // Twitter Blue
                name = "Twitter"
            )
            "github" -> PlatformInfo(
                icon = PlatformIcons.GitHub,
                color = Color(0xFF24292E), // GitHub Dark
                name = "GitHub"
            )
            "linkedin" -> PlatformInfo(
                icon = PlatformIcons.LinkedIn,
                color = Color(0xFF0A66C2), // LinkedIn Blue
                name = "LinkedIn"
            )
            "youtube" -> PlatformInfo(
                icon = PlatformIcons.YouTube,
                color = Color(0xFFFF0000), // YouTube Red
                name = "YouTube"
            )
            "medium" -> PlatformInfo(
                icon = PlatformIcons.Medium,
                color = Color(0xFF00AB6C), // Medium Green
                name = "Medium"
            )
            "reddit" -> PlatformInfo(
                icon = PlatformIcons.Reddit,
                color = Color(0xFFFF4500), // Reddit Orange
                name = "Reddit"
            )
            "stackoverflow", "stack overflow" -> PlatformInfo(
                icon = PlatformIcons.StackOverflow,
                color = Color(0xFFF48024), // Stack Overflow Orange
                name = "Stack Overflow"
            )
            "dribbble" -> PlatformInfo(
                icon = PlatformIcons.Dribbble,
                color = Color(0xFFEA4C89), // Dribbble Pink
                name = "Dribbble"
            )
            "instagram" -> PlatformInfo(
                icon = Icons.Default.CameraAlt, // Fallback to camera icon
                color = Color(0xFFE4405F), // Instagram Pink
                name = "Instagram"
            )
            "facebook" -> PlatformInfo(
                icon = Icons.Default.Facebook,
                color = Color(0xFF1877F2), // Facebook Blue
                name = "Facebook"
            )
            "discord" -> PlatformInfo(
                icon = Icons.Default.Chat, // Fallback to chat icon
                color = Color(0xFF5865F2), // Discord Blurple
                name = "Discord"
            )
            "slack" -> PlatformInfo(
                icon = Icons.Default.WorkOutline, // Fallback to work icon
                color = Color(0xFF4A154B), // Slack Purple
                name = "Slack"
            )
            "notion" -> PlatformInfo(
                icon = Icons.Default.Note, // Fallback to note icon
                color = Color(0xFF000000), // Notion Black
                name = "Notion"
            )
            "figma" -> PlatformInfo(
                icon = Icons.Default.Palette, // Fallback to palette icon
                color = Color(0xFFF24E1E), // Figma Orange
                name = "Figma"
            )
            "dev.to", "dev" -> PlatformInfo(
                icon = Icons.Default.Code, // Fallback to code icon
                color = Color(0xFF0A0A0A), // Dev.to Black
                name = "Dev.to"
            )
            "hashnode" -> PlatformInfo(
                icon = Icons.Default.Tag, // Fallback to tag icon
                color = Color(0xFF2962FF), // Hashnode Blue
                name = "Hashnode"
            )
            "substack" -> PlatformInfo(
                icon = Icons.Default.Email, // Fallback to email icon
                color = Color(0xFFFF6719), // Substack Orange
                name = "Substack"
            )
            else -> PlatformInfo(
                icon = Icons.Default.Link, // Default link icon
                color = Color(0xFF666666), // Neutral gray
                name = platform.replaceFirstChar { it.uppercase() }
            )
        }
    }
    
    /**
     * Get all supported platforms for UI selection
     */
    fun getAllPlatforms(): List<PlatformInfo> {
        return listOf(
            getPlatformInfo("twitter"),
            getPlatformInfo("github"),
            getPlatformInfo("linkedin"),
            getPlatformInfo("youtube"),
            getPlatformInfo("medium"),
            getPlatformInfo("reddit"),
            getPlatformInfo("stackoverflow"),
            getPlatformInfo("dribbble"),
            getPlatformInfo("instagram"),
            getPlatformInfo("facebook"),
            getPlatformInfo("discord"),
            getPlatformInfo("slack"),
            getPlatformInfo("notion"),
            getPlatformInfo("figma"),
            getPlatformInfo("dev.to"),
            getPlatformInfo("hashnode"),
            getPlatformInfo("substack")
        )
    }
    
    /**
     * Get platform color with optional alpha
     */
    fun getPlatformColor(platform: String, alpha: Float = 1.0f): Color {
        return getPlatformInfo(platform).color.copy(alpha = alpha)
    }
    
    /**
     * Get platform icon
     */
    fun getPlatformIcon(platform: String): ImageVector {
        return getPlatformInfo(platform).icon
    }
    
    /**
     * Get display name for platform
     */
    fun getPlatformName(platform: String): String {
        return getPlatformInfo(platform).name
    }
    
    /**
     * Check if platform has custom icon (not fallback)
     */
    fun hasCustomIcon(platform: String): Boolean {
        return when (platform.lowercase()) {
            "twitter", "x", "github", "linkedin", "youtube", 
            "medium", "reddit", "stackoverflow", "dribbble" -> true
            else -> false
        }
    }
}
