#!/usr/bin/env python3
"""
🔧 Android Comprehensive Build Fixer
====================================

This script comprehensively fixes Android build errors by:
1. Updating all screen files to use the correct design tokens
2. Fixing import statements
3. Resolving type mismatches
4. Updating deprecated API usage
"""

import os
import re
import subprocess
from pathlib import Path

class AndroidComprehensiveFixer:
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.android_path = os.path.join(project_root, "platforms", "android")
        self.app_path = os.path.join(self.android_path, "app", "src", "main", "java", "com", "brainspark", "platform", "app")
        
    def fix_all_errors(self):
        """Fix all Android build errors comprehensively"""
        print("🔧 Starting comprehensive Android build fixes...")
        
        # Step 1: Fix all screen files
        self.fix_all_screen_files()
        
        # Step 2: Test build
        self.test_build()
        
    def fix_all_screen_files(self):
        """Fix all screen files to use correct design tokens"""
        print("📱 Fixing all screen files...")
        
        # Find all Kotlin files in the screens directory
        screens_path = os.path.join(self.app_path, "ui", "screens")
        
        if not os.path.exists(screens_path):
            print(f"❌ Screens directory not found: {screens_path}")
            return
        
        for file_path in Path(screens_path).glob("*.kt"):
            print(f"🔧 Fixing {file_path.name}...")
            self.fix_screen_file(str(file_path))
    
    def fix_screen_file(self, file_path: str):
        """Fix a specific screen file"""
        with open(file_path, 'r') as f:
            content = f.read()
        
        # Add required imports
        content = self.add_required_imports(content)
        
        # Fix design token references
        content = self.fix_design_token_references(content)
        
        # Fix specific compilation issues
        content = self.fix_compilation_issues(content)
        
        # Write back to file
        with open(file_path, 'w') as f:
            f.write(content)
    
    def add_required_imports(self, content: str):
        """Add required imports to the file"""
        required_imports = [
            'import androidx.compose.foundation.layout.Arrangement',
            'import androidx.compose.foundation.clickable',
            'import androidx.compose.ui.graphics.vector.ImageVector',
            'import androidx.compose.ui.graphics.Color',
            'import androidx.compose.ui.unit.dp',
            'import androidx.compose.material.icons.Icons',
            'import androidx.compose.material.icons.filled.Warning',
            'import androidx.compose.material.icons.filled.Error',
            'import androidx.compose.material.icons.filled.Favorite',
            'import androidx.compose.material.icons.outlined.FavoriteBorder',
            'import com.brainspark.platform.app.design.BrainSparkDesign'
        ]
        
        # Add missing imports
        for import_stmt in required_imports:
            if import_stmt not in content:
                # Find the last import statement and add after it
                import_lines = [line for line in content.split('\n') if line.strip().startswith('import')]
                if import_lines:
                    last_import = import_lines[-1]
                    content = content.replace(last_import, last_import + '\n' + import_stmt)
                else:
                    # Add at the beginning if no imports exist
                    content = import_stmt + '\n' + content
        
        return content
    
    def fix_design_token_references(self, content: str):
        """Fix design token references to use the correct BrainSparkDesign tokens"""
        # Typography fixes
        content = re.sub(r'\bH1\b', 'BrainSparkDesign.Legacy.H1', content)
        content = re.sub(r'\bH2\b', 'BrainSparkDesign.Legacy.H2', content)
        content = re.sub(r'\bH3\b', 'BrainSparkDesign.Legacy.H3', content)
        content = re.sub(r'\bH4\b', 'BrainSparkDesign.Legacy.H4', content)
        content = re.sub(r'\bBody1\b', 'BrainSparkDesign.Legacy.Body1', content)
        content = re.sub(r'\bBody2\b', 'BrainSparkDesign.Legacy.Body2', content)
        content = re.sub(r'\bCaption\b', 'BrainSparkDesign.Legacy.Caption', content)
        content = re.sub(r'\bButton\b(?!\s*=)', 'BrainSparkDesign.Legacy.Button', content)
        
        # Color fixes
        content = re.sub(r'\bWhite\b', 'BrainSparkDesign.Legacy.White', content)
        content = re.sub(r'\bSuccess\b', 'BrainSparkDesign.Legacy.Success', content)
        content = re.sub(r'\bNone\b', 'BrainSparkDesign.Legacy.None', content)
        
        # Gradient fixes
        content = re.sub(r'\bPrimaryGradient\b', 'BrainSparkDesign.Legacy.PrimaryGradient', content)
        content = re.sub(r'\bSecondaryGradient\b', 'BrainSparkDesign.Legacy.SecondaryGradient', content)
        content = re.sub(r'\bAccentGradient\b', 'BrainSparkDesign.Legacy.AccentGradient', content)
        content = re.sub(r'\bBrainSparkGradient\b', 'BrainSparkDesign.Legacy.BrainSparkGradient', content)
        content = re.sub(r'\bTraditionalGradient\b', 'BrainSparkDesign.Legacy.TraditionalGradient', content)
        
        # Shape fixes
        content = re.sub(r'\bCircle\b', 'BrainSparkDesign.Legacy.Circle', content)
        
        # Icon fixes
        content = re.sub(r'\bFavorite\b', 'BrainSparkDesign.Legacy.Favorite', content)
        content = re.sub(r'\bFavoriteBorder\b', 'BrainSparkDesign.Legacy.FavoriteBorder', content)
        content = re.sub(r'\bWarning\b', 'BrainSparkDesign.Legacy.Warning', content)
        content = re.sub(r'\bError\b', 'BrainSparkDesign.Legacy.Error', content)
        
        return content
    
    def fix_compilation_issues(self, content: str):
        """Fix specific compilation issues"""
        # Fix RoundedCornerShape issues
        content = re.sub(r'RoundedCornerShape\((\d+)\)', r'RoundedCornerShape(\1.dp)', content)
        
        # Fix backgroundColor parameter issues
        content = re.sub(r'backgroundColor\s*=', r'containerColor =', content)
        
        # Fix horizontalArrangement issues
        content = re.sub(r'horizontalArrangement\s*=\s*Arrangement\.(\w+)', r'horizontalArrangement = Arrangement.\1', content)
        
        # Fix clickable issues
        content = re.sub(r'\.clickable\s*\{', r'.clickable {', content)
        
        # Fix type mismatches
        content = re.sub(r'color\s*=\s*(\d+\.dp)', r'color = Color(\1)', content)
        
        # Fix nullable String issues
        content = re.sub(r'(\w+)\?\s*\+\s*"', r'(\1 ?: "") + "', content)
        
        # Fix readingTimeMinutes issues
        content = re.sub(r'readingTimeMinutes', r'readingTimeMinutes.toString()', content)
        
        # Fix estimatedTime issues
        content = re.sub(r'estimatedTime', r'estimatedTime.toString()', content)
        
        # Fix parameter name issues
        content = re.sub(r'color\s*=\s*(\w+)', r'color = \1', content)
        
        return content
    
    def test_build(self):
        """Test the Android build"""
        print("🔨 Testing Android build...")
        
        try:
            result = subprocess.run(
                ["./gradlew", "assembleDebug"],
                cwd=self.android_path,
                capture_output=True,
                text=True,
                timeout=180
            )
            
            if result.returncode == 0:
                print("✅ Android build successful!")
                return True
            else:
                print(f"❌ Android build failed: {result.stderr}")
                return False
                
        except subprocess.TimeoutExpired:
            print("⏰ Build timed out")
            return False
        except Exception as e:
            print(f"❌ Build error: {e}")
            return False

def main():
    """Main entry point"""
    project_root = os.getcwd()
    fixer = AndroidComprehensiveFixer(project_root)
    fixer.fix_all_errors()

if __name__ == "__main__":
    main()
