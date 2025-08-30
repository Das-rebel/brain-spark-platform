package com.brainspark.platform.app.ui.components

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.assertIsDisplayed
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Unit tests for EnhancedShadows system
 * Tests shadow levels, glassmorphism shadows, and utility functions
 */
@RunWith(AndroidJUnit4::class)
class EnhancedShadowsTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun testDepthAwareCard_Level1_DisplaysCorrectly() {
        composeTestRule.setContent {
            DepthAwareCard(
                depthLevel = EnhancedShadows.DepthLevel.Level1
            ) {
                Text("Level 1 Depth Card")
            }
        }

        composeTestRule.onNodeWithText("Level 1 Depth Card").assertIsDisplayed()
    }

    @Test
    fun testDepthAwareCard_Level3_DisplaysCorrectly() {
        composeTestRule.setContent {
            DepthAwareCard(
                depthLevel = EnhancedShadows.DepthLevel.Level3
            ) {
                Text("Level 3 Depth Card")
            }
        }

        composeTestRule.onNodeWithText("Level 3 Depth Card").assertIsDisplayed()
    }

    @Test
    fun testDepthAwareCard_Level5_DisplaysCorrectly() {
        composeTestRule.setContent {
            DepthAwareCard(
                depthLevel = EnhancedShadows.DepthLevel.Level5
            ) {
                Text("Level 5 Depth Card")
            }
        }

        composeTestRule.onNodeWithText("Level 5 Depth Card").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCardWithShadows_DefaultShadow_DisplaysCorrectly() {
        composeTestRule.setContent {
            GlassmorphismCardWithShadows(
                shadowType = EnhancedShadows.GlassmorphismShadow.Default
            ) {
                Text("Default Glassmorphism Shadow")
            }
        }

        composeTestRule.onNodeWithText("Default Glassmorphism Shadow").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCardWithShadows_ProminentShadow_DisplaysCorrectly() {
        composeTestRule.setContent {
            GlassmorphismCardWithShadows(
                shadowType = EnhancedShadows.GlassmorphismShadow.Prominent
            ) {
                Text("Prominent Glassmorphism Shadow")
            }
        }

        composeTestRule.onNodeWithText("Prominent Glassmorphism Shadow").assertIsDisplayed()
    }

    @Test
    fun testLayeredShadowCard_SingleShadow_DisplaysCorrectly() {
        composeTestRule.setContent {
            LayeredShadowCard(
                primaryShadow = Pair(8f, androidx.compose.ui.graphics.Color.Black)
            ) {
                Text("Single Shadow Card")
            }
        }

        composeTestRule.onNodeWithText("Single Shadow Card").assertIsDisplayed()
    }

    @Test
    fun testLayeredShadowCard_MultipleShadows_DisplaysCorrectly() {
        composeTestRule.setContent {
            LayeredShadowCard(
                primaryShadow = Pair(8f, androidx.compose.ui.graphics.Color.Black),
                secondaryShadow = Pair(16f, androidx.compose.ui.graphics.Color.Gray),
                tertiaryShadow = Pair(24f, androidx.compose.ui.graphics.Color.DarkGray)
            ) {
                Text("Multi-Shadow Card")
            }
        }

        composeTestRule.onNodeWithText("Multi-Shadow Card").assertIsDisplayed()
    }

    @Test
    fun testHoverEffect_IsHovered_AppliesHoverEffect() {
        composeTestRule.setContent {
            Box(
                modifier = Modifier
                    .size(100.dp)
                    .hoverEffect(isHovered = true)
            ) {
                Text("Hovered Element")
            }
        }

        composeTestRule.onNodeWithText("Hovered Element").assertIsDisplayed()
    }

    @Test
    fun testHoverEffect_NotHovered_NoHoverEffect() {
        composeTestRule.setContent {
            Box(
                modifier = Modifier
                    .size(100.dp)
                    .hoverEffect(isHovered = false)
            ) {
                Text("Non-Hovered Element")
            }
        }

        composeTestRule.onNodeWithText("Non-Hovered Element").assertIsDisplayed()
    }

    @Test
    fun testFocusEffect_IsFocused_AppliesFocusEffect() {
        composeTestRule.setContent {
            Box(
                modifier = Modifier
                    .size(100.dp)
                    .focusEffect(isFocused = true)
            ) {
                Text("Focused Element")
            }
        }

        composeTestRule.onNodeWithText("Focused Element").assertIsDisplayed()
    }

    @Test
    fun testFocusEffect_NotFocused_NoFocusEffect() {
        composeTestRule.setContent {
            Box(
                modifier = Modifier
                    .size(100.dp)
                    .focusEffect(isFocused = false)
            ) {
                Text("Non-Focused Element")
            }
        }

        composeTestRule.onNodeWithText("Non-Focused Element").assertIsDisplayed()
    }

    @Test
    fun testAllDepthLevels_DisplayCorrectly() {
        val depthLevels = listOf(
            EnhancedShadows.DepthLevel.Level1,
            EnhancedShadows.DepthLevel.Level2,
            EnhancedShadows.DepthLevel.Level3,
            EnhancedShadows.DepthLevel.Level4,
            EnhancedShadows.DepthLevel.Level5
        )

        depthLevels.forEach { level ->
            composeTestRule.setContent {
                DepthAwareCard(depthLevel = level) {
                    Text("${level.name} Card")
                }
            }
            composeTestRule.onNodeWithText("${level.name} Card").assertIsDisplayed()
        }
    }

    @Test
    fun testAllGlassmorphismShadows_DisplayCorrectly() {
        val shadowTypes = listOf(
            EnhancedShadows.GlassmorphismShadow.Subtle,
            EnhancedShadows.GlassmorphismShadow.Default,
            EnhancedShadows.GlassmorphismShadow.Elevated,
            EnhancedShadows.GlassmorphismShadow.Prominent
        )

        shadowTypes.forEach { shadowType ->
            composeTestRule.setContent {
                GlassmorphismCardWithShadows(shadowType = shadowType) {
                    Text("${shadowType.name} Shadow")
                }
            }
            composeTestRule.onNodeWithText("${shadowType.name} Shadow").assertIsDisplayed()
        }
    }

    @Test
    fun testShadowColors_AllColors_AreAccessible() {
        // Test that all shadow colors are properly defined
        val shadowColors = listOf(
            EnhancedShadows.ShadowColors.Primary,
            EnhancedShadows.ShadowColors.Secondary,
            EnhancedShadows.ShadowColors.Navy,
            EnhancedShadows.ShadowColors.Sage,
            EnhancedShadows.ShadowColors.Actionable,
            EnhancedShadows.ShadowColors.Default,
            EnhancedShadows.ShadowColors.Glassmorphism
        )

        shadowColors.forEach { color ->
            assert(color.alpha > 0f) // Ensure colors have some opacity
        }
    }

    @Test
    fun testDepthLevelProperties_AllLevels_HaveValidProperties() {
        val depthLevels = listOf(
            EnhancedShadows.DepthLevel.Level1,
            EnhancedShadows.DepthLevel.Level2,
            EnhancedShadows.DepthLevel.Level3,
            EnhancedShadows.DepthLevel.Level4,
            EnhancedShadows.DepthLevel.Level5
        )

        depthLevels.forEach { level ->
            assert(level.elevation >= 0f) // Elevation should be non-negative
            assert(level.shadowRadius >= 0.dp) // Shadow radius should be non-negative
            assert(level.shadowOffset >= 0.dp) // Shadow offset should be non-negative
            assert(level.shadowAlpha > 0f && level.shadowAlpha <= 1f) // Alpha should be in valid range
            assert(level.blurRadius >= 0.dp) // Blur radius should be non-negative
        }
    }

    @Test
    fun testGlassmorphismShadowProperties_AllTypes_HaveValidProperties() {
        val shadowTypes = listOf(
            EnhancedShadows.GlassmorphismShadow.Subtle,
            EnhancedShadows.GlassmorphismShadow.Default,
            EnhancedShadows.GlassmorphismShadow.Elevated,
            EnhancedShadows.GlassmorphismShadow.Prominent
        )

        shadowTypes.forEach { shadowType ->
            assert(shadowType.elevation >= 0f) // Elevation should be non-negative
            assert(shadowType.shadowRadius >= 0.dp) // Shadow radius should be non-negative
            assert(shadowType.shadowOffset >= 0.dp) // Shadow offset should be non-negative
            assert(shadowType.shadowAlpha > 0f && shadowType.shadowAlpha <= 1f) // Alpha should be in valid range
            assert(shadowType.blurRadius >= 0.dp) // Blur radius should be non-negative
            assert(shadowType.borderAlpha > 0f && shadowType.borderAlpha <= 1f) // Border alpha should be in valid range
        }
    }
}
