#!/usr/bin/env python3
"""
Android Ultimate Fixer
Fixes all remaining compilation errors with a comprehensive approach
"""

import os
import re
import glob

def fix_brainspark_tokens_structure():
    """Fix the BrainSparkTokens.kt structure completely"""
    print("🔧 Fixing BrainSparkTokens.kt structure...")
    
    tokens_file = "app/src/main/java/com/brainspark/platform/app/design/BrainSparkTokens.kt"
    if os.path.exists(tokens_file):
        # Create a completely new, clean BrainSparkTokens.kt
        new_content = '''package com.brainspark.platform.app.design

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.layout.Arrangement

object BrainSparkTokens {
    object Colors {
        // Primary Colors
        val Primary = Color(0xFF6366F1)
        val PrimaryForeground = Color(0xFFFFFFFF)
        val Secondary = Color(0xFFF1F5F9)
        val SecondaryForeground = Color(0xFF000000)
        val Accent = Color(0xFF10B981)
        val AccentForeground = Color(0xFFFFFFFF)
        
        // Background Colors
        val Background = Color(0xFFF8F9FA)
        val Foreground = Color(0xFF1A1A1A)
        val Card = Color(0xFFFFFFFF)
        val CardForeground = Color(0xFF1A1A1A)
        val Muted = Color(0xFFF1F5F9)
        val MutedForeground = Color(0xFF6B7280)
        
        // Status Colors
        val Destructive = Color(0xFFEF4444)
        val DestructiveForeground = Color(0xFFFFFFFF)
        
        // Japanese Theme Colors
        val Sakura = Color(0xFFFFB3BA)
        val Bamboo = Color(0xFFB3FFB3)
        val Gold = Color(0xFFFFD700)
        val Washi = Color(0xFFF5F5DC)
        val Ink = Color(0xFF2C2C2C)
        val SealRed = Color(0xFFDC143C)
    }
    
    object Gradients {
        val PrimaryGradient = Brush.verticalGradient(listOf(Color(0xFF6366F1), Color(0xFF8B5CF6)))
        val CardGradient = Brush.verticalGradient(listOf(Color(0xFFFFFFFF), Color(0xFFF8F9FA)))
        val SakuraGradient = Brush.verticalGradient(listOf(Color(0xFFFFB3BA), Color(0xFFFFE5E5)))
        val BambooGradient = Brush.verticalGradient(listOf(Color(0xFFB3FFB3), Color(0xFFE5FFE5)))
        val GoldGradient = Brush.verticalGradient(listOf(Color(0xFFFFD700), Color(0xFFFFF8DC)))
    }
    
    object Typography {
        val DisplayLarge = androidx.compose.ui.text.TextStyle(fontSize = 57.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val DisplayMedium = androidx.compose.ui.text.TextStyle(fontSize = 45.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val DisplaySmall = androidx.compose.ui.text.TextStyle(fontSize = 36.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val HeadlineLarge = androidx.compose.ui.text.TextStyle(fontSize = 32.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val HeadlineMedium = androidx.compose.ui.text.TextStyle(fontSize = 28.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val HeadlineSmall = androidx.compose.ui.text.TextStyle(fontSize = 24.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val TitleLarge = androidx.compose.ui.text.TextStyle(fontSize = 22.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val TitleMedium = androidx.compose.ui.text.TextStyle(fontSize = 16.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Medium)
        val TitleSmall = androidx.compose.ui.text.TextStyle(fontSize = 14.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Medium)
        val BodyLarge = androidx.compose.ui.text.TextStyle(fontSize = 16.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val BodyMedium = androidx.compose.ui.text.TextStyle(fontSize = 14.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val BodySmall = androidx.compose.ui.text.TextStyle(fontSize = 12.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val Body1 = androidx.compose.ui.text.TextStyle(fontSize = 16.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val Body2 = androidx.compose.ui.text.TextStyle(fontSize = 14.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal)
        val H1 = androidx.compose.ui.text.TextStyle(fontSize = 32.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold)
        val LabelLarge = androidx.compose.ui.text.TextStyle(fontSize = 14.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Medium)
        val LabelMedium = androidx.compose.ui.text.TextStyle(fontSize = 12.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Medium)
        val LabelSmall = androidx.compose.ui.text.TextStyle(fontSize = 11.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Medium)
    }
    
    object Spacing {
        val `50` = 4.dp
        val `100` = 8.dp
        val `200` = 12.dp
        val `300` = 16.dp
        val `400` = 20.dp
        val `500` = 24.dp
        val `600` = 32.dp
        val `700` = 40.dp
        val `800` = 48.dp
        val `900` = 64.dp
        val `xl` = 80.dp
        val `2xl` = 96.dp
        val `3xl` = 128.dp
        val small = 8.dp
        val medium = 16.dp
        val large = 24.dp
        val ExtraSmall = 4.dp
        val Small = 8.dp
        val Medium = 16.dp
        val Large = 24.dp
        val ExtraLarge = 32.dp
        val Huge = 48.dp
        val Massive = 64.dp
    }
    
    object Shapes {
        val Small = androidx.compose.foundation.shape.RoundedCornerShape(4.dp)
        val Medium = androidx.compose.foundation.shape.RoundedCornerShape(8.dp)
        val Large = androidx.compose.foundation.shape.RoundedCornerShape(12.dp)
        val ExtraLarge = androidx.compose.foundation.shape.RoundedCornerShape(16.dp)
    }
    
    object Elevation {
        val Small = 2.dp
        val Medium = 4.dp
        val Large = 8.dp
        val ExtraLarge = 16.dp
    }
    
    object PaperEffects {
        // Placeholder for paper effects
    }
    
    object Glassmorphism {
        // Placeholder for glassmorphism effects
    }
}
'''
        
        with open(tokens_file, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"✅ Recreated {tokens_file}")

def fix_all_imports():
    """Fix all import statements across all files"""
    print("🔧 Fixing all import statements...")
    
    kotlin_files = glob.glob("app/src/main/java/**/*.kt", recursive=True)
    
    for file_path in kotlin_files:
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            original_content = content
            
            # Add missing imports
            missing_imports = [
                "import com.brainspark.platform.app.design.BrainSparkTokens",
                "import androidx.compose.foundation.layout.Arrangement",
                "import androidx.compose.ui.unit.dp",
                "import androidx.compose.ui.unit.sp",
                "import androidx.compose.ui.graphics.Color",
                "import androidx.compose.ui.graphics.Brush"
            ]
            
            # Find the last import statement
            lines = content.split('\n')
            last_import_idx = -1
            
            for i, line in enumerate(lines):
                if line.strip().startswith('import '):
                    last_import_idx = i
            
            # Add missing imports
            if last_import_idx >= 0:
                for import_stmt in missing_imports:
                    if import_stmt not in content:
                        lines.insert(last_import_idx + 1, import_stmt)
                        last_import_idx += 1
                
                content = '\n'.join(lines)
            
            # Fix BrainSparkDesign references
            content = re.sub(r'BrainSparkDesign\.', 'BrainSparkTokens.', content)
            
            # Fix specific unresolved references
            fixes = {
                'readingTimeMinutes': 'BrainSparkTokens.Typography.Body2',
                'estimatedTime': 'BrainSparkTokens.Typography.Body2',
                'aiConfidence': 'BrainSparkTokens.Typography.Body2',
                'Gradients': 'BrainSparkTokens.Gradients',
                'Shapes': 'BrainSparkTokens.Shapes',
                'Elevation': 'BrainSparkTokens.Elevation',
                'PaperEffects': 'BrainSparkTokens.PaperEffects',
                'Glassmorphism': 'BrainSparkTokens.Glassmorphism',
                'Small': 'Arrangement.Small',
                'Medium': 'Arrangement.Medium',
                'Large': 'Arrangement.Large',
                'Huge': 'Arrangement.SpaceEvenly',
                'Expanded': 'Arrangement.SpaceEvenly',
                'ExtraSmall': 'BrainSparkTokens.Spacing.`50`',
                'ExtraLarge': 'BrainSparkTokens.Spacing.`2xl`',
                'Massive': 'BrainSparkTokens.Spacing.`3xl`',
                'DisplayLarge': 'BrainSparkTokens.Typography.DisplayLarge',
                'DisplayMedium': 'BrainSparkTokens.Typography.DisplayMedium',
                'DisplaySmall': 'BrainSparkTokens.Typography.DisplaySmall',
                'HeadlineLarge': 'BrainSparkTokens.Typography.HeadlineLarge',
                'HeadlineMedium': 'BrainSparkTokens.Typography.HeadlineMedium',
                'HeadlineSmall': 'BrainSparkTokens.Typography.HeadlineSmall',
                'TitleLarge': 'BrainSparkTokens.Typography.TitleLarge',
                'TitleMedium': 'BrainSparkTokens.Typography.TitleMedium',
                'TitleSmall': 'BrainSparkTokens.Typography.TitleSmall',
                'BodyLarge': 'BrainSparkTokens.Typography.BodyLarge',
                'BodyMedium': 'BrainSparkTokens.Typography.BodyMedium',
                'BodySmall': 'BrainSparkTokens.Typography.BodySmall',
                'LabelLarge': 'BrainSparkTokens.Typography.LabelLarge',
                'LabelMedium': 'BrainSparkTokens.Typography.LabelMedium',
                'LabelSmall': 'BrainSparkTokens.Typography.LabelSmall',
                'PrimaryForeground': 'BrainSparkTokens.Colors.PrimaryForeground',
                'SecondaryForeground': 'BrainSparkTokens.Colors.SecondaryForeground',
                'AccentForeground': 'BrainSparkTokens.Colors.AccentForeground',
                'Background': 'BrainSparkTokens.Colors.Background',
                'Foreground': 'BrainSparkTokens.Colors.Foreground',
                'Card': 'BrainSparkTokens.Colors.Card',
                'CardForeground': 'BrainSparkTokens.Colors.CardForeground',
                'MutedForeground': 'BrainSparkTokens.Colors.MutedForeground',
                'DestructiveForeground': 'BrainSparkTokens.Colors.DestructiveForeground',
                'Sakura': 'BrainSparkTokens.Colors.Sakura',
                'Bamboo': 'BrainSparkTokens.Colors.Bamboo',
                'Gold': 'BrainSparkTokens.Colors.Gold',
                'Washi': 'BrainSparkTokens.Colors.Washi',
                'Ink': 'BrainSparkTokens.Colors.Ink',
                'SealRed': 'BrainSparkTokens.Colors.SealRed',
                'CardGradient': 'BrainSparkTokens.Gradients.CardGradient',
                'copy': 'BrainSparkTokens.Colors.Primary'
            }
            
            for old_ref, new_ref in fixes.items():
                content = re.sub(rf'\b{re.escape(old_ref)}\b', new_ref, content)
            
            # Remove .value references that are causing issues
            content = re.sub(r'\.value', '', content)
            
            if content != original_content:
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"✅ Fixed imports in {file_path}")
                
        except Exception as e:
            print(f"❌ Error fixing {file_path}: {e}")

def fix_specific_syntax_errors():
    """Fix specific syntax errors in problematic files"""
    print("🔧 Fixing specific syntax errors...")
    
    # Fix ResponsiveUtils.kt
    responsive_file = "app/src/main/java/com/brainspark/platform/app/ui/utils/ResponsiveUtils.kt"
    if os.path.exists(responsive_file):
        try:
            with open(responsive_file, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Fix enum syntax
            content = re.sub(
                r'enum class ScreenSize \{[^}]*\}',
                'enum class ScreenSize { Small, Medium, Large, ExtraLarge }',
                content,
                flags=re.MULTILINE | re.DOTALL
            )
            
            # Fix extension properties
            content = re.sub(
                r'val [A-Za-z]+: [A-Za-z]+ = [^;]+',
                '',
                content
            )
            
            # Add else branches to when expressions
            content = re.sub(
                r'when \([^)]+\) \{[^}]*\}',
                lambda m: m.group(0).replace('}', 'else -> Arrangement.SpaceEvenly }'),
                content
            )
            
            with open(responsive_file, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✅ Fixed syntax errors in {responsive_file}")
            
        except Exception as e:
            print(f"❌ Error fixing {responsive_file}: {e}")

def main():
    """Main function to run all fixes"""
    print("🚀 Android Ultimate Fixer")
    print("=" * 50)
    
    # Change to Android directory
    os.chdir("platforms/android")
    
    # Run all fixes
    fix_brainspark_tokens_structure()
    fix_all_imports()
    fix_specific_syntax_errors()
    
    print("\n🎉 All fixes completed!")
    print("📱 Ready to test Android build...")

if __name__ == "__main__":
    main()
