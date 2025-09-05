#!/usr/bin/env python3
"""
🔧 Android Import Fixer
======================

Fix import issues in Android files:
1. Replace BrainSparkDesign with BrainSparkTokens
2. Add missing Arrangement imports
3. Fix other import issues
"""

import os
import re
from pathlib import Path

class AndroidImportFixer:
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.android_path = os.path.join(project_root, "platforms", "android")
        self.app_path = os.path.join(self.android_path, "app", "src", "main", "java")
        
    def fix_file_imports(self, file_path: str):
        """Fix imports in a specific file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Fix BrainSparkDesign references
            content = re.sub(
                r'BrainSparkDesign\.',
                'BrainSparkTokens.',
                content
            )
            
            # Add missing Arrangement import if needed
            if 'Arrangement.' in content and 'import androidx.compose.foundation.layout.Arrangement' not in content:
                # Find the last import statement and add after it
                import_lines = [line for line in content.split('\n') if line.strip().startswith('import')]
                if import_lines:
                    last_import_line = import_lines[-1]
                    content = content.replace(
                        last_import_line,
                        last_import_line + '\nimport androidx.compose.foundation.layout.Arrangement'
                    )
                else:
                    # Add at the beginning after package declaration
                    package_end = content.find('\n\n')
                    if package_end != -1:
                        content = content[:package_end] + '\nimport androidx.compose.foundation.layout.Arrangement' + content[package_end:]
            
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            
            return True
        except Exception as e:
            print(f"❌ Error fixing {file_path}: {e}")
            return False
    
    def fix_all_files(self):
        """Fix all Kotlin files"""
        print("🔧 Fixing import issues in all files...")
        
        app_dir = os.path.join(self.app_path, "com", "brainspark", "platform", "app")
        
        if os.path.exists(app_dir):
            for root, dirs, files in os.walk(app_dir):
                for file in files:
                    if file.endswith('.kt'):
                        file_path = os.path.join(root, file)
                        if self.fix_file_imports(file_path):
                            print(f"✅ Fixed {file}")
        
        return True
    
    def run_fixes(self):
        """Run all fixes"""
        print("🚀 Starting Android import fixes...")
        
        try:
            self.fix_all_files()
            print("✅ All import fixes completed successfully!")
            return True
            
        except Exception as e:
            print(f"❌ Error during fixes: {e}")
            return False

def main():
    project_root = os.getcwd()
    if not project_root.endswith('brain-spark-platform'):
        project_root = os.path.join(project_root, '..', '..')
    
    fixer = AndroidImportFixer(project_root)
    success = fixer.run_fixes()
    
    if success:
        print("\n🎉 Android import fixes completed! Ready to test build.")
    else:
        print("\n❌ Some fixes failed. Check the output above.")

if __name__ == "__main__":
    main()
