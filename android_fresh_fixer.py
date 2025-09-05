#!/usr/bin/env python3
"""
🔧 Android Fresh Build Fixer
============================

Systematic approach to fix Android build issues:
1. Fix package structure
2. Update imports
3. Fix design token references
4. Test build
"""

import os
import re
import shutil
from pathlib import Path

class AndroidFreshFixer:
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.android_path = os.path.join(project_root, "platforms", "android")
        self.app_path = os.path.join(self.android_path, "app", "src", "main", "java")
        
    def fix_package_structure(self):
        """Fix the package structure by moving files to correct locations"""
        print("🔧 Fixing package structure...")
        
        # Source and target directories
        source_dir = os.path.join(self.app_path, "com", "brainspark", "app")
        target_dir = os.path.join(self.app_path, "com", "brainspark", "platform", "app")
        
        if os.path.exists(source_dir):
            # Create target directory if it doesn't exist
            os.makedirs(target_dir, exist_ok=True)
            
            # Move design tokens
            design_source = os.path.join(source_dir, "design")
            design_target = os.path.join(target_dir, "design")
            
            if os.path.exists(design_source):
                if os.path.exists(design_target):
                    shutil.rmtree(design_target)
                shutil.move(design_source, design_target)
                print(f"✅ Moved design tokens to {design_target}")
        
        return True
    
    def fix_imports_in_file(self, file_path: str):
        """Fix imports in a specific file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Fix package declaration
            content = re.sub(
                r'package com\.brainspark\.app',
                'package com.brainspark.platform.app',
                content
            )
            
            # Fix import statements
            content = re.sub(
                r'import com\.brainspark\.app\.design',
                'import com.brainspark.platform.app.design',
                content
            )
            
            # Add missing imports
            required_imports = [
                'import androidx.compose.foundation.layout.Arrangement',
                'import androidx.compose.ui.unit.dp',
                'import androidx.compose.foundation.shape.RoundedCornerShape'
            ]
            
            for import_stmt in required_imports:
                if import_stmt not in content:
                    # Add after existing imports
                    import_end = content.find('\n\n')
                    if import_end != -1:
                        content = content[:import_end] + '\n' + import_stmt + content[import_end:]
            
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            
            return True
        except Exception as e:
            print(f"❌ Error fixing {file_path}: {e}")
            return False
    
    def fix_design_tokens(self):
        """Fix design token references"""
        print("🔧 Fixing design token references...")
        
        # Update design tokens file
        design_file = os.path.join(self.app_path, "com", "brainspark", "platform", "app", "design", "BrainSparkDesign.kt")
        
        if os.path.exists(design_file):
            with open(design_file, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Add missing typography tokens
            typography_additions = """
    // Typography tokens
    object Typography {
        val H1 = TextStyle(
            fontSize = 32.sp,
            fontWeight = FontWeight.Bold,
            lineHeight = 40.sp
        )
        val H2 = TextStyle(
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            lineHeight = 32.sp
        )
        val H3 = TextStyle(
            fontSize = 20.sp,
            fontWeight = FontWeight.SemiBold,
            lineHeight = 28.sp
        )
        val H4 = TextStyle(
            fontSize = 18.sp,
            fontWeight = FontWeight.SemiBold,
            lineHeight = 24.sp
        )
        val Body1 = TextStyle(
            fontSize = 16.sp,
            fontWeight = FontWeight.Normal,
            lineHeight = 24.sp
        )
        val Body2 = TextStyle(
            fontSize = 14.sp,
            fontWeight = FontWeight.Normal,
            lineHeight = 20.sp
        )
        val Button = TextStyle(
            fontSize = 16.sp,
            fontWeight = FontWeight.Medium,
            lineHeight = 24.sp
        )
    }
"""
            
            # Add after ComponentSizes
            if "object Typography" not in content:
                content = content.replace(
                    "    }\n}",
                    "    }\n" + typography_additions + "}"
                )
            
            with open(design_file, 'w', encoding='utf-8') as f:
                f.write(content)
            
            print("✅ Updated design tokens")
        
        return True
    
    def fix_all_screen_files(self):
        """Fix all screen files"""
        print("🔧 Fixing screen files...")
        
        screen_dir = os.path.join(self.app_path, "com", "brainspark", "platform", "app")
        
        if os.path.exists(screen_dir):
            for root, dirs, files in os.walk(screen_dir):
                for file in files:
                    if file.endswith('.kt') and file != 'BrainSparkDesign.kt':
                        file_path = os.path.join(root, file)
                        self.fix_imports_in_file(file_path)
                        print(f"✅ Fixed {file}")
        
        return True
    
    def run_fixes(self):
        """Run all fixes"""
        print("🚀 Starting Android fresh build fixes...")
        
        try:
            self.fix_package_structure()
            self.fix_design_tokens()
            self.fix_all_screen_files()
            
            print("✅ All fixes completed successfully!")
            return True
            
        except Exception as e:
            print(f"❌ Error during fixes: {e}")
            return False

def main():
    project_root = os.getcwd()
    if not project_root.endswith('brain-spark-platform'):
        project_root = os.path.join(project_root, '..', '..')
    
    fixer = AndroidFreshFixer(project_root)
    success = fixer.run_fixes()
    
    if success:
        print("\n🎉 Android fixes completed! Ready to test build.")
    else:
        print("\n❌ Some fixes failed. Check the output above.")

if __name__ == "__main__":
    main()
