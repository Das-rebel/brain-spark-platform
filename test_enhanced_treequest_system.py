#!/usr/bin/env python3
"""
Comprehensive Testing Suite for Enhanced TreeQuest System
Tests all components: API Manager, Token Tracker, Orchestrator Switcher, 
Parallel TreeQuest Controller, and Minimal Token Command Router
"""

import asyncio
import os
import sys
import time
import pytest
import json
import tempfile
from unittest.mock import Mock, patch, AsyncMock
from typing import Dict, List, Any

# Add project paths
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')
sys.path.append('/Users/Subho/CascadeProjects/multi-ai-treequest')

# Import all components to test
from universal_api_key_manager import UniversalAPIKeyManager, ProviderStatus, ProviderHealth
from token_usage_tracker import TokenUsageTracker, SessionStatus, TokenThreshold
from orchestrator_switcher import OrchestratorSwitcher, SwitchReason, OrchestratorType
from gemini_cli_wrapper import GeminiCLIWrapper, GeminiCommand, GeminiResponse
from enhanced_parallel_treequest import (
    EnhancedParallelTreeQuestController,
    ParallelTaskRequest,
    ParallelTaskResult,
    ParallelStrategy,
    TaskComplexity,
    TaskType,
    ProviderStrength
)
from minimal_token_command_router import (
    MinimalTokenCommandRouter,
    CommandType,
    CommandResult,
    execute_treequest_command,
    treequest_health_check
)

class TestEnhancedTreeQuestSystem:
    """Comprehensive test suite for Enhanced TreeQuest System"""
    
    @pytest.fixture
    def setup_test_environment(self):
        """Setup test environment with mock API keys"""
        # Create temporary test environment
        test_env = {
            'OPENAI_API_KEY': 'test-openai-key',
            'ANTHROPIC_API_KEY': 'test-anthropic-key',
            'GOOGLE_API_KEY': 'test-google-key',
            'CEREBRAS_API_KEY': 'test-cerebras-key',
            'GROQ_API_KEY': 'test-groq-key'
        }
        
        # Patch environment
        with patch.dict(os.environ, test_env):
            yield test_env
    
    def test_api_key_manager_initialization(self, setup_test_environment):
        """Test Universal API Key Manager initialization and discovery"""
        manager = UniversalAPIKeyManager()
        
        # Test key discovery
        discovered_keys = manager.discover_all_keys()
        
        assert len(discovered_keys) >= 5
        assert 'openai' in discovered_keys
        assert 'anthropic' in discovered_keys
        assert 'google' in discovered_keys
        assert 'cerebras' in discovered_keys
        assert 'groq' in discovered_keys
        
        print(f"✅ API Key Manager: Discovered {len(discovered_keys)} providers")
    
    @pytest.mark.asyncio
    async def test_api_key_validation(self, setup_test_environment):
        """Test API key validation functionality"""
        manager = UniversalAPIKeyManager()
        
        # Mock validation responses
        with patch.object(manager, '_validate_provider_key') as mock_validate:
            mock_validate.return_value = ProviderHealth(
                provider='test',
                status=ProviderStatus.ACTIVE,
                response_time=0.5,
                last_checked=time.time(),
                error_message=None,
                cost_per_token=0.0001
            )
            
            # Test validation
            health_report = await manager.validate_all_keys()
            
            assert len(health_report) > 0
            assert all(health.status == ProviderStatus.ACTIVE for health in health_report.values())
            
            print(f"✅ API Key Validation: {len(health_report)} providers validated")
    
    def test_token_tracker_initialization(self):
        """Test Token Usage Tracker initialization"""
        tracker = TokenUsageTracker()
        
        # Test session creation
        session_id = tracker.start_new_session(max_tokens=1000)
        
        assert session_id is not None
        assert tracker.current_session is not None
        assert tracker.current_session.max_tokens == 1000
        assert tracker.current_session.current_tokens == 0
        
        print(f"✅ Token Tracker: Session {session_id} created successfully")
    
    def test_token_tracking_functionality(self):
        """Test token tracking and threshold detection"""
        tracker = TokenUsageTracker()
        session_id = tracker.start_new_session(max_tokens=1000)
        
        # Track some tokens
        tracker.track_input("This is a test prompt", "test")
        tracker.track_output("This is a test response", "test")
        
        # Check usage
        usage = tracker.get_usage_summary()
        
        assert usage['current_tokens'] > 0
        assert usage['remaining_tokens'] < 1000
        assert usage['percentage'] > 0
        
        # Test threshold detection
        tracker.track_input("A" * 700, "threshold_test")  # Push over 70%
        
        should_switch = tracker.should_switch_orchestrator()
        assert should_switch
        
        print(f"✅ Token Tracking: Usage {usage['percentage']:.1f}%, threshold detection working")
    
    @pytest.mark.asyncio
    async def test_gemini_cli_wrapper(self):
        """Test Gemini CLI wrapper functionality"""
        wrapper = GeminiCLIWrapper()
        
        # Mock gemini binary check
        with patch.object(wrapper, '_check_gemini_cli') as mock_check:
            mock_check.return_value = True
            wrapper.gemini_binary = "/usr/local/bin/gemini"  # Mock path
            
            # Test command creation
            command = GeminiCommand(
                prompt="Test prompt",
                model="gemini-pro",
                temperature=0.7
            )
            
            # Mock command execution
            with patch('asyncio.create_subprocess_exec') as mock_subprocess:
                mock_process = Mock()
                mock_process.communicate.return_value = (b"Test response", b"")
                mock_process.returncode = 0
                mock_subprocess.return_value = mock_process
                
                result = await wrapper.execute_command(command)
                
                assert result.success
                assert result.content == "Test response"
                
                print("✅ Gemini CLI Wrapper: Command execution successful")
    
    def test_orchestrator_switcher_decision_making(self):
        """Test orchestrator switch decision making"""
        switcher = OrchestratorSwitcher()
        
        # Test switch decision for token threshold
        decision = switcher.make_switch_decision(SwitchReason.TOKEN_THRESHOLD)
        
        assert decision.reason == SwitchReason.TOKEN_THRESHOLD
        assert decision.target_orchestrator in [OrchestratorType.CLAUDE_CODE, OrchestratorType.GEMINI_CLI]
        
        # Test cost optimization decision
        decision = switcher.make_switch_decision(SwitchReason.COST_OPTIMIZATION)
        
        assert decision.reason == SwitchReason.COST_OPTIMIZATION
        
        print(f"✅ Orchestrator Switcher: Decision making working correctly")
    
    @pytest.mark.asyncio
    async def test_parallel_treequest_controller(self, setup_test_environment):
        """Test Enhanced Parallel TreeQuest Controller"""
        controller = EnhancedParallelTreeQuestController()
        
        # Mock AI wrappers
        mock_wrapper = Mock()
        mock_wrapper.execute_task = AsyncMock(return_value=Mock(
            content="Test response",
            cost=0.001,
            execution_time=1.0,
            success=True,
            tokens_used=50,
            error_message=None
        ))
        
        controller.all_wrappers = {'test_provider': mock_wrapper}
        
        # Test task execution
        request = ParallelTaskRequest(
            prompt="Create a simple React component",
            task_type=TaskType.FRONTEND,
            priority=ProviderStrength.SPEED,
            parallel_strategy=ParallelStrategy.FASTEST_FIRST
        )
        
        result = await controller.execute_parallel_task(request)
        
        assert result.success
        assert result.content == "Test response"
        assert result.cost == 0.001
        
        print(f"✅ Parallel TreeQuest Controller: Task execution successful")
    
    @pytest.mark.asyncio
    async def test_different_parallel_strategies(self, setup_test_environment):
        """Test different parallel execution strategies"""
        controller = EnhancedParallelTreeQuestController()
        
        # Mock multiple providers
        mock_providers = {}
        for i, provider in enumerate(['provider1', 'provider2', 'provider3']):
            mock_wrapper = Mock()
            mock_wrapper.execute_task = AsyncMock(return_value=Mock(
                content=f"Response from {provider}",
                cost=0.001 * (i + 1),
                execution_time=0.5 * (i + 1),
                success=True,
                tokens_used=50,
                error_message=None,
                quality_score=0.8 + (i * 0.1)
            ))
            mock_providers[provider] = mock_wrapper
        
        controller.all_wrappers = mock_providers
        
        # Test fastest-first strategy
        request = ParallelTaskRequest(
            prompt="Test prompt",
            parallel_strategy=ParallelStrategy.FASTEST_FIRST,
            max_parallel_providers=3
        )
        
        result = await controller.execute_parallel_task(request)
        assert result.success
        
        # Test quality consensus strategy
        request.parallel_strategy = ParallelStrategy.QUALITY_CONSENSUS
        result = await controller.execute_parallel_task(request)
        assert result.success
        
        # Test cost optimized strategy
        request.parallel_strategy = ParallelStrategy.COST_OPTIMIZED
        result = await controller.execute_parallel_task(request)
        assert result.success
        
        print(f"✅ Parallel Strategies: All strategies tested successfully")
    
    @pytest.mark.asyncio
    async def test_command_router_functionality(self):
        """Test Minimal Token Command Router"""
        router = MinimalTokenCommandRouter()
        
        # Mock the controller
        mock_result = ParallelTaskResult(
            content="Test response",
            provider="test_provider",
            cost=0.001,
            execution_time=1.0,
            quality_score=0.8,
            success=True
        )
        
        with patch.object(router.controller, 'execute_parallel_task', return_value=mock_result):
            # Test different commands
            commands_to_test = [
                "/tq What is machine learning?",
                "/tq-fast 2+2=?",
                "/tq-quality Explain quantum computing",
                "/tq-cost Write a hello world function",
                "/tq-status",
                "/tq-help"
            ]
            
            for command in commands_to_test:
                result = await router.route_command(command)
                
                if command in ["/tq-status", "/tq-help"]:
                    assert result.success
                else:
                    assert result.success
                    assert result.content == "Test response"
            
            print(f"✅ Command Router: All {len(commands_to_test)} commands tested successfully")
    
    @pytest.mark.asyncio
    async def test_integration_workflow(self, setup_test_environment):
        """Test complete integration workflow"""
        # Initialize all components
        api_manager = UniversalAPIKeyManager()
        token_tracker = TokenUsageTracker()
        orchestrator = OrchestratorSwitcher()
        controller = EnhancedParallelTreeQuestController()
        router = MinimalTokenCommandRouter()
        
        # Start session
        session_id = token_tracker.start_new_session(max_tokens=1000)
        
        # Mock components for integration test
        mock_wrapper = Mock()
        mock_wrapper.execute_task = AsyncMock(return_value=Mock(
            content="Integration test response",
            cost=0.001,
            execution_time=1.0,
            success=True,
            tokens_used=100,
            error_message=None
        ))
        
        controller.all_wrappers = {'test_provider': mock_wrapper}
        
        # Test workflow: Command -> Router -> Controller -> Provider
        command = "/tq Create a React component for user authentication"
        
        with patch.object(router.controller, 'execute_parallel_task') as mock_execute:
            mock_execute.return_value = ParallelTaskResult(
                content="Integration test response",
                provider="test_provider",
                cost=0.001,
                execution_time=1.0,
                quality_score=0.8,
                success=True,
                orchestrator_used="claude_code"
            )
            
            result = await router.route_command(command)
            
            assert result.success
            assert "Integration test response" in result.content
            
            # Check token tracking
            usage = token_tracker.get_usage_summary()
            assert usage['current_tokens'] > 0
            
            print(f"✅ Integration Workflow: Complete end-to-end test successful")
    
    @pytest.mark.asyncio
    async def test_system_health_check(self):
        """Test system health check functionality"""
        health = await treequest_health_check()
        
        assert 'healthy' in health
        assert 'orchestrator' in health
        assert 'token_usage_percentage' in health
        assert 'available_providers' in health
        assert 'total_commands' in health
        
        print(f"✅ System Health Check: All metrics available")
    
    def test_error_handling_and_recovery(self):
        """Test error handling and recovery mechanisms"""
        # Test API manager with invalid keys
        manager = UniversalAPIKeyManager()
        
        # Test with empty environment
        with patch.dict(os.environ, {}, clear=True):
            discovered_keys = manager.discover_all_keys()
            assert len(discovered_keys) == 0
        
        # Test token tracker with invalid session
        tracker = TokenUsageTracker()
        tracker.current_session = None
        
        usage = tracker.get_usage_summary()
        assert usage['current_tokens'] == 0
        assert usage['percentage'] == 0
        
        print(f"✅ Error Handling: Recovery mechanisms working correctly")
    
    @pytest.mark.asyncio
    async def test_performance_and_efficiency(self, setup_test_environment):
        """Test system performance and efficiency"""
        controller = EnhancedParallelTreeQuestController()
        
        # Mock fast provider
        mock_wrapper = Mock()
        mock_wrapper.execute_task = AsyncMock(return_value=Mock(
            content="Fast response",
            cost=0.0001,
            execution_time=0.1,
            success=True,
            tokens_used=20,
            error_message=None
        ))
        
        controller.all_wrappers = {'fast_provider': mock_wrapper}
        
        # Test multiple concurrent requests
        requests = [
            ParallelTaskRequest(
                prompt=f"Test prompt {i}",
                parallel_strategy=ParallelStrategy.FASTEST_FIRST
            )
            for i in range(5)
        ]
        
        start_time = time.time()
        results = await asyncio.gather(*[
            controller.execute_parallel_task(req) for req in requests
        ])
        total_time = time.time() - start_time
        
        assert all(result.success for result in results)
        assert total_time < 2.0  # Should complete quickly with mocked provider
        
        print(f"✅ Performance Test: 5 concurrent requests completed in {total_time:.2f}s")

# Test runner function
async def run_comprehensive_tests():
    """Run all tests in the comprehensive test suite"""
    print("🧪 Starting Enhanced TreeQuest System Comprehensive Tests")
    print("=" * 60)
    
    test_suite = TestEnhancedTreeQuestSystem()
    
    try:
        # Setup test environment
        test_env = {
            'OPENAI_API_KEY': 'test-openai-key',
            'ANTHROPIC_API_KEY': 'test-anthropic-key',
            'GOOGLE_API_KEY': 'test-google-key',
            'CEREBRAS_API_KEY': 'test-cerebras-key',
            'GROQ_API_KEY': 'test-groq-key'
        }
        
        with patch.dict(os.environ, test_env):
            # Run tests
            test_suite.test_api_key_manager_initialization(test_env)
            await test_suite.test_api_key_validation(test_env)
            test_suite.test_token_tracker_initialization()
            test_suite.test_token_tracking_functionality()
            await test_suite.test_gemini_cli_wrapper()
            test_suite.test_orchestrator_switcher_decision_making()
            await test_suite.test_parallel_treequest_controller(test_env)
            await test_suite.test_different_parallel_strategies(test_env)
            await test_suite.test_command_router_functionality()
            await test_suite.test_integration_workflow(test_env)
            await test_suite.test_system_health_check()
            test_suite.test_error_handling_and_recovery()
            await test_suite.test_performance_and_efficiency(test_env)
        
        print("\n🎉 All tests completed successfully!")
        return True
        
    except Exception as e:
        print(f"\n❌ Test failed: {str(e)}")
        return False

# Quick validation function
async def quick_system_validation():
    """Quick validation of system components"""
    print("⚡ Quick System Validation")
    print("=" * 30)
    
    try:
        # Test component imports
        from universal_api_key_manager import universal_manager
        from token_usage_tracker import token_tracker
        from orchestrator_switcher import orchestrator
        from enhanced_parallel_treequest import enhanced_controller
        from minimal_token_command_router import command_router
        
        print("✅ All components imported successfully")
        
        # Test basic functionality
        session_id = token_tracker.start_new_session(max_tokens=1000)
        print(f"✅ Token tracker session {session_id} created")
        
        discovered_keys = universal_manager.discover_all_keys()
        print(f"✅ API Manager discovered {len(discovered_keys)} providers")
        
        status = enhanced_controller.get_system_status()
        print(f"✅ System status retrieved: {status['available_providers']} providers")
        
        health = await treequest_health_check()
        print(f"✅ Health check: {'Healthy' if health['healthy'] else 'Unhealthy'}")
        
        print("\n🚀 Quick validation completed - System ready!")
        return True
        
    except Exception as e:
        print(f"❌ Validation failed: {str(e)}")
        return False

if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="Enhanced TreeQuest Testing Suite")
    parser.add_argument("--quick", action="store_true", help="Run quick validation only")
    parser.add_argument("--comprehensive", action="store_true", help="Run comprehensive tests")
    
    args = parser.parse_args()
    
    if args.quick:
        asyncio.run(quick_system_validation())
    elif args.comprehensive:
        asyncio.run(run_comprehensive_tests())
    else:
        # Default: run quick validation
        asyncio.run(quick_system_validation())