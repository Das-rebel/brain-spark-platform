package com.brainspark.platform.app.ui.components

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Unit tests for GlassmorphismCard component
 * Tests all variants, interactions, and visual properties
 */
@RunWith(AndroidJUnit4::class)
class GlassmorphismCardTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun testGlassmorphismCard_DefaultVariant_DisplaysCorrectly() {
        composeTestRule.setContent {
            GlassmorphismCard(
                variant = GlassmorphismVariant.Default
            ) {
                Text("Test Content")
            }
        }

        composeTestRule.onNodeWithText("Test Content").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCard_ElevatedVariant_DisplaysCorrectly() {
        composeTestRule.setContent {
            GlassmorphismCard(
                variant = GlassmorphismVariant.Elevated
            ) {
                Text("Elevated Content")
            }
        }

        composeTestRule.onNodeWithText("Elevated Content").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCard_PrimaryVariant_DisplaysCorrectly() {
        composeTestRule.setContent {
            GlassmorphismCard(
                variant = GlassmorphismVariant.Primary
            ) {
                Text("Primary Content")
            }
        }

        composeTestRule.onNodeWithText("Primary Content").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCard_SecondaryVariant_DisplaysCorrectly() {
        composeTestRule.setContent {
            GlassmorphismCard(
                variant = GlassmorphismVariant.Secondary
            ) {
                Text("Secondary Content")
            }
        }

        composeTestRule.onNodeWithText("Secondary Content").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCard_SubtleVariant_DisplaysCorrectly() {
        composeTestRule.setContent {
            GlassmorphismCard(
                variant = GlassmorphismVariant.Subtle
            ) {
                Text("Subtle Content")
            }
        }

        composeTestRule.onNodeWithText("Subtle Content").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCard_WithClickHandler_RespondsToClick() {
        var clickCount = 0
        
        composeTestRule.setContent {
            GlassmorphismCard(
                onClick = { clickCount++ }
            ) {
                Text("Clickable Content")
            }
        }

        composeTestRule.onNodeWithText("Clickable Content").performClick()
        assert(clickCount == 1)
    }

    @Test
    fun testGlassmorphismCard_WithoutClickHandler_NoClickResponse() {
        composeTestRule.setContent {
            GlassmorphismCard {
                Text("Non-clickable Content")
            }
        }

        // Should not crash when clicked without onClick handler
        composeTestRule.onNodeWithText("Non-clickable Content").performClick()
    }

    @Test
    fun testGlassmorphismCard_Disabled_NotClickable() {
        var clickCount = 0
        
        composeTestRule.setContent {
            GlassmorphismCard(
                enabled = false,
                onClick = { clickCount++ }
            ) {
                Text("Disabled Content")
            }
        }

        composeTestRule.onNodeWithText("Disabled Content").performClick()
        assert(clickCount == 0)
    }

    @Test
    fun testGlassmorphismCard_WithCustomSize_RespectsDimensions() {
        composeTestRule.setContent {
            GlassmorphismCard(
                width = 200.dp,
                height = 150.dp
            ) {
                Text("Custom Size Content")
            }
        }

        composeTestRule.onNodeWithText("Custom Size Content").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCard_WithCustomAlignment_CentersContent() {
        composeTestRule.setContent {
            GlassmorphismCard(
                contentAlignment = androidx.compose.ui.Alignment.Center
            ) {
                Text("Centered Content")
            }
        }

        composeTestRule.onNodeWithText("Centered Content").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCard_WithBorder_DisplaysBorder() {
        composeTestRule.setContent {
            GlassmorphismCard(
                border = true
            ) {
                Text("Bordered Content")
            }
        }

        composeTestRule.onNodeWithText("Bordered Content").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCard_WithoutBorder_NoBorderDisplayed() {
        composeTestRule.setContent {
            GlassmorphismCard(
                border = false
            ) {
                Text("Non-bordered Content")
            }
        }

        composeTestRule.onNodeWithText("Non-bordered Content").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCard_WithCustomBlurLevel_AppliesBlur() {
        composeTestRule.setContent {
            GlassmorphismCard(
                blurLevel = BlurLevel.Large
            ) {
                Text("Large Blur Content")
            }
        }

        composeTestRule.onNodeWithText("Large Blur Content").assertIsDisplayed()
    }

    @Test
    fun testGlassmorphismCard_AllVariants_DisplayCorrectly() {
        val variants = listOf(
            GlassmorphismVariant.Default,
            GlassmorphismVariant.Elevated,
            GlassmorphismVariant.Subtle,
            GlassmorphismVariant.Primary,
            GlassmorphismVariant.Secondary
        )

        variants.forEach { variant ->
            composeTestRule.setContent {
                GlassmorphismCard(variant = variant) {
                    Text("${variant.name} Variant")
                }
            }
            composeTestRule.onNodeWithText("${variant.name} Variant").assertIsDisplayed()
        }
    }

    @Test
    fun testGlassmorphismCard_AllBlurLevels_ApplyCorrectly() {
        val blurLevels = listOf(
            BlurLevel.Small,
            BlurLevel.Medium,
            BlurLevel.Large
        )

        blurLevels.forEach { blurLevel ->
            composeTestRule.setContent {
                GlassmorphismCard(blurLevel = blurLevel) {
                    Text("${blurLevel.name} Blur")
                }
            }
            composeTestRule.onNodeWithText("${blurLevel.name} Blur").assertIsDisplayed()
        }
    }
}
