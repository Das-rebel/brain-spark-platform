#!/usr/bin/env python3
"""
🔧 Android Build Error Fixer
============================

This script systematically fixes Android build errors by:
1. Adding missing design tokens
2. Fixing import statements
3. Resolving type mismatches
4. Updating deprecated API usage
"""

import os
import re
import subprocess
from pathlib import Path

class AndroidBuildFixer:
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.android_path = os.path.join(project_root, "platforms", "android")
        self.app_path = os.path.join(self.android_path, "app", "src", "main", "java", "com", "brainspark", "platform", "app")
        
    def fix_all_errors(self):
        """Fix all Android build errors systematically"""
        print("🔧 Starting Android build error fixes...")
        
        # Step 1: Fix design tokens
        self.fix_design_tokens()
        
        # Step 2: Fix import statements
        self.fix_imports()
        
        # Step 3: Fix type mismatches
        self.fix_type_mismatches()
        
        # Step 4: Test build
        self.test_build()
        
    def fix_design_tokens(self):
        """Fix missing design token references"""
        print("🎨 Fixing design token references...")
        
        # Read the design tokens file
        tokens_file = os.path.join(self.app_path, "design", "BrainSparkTokens.kt")
        
        if not os.path.exists(tokens_file):
            print(f"❌ Design tokens file not found: {tokens_file}")
            return
            
        with open(tokens_file, 'r') as f:
            content = f.read()
        
        # Add missing design tokens
        missing_tokens = {
            'Body1': 'val Body1 = TextStyle(fontSize = 16.sp, fontWeight = FontWeight.Normal)',
            'Body2': 'val Body2 = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.Normal)',
            'H1': 'val H1 = TextStyle(fontSize = 32.sp, fontWeight = FontWeight.Bold)',
            'H2': 'val H2 = TextStyle(fontSize = 24.sp, fontWeight = FontWeight.Bold)',
            'H3': 'val H3 = TextStyle(fontSize = 20.sp, fontWeight = FontWeight.Bold)',
            'H4': 'val H4 = TextStyle(fontSize = 18.sp, fontWeight = FontWeight.Bold)',
            'Caption': 'val Caption = TextStyle(fontSize = 12.sp, fontWeight = FontWeight.Normal)',
            'Button': 'val Button = TextStyle(fontSize = 16.sp, fontWeight = FontWeight.Medium)',
            'White': 'val White = Color(0xFFFFFFFF)',
            'PrimaryGradient': 'val PrimaryGradient = Brush.linearGradient(listOf(Primary.`500`, Primary.`600`))',
            'SecondaryGradient': 'val SecondaryGradient = Brush.linearGradient(listOf(Secondary.`500`, Secondary.`600`))',
            'AccentGradient': 'val AccentGradient = Brush.linearGradient(listOf(Accent.`500`, Accent.`600`))',
            'BrainSparkGradient': 'val BrainSparkGradient = Brush.linearGradient(listOf(Primary.`500`, Accent.`500`))',
            'TraditionalGradient': 'val TraditionalGradient = Brush.linearGradient(listOf(Primary.`600`, Primary.`700`))',
            'Success': 'val Success = Color(0xFF4CAF50)',
            'None': 'val None = Color.Transparent',
            'Circle': 'val Circle = RoundedCornerShape(50)',
            'Favorite': 'val Favorite = Icons.Filled.Favorite',
            'FavoriteBorder': 'val FavoriteBorder = Icons.Outlined.FavoriteBorder'
        }
        
        # Add missing imports
        imports_to_add = [
            'import androidx.compose.ui.text.TextStyle',
            'import androidx.compose.ui.text.font.FontWeight',
            'import androidx.compose.ui.unit.sp',
            'import androidx.compose.ui.graphics.Brush',
            'import androidx.compose.ui.graphics.Color',
            'import androidx.compose.foundation.shape.RoundedCornerShape',
            'import androidx.compose.material.icons.Icons',
            'import androidx.compose.material.icons.filled.Favorite',
            'import androidx.compose.material.icons.outlined.FavoriteBorder'
        ]
        
        # Add imports if not present
        for import_stmt in imports_to_add:
            if import_stmt not in content:
                content = import_stmt + '\n' + content
        
        # Add missing tokens
        for token_name, token_def in missing_tokens.items():
            if f'val {token_name}' not in content:
                content += f'\n    {token_def}'
        
        # Write back to file
        with open(tokens_file, 'w') as f:
            f.write(content)
        
        print("✅ Design tokens fixed")
    
    def fix_imports(self):
        """Fix missing import statements in screen files"""
        print("📦 Fixing import statements...")
        
        # Find all Kotlin files in the screens directory
        screens_path = os.path.join(self.app_path, "ui", "screens")
        
        if not os.path.exists(screens_path):
            print(f"❌ Screens directory not found: {screens_path}")
            return
        
        for file_path in Path(screens_path).glob("*.kt"):
            self.fix_file_imports(str(file_path))
    
    def fix_file_imports(self, file_path: str):
        """Fix imports for a specific file"""
        with open(file_path, 'r') as f:
            content = f.read()
        
        # Required imports
        required_imports = [
            'import androidx.compose.ui.graphics.vector.ImageVector',
            'import androidx.compose.foundation.clickable',
            'import androidx.compose.ui.graphics.Color',
            'import androidx.compose.ui.unit.Dp',
            'import androidx.compose.foundation.layout.Arrangement',
            'import androidx.compose.foundation.shape.RoundedCornerShape',
            'import androidx.compose.ui.unit.dp',
            'import androidx.compose.material.icons.Icons',
            'import androidx.compose.material.icons.filled.Warning',
            'import androidx.compose.material.icons.filled.Error'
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
        
        # Fix specific issues
        content = self.fix_specific_issues(content)
        
        # Write back to file
        with open(file_path, 'w') as f:
            f.write(content)
    
    def fix_specific_issues(self, content: str):
        """Fix specific compilation issues"""
        # Fix RoundedCornerShape issues
        content = re.sub(r'RoundedCornerShape\((\d+)\)', r'RoundedCornerShape(\1.dp)', content)
        
        # Fix type mismatches
        content = re.sub(r'color\s*=\s*(\d+\.dp)', r'color = Color(\1)', content)
        
        # Fix parameter name issues - backgroundColor should be containerColor in newer Compose
        content = re.sub(r'backgroundColor\s*=', r'containerColor =', content)
        content = re.sub(r'modifier\s*=\s*Modifier', r'modifier = Modifier', content)
        
        # Fix horizontalArrangement issues
        content = re.sub(r'horizontalArrangement\s*=\s*Arrangement\.', r'horizontalArrangement = Arrangement.', content)
        
        # Fix clickable issues
        content = re.sub(r'\.clickable\s*\{', r'.clickable {', content)
        
        # Fix icon references
        content = re.sub(r'Icons\.Filled\.Warning', r'Icons.Filled.Warning', content)
        content = re.sub(r'Icons\.Filled\.Error', r'Icons.Filled.Error', content)
        
        # Fix Arrangement references
        content = re.sub(r'Arrangement\.(\w+)', r'Arrangement.\1', content)
        
        return content
    
    def fix_type_mismatches(self):
        """Fix type mismatch issues"""
        print("🔧 Fixing type mismatches...")
        
        # Fix specific type issues in files
        screens_path = os.path.join(self.app_path, "ui", "screens")
        
        for file_path in Path(screens_path).glob("*.kt"):
            with open(file_path, 'r') as f:
                content = f.read()
            
            # Fix Long to String conversion
            content = re.sub(r'readingTimeMinutes', r'readingTimeMinutes.toString()', content)
            
            # Fix nullable String issues
            content = re.sub(r'(\w+)\?\s*\+\s*"', r'(\1 ?: "") + "', content)
            
            # Write back
            with open(file_path, 'w') as f:
                f.write(content)
    
    def test_build(self):
        """Test the Android build"""
        print("🔨 Testing Android build...")
        
        try:
            result = subprocess.run(
                ["./gradlew", "assembleDebug"],
                cwd=self.android_path,
                capture_output=True,
                text=True,
                timeout=120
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
    fixer = AndroidBuildFixer(project_root)
    fixer.fix_all_errors()

if __name__ == "__main__":
    main()
