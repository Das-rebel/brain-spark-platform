#!/usr/bin/env python3
"""
Quick validation script to test API key discovery
Tests the updated Universal API Key Manager
"""

import asyncio
import sys
import os
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')

from universal_api_key_manager import UniversalAPIKeyManager

async def validate_discovery():
    """Test API key discovery and validation"""
    print("🔍 Testing Enhanced TreeQuest API Key Discovery")
    print("=" * 60)
    
    manager = UniversalAPIKeyManager()
    
    # Test discovery
    print("\n1️⃣ DISCOVERING API Keys...")
    discovered = manager.discover_all_keys()
    
    print(f"\n📊 Discovery Results:")
    print(f"   Total keys found: {len(discovered)}")
    print(f"   Providers: {', '.join(discovered.keys())}")
    
    if len(discovered) >= 7:  # Expected at least 7 from multi-ai-treequest/.env
        print("✅ SUCCESS: Found expected number of API keys!")
    else:
        print("⚠️  WARNING: Expected more API keys. Checking sources...")
        
    # Show detailed discovery
    print(f"\n🔑 Detailed Key Discovery:")
    for provider, key in discovered.items():
        masked_key = key[:8] + "..." + key[-4:] if len(key) > 12 else "***"
        print(f"   {provider}: {masked_key}")
    
    # Test validation (quick check without full validation)
    print(f"\n2️⃣ PROVIDER STATUS CHECK...")
    expected_active = ['google', 'openai', 'cerebras', 'openrouter', 'groq', 'together', 'mistral']
    
    for provider in expected_active:
        if provider in discovered:
            print(f"   ✅ {provider}: API key present")
        else:
            print(f"   ❌ {provider}: No API key found")
    
    # Show .env file sources being checked
    print(f"\n📁 ENV File Sources Being Checked:")
    env_locations = [
        '.env',
        os.path.expanduser('~/.env'),
        '/Users/Subho/CascadeProjects/brain-spark-platform/.env',
        '/Users/Subho/CascadeProjects/multi-ai-treequest/.env',
        '/Users/Subho/.env'
    ]
    
    for env_file in env_locations:
        exists = "✅" if os.path.exists(env_file) else "❌"
        print(f"   {exists} {env_file}")
    
    # Summary
    print(f"\n🎯 VALIDATION SUMMARY:")
    active_count = len([p for p in expected_active if p in discovered])
    print(f"   Expected providers active: {active_count}/{len(expected_active)}")
    
    if active_count >= 6:
        print("🚀 TreeQuest Multi-Provider System: READY")
        return True
    else:
        print("⚠️ TreeQuest Multi-Provider System: NEEDS ATTENTION")
        return False

if __name__ == "__main__":
    success = asyncio.run(validate_discovery())
    sys.exit(0 if success else 1)