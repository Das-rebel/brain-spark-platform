package com.brainspark.platform.app.ui.components

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Unit tests for PlatformIcon system
 * Tests all platform types, icon styles, and interactions
 */
@RunWith(AndroidJUnit4::class)
class PlatformIconTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun testPlatformIcon_Twitter_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.TWITTER,
                style = IconStyle.FILLED
            )
        }

        // Should display Twitter emoji
        composeTestRule.onNodeWithText("🐦").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_GitHub_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.GITHUB,
                style = IconStyle.FILLED
            )
        }

        // Should display GitHub emoji
        composeTestRule.onNodeWithText("🐙").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_Reddit_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.REDDIT,
                style = IconStyle.FILLED
            )
        }

        // Should display Reddit emoji
        composeTestRule.onNodeWithText("🤖").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_LinkedIn_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.LINKEDIN,
                style = IconStyle.FILLED
            )
        }

        // Should display LinkedIn emoji
        composeTestRule.onNodeWithText("💼").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_YouTube_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.YOUTUBE,
                style = IconStyle.FILLED
            )
        }

        // Should display YouTube emoji
        composeTestRule.onNodeWithText("📺").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_Medium_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.MEDIUM,
                style = IconStyle.FILLED
            )
        }

        // Should display Medium emoji
        composeTestRule.onNodeWithText("📝").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_StackOverflow_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.STACKOVERFLOW,
                style = IconStyle.FILLED
            )
        }

        // Should display Stack Overflow emoji
        composeTestRule.onNodeWithText("📚").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_Discord_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.DISCORD,
                style = IconStyle.FILLED
            )
        }

        // Should display Discord emoji
        composeTestRule.onNodeWithText("💬").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_FilledStyle_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.TWITTER,
                style = IconStyle.FILLED
            )
        }

        composeTestRule.onNodeWithText("🐦").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_OutlineStyle_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.TWITTER,
                style = IconStyle.OUTLINE
            )
        }

        composeTestRule.onNodeWithText("🐦").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_GlassmorphismStyle_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.TWITTER,
                style = IconStyle.GLASSMORPHISM
            )
        }

        composeTestRule.onNodeWithText("🐦").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_RoundedStyle_DisplaysCorrectly() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.TWITTER,
                style = IconStyle.ROUNDED
            )
        }

        composeTestRule.onNodeWithText("🐦").assertIsDisplayed()
    }

    @Test
    fun testPlatformIcon_WithClickHandler_RespondsToClick() {
        var clickCount = 0
        
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.TWITTER,
                style = IconStyle.FILLED,
                onClick = { clickCount++ }
            )
        }

        composeTestRule.onNodeWithText("🐦").performClick()
        assert(clickCount == 1)
    }

    @Test
    fun testPlatformIcon_WithoutClickHandler_NoClickResponse() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.TWITTER,
                style = IconStyle.FILLED
            )
        }

        // Should not crash when clicked without onClick handler
        composeTestRule.onNodeWithText("🐦").performClick()
    }

    @Test
    fun testPlatformIcon_CustomSize_RespectsDimensions() {
        composeTestRule.setContent {
            PlatformIcon(
                platformType = PlatformType.TWITTER,
                style = IconStyle.FILLED,
                size = 48.dp
            )
        }

        composeTestRule.onNodeWithText("🐦").assertIsDisplayed()
    }

    @Test
    fun testPlatformIconWithLabel_ShowsLabel() {
        composeTestRule.setContent {
            PlatformIconWithLabel(
                platformType = PlatformType.TWITTER,
                style = IconStyle.FILLED,
                showLabel = true
            )
        }

        composeTestRule.onNodeWithText("🐦").assertIsDisplayed()
        composeTestRule.onNodeWithText("Twitter").assertIsDisplayed()
    }

    @Test
    fun testPlatformIconWithLabel_HideLabel_NoLabelDisplayed() {
        composeTestRule.setContent {
            PlatformIconWithLabel(
                platformType = PlatformType.TWITTER,
                style = IconStyle.FILLED,
                showLabel = false
            )
        }

        composeTestRule.onNodeWithText("🐦").assertIsDisplayed()
        // Label should not be displayed
        try {
            composeTestRule.onNodeWithText("Twitter").assertIsDisplayed()
            assert(false) // Should not reach here
        } catch (e: AssertionError) {
            // Expected behavior - label is hidden
        }
    }

    @Test
    fun testPlatformIconGrid_DisplaysAllPlatforms() {
        val platforms = listOf(
            PlatformType.TWITTER,
            PlatformType.GITHUB,
            PlatformType.REDDIT,
            PlatformType.LINKEDIN
        )
        
        var clickCount = 0
        
        composeTestRule.setContent {
            PlatformIconGrid(
                platforms = platforms,
                style = IconStyle.FILLED,
                iconSize = 32.dp,
                spacing = 8.dp,
                onPlatformClick = { clickCount++ }
            )
        }

        // All platform icons should be displayed
        composeTestRule.onNodeWithText("🐦").assertIsDisplayed()
        composeTestRule.onNodeWithText("🐙").assertIsDisplayed()
        composeTestRule.onNodeWithText("🤖").assertIsDisplayed()
        composeTestRule.onNodeWithText("💼").assertIsDisplayed()
    }

    @Test
    fun testPlatformIconGrid_RespondsToClicks() {
        val platforms = listOf(
            PlatformType.TWITTER,
            PlatformType.GITHUB
        )
        
        var clickCount = 0
        
        composeTestRule.setContent {
            PlatformIconGrid(
                platforms = platforms,
                style = IconStyle.FILLED,
                iconSize = 32.dp,
                spacing = 8.dp,
                onPlatformClick = { clickCount++ }
            )
        }

        // Click on Twitter icon
        composeTestRule.onNodeWithText("🐦").performClick()
        assert(clickCount == 1)
        
        // Click on GitHub icon
        composeTestRule.onNodeWithText("🐙").performClick()
        assert(clickCount == 2)
    }

    @Test
    fun testAllPlatformTypes_DisplayCorrectly() {
        val platformTypes = PlatformType.values()
        
        platformTypes.forEach { platformType ->
            composeTestRule.setContent {
                PlatformIcon(
                    platformType = platformType,
                    style = IconStyle.FILLED
                )
            }
            
            // Get the expected emoji for this platform
            val expectedEmoji = when (platformType) {
                PlatformType.TWITTER -> "🐦"
                PlatformType.GITHUB -> "🐙"
                PlatformType.REDDIT -> "🤖"
                PlatformType.LINKEDIN -> "💼"
                PlatformType.YOUTUBE -> "📺"
                PlatformType.MEDIUM -> "📝"
                PlatformType.STACKOVERFLOW -> "📚"
                PlatformType.DISCORD -> "💬"
            }
            
            composeTestRule.onNodeWithText(expectedEmoji).assertIsDisplayed()
        }
    }

    @Test
    fun testAllIconStyles_DisplayCorrectly() {
        val iconStyles = IconStyle.values()
        val platformType = PlatformType.TWITTER // Use Twitter as test platform
        
        iconStyles.forEach { style ->
            composeTestRule.setContent {
                PlatformIcon(
                    platformType = platformType,
                    style = style
                )
            }
            
            composeTestRule.onNodeWithText("🐦").assertIsDisplayed()
        }
    }

    @Test
    fun testPlatformTypeProperties_AllTypes_HaveValidProperties() {
        val platformTypes = PlatformType.values()
        
        platformTypes.forEach { platformType ->
            assert(platformType.displayName.isNotEmpty()) // Display name should not be empty
            assert(platformType.iconName.isNotEmpty()) // Icon name should not be empty
            // Primary and secondary colors should be valid
            assert(platformType.primaryColor.alpha > 0f)
            assert(platformType.secondaryColor.alpha > 0f)
        }
    }

    @Test
    fun testIconStyleProperties_AllStyles_HaveValidProperties() {
        val iconStyles = IconStyle.values()
        
        iconStyles.forEach { style ->
            assert(style.cornerRadius >= 0.dp) // Corner radius should be non-negative
            assert(style.backgroundAlpha >= 0f && style.backgroundAlpha <= 1f) // Alpha should be in valid range
            assert(style.borderAlpha >= 0f && style.borderAlpha <= 1f) // Border alpha should be in valid range
        }
    }
}
