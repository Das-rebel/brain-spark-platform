#!/usr/bin/env python3
"""
Enhanced TreeQuest Configuration Script
Integrates all components: API Key Discovery, Token Tracking, Orchestrator Switching
Sets up complete model-wise usage tracking with all discovered providers
"""

import asyncio
import json
import time
import os
import sys
from typing import Dict, List, Optional, Any
from dataclasses import asdict

# Add paths for all components
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')
sys.path.append('/Users/Subho/CascadeProjects/multi-ai-treequest')

from universal_api_key_manager import UniversalAPIKeyManager, ProviderStatus, setup_enhanced_treequest
from token_usage_tracker import TokenUsageTracker, SessionStatus, setup_token_tracking
from orchestrator_switcher import OrchestratorSwitcher, SwitchReason, OrchestratorType
from gemini_cli_wrapper import GeminiCLIWrapper, GeminiCommand
from enhanced_parallel_treequest import EnhancedParallelTreeQuestController, ParallelTaskRequest, TaskComplexity, ProviderStrength, TaskType, ParallelStrategy

class EnhancedTreeQuestConfig:
    """Complete configuration manager for Enhanced TreeQuest system"""
    
    def __init__(self):
        self.config_dir = os.path.expanduser("~/.treequest")
        self.config_file = os.path.join(self.config_dir, "enhanced_config.json")
        
        # Create config directory
        os.makedirs(self.config_dir, exist_ok=True)
        
        # Component instances
        self.api_manager = None
        self.token_tracker = None
        self.orchestrator = None
        self.gemini_wrapper = None
        self.parallel_controller = None
        
        # Configuration data
        self.config = self._load_or_create_config()
        
    def _load_or_create_config(self) -> Dict[str, Any]:
        """Load existing config or create default"""
        default_config = {
            "version": "2.0.0",
            "session_settings": {
                "token_limit": 100000,
                "warning_threshold": 0.7,
                "critical_threshold": 0.9,
                "auto_switch_orchestrator": True
            },
            "parallel_settings": {
                "default_strategy": "fastest_first",
                "max_parallel_providers": 3,
                "default_timeout": 60,
                "quality_threshold": 0.7
            },
            "provider_preferences": {
                "speed_priority": ["cerebras", "groq", "together"],
                "quality_priority": ["anthropic", "openai", "google"],
                "cost_priority": ["ollama", "huggingface", "deepseek", "groq"],
                "research_priority": ["perplexity", "google", "openai"]
            },
            "api_discovery": {
                "auto_validate": True,
                "health_check_interval": 300,  # 5 minutes
                "retry_failed_providers": True
            },
            "gemini_cli": {
                "enabled": True,
                "binary_path": "/opt/homebrew/bin/gemini",
                "default_model": "gemini-pro",
                "fallback_model": "gemini-flash"
            },
            "last_updated": time.time()
        }
        
        if os.path.exists(self.config_file):
            try:
                with open(self.config_file, 'r') as f:
                    loaded_config = json.load(f)
                    # Merge with defaults for new keys
                    for key, value in default_config.items():
                        if key not in loaded_config:
                            loaded_config[key] = value
                    return loaded_config
            except Exception as e:
                print(f"⚠️ Warning: Could not load config file: {e}")
                return default_config
        
        return default_config
    
    def save_config(self):
        """Save current configuration"""
        self.config["last_updated"] = time.time()
        try:
            with open(self.config_file, 'w') as f:
                json.dump(self.config, f, indent=2, default=str)
            print(f"💾 Configuration saved to {self.config_file}")
        except Exception as e:
            print(f"❌ Failed to save configuration: {e}")
    
    async def initialize_system(self):
        """Initialize complete Enhanced TreeQuest system"""
        print("🚀 Initializing Enhanced TreeQuest System")
        print("=" * 50)
        
        # 1. Initialize Universal API Key Manager
        print("\n1️⃣ Setting up Universal API Key Manager...")
        self.api_manager = UniversalAPIKeyManager()
        
        # Discover all API keys (now includes multi-ai-treequest/.env)
        discovered_keys = self.api_manager.discover_all_keys()
        print(f"   🔑 Discovered {len(discovered_keys)} API keys")
        
        # Validate all keys
        if self.config["api_discovery"]["auto_validate"]:
            print("   🔍 Validating API keys...")
            health_status = await self.api_manager.validate_all_keys()
            active_count = len(self.api_manager.get_active_providers())
            print(f"   ✅ {active_count} providers active and validated")
        
        # Configure environment
        self.api_manager.configure_environment()
        
        # 2. Initialize Token Usage Tracker with model-wise tracking
        print("\n2️⃣ Setting up Token Usage Tracker...")
        self.token_tracker = setup_token_tracking(
            session_limit=self.config["session_settings"]["token_limit"],
            warning_threshold=self.config["session_settings"]["warning_threshold"]
        )
        print(f"   📊 Session limit: {self.config['session_settings']['token_limit']:,} tokens")
        print(f"   ⚠️ Warning threshold: {self.config['session_settings']['warning_threshold']*100:.0f}%")
        
        # 3. Initialize Gemini CLI Wrapper
        print("\n3️⃣ Setting up Gemini CLI Wrapper...")
        self.gemini_wrapper = GeminiCLIWrapper(
            gemini_binary=self.config["gemini_cli"]["binary_path"]
        )
        gemini_available = await self.gemini_wrapper.check_availability()
        print(f"   🔧 Gemini CLI: {'✅ Available' if gemini_available else '❌ Not available'}")
        
        # 4. Initialize Orchestrator Switcher
        print("\n4️⃣ Setting up Orchestrator Switcher...")
        self.orchestrator = OrchestratorSwitcher(
            token_tracker=self.token_tracker,
            gemini_wrapper=self.gemini_wrapper,
            switch_threshold=self.config["session_settings"]["warning_threshold"],
            auto_switch=self.config["session_settings"]["auto_switch_orchestrator"]
        )
        print(f"   🔄 Auto-switch: {'✅ Enabled' if self.config['session_settings']['auto_switch_orchestrator'] else '❌ Disabled'}")
        
        # 5. Initialize Enhanced Parallel TreeQuest Controller
        print("\n5️⃣ Setting up Enhanced Parallel TreeQuest Controller...")
        self.parallel_controller = EnhancedParallelTreeQuestController()
        available_providers = len(self.parallel_controller.all_wrappers)
        print(f"   🎯 Parallel execution: {available_providers} providers ready")
        print(f"   📈 Strategies: {len(ParallelStrategy)} execution strategies available")
        
        # 6. Setup model-wise usage callbacks
        print("\n6️⃣ Setting up Model-wise Usage Tracking...")
        self._setup_model_usage_tracking()
        
        print("\n✅ Enhanced TreeQuest System Initialization Complete!")
        return True
    
    def _setup_model_usage_tracking(self):
        """Setup model-wise usage tracking across all providers"""
        def on_token_warning(session):
            """Handle token usage warning"""
            print(f"🔔 TOKEN WARNING: {session.usage_percentage:.1f}% used")
            print(f"   Remaining: {session.remaining_tokens:,} tokens")
            if session.time_to_limit:
                print(f"   Est. time to limit: {session.time_to_limit:.1f} minutes")
            
            # Log provider usage breakdown
            active_providers = self.api_manager.get_active_providers()
            print(f"   Active providers: {', '.join(active_providers)}")
        
        def on_token_critical(session):
            """Handle critical token usage"""
            print(f"⚠️ CRITICAL TOKEN USAGE: {session.usage_percentage:.1f}%")
            print("   Consider switching to Gemini CLI orchestrator")
            
            # Auto-switch if enabled
            if self.config["session_settings"]["auto_switch_orchestrator"]:
                decision = self.orchestrator.make_switch_decision(SwitchReason.TOKEN_THRESHOLD)
                if decision.should_switch:
                    print("🔄 Auto-switching to Gemini CLI...")
        
        def on_token_exceeded(session):
            """Handle token limit exceeded"""
            print(f"🚨 TOKEN LIMIT EXCEEDED: {session.usage_percentage:.1f}%")
            print("   Forcing switch to Gemini CLI orchestrator")
            
            # Force switch
            decision = self.orchestrator.make_switch_decision(SwitchReason.TOKEN_EXCEEDED)
            if decision.should_switch:
                print("🔄 Force-switching to Gemini CLI...")
        
        # Register callbacks
        self.token_tracker.register_threshold_callback('warning', on_token_warning)
        self.token_tracker.register_threshold_callback('critical', on_token_critical)
        self.token_tracker.register_threshold_callback('exceeded', on_token_exceeded)
        
        print("   📋 Model-wise usage tracking configured")
        print("   📊 Token callbacks registered for warning/critical/exceeded thresholds")
    
    def get_system_status(self) -> Dict[str, Any]:
        """Get comprehensive system status"""
        status = {
            "config_version": self.config["version"],
            "timestamp": time.time(),
            "components": {}
        }
        
        # API Manager status
        if self.api_manager:
            active_providers = self.api_manager.get_active_providers()
            status["components"]["api_manager"] = {
                "discovered_keys": len(self.api_manager.discovered_keys),
                "active_providers": len(active_providers),
                "provider_list": active_providers,
                "health_status": "operational"
            }
        
        # Token Tracker status
        if self.token_tracker:
            usage_summary = self.token_tracker.get_usage_summary()
            status["components"]["token_tracker"] = {
                "current_usage_percentage": usage_summary.get("percentage", 0),
                "session_id": usage_summary.get("session_id", "unknown"),
                "should_switch": usage_summary.get("should_switch", False),
                "status": usage_summary.get("status", "unknown")
            }
        
        # Orchestrator status
        if self.orchestrator:
            status["components"]["orchestrator"] = {
                "current": self.orchestrator.current_orchestrator.value,
                "auto_switch_enabled": self.orchestrator.auto_switch,
                "switch_threshold": self.orchestrator.switch_threshold,
                "gemini_available": bool(self.gemini_wrapper and self.gemini_wrapper.gemini_binary)
            }
        
        # Parallel Controller status
        if self.parallel_controller:
            system_status = self.parallel_controller.get_system_status()
            status["components"]["parallel_controller"] = {
                "available_providers": system_status.get("available_providers", 0),
                "failed_providers": system_status.get("failed_providers", 0),
                "performance_metrics": system_status.get("performance_metrics", {})
            }
        
        return status
    
    def get_status_report(self) -> str:
        """Generate comprehensive status report"""
        status = self.get_system_status()
        
        report = [
            "🚀 Enhanced TreeQuest System Status Report",
            "=" * 55,
            f"📅 Generated: {time.strftime('%Y-%m-%d %H:%M:%S')}",
            f"🔧 Config Version: {status['config_version']}",
            ""
        ]
        
        # API Manager Status
        api_status = status["components"].get("api_manager", {})
        report.extend([
            "🔑 API Key Manager:",
            f"   Discovered Keys: {api_status.get('discovered_keys', 0)}",
            f"   Active Providers: {api_status.get('active_providers', 0)}",
            f"   Provider List: {', '.join(api_status.get('provider_list', []))}",
            ""
        ])
        
        # Token Tracker Status
        token_status = status["components"].get("token_tracker", {})
        usage_pct = token_status.get("current_usage_percentage", 0)
        usage_emoji = "🔔" if usage_pct >= 70 else "⚠️" if usage_pct >= 90 else "✅"
        report.extend([
            "📊 Token Usage Tracker:",
            f"   Current Usage: {usage_pct:.1f}% {usage_emoji}",
            f"   Session ID: {token_status.get('session_id', 'N/A')}",
            f"   Status: {token_status.get('status', 'unknown').replace('_', ' ').title()}",
            f"   Should Switch: {'Yes' if token_status.get('should_switch', False) else 'No'}",
            ""
        ])
        
        # Orchestrator Status
        orch_status = status["components"].get("orchestrator", {})
        report.extend([
            "🔄 Orchestrator Switcher:",
            f"   Current: {orch_status.get('current', 'unknown').upper()}",
            f"   Auto-Switch: {'✅ Enabled' if orch_status.get('auto_switch_enabled', False) else '❌ Disabled'}",
            f"   Switch Threshold: {orch_status.get('switch_threshold', 0)*100:.0f}%",
            f"   Gemini CLI: {'✅ Available' if orch_status.get('gemini_available', False) else '❌ Not available'}",
            ""
        ])
        
        # Parallel Controller Status
        parallel_status = status["components"].get("parallel_controller", {})
        report.extend([
            "🎯 Parallel TreeQuest Controller:",
            f"   Available Providers: {parallel_status.get('available_providers', 0)}",
            f"   Failed Providers: {parallel_status.get('failed_providers', 0)}",
            ""
        ])
        
        # Performance Metrics
        performance = parallel_status.get("performance_metrics", {})
        if performance:
            report.append("📈 Provider Performance (Last 10 executions):")
            for provider, metrics in performance.items():
                avg_time = metrics.get('avg_execution_time', 0)
                avg_quality = metrics.get('avg_quality_score', 0)
                success_rate = metrics.get('success_rate', 0) * 100
                report.append(f"   {provider}: {avg_time:.2f}s, Quality {avg_quality:.2f}, Success {success_rate:.0f}%")
        else:
            report.append("📈 Provider Performance: No execution history yet")
        
        return "\n".join(report)
    
    async def test_system(self):
        """Test all system components"""
        print("\n🧪 Testing Enhanced TreeQuest System")
        print("=" * 40)
        
        # Test API discovery and validation
        print("\n1️⃣ Testing API Key Discovery...")
        discovered = self.api_manager.discover_all_keys()
        print(f"   ✅ Discovered {len(discovered)} keys: {', '.join(discovered.keys())}")
        
        # Test token tracking
        print("\n2️⃣ Testing Token Tracking...")
        self.token_tracker.track_input("Test prompt for token tracking", "test")
        usage = self.token_tracker.get_usage_summary()
        print(f"   ✅ Current usage: {usage['percentage']:.1f}%")
        
        # Test orchestrator decision making
        print("\n3️⃣ Testing Orchestrator...")
        decision = self.orchestrator.make_switch_decision(SwitchReason.USER_REQUEST)
        print(f"   ✅ Switch decision: {decision.should_switch} (reason: {decision.reason.value})")
        
        # Test parallel execution (simple test)
        print("\n4️⃣ Testing Parallel Execution...")
        test_request = ParallelTaskRequest(
            prompt="What is 2+2? Explain briefly.",
            complexity=TaskComplexity.SIMPLE,
            priority=ProviderStrength.SPEED,
            parallel_strategy=ParallelStrategy.FASTEST_FIRST,
            max_parallel_providers=2,
            timeout_seconds=30
        )
        
        try:
            result = await self.parallel_controller.execute_parallel_task(test_request)
            print(f"   ✅ Execution: {'Success' if result.success else 'Failed'}")
            print(f"   Provider: {result.provider}")
            print(f"   Time: {result.execution_time:.2f}s")
            print(f"   Content: {result.content[:100]}...")
        except Exception as e:
            print(f"   ❌ Execution failed: {e}")
        
        print("\n✅ System test completed!")

async def main():
    """Main configuration and testing function"""
    print("🔧 Enhanced TreeQuest Configuration & Setup")
    print("=" * 50)
    
    # Initialize configuration
    config = EnhancedTreeQuestConfig()
    
    # Initialize system
    await config.initialize_system()
    
    # Save configuration
    config.save_config()
    
    # Show status
    print("\n" + config.get_status_report())
    
    # Test system
    await config.test_system()
    
    print(f"\n💾 Configuration saved to: {config.config_file}")
    print("🚀 Enhanced TreeQuest is ready for use!")
    
    return config

if __name__ == "__main__":
    config = asyncio.run(main())