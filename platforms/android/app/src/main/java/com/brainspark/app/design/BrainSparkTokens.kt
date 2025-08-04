package com.brainspark.app.design

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.shape.RoundedCornerShape

/**
 * Brain Spark Design System - Generated from shared design tokens
 * Japanese stationery-inspired design tokens
 */
object BrainSparkTokens {
    
    // Colors
    object Colors {
        object Base {
            val Background = Color(0xFFFBF9F5)
            val Foreground = Color(0xFF1A1412)
            val Card = Color(0xFFFFFDF7)
            val CardForeground = Color(0xFF1A1412)
            val Popover = Color(0xFFFFFDF7)
            val PopoverForeground = Color(0xFF1A1412)
        }

        object Primary {
            val 50 = Color(0xFFf5f3ff)
            val 100 = Color(0xFFede9fe)
            val 200 = Color(0xFFddd6fe)
            val 300 = Color(0xFFc4b5fd)
            val 400 = Color(0xFFa78bfa)
            val 500 = Color(0xFF8b5cf6)
            val 600 = Color(0xFF7c3aed)
            val 700 = Color(0xFF6d28d9)
            val 800 = Color(0xFF5b21b6)
            val 900 = Color(0xFF4c1d95)
            val Default = Color(0xFF2D3748)
            val Foreground = Color(0xFFFBF9F5)
        }

        object Secondary {
            val 50 = Color(0xFFfdfcf1)
            val 100 = Color(0xFFfaf8e1)
            val 200 = Color(0xFFf4efbd)
            val 300 = Color(0xFFece18e)
            val 400 = Color(0xFFe0cf5c)
            val 500 = Color(0xFFd4af37)
            val Default = Color(0xFFF2F0EA)
            val Foreground = Color(0xFF493E36)
        }

        object Japanese {
            val Sakura = Color(0xFFE2A3A3)
            val SakuraDark = Color(0xFFD4969C)
            val Bamboo = Color(0xFF568F56)
            val BambooDark = Color(0xFF4A7A4A)
            val Gold = Color(0xFFF0D175)
            val GoldDark = Color(0xFFD4AF37)
            val Washi = Color(0xFFF7F3E9)
            val WashiDark = Color(0xFFF2F0EA)
            val Ink = Color(0xFF1A202C)
            val InkLight = Color(0xFF2D3748)
            val SealRed = Color(0xFFB85450)
            val SealRedDark = Color(0xFFA04440)
        }

        object Muted {
            val Default = Color(0xFFF2F0EA)
            val Foreground = Color(0xFF6B645C)
        }

        object Accent {
            val Default = Color(0xFFDB7079)
            val Foreground = Color(0xFFF9F8F5)
        }

        object Destructive {
            val Default = Color(0xFFDC2626)
            val Foreground = Color(0xFFFBF9F5)
        }

        val Border = Color(0xFFE8E4DB)
        val Input = Color(0xFFE8E4DB)
        val Ring = Color(0xFF2D3748)
    }
    
    // Typography
    object Typography {
        object FontSize {
            val Xs = 10.sp
            val Sm = 12.sp
            val Base = 14.sp
            val Lg = 16.sp
            val Xl = 18.sp
            val 2xl = 20.sp
            val 3xl = 24.sp
            val 4xl = 28.sp
            val 5xl = 30.sp
            val 6xl = 36.sp
            val 7xl = 48.sp
        }
    }
    
    // Spacing
    object Spacing {
        val 0 = 0.dp
        val 1 = 4.dp
        val 2 = 8.dp
        val 3 = 12.dp
        val 4 = 16.dp
        val 5 = 20.dp
        val 6 = 24.dp
        val 8 = 32.dp
        val 10 = 40.dp
        val 12 = 48.dp
        val 16 = 64.dp
        val 20 = 80.dp
        val 24 = 96.dp
        val 32 = 128.dp
    }
    
    // Border Radius
    object BorderRadius {
        val None = RoundedCornerShape(0.dp)
        val Sm = RoundedCornerShape(6.dp)
        val Base = RoundedCornerShape(12.dp)
        val Md = RoundedCornerShape(16.dp)
        val Lg = RoundedCornerShape(20.dp)
        val Xl = RoundedCornerShape(28.dp)
        val Full = RoundedCornerShape(50)
        val Stamp = RoundedCornerShape(50.dp)
    }
}

fun capitalize(str: String): String = str.replaceFirstChar { it.uppercase() }
