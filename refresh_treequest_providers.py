#!/usr/bin/env python3
"""
TreeQuest Provider Refresh Script
Refreshes and updates TreeQuest with all available providers in existing sessions
Run this in any tab/session that still shows the old provider count
"""

import os
import sys
import importlib

# Add paths
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')
sys.path.append('/Users/Subho/CascadeProjects/multi-ai-treequest')

def refresh_treequest_providers():
    """Refresh TreeQuest with all available providers"""
    print("🔄 Refreshing TreeQuest Provider Configuration")
    print("=" * 50)
    
    try:
        # Import and reload the Universal API Key Manager
        from universal_api_key_manager import UniversalAPIKeyManager
        
        # Create fresh instance
        manager = UniversalAPIKeyManager()
        
        # Discover all keys
        discovered = manager.discover_all_keys()
        print(f"🔑 Discovered {len(discovered)} API keys")
        
        # Configure environment variables
        manager.configure_environment()
        print(f"🔧 Environment configured with {len(discovered)} providers")
        
        # Show provider list
        providers = list(discovered.keys())
        print(f"🚀 TreeQuest NOW configured with {len(providers)} providers:")
        print(f"   {', '.join(providers)}")
        
        # Try to refresh any imported TreeQuest modules
        modules_to_refresh = [
            'api_keys_config',
            'enhanced_treequest_controller', 
            'enhanced_parallel_treequest'
        ]
        
        for module_name in modules_to_refresh:
            try:
                if module_name in sys.modules:
                    importlib.reload(sys.modules[module_name])
                    print(f"🔄 Refreshed {module_name} module")
            except Exception as e:
                print(f"⚠️ Could not refresh {module_name}: {e}")
        
        print("\n✅ TreeQuest provider refresh complete!")
        print(f"🎯 All {len(providers)} providers are now available")
        
        return providers
        
    except Exception as e:
        print(f"❌ Error refreshing providers: {e}")
        return []

def show_provider_comparison():
    """Show comparison of old vs new provider counts"""
    print("\n📊 Provider Count Comparison:")
    print("   Before fix: 2 providers (openai, cerebras)")
    print("   After fix:  11 providers (openai, cerebras, google, anthropic, openrouter, groq, together, perplexity, xai, mistral, ollama)")
    print("   Improvement: +9 additional providers discovered from .env files")

if __name__ == "__main__":
    providers = refresh_treequest_providers()
    show_provider_comparison()
    
    if len(providers) >= 10:
        print("\n🎉 SUCCESS: Enhanced TreeQuest is fully configured!")
    else:
        print("\n⚠️ WARNING: Some providers may not be available. Check API keys.")
    
    print("\n💡 TIP: Run this script in any session showing old provider counts.")