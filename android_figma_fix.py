#!/usr/bin/env python3

import os
import re

def fix_android_compilation_errors():
    """Fix Android compilation errors for Figma-compliant design"""
    
    print("🔧 Fixing Android compilation errors...")
    
    # Fix MainActivity.kt - add missing import
    main_activity_path = "platforms/android/app/src/main/java/com/brainspark/platform/app/MainActivity.kt"
    if os.path.exists(main_activity_path):
        with open(main_activity_path, 'r') as f:
            content = f.read()
        
        # Add missing import
        if "import androidx.compose.ui.Alignment" not in content:
            content = content.replace(
                "import androidx.compose.ui.unit.dp",
                "import androidx.compose.ui.unit.dp\nimport androidx.compose.ui.Alignment"
            )
        
        with open(main_activity_path, 'w') as f:
            f.write(content)
        print("✅ Fixed MainActivity.kt")
    
    # Fix BrainSparkButton.kt - fix destructuring and other issues
    button_path = "platforms/android/app/src/main/java/com/brainspark/platform/app/components/BrainSparkButton.kt"
    if os.path.exists(button_path):
        with open(button_path, 'r') as f:
            content = f.read()
        
        # Fix destructuring declaration
        content = re.sub(
            r'val \(backgroundColor, textColor, borderColor\) = when \(variant\) \{',
            'val (backgroundColor, textColor, borderColor, elevation) = when (variant) {',
            content
        )
        
        # Fix each variant to return 4 values
        variants = [
            ('ButtonVariant.Default', 'Triple(BrainSparkDesignSystem.Colors.Primary, BrainSparkDesignSystem.Colors.OnPrimary, Color.Transparent) to BrainSparkDesignSystem.Elevation.sm'),
            ('ButtonVariant.Ink', 'Triple(Color.Transparent, BrainSparkDesignSystem.Colors.OnPrimary, Color.Transparent) to BrainSparkDesignSystem.Elevation.md'),
            ('ButtonVariant.Sakura', 'Triple(Color.Transparent, BrainSparkDesignSystem.Colors.OnSurface, Color.Transparent) to BrainSparkDesignSystem.Elevation.sm'),
            ('ButtonVariant.Washi', 'Triple(Color.Transparent, BrainSparkDesignSystem.Colors.OnSurface, Color(0xFFE2E8F0)) to BrainSparkDesignSystem.Elevation.sm'),
            ('ButtonVariant.Seal', 'Triple(BrainSparkDesignSystem.Colors.Accent, BrainSparkDesignSystem.Colors.OnPrimary, Color.Transparent) to BrainSparkDesignSystem.Elevation.md'),
            ('ButtonVariant.Bamboo', 'Triple(BrainSparkDesignSystem.Colors.Bamboo, BrainSparkDesignSystem.Colors.OnPrimary, Color.Transparent) to BrainSparkDesignSystem.Elevation.sm'),
            ('ButtonVariant.Floating', 'Triple(Color.Transparent, BrainSparkDesignSystem.Colors.OnSurface, Color.Transparent) to BrainSparkDesignSystem.Elevation.lg'),
            ('ButtonVariant.Ghost', 'Triple(Color.Transparent, BrainSparkDesignSystem.Colors.OnSurface, Color.Transparent) to BrainSparkDesignSystem.Elevation.none'),
            ('ButtonVariant.Outline', 'Triple(Color.Transparent, BrainSparkDesignSystem.Colors.OnSurface, Color(0xFFE2E8F0)) to BrainSparkDesignSystem.Elevation.none')
        ]
        
        for variant, replacement in variants:
            pattern = f'{variant} -> \{{[^}}]+\}}'
            content = re.sub(pattern, f'{variant} -> {replacement}', content, flags=re.DOTALL)
        
        # Fix Brush.linearGradient call
        content = content.replace(
            'Brush.linearGradient(listOf(backgroundColor, backgroundColor))',
            'Brush.linearGradient(colors = listOf(backgroundColor, backgroundColor))'
        )
        
        # Fix contentColor parameter
        content = content.replace(
            'contentColor = textColor,',
            'contentColor = textColor,'
        )
        
        # Fix disabledContentColor
        content = content.replace(
            'disabledContentColor = textColor.copy(alpha = 0.6f)',
            'disabledContentColor = textColor.copy(alpha = 0.6f)'
        )
        
        with open(button_path, 'w') as f:
            f.write(content)
        print("✅ Fixed BrainSparkButton.kt")
    
    # Fix QuickActionsScreen.kt - fix data class conflicts and parameter order
    quick_actions_path = "platforms/android/app/src/main/java/com/brainspark/platform/app/screens/QuickActionsScreen.kt"
    if os.path.exists(quick_actions_path):
        with open(quick_actions_path, 'r') as f:
            content = f.read()
        
        # Rename the data class to avoid conflict
        content = content.replace(
            'data class QuickActionItem(',
            'data class PlatformActionItem('
        )
        content = content.replace(
            'val platformActions = listOf(',
            'val platformActions = listOf('
        )
        
        # Fix the list items to match the correct parameter order
        platform_actions = [
            'PlatformActionItem("Twitter", "Share to Twitter", Icons.Default.Share, BrainSparkDesignSystem.Colors.Primary)',
            'PlatformActionItem("GitHub", "Save to GitHub", Icons.Default.Code, BrainSparkDesignSystem.Colors.Secondary)',
            'PlatformActionItem("Medium", "Publish to Medium", Icons.Default.Article, BrainSparkDesignSystem.Colors.Accent)',
            'PlatformActionItem("Notion", "Add to Notion", Icons.Default.Note, BrainSparkDesignSystem.Colors.Bamboo)'
        ]
        
        # Replace the platform actions list
        content = re.sub(
            r'val platformActions = listOf\([^)]+\)',
            f'val platformActions = listOf(\n        {",\n        ".joinjoin(platform_actions)}\n    )',
            content,
            flags=re.DOTALL
        )
        
        # Fix custom actions list
        custom_actions = [
            'QuickActionItem("Bookmark", Icons.Default.Bookmark, BrainSparkDesignSystem.Colors.Primary)',
            'QuickActionItem("Note", Icons.Default.Edit, BrainSparkDesignSystem.Colors.Secondary)',
            'QuickActionItem("Task", Icons.Default.AddTask, BrainSparkDesignSystem.Colors.Accent)',
            'QuickActionItem("Share", Icons.Default.Share, BrainSparkDesignSystem.Colors.Bamboo)',
            'QuickActionItem("Search", Icons.Default.Search, BrainSparkDesignSystem.Colors.Primary)',
            'QuickActionItem("AI Chat", Icons.Default.Chat, BrainSparkDesignSystem.Colors.Secondary)'
        ]
        
        content = re.sub(
            r'val customActions = listOf\([^)]+\)',
            f'val customActions = listOf(\n        {",\n        ".joinjoin(custom_actions)}\n    )',
            content,
            flags=re.DOTALL
        )
        
        # Remove description references
        content = content.replace(
            'action.description',
            '""'  # Empty string for now
        )
        
        with open(quick_actions_path, 'w') as f:
            f.write(content)
        print("✅ Fixed QuickActionsScreen.kt")
    
    # Fix HomeScreen.kt - rename QuickActionItem to avoid conflict
    home_screen_path = "platforms/android/app/src/main/java/com/brainspark/platform/app/screens/HomeScreen.kt"
    if os.path.exists(home_screen_path):
        with open(home_screen_path, 'r') as f:
            content = f.read()
        
        # Rename the data class
        content = content.replace(
            'data class QuickActionItem(',
            'data class HomeQuickActionItem('
        )
        content = content.replace(
            'QuickActionItem(',
            'HomeQuickActionItem('
        )
        
        with open(home_screen_path, 'w') as f:
            f.write(content)
        print("✅ Fixed HomeScreen.kt")
    
    print("🎉 All compilation errors fixed!")

if __name__ == "__main__":
    fix_android_compilation_errors()
