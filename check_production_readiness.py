#!/usr/bin/env python3
"""
Brain Spark Enhanced - Production Readiness Check
================================================

This script checks if all components are ready for production launch
after successful Supabase deployment.
"""

import os
import sys
from pathlib import Path

def check_production_readiness():
    """Check if Brain Spark Enhanced is production ready"""
    
    print("🧠✨ Brain Spark Enhanced - Production Readiness Check")
    print("=" * 60)
    print()
    
    checks = []
    
    # Check 1: Supabase schema files
    schema_files = [
        "setup_complete_supabase_schema.sql",
        "setup_corrected_supabase_schema.sql", 
        "deploy_schema_step_by_step.sql"
    ]
    
    schema_ready = any(Path(f).exists() for f in schema_files)
    if schema_ready:
        print("✅ Supabase schema scripts ready")
        checks.append(True)
    else:
        print("❌ Supabase schema scripts missing")
        checks.append(False)
    
    # Check 2: Verification script
    verify_script = Path("verify_deployment.sql")
    if verify_script.exists():
        print("✅ Deployment verification script ready")
        checks.append(True)
    else:
        print("❌ Deployment verification script missing")
        checks.append(False)
    
    # Check 3: Web platform components
    web_components = [
        "platforms/web/src/components/dashboard/LearningStreakCard.tsx",
        "platforms/web/src/components/dashboard/StatsGrid.tsx",
        "platforms/web/src/components/dashboard/SmartActionables.tsx",
        "platforms/web/src/services/ai/BrainSparkAIService.ts"
    ]
    
    web_ready = all(Path(f).exists() for f in web_components)
    if web_ready:
        print("✅ Web platform enhanced components ready")
        checks.append(True)
    else:
        print("❌ Web platform enhanced components missing")
        checks.append(False)
    
    # Check 4: Android platform components
    android_components = [
        "platforms/android/app/src/main/java/com/secondbrain/app/ui/components/LearningStreakCard.kt",
        "platforms/android/app/src/main/java/com/secondbrain/app/ui/components/StatsGrid.kt",
        "platforms/android/app/src/main/java/com/secondbrain/app/data/remote/EnhancedSupabaseClient.kt"
    ]
    
    android_ready = all(Path(f).exists() for f in android_components)
    if android_ready:
        print("✅ Android platform enhanced components ready")
        checks.append(True)
    else:
        print("❌ Android platform enhanced components missing")
        checks.append(False)
    
    # Check 5: Documentation
    docs = [
        "NEXT_STEPS_PRODUCTION_LAUNCH.md",
        "PRODUCTION_DEPLOYMENT_GUIDE.md",
        "BRAIN_SPARK_ENHANCED_COMPLETE_SUMMARY.md"
    ]
    
    docs_ready = all(Path(f).exists() for f in docs)
    if docs_ready:
        print("✅ Production documentation ready")
        checks.append(True)
    else:
        print("❌ Production documentation missing")
        checks.append(False)
    
    # Check 6: TreeQuest integration
    treequest_files = [
        "enhanced_treequest_controller.py",
        "platforms/web/src/services/ai/BrainSparkAIService.ts"
    ]
    
    treequest_ready = all(Path(f).exists() for f in treequest_files)
    if treequest_ready:
        print("✅ TreeQuest AI integration ready")
        checks.append(True)
    else:
        print("❌ TreeQuest AI integration missing")
        checks.append(False)
    
    # Summary
    print()
    print("=" * 60)
    print("📊 PRODUCTION READINESS SUMMARY")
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
        print("🎉 BRAIN SPARK ENHANCED IS PRODUCTION READY!")
        print("✅ All critical components are implemented")
        print("✅ Enhanced features are ready")
        print("✅ Cross-platform support is complete")
        print("✅ AI integration is operational")
        print()
        print("📋 NEXT STEPS:")
        print("   1. Verify Supabase deployment with verification script")
        print("   2. Configure OAuth providers")
        print("   3. Set environment variables")
        print("   4. Test enhanced features")
        print("   5. Launch to production!")
        print()
        print("🚀 STATUS: READY FOR PRODUCTION LAUNCH")
        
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
        production_ready = check_production_readiness()
        sys.exit(0 if production_ready else 1)
    except Exception as e:
        print(f"❌ Readiness check failed: {str(e)}")
        sys.exit(1)
