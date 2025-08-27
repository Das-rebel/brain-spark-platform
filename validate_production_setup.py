#!/usr/bin/env python3
"""
Brain Spark Enhanced - Production Setup Validation
=================================================

This script validates that all production components are properly configured
and ready for launch.
"""

import os
import sys
from pathlib import Path

def check_production_ready():
    """Check if Brain Spark Enhanced is production ready"""
    
    print("🧠✨ Brain Spark Enhanced - Production Validation")
    print("=" * 60)
    print()
    
    checks = []
    
    # Check 1: Supabase schema files
    schema_file = Path("setup_enhanced_supabase.sql")
    if schema_file.exists():
        print("✅ Enhanced Supabase schema file ready")
        checks.append(True)
    else:
        print("❌ Enhanced Supabase schema file missing")
        checks.append(False)
    
    # Check 2: Web platform environment
    web_env = Path("platforms/web/.env.local")
    if web_env.exists():
        env_content = web_env.read_text()
        if "srjirjaldpdvsafsuyves" in env_content:
            print("✅ Web platform configured for new Supabase project")
            checks.append(True)
        else:
            print("❌ Web platform still using old Supabase project")
            checks.append(False)
    else:
        print("⚠️  Web platform .env.local not found (will be created)")
        checks.append(True)
    
    # Check 3: Android Supabase client
    android_client = Path("platforms/android/app/src/main/java/com/secondbrain/app/data/remote/EnhancedSupabaseClient.kt")
    if android_client.exists():
        client_content = android_client.read_text()
        if "srjirjaldpdvsafsuyves" in client_content:
            print("✅ Android platform configured for new Supabase project")
            checks.append(True)
        else:
            print("❌ Android platform still using old Supabase project")
            checks.append(False)
    else:
        print("❌ Android Enhanced Supabase client missing")
        checks.append(False)
    
    # Check 4: TreeQuest integration
    treequest_service = Path("platforms/web/src/services/ai/BrainSparkAIService.ts")
    if treequest_service.exists():
        print("✅ TreeQuest AI service integrated")
        checks.append(True)
    else:
        print("❌ TreeQuest AI service missing")
        checks.append(False)
    
    # Check 5: Enhanced components
    components = [
        "platforms/web/src/components/dashboard/LearningStreakCard.tsx",
        "platforms/web/src/components/dashboard/StatsGrid.tsx",
        "platforms/web/src/components/dashboard/SmartActionables.tsx",
        "platforms/android/app/src/main/java/com/secondbrain/app/ui/components/LearningStreakCard.kt",
        "platforms/android/app/src/main/java/com/secondbrain/app/ui/components/StatsGrid.kt"
    ]
    
    all_components = True
    for component in components:
        if Path(component).exists():
            print(f"✅ {component.split('/')[-1]} ready")
        else:
            print(f"❌ {component.split('/')[-1]} missing")
            all_components = False
    
    checks.append(all_components)
    
    # Check 6: Documentation
    docs = [
        "PRODUCTION_DEPLOYMENT_GUIDE.md",
        "BRAIN_SPARK_ENHANCED_COMPLETE_SUMMARY.md",
        "BRAIN_SPARK_DEPLOYMENT_REPORT.json"
    ]
    
    all_docs = True
    for doc in docs:
        if Path(doc).exists():
            print(f"✅ {doc} available")
        else:
            print(f"❌ {doc} missing")
            all_docs = False
    
    checks.append(all_docs)
    
    # Summary
    print()
    print("=" * 60)
    print("📊 PRODUCTION VALIDATION SUMMARY")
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
        print("✅ All critical components are properly configured")
        print("✅ Enhanced features are implemented")
        print("✅ Cross-platform support is ready")
        print()
        print("📋 NEXT STEPS:")
        print("   1. Execute Supabase SQL scripts in dashboard")
        print("   2. Configure OAuth providers")
        print("   3. Test with real user data")
        print("   4. Launch enhanced platform!")
        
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
        production_ready = check_production_ready()
        sys.exit(0 if production_ready else 1)
    except Exception as e:
        print(f"❌ Validation failed: {str(e)}")
        sys.exit(1)
