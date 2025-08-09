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
            val Shade50 = Color(0xFFfdf2f8)
            val Shade100 = Color(0xFFfce7f3)
            val Shade200 = Color(0xFFfbcfe8)
            val Shade300 = Color(0xFFf9a8d4)
            val Shade400 = Color(0xFFf472b6)
            val Shade500 = Color(0xFFe91e63)
            val Shade600 = Color(0xFFdb2777)
            val Shade700 = Color(0xFFbe185d)
            val Shade800 = Color(0xFF9d174d)
            val Shade900 = Color(0xFF831843)
            val Default = Color(0xFFe91e63)
            val Foreground = Color(0xFFFBF9F5)
            // Aliases for legacy names
            val P500 = Shade500
            val P600 = Shade600
            val P700 = Shade700
        }

        object Secondary {
            val Shade50 = Color(0xFFfef7f9)
            val Shade100 = Color(0xFFfdf2f5)
            val Shade200 = Color(0xFFfce7f0)
            val Shade300 = Color(0xFFfbd1e6)
            val Shade400 = Color(0xFFf8c8d4)
            val Shade500 = Color(0xFFf4a5c7)
            val Shade600 = Color(0xFFf087b8)
            val Shade700 = Color(0xFFe85a9a)
            val Shade800 = Color(0xFFd61f69)
            val Shade900 = Color(0xFFb91c47)
            val Default = Color(0xFFf8c8d4)
            val Foreground = Color(0xFF1A1412)
            // Aliases for legacy names
            val S500 = Shade500
        }

        object Navy {
            val Shade50 = Color(0xFFf8fafc)
            val Shade100 = Color(0xFFf1f5f9)
            val Shade200 = Color(0xFFe2e8f0)
            val Shade300 = Color(0xFFcbd5e1)
            val Shade400 = Color(0xFF94a3b8)
            val Shade500 = Color(0xFF64748b)
            val Shade600 = Color(0xFF475569)
            val Shade700 = Color(0xFF334155)
            val Shade800 = Color(0xFF2c3e50)
            val Shade900 = Color(0xFF1e293b)
            val Default = Color(0xFF2c3e50)
            val Foreground = Color(0xFFFBF9F5)
        }

        object Sage {
            val Shade50 = Color(0xFFf6f7f6)
            val Shade100 = Color(0xFFe3e7e3)
            val Shade200 = Color(0xFFc7d0c7)
            val Shade300 = Color(0xFFa3b1a3)
            val Shade400 = Color(0xFF7c9885)
            val Shade500 = Color(0xFF5a7a5a)
            val Shade600 = Color(0xFF4a6b4a)
            val Shade700 = Color(0xFF3d5a3d)
            val Shade800 = Color(0xFF334a33)
            val Shade900 = Color(0xFF2b3d2b)
            val Default = Color(0xFF7c9885)
            val Foreground = Color(0xFFFBF9F5)
        }

        object Actionable {
            val Shade50 = Color(0xFFecfdf5)
            val Shade100 = Color(0xFFd1fae5)
            val Shade200 = Color(0xFFa7f3d0)
            val Shade300 = Color(0xFF6ee7b7)
            val Shade400 = Color(0xFF34d399)
            val Shade500 = Color(0xFF059669)
            val Shade600 = Color(0xFF047857)
            val Shade700 = Color(0xFF065f46)
            val Shade800 = Color(0xFF064e3b)
            val Shade900 = Color(0xFF064e3b)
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
            val Size2xl = 20.sp
            val Size3xl = 24.sp
            val Size4xl = 28.sp
            val Size5xl = 30.sp
            val Size6xl = 36.sp
            val Size7xl = 48.sp
        }
    }
    
    // Spacing
    object Spacing {
        val None = 0.dp
        val Xs = 4.dp
        val Sm = 8.dp
        val Md = 12.dp
        val Lg = 16.dp
        val Xl = 20.dp
        val Xl2 = 24.dp
        val Xl3 = 32.dp
        val Xl4 = 40.dp
        val Xl5 = 48.dp
        val Xl6 = 64.dp
        val Xl7 = 80.dp
        val Xl8 = 96.dp
        val Xl9 = 128.dp
        // Legacy alias
        val Base = Lg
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
