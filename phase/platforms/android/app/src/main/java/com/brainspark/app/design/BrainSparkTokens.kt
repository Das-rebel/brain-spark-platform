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
            val C50 = Color(0xFFfdf2f8)
            val C100 = Color(0xFFfce7f3)
            val C200 = Color(0xFFfbcfe8)
            val C300 = Color(0xFFf9a8d4)
            val C400 = Color(0xFFf472b6)
            val C500 = Color(0xFFe91e63)
            val C600 = Color(0xFFdb2777)
            val C700 = Color(0xFFbe185d)
            val C800 = Color(0xFF9d174d)
            val C900 = Color(0xFF831843)
            val Default = Color(0xFFe91e63)
            val Foreground = Color(0xFFFBF9F5)
        }

        object Secondary {
            val C50 = Color(0xFFfef7f9)
            val C100 = Color(0xFFfdf2f5)
            val C200 = Color(0xFFfce7f0)
            val C300 = Color(0xFFfbd1e6)
            val C400 = Color(0xFFf8c8d4)
            val C500 = Color(0xFFf4a5c7)
            val C600 = Color(0xFFf087b8)
            val C700 = Color(0xFFe85a9a)
            val C800 = Color(0xFFd61f69)
            val C900 = Color(0xFFb91c47)
            val Default = Color(0xFFf8c8d4)
            val Foreground = Color(0xFF1A1412)
        }

        object Navy {
            val C50 = Color(0xFFf8fafc)
            val C100 = Color(0xFFf1f5f9)
            val C200 = Color(0xFFe2e8f0)
            val C300 = Color(0xFFcbd5e1)
            val C400 = Color(0xFF94a3b8)
            val C500 = Color(0xFF64748b)
            val C600 = Color(0xFF475569)
            val C700 = Color(0xFF334155)
            val C800 = Color(0xFF2c3e50)
            val C900 = Color(0xFF1e293b)
            val Default = Color(0xFF2c3e50)
            val Foreground = Color(0xFFFBF9F5)
        }

        object Sage {
            val C50 = Color(0xFFf6f7f6)
            val C100 = Color(0xFFe3e7e3)
            val C200 = Color(0xFFc7d0c7)
            val C300 = Color(0xFFa3b1a3)
            val C400 = Color(0xFF7c9885)
            val C500 = Color(0xFF5a7a5a)
            val C600 = Color(0xFF4a6b4a)
            val C700 = Color(0xFF3d5a3d)
            val C800 = Color(0xFF334a33)
            val C900 = Color(0xFF2b3d2b)
            val Default = Color(0xFF7c9885)
            val Foreground = Color(0xFFFBF9F5)
        }

        object Actionable {
            val C50 = Color(0xFFecfdf5)
            val C100 = Color(0xFFd1fae5)
            val C200 = Color(0xFFa7f3d0)
            val C300 = Color(0xFF6ee7b7)
            val C400 = Color(0xFF34d399)
            val C500 = Color(0xFF059669)
            val C600 = Color(0xFF047857)
            val C700 = Color(0xFF065f46)
            val C800 = Color(0xFF064e3b)
            val C900 = Color(0xFF064e3b)
            val Default = Color(0xFF059669)
            val Foreground = Color(0xFFFBF9F5)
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
            val Default = Color(0xFFe91e63)
            val Foreground = Color(0xFFFBF9F5)
        }

        object Destructive {
            val Default = Color(0xFFDC2626)
            val Foreground = Color(0xFFFBF9F5)
        }

        val Border = Color(0xFFE8E4DB)
        val Input = Color(0xFFE8E4DB)
        val Ring = Color(0xFFe91e63)
    }
    
    // Typography
    object Typography {
        object FontSize {
            val Xs = 10.sp
            val Sm = 12.sp
            val Base = 14.sp
            val Lg = 16.sp
            val Xl = 18.sp
            val X2xl = 20.sp
            val X3xl = 24.sp
            val X4xl = 28.sp
            val X5xl = 30.sp
            val X6xl = 36.sp
            val X7xl = 48.sp
        }
    }
    
    // Spacing
    object Spacing {
        val none = 0.dp
        val xs = 4.dp
        val sm = 8.dp
        val md = 12.dp
        val base = 16.dp
        val lg = 20.dp
        val xl = 24.dp
        val xxl = 32.dp
        val x3l = 40.dp
        val x4l = 48.dp
        val x5l = 64.dp
        val x6l = 80.dp
        val x7l = 96.dp
        val x8l = 128.dp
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
