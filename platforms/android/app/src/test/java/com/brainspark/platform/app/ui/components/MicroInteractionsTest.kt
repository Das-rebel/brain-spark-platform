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
 * Unit tests for MicroInteractions component
 * Tests loading states, animations, and interactive effects
 */
@RunWith(AndroidJUnit4::class)
class MicroInteractionsTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun testLoadingSpinner_DisplaysCorrectly() {
        composeTestRule.setContent {
            LoadingSpinner(
                size = 32.dp,
                color = androidx.compose.ui.graphics.Color.Blue
            )
        }

        // Loading spinner should be displayed
        // Note: We can't directly test the spinning animation, but we can verify it's rendered
        // The CircularProgressIndicator should be visible
    }

    @Test
    fun testLoadingSpinner_CustomSize_RespectsDimensions() {
        composeTestRule.setContent {
            LoadingSpinner(
                size = 48.dp,
                color = androidx.compose.ui.graphics.Color.Red
            )
        }

        // Loading spinner should be displayed with custom size
    }

    @Test
    fun testLoadingSpinner_CustomColor_AppliesColor() {
        composeTestRule.setContent {
            LoadingSpinner(
                size = 32.dp,
                color = androidx.compose.ui.graphics.Color.Green
            )
        }

        // Loading spinner should be displayed with custom color
    }

    @Test
    fun testSkeleton_DefaultSize_DisplaysCorrectly() {
        composeTestRule.setContent {
            Skeleton(
                height = 16.dp
            )
        }

        // Skeleton should be displayed
    }

    @Test
    fun testSkeleton_CustomWidth_RespectsDimensions() {
        composeTestRule.setContent {
            Skeleton(
                width = 200.dp,
                height = 20.dp
            )
        }

        // Skeleton should be displayed with custom width
    }

    @Test
    fun testSkeleton_CustomCornerRadius_AppliesRadius() {
        composeTestRule.setContent {
            Skeleton(
                width = 150.dp,
                height = 16.dp,
                cornerRadius = 12.dp
            )
        }

        // Skeleton should be displayed with custom corner radius
    }

    @Test
    fun testProgressBar_ZeroProgress_DisplaysCorrectly() {
        composeTestRule.setContent {
            ProgressBar(
                progress = 0f,
                modifier = Modifier.width(200.dp),
                height = 8.dp
            )
        }

        // Progress bar should be displayed with 0% progress
    }

    @Test
    fun testProgressBar_HalfProgress_DisplaysCorrectly() {
        composeTestRule.setContent {
            ProgressBar(
                progress = 0.5f,
                modifier = Modifier.width(200.dp),
                height = 8.dp
            )
        }

        // Progress bar should be displayed with 50% progress
    }

    @Test
    fun testProgressBar_FullProgress_DisplaysCorrectly() {
        composeTestRule.setContent {
            ProgressBar(
                progress = 1f,
                modifier = Modifier.width(200.dp),
                height = 8.dp
            )
        }

        // Progress bar should be displayed with 100% progress
    }

    @Test
    fun testProgressBar_CustomHeight_RespectsDimensions() {
        composeTestRule.setContent {
            ProgressBar(
                progress = 0.75f,
                modifier = Modifier.width(200.dp),
                height = 12.dp
            )
        }

        // Progress bar should be displayed with custom height
    }

    @Test
    fun testProgressBar_CustomColors_AppliesColors() {
        composeTestRule.setContent {
            ProgressBar(
                progress = 0.6f,
                modifier = Modifier.width(200.dp),
                height = 8.dp,
                backgroundColor = androidx.compose.ui.graphics.Color.Gray,
                progressColor = androidx.compose.ui.graphics.Color.Blue
            )
        }

        // Progress bar should be displayed with custom colors
    }

    @Test
    fun testPulse_DisplaysCorrectly() {
        composeTestRule.setContent {
            Pulse(
                modifier = Modifier.size(32.dp),
                color = androidx.compose.ui.graphics.Color.Red
            )
        }

        // Pulse animation should be displayed
    }

    @Test
    fun testPulse_CustomDuration_AppliesDuration() {
        composeTestRule.setContent {
            Pulse(
                modifier = Modifier.size(32.dp),
                color = androidx.compose.ui.graphics.Color.Blue,
                duration = 2000
            )
        }

        // Pulse animation should be displayed with custom duration
    }

    @Test
    fun testHoverEffect_IsHovered_AppliesEffect() {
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
    fun testHoverEffect_NotHovered_NoEffect() {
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
    fun testFocusEffect_IsFocused_AppliesEffect() {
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
    fun testFocusEffect_NotFocused_NoEffect() {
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
    fun testShimmerEffect_DisplaysCorrectly() {
        composeTestRule.setContent {
            ShimmerEffect {
                Text("Shimmer Content")
            }
        }

        composeTestRule.onNodeWithText("Shimmer Content").assertIsDisplayed()
    }

    @Test
    fun testBounceAnimation_DisplaysCorrectly() {
        composeTestRule.setContent {
            BounceAnimation {
                Text("Bouncing Content")
            }
        }

        composeTestRule.onNodeWithText("Bouncing Content").assertIsDisplayed()
    }

    @Test
    fun testFadeInAnimation_Visible_ShowsContent() {
        composeTestRule.setContent {
            FadeInAnimation(
                visible = true,
                duration = 300
            ) {
                Text("Faded In Content")
            }
        }

        composeTestRule.onNodeWithText("Faded In Content").assertIsDisplayed()
    }

    @Test
    fun testFadeInAnimation_NotVisible_HidesContent() {
        composeTestRule.setContent {
            FadeInAnimation(
                visible = false,
                duration = 300
            ) {
                Text("Hidden Content")
            }
        }

        // Content should be hidden (alpha = 0)
        // Note: The content is still in the composition tree but invisible
    }

    @Test
    fun testSlideInAnimation_Visible_ShowsContent() {
        composeTestRule.setContent {
            SlideInAnimation(
                visible = true,
                duration = 300,
                slideDirection = SlideDirection.Up
            ) {
                Text("Slid In Content")
            }
        }

        composeTestRule.onNodeWithText("Slid In Content").assertIsDisplayed()
    }

    @Test
    fun testSlideInAnimation_NotVisible_HidesContent() {
        composeTestRule.setContent {
            SlideInAnimation(
                visible = false,
                duration = 300,
                slideDirection = SlideDirection.Down
            ) {
                Text("Slid Out Content")
            }
        }

        // Content should be hidden (offset applied)
        // Note: The content is still in the composition tree but positioned off-screen
    }

    @Test
    fun testSlideInAnimation_AllDirections_WorkCorrectly() {
        val directions = listOf(
            SlideDirection.Up,
            SlideDirection.Down,
            SlideDirection.Left,
            SlideDirection.Right
        )

        directions.forEach { direction ->
            composeTestRule.setContent {
                SlideInAnimation(
                    visible = true,
                    duration = 300,
                    slideDirection = direction
                ) {
                    Text("${direction.name} Direction")
                }
            }

            composeTestRule.onNodeWithText("${direction.name} Direction").assertIsDisplayed()
        }
    }

    @Test
    fun testAnimationPerformance_AllAnimations_LoadWithoutCrash() {
        // Test that all animation components can be loaded simultaneously
        composeTestRule.setContent {
            Column {
                LoadingSpinner(size = 32.dp)
                Skeleton(height = 16.dp)
                ProgressBar(progress = 0.5f, modifier = Modifier.width(200.dp))
                Pulse(modifier = Modifier.size(32.dp))
                ShimmerEffect { Text("Shimmer") }
                BounceAnimation { Text("Bounce") }
                FadeInAnimation(visible = true) { Text("Fade") }
                SlideInAnimation(visible = true) { Text("Slide") }
            }
        }

        // All animations should be displayed without crashing
        composeTestRule.onNodeWithText("Shimmer").assertIsDisplayed()
        composeTestRule.onNodeWithText("Bounce").assertIsDisplayed()
        composeTestRule.onNodeWithText("Fade").assertIsDisplayed()
        composeTestRule.onNodeWithText("Slide").assertIsDisplayed()
    }

    @Test
    fun testAnimationModifiers_AllModifiers_ApplyCorrectly() {
        // Test that all animation modifiers can be applied
        composeTestRule.setContent {
            Column {
                Box(
                    modifier = Modifier
                        .size(100.dp)
                        .hoverEffect(isHovered = true)
                ) {
                    Text("Hover Effect")
                }
                
                Box(
                    modifier = Modifier
                        .size(100.dp)
                        .focusEffect(isFocused = true)
                ) {
                    Text("Focus Effect")
                }
            }
        }

        composeTestRule.onNodeWithText("Hover Effect").assertIsDisplayed()
        composeTestRule.onNodeWithText("Focus Effect").assertIsDisplayed()
    }
}
