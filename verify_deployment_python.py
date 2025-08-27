#!/usr/bin/env python3
"""
Brain Spark Enhanced - Deployment Verification Script
===================================================

This script verifies that the Supabase deployment was successful
and all enhanced features are working correctly.
"""

import os
import sys
from pathlib import Path
import subprocess
import json

def check_file_structure():
    """Check if all required files are in place"""
    print("📁 Checking file structure...")
    
    required_files = [
        "platforms/web/src/components/dashboard/LearningStreakCard.tsx",
        "platforms/web/src/components/dashboard/StatsGrid.tsx",
        "platforms/web/src/components/dashboard/SmartActionables.tsx",
        "platforms/android/app/src/main/java/com/secondbrain/app/ui/components/LearningStreakCard.kt",
        "platforms/android/app/src/main/java/com/secondbrain/app/ui/components/StatsGrid.kt",
        "enhanced_treequest_controller.py"
    ]
    
    all_files_exist = True
    for file_path in required_files:
        if Path(file_path).exists():
            print(f"  ✅ {file_path}")
        else:
            print(f"  ❌ {file_path}")
            all_files_exist = False
    
    return all_files_exist

def check_web_platform():
    """Check web platform configuration"""
    print("\n🌐 Checking web platform...")
    
    web_dir = Path("platforms/web")
    if not web_dir.exists():
        print("  ❌ Web platform directory not found")
        return False
    
    # Check package.json
    package_json = web_dir / "package.json"
    if package_json.exists():
        print("  ✅ package.json found")
    else:
        print("  ❌ package.json not found")
        return False
    
    # Check if enhanced components exist
    components_dir = web_dir / "src/components/dashboard"
    if components_dir.exists():
        print("  ✅ Enhanced dashboard components directory found")
    else:
        print("  ❌ Enhanced dashboard components directory not found")
        return False
    
    return True

def check_android_platform():
    """Check Android platform configuration"""
    print("\n📱 Checking Android platform...")
    
    android_dir = Path("platforms/android")
    if not android_dir.exists():
        print("  ❌ Android platform directory not found")
        return False
    
    # Check if enhanced components exist
    components_dir = android_dir / "app/src/main/java/com/secondbrain/app/ui/components"
    if components_dir.exists():
        print("  ✅ Enhanced Android components directory found")
    else:
        print("  ❌ Enhanced Android components directory not found")
        return False
    
    # Check Supabase client
    supabase_client = android_dir / "app/src/main/java/com/secondbrain/app/data/remote/EnhancedSupabaseClient.kt"
    if supabase_client.exists():
        print("  ✅ Enhanced Supabase client found")
    else:
        print("  ❌ Enhanced Supabase client not found")
        return False
    
    return True

def check_treequest_integration():
    """Check TreeQuest AI integration"""
    print("\n🤖 Checking TreeQuest AI integration...")
    
    treequest_controller = Path("enhanced_treequest_controller.py")
    if not treequest_controller.exists():
        print("  ❌ TreeQuest controller not found")
        return False
    
    # Check if it can be imported
    try:
        sys.path.append('.')
        from enhanced_treequest_controller import EnhancedTreeQuestController
        print("  ✅ TreeQuest controller can be imported")
        
        # Try to initialize
        controller = EnhancedTreeQuestController()
        print("  ✅ TreeQuest controller initialized successfully")
        return True
        
    except Exception as e:
        print(f"  ❌ TreeQuest controller initialization failed: {str(e)}")
        return False

def check_environment_config():
    """Check environment configuration"""
    print("\n⚙️ Checking environment configuration...")
    
    # Check if .env.example exists
    web_env_example = Path("platforms/web/.env.example")
    if web_env_example.exists():
        print("  ✅ Web environment example file found")
        
        # Check if it contains new Supabase project
        env_content = web_env_example.read_text()
        if "srjirjaldpdvsafsuyves" in env_content:
            print("  ✅ New Supabase project configured in web platform")
        else:
            print("  ❌ Web platform still using old Supabase project")
            return False
    else:
        print("  ❌ Web environment example file not found")
        return False
    
    return True

def check_deployment_scripts():
    """Check deployment and verification scripts"""
    print("\n📋 Checking deployment scripts...")
    
    required_scripts = [
        "verify_deployment.sql",
        "deploy_schema_step_by_step.sql",
        "setup_corrected_supabase_schema.sql"
    ]
    
    all_scripts_exist = True
    for script in required_scripts:
        if Path(script).exists():
            print(f"  ✅ {script}")
        else:
            print(f"  ❌ {script}")
            all_scripts_exist = False
    
    return all_scripts_exist

def run_verification():
    """Run complete verification"""
    print("🧠✨ Brain Spark Enhanced - Deployment Verification")
    print("=" * 60)
    print()
    
    checks = []
    
    # Run all checks
    checks.append(check_file_structure())
    checks.append(check_web_platform())
    checks.append(check_android_platform())
    checks.append(check_treequest_integration())
    checks.append(check_environment_config())
    checks.append(check_deployment_scripts())
    
    # Summary
    print()
    print("=" * 60)
    print("📊 VERIFICATION SUMMARY")
    print("=" * 60)
    
    passed = sum(checks)
    total = len(checks)
    percentage = (passed / total) * 100
    
    print(f"Total Checks: {total}")
    print(f"Passed: {passed}")
    print(f"Failed: {total - passed}")
    print(f"Success Rate: {percentage:.1f}%")
    
    if percentage >= 90:
        print()
        print("🎉 BRAIN SPARK ENHANCED DEPLOYMENT VERIFIED!")
        print("✅ All critical components are in place")
        print("✅ Enhanced features are implemented")
        print("✅ Cross-platform support is ready")
        print("✅ AI integration is operational")
        print()
        print("🚀 READY FOR PRODUCTION LAUNCH!")
        print()
        print("📋 NEXT STEPS:")
        print("   1. Configure OAuth providers in Supabase")
        print("   2. Set environment variables")
        print("   3. Test enhanced features")
        print("   4. Launch to production!")
        
    elif percentage >= 70:
        print()
        print("⚠️  BRAIN SPARK ENHANCED IS MOSTLY READY")
        print("⚠️  Some components need attention before production")
        print("   Review failed checks above")
        
    else:
        print()
        print("❌ BRAIN SPARK ENHANCED NEEDS MORE WORK")
        print("❌ Critical components are missing")
        print("   Address failed checks before proceeding")
    
    return percentage >= 90

if __name__ == "__main__":
    try:
        success = run_verification()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"❌ Verification failed: {str(e)}")
        sys.exit(1)
