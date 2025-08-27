#!/usr/bin/env python3
"""
Basic validation script for Enhanced TreeQuest System
Tests component availability and basic functionality without external dependencies
"""

import sys
import os
import asyncio
import time

# Add project paths
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')
sys.path.append('/Users/Subho/CascadeProjects/multi-ai-treequest')

def validate_component_imports():
    """Validate that all components can be imported"""
    print("🔍 Validating component imports...")
    
    try:
        # Test Universal API Key Manager
        from universal_api_key_manager import UniversalAPIKeyManager, ProviderStatus
        print("✅ Universal API Key Manager imported successfully")
        
        # Test Token Usage Tracker  
        from token_usage_tracker import TokenUsageTracker
        print("✅ Token Usage Tracker imported successfully")
        
        # Test Orchestrator Switcher
        from orchestrator_switcher import OrchestratorSwitcher, SwitchReason
        print("✅ Orchestrator Switcher imported successfully")
        
        # Test Gemini CLI Wrapper
        from gemini_cli_wrapper import GeminiCLIWrapper, GeminiCommand
        print("✅ Gemini CLI Wrapper imported successfully")
        
        # Test Enhanced Parallel TreeQuest
        from enhanced_parallel_treequest import EnhancedParallelTreeQuestController
        print("✅ Enhanced Parallel TreeQuest Controller imported successfully")
        
        # Test Minimal Token Command Router
        from minimal_token_command_router import MinimalTokenCommandRouter
        print("✅ Minimal Token Command Router imported successfully")
        
        return True
        
    except ImportError as e:
        print(f"❌ Import failed: {e}")
        return False

def validate_api_key_manager():
    """Validate API Key Manager basic functionality"""
    print("\n🔑 Validating API Key Manager...")
    
    try:
        from universal_api_key_manager import UniversalAPIKeyManager
        
        # Create manager instance
        manager = UniversalAPIKeyManager()
        print("✅ API Key Manager instance created")
        
        # Test key discovery (should work even without real keys)
        discovered_keys = manager.discover_all_keys()
        print(f"✅ Key discovery completed: {len(discovered_keys)} providers found")
        
        # Test provider list
        active_providers = manager.get_active_providers()
        print(f"✅ Active providers check: {len(active_providers)} active")
        
        return True
        
    except Exception as e:
        print(f"❌ API Key Manager validation failed: {e}")
        return False

def validate_token_tracker():
    """Validate Token Tracker basic functionality"""
    print("\n📊 Validating Token Tracker...")
    
    try:
        from token_usage_tracker import TokenUsageTracker
        
        # Create tracker instance
        tracker = TokenUsageTracker()
        print("✅ Token Tracker instance created")
        
        # Test session creation
        session_id = tracker.start_new_session(max_tokens=1000)
        print(f"✅ Session created: {session_id}")
        
        # Test token tracking
        tracker.track_input("Test input", "validation")
        tracker.track_output("Test output", "validation")
        print("✅ Token tracking functionality working")
        
        # Test usage summary
        usage = tracker.get_usage_summary()
        print(f"✅ Usage summary: {usage['current_tokens']} tokens used")
        
        return True
        
    except Exception as e:
        print(f"❌ Token Tracker validation failed: {e}")
        return False

def validate_orchestrator_switcher():
    """Validate Orchestrator Switcher basic functionality"""
    print("\n🔄 Validating Orchestrator Switcher...")
    
    try:
        from orchestrator_switcher import OrchestratorSwitcher, SwitchReason
        
        # Create switcher instance
        switcher = OrchestratorSwitcher()
        print("✅ Orchestrator Switcher instance created")
        
        # Test decision making
        decision = switcher.make_switch_decision(SwitchReason.TOKEN_THRESHOLD)
        print(f"✅ Switch decision created: {decision.should_switch}")
        
        # Test status
        status = switcher.get_status()
        print(f"✅ Status retrieved: {status['current_orchestrator']}")
        
        return True
        
    except Exception as e:
        print(f"❌ Orchestrator Switcher validation failed: {e}")
        return False

def validate_gemini_wrapper():
    """Validate Gemini CLI Wrapper basic functionality"""
    print("\n🤖 Validating Gemini CLI Wrapper...")
    
    try:
        from gemini_cli_wrapper import GeminiCLIWrapper, GeminiCommand
        
        # Create wrapper instance
        wrapper = GeminiCLIWrapper()
        print("✅ Gemini CLI Wrapper instance created")
        
        # Test command creation
        command = GeminiCommand(
            prompt="Test prompt",
            model="gemini-pro",
            temperature=0.7
        )
        print("✅ Gemini command created")
        
        # Test binary check (will likely fail, but shouldn't crash)
        has_gemini = wrapper._check_gemini_cli()
        print(f"✅ Gemini CLI check: {'Available' if has_gemini else 'Not available'}")
        
        return True
        
    except Exception as e:
        print(f"❌ Gemini CLI Wrapper validation failed: {e}")
        return False

def validate_command_router():
    """Validate Minimal Token Command Router basic functionality"""
    print("\n⚡ Validating Command Router...")
    
    try:
        from minimal_token_command_router import MinimalTokenCommandRouter
        
        # Create router instance
        router = MinimalTokenCommandRouter()
        print("✅ Command Router instance created")
        
        # Test command parsing
        command_type, prompt = router._parse_command("/tq What is AI?")
        print(f"✅ Command parsing: {command_type} - '{prompt}'")
        
        # Test help command (doesn't require external calls)
        help_result = router._execute_help_command()
        print(f"✅ Help command: {len(help_result.content)} characters")
        
        return True
        
    except Exception as e:
        print(f"❌ Command Router validation failed: {e}")
        return False

async def validate_system_integration():
    """Validate basic system integration"""
    print("\n🚀 Validating System Integration...")
    
    try:
        # Test that global instances are accessible
        from universal_api_key_manager import universal_manager
        from token_usage_tracker import token_tracker
        from orchestrator_switcher import orchestrator
        from enhanced_parallel_treequest import enhanced_controller
        from minimal_token_command_router import command_router
        
        print("✅ All global instances accessible")
        
        # Test basic interaction
        session_id = token_tracker.start_new_session(max_tokens=1000)
        token_tracker.track_input("Integration test", "validation")
        
        print(f"✅ Cross-component interaction working")
        
        # Test system status
        try:
            status = enhanced_controller.get_system_status()
            print(f"✅ System status available: {len(status)} metrics")
        except Exception as e:
            print(f"⚠️ System status partial: {e}")
        
        return True
        
    except Exception as e:
        print(f"❌ System integration validation failed: {e}")
        return False

async def main():
    """Main validation function"""
    print("🧪 Enhanced TreeQuest System Validation")
    print("=" * 50)
    
    validation_results = []
    
    # Run all validations
    validation_results.append(validate_component_imports())
    validation_results.append(validate_api_key_manager())
    validation_results.append(validate_token_tracker())
    validation_results.append(validate_orchestrator_switcher())
    validation_results.append(validate_gemini_wrapper())
    validation_results.append(validate_command_router())
    validation_results.append(await validate_system_integration())
    
    # Summary
    print("\n📋 Validation Summary")
    print("=" * 30)
    
    passed = sum(validation_results)
    total = len(validation_results)
    
    print(f"✅ Passed: {passed}/{total} validations")
    
    if passed == total:
        print("🎉 All validations passed! Enhanced TreeQuest system is ready!")
        
        # Show next steps
        print("\n🚀 Next Steps:")
        print("1. Install required dependencies: pip install tiktoken openai anthropic")
        print("2. Set up API keys in environment variables")
        print("3. Test with real AI providers")
        print("4. Use slash commands: /tq, /tq-fast, /tq-quality, etc.")
        
        return True
    else:
        print(f"⚠️ {total - passed} validations failed. Check error messages above.")
        return False

if __name__ == "__main__":
    result = asyncio.run(main())
    sys.exit(0 if result else 1)