#!/usr/bin/env python3
"""
Quick Fix for TreeQuest Provider Count
Run this in any session showing "TreeQuest configured with 2 providers"
"""

import sys
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')

print("🔧 Fixing TreeQuest provider count...")

try:
    from universal_api_key_manager import universal_manager
    discovered = universal_manager.discover_all_keys()
    universal_manager.configure_environment()
    
    print(f"✅ FIXED: TreeQuest configured with {len(discovered)} providers: {', '.join(discovered.keys())}")
    print("🎉 All provider keys are now available!")
    
except Exception as e:
    print(f"❌ Error: {e}")
    print("💡 Try running: python3 /Users/Subho/CascadeProjects/brain-spark-platform/refresh_treequest_providers.py")