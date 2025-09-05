#!/usr/bin/env python3
"""
Android Final Comprehensive Fixer
Fixes all remaining compilation errors in the Android app
"""

import os
import re
import glob

def fix_brainspark_tokens_references():
    """Fix all BrainSparkTokens references and add missing imports"""
    print("🔧 Fixing BrainSparkTokens references...")
    
    # Find all Kotlin files
    kotlin_files = glob.glob("app/src/main/java/**/*.kt", recursive=True)
    
    for file_path in kotlin_files:
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            original_content = content
            
            # Add missing imports
            if "import com.brainspark.platform.app.design.BrainSparkTokens" not in content:
                # Find the last import statement
                import_lines = []
                lines = content.split('\n')
                last_import_idx = -1
                
                for i, line in enumerate(lines):
                    if line.strip().startswith('import '):
                        import_lines.append(line)
                        last_import_idx = i
                
                # Add missing imports after the last import
                if last_import_idx >= 0:
                    new_imports = [
                        "import com.brainspark.platform.app.design.BrainSparkTokens",
                        "import androidx.compose.foundation.layout.Arrangement",
                        "import androidx.compose.ui.unit.dp"
                    ]
                    
                    for new_import in new_imports:
                        if new_import not in content:
                            lines.insert(last_import_idx + 1, new_import)
                            last_import_idx += 1
                    
                    content = '\n'.join(lines)
            
            # Fix BrainSparkDesign references to BrainSparkTokens
            content = re.sub(r'BrainSparkDesign\.', 'BrainSparkTokens.', content)
            
            # Fix missing design token references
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
                'copy': 'BrainSparkTokens.Colors.Primary.copy'
            }
            
            for old_ref, new_ref in fixes.items():
                content = re.sub(rf'\b{re.escape(old_ref)}\b', new_ref, content)
            
            # Fix type mismatches - convert BrainSparkTokens.Colors to Color
            content = re.sub(
                r'BrainSparkTokens\.Colors\.(\w+)',
                r'BrainSparkTokens.Colors.\1.value',
                content
            )
            
            # Fix specific syntax errors in SimpleBrainSparkDashboard.kt
            if 'SimpleBrainSparkDashboard.kt' in file_path:
                # Fix class inheritance syntax errors
                content = re.sub(
                    r'class LearningPath\(([^)]+)\)',
                    r'data class LearningPath(\1)',
                    content
                )
                
                # Fix constructor syntax
                content = re.sub(
                    r'LearningPath\(([^,]+),([^,]+)\)',
                    r'LearningPath(\1, \2, progress = 0.0f, topics = emptyList(), bookmarks = emptyList())',
                    content
                )
                
                # Fix Difficulty enum usage
                content = re.sub(
                    r'Difficulty\.(\w+)',
                    r'Difficulty.\1',
                    content
                )
                
                # Fix LearningCategory enum usage
                content = re.sub(
                    r'"([^"]+)"',
                    r'LearningCategory.\1',
                    content
                )
            
            if content != original_content:
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"✅ Fixed {file_path}")
                
        except Exception as e:
            print(f"❌ Error fixing {file_path}: {e}")

def fix_specific_syntax_errors():
    """Fix specific syntax errors in problematic files"""
    print("🔧 Fixing specific syntax errors...")
    
    # Fix SimpleBrainSparkDashboard.kt
    dashboard_file = "app/src/main/java/com/brainspark/platform/app/ui/screens/SimpleBrainSparkDashboard.kt"
    if os.path.exists(dashboard_file):
        try:
            with open(dashboard_file, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Fix the problematic class definitions
            content = re.sub(
                r'class LearningPath\(([^)]+)\) \{\s*val ([^:]+): ([^=]+) = ([^,]+),\s*val ([^:]+): ([^=]+) = ([^}]+)\s*\}',
                r'data class LearningPath(\1, val \2: \3 = \4, val \5: \6 = \7)',
                content,
                flags=re.MULTILINE | re.DOTALL
            )
            
            # Fix constructor calls
            content = re.sub(
                r'LearningPath\("([^"]+)", ([^)]+)\)',
                r'LearningPath(LearningCategory.\1, \2, progress = 0.0f, topics = emptyList(), bookmarks = emptyList())',
                content
            )
            
            with open(dashboard_file, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✅ Fixed syntax errors in {dashboard_file}")
            
        except Exception as e:
            print(f"❌ Error fixing {dashboard_file}: {e}")

def add_missing_design_tokens():
    """Add missing design tokens to BrainSparkTokens.kt"""
    print("🔧 Adding missing design tokens...")
    
    tokens_file = "app/src/main/java/com/brainspark/platform/app/design/BrainSparkTokens.kt"
    if os.path.exists(tokens_file):
        try:
            with open(tokens_file, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Add missing tokens if they don't exist
            missing_tokens = {
                'PrimaryForeground': 'Color(0xFFFFFFFF)',
                'SecondaryForeground': 'Color(0xFF000000)',
                'AccentForeground': 'Color(0xFFFFFFFF)',
                'Background': 'Color(0xFFF8F9FA)',
                'Foreground': 'Color(0xFF1A1A1A)',
                'Card': 'Color(0xFFFFFFFF)',
                'CardForeground': 'Color(0xFF1A1A1A)',
                'MutedForeground': 'Color(0xFF6B7280)',
                'DestructiveForeground': 'Color(0xFFFFFFFF)',
                'Sakura': 'Color(0xFFFFB3BA)',
                'Bamboo': 'Color(0xFFB3FFB3)',
                'Gold': 'Color(0xFFFFD700)',
                'Washi': 'Color(0xFFF5F5DC)',
                'Ink': 'Color(0xFF2C2C2C)',
                'SealRed': 'Color(0xFFDC143C)',
                'CardGradient': 'Brush.verticalGradient(listOf(Color(0xFFFFFFFF), Color(0xFFF8F9FA)))',
                'PaperEffects': 'PaperEffects()',
                'Glassmorphism': 'Glassmorphism()',
                'Elevation': 'Elevation()',
                'Gradients': 'Gradients()',
                'Shapes': 'Shapes()'
            }
            
            # Add missing color tokens
            for token_name, token_value in missing_tokens.items():
                if f'val {token_name}' not in content:
                    # Find the Colors object and add the token
                    if 'object Colors' in content and 'val ' + token_name not in content:
                        content = re.sub(
                            r'(object Colors \{[^}]+)(\})',
                            rf'\1        val {token_name} = {token_value}\n    \2',
                            content,
                            flags=re.MULTILINE | re.DOTALL
                        )
            
            with open(tokens_file, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✅ Added missing design tokens to {tokens_file}")
            
        except Exception as e:
            print(f"❌ Error adding tokens to {tokens_file}: {e}")

def main():
    """Main function to run all fixes"""
    print("🚀 Android Final Comprehensive Fixer")
    print("=" * 50)
    
    # Change to Android directory
    os.chdir("platforms/android")
    
    # Run all fixes
    add_missing_design_tokens()
    fix_brainspark_tokens_references()
    fix_specific_syntax_errors()
    
    print("\n🎉 All fixes completed!")
    print("📱 Ready to test Android build...")

if __name__ == "__main__":
    main()
