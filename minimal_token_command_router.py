#!/usr/bin/env python3
"""
Minimal Token Command Router for Enhanced TreeQuest
Provides lightweight slash commands with intelligent routing
Minimizes Claude Code token usage while maximizing AI provider efficiency
"""

import asyncio
import json
import time
import re
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass
from enum import Enum
import logging
import sys

# Import our enhanced components
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')

from enhanced_parallel_treequest import (
    EnhancedParallelTreeQuestController,
    ParallelTaskRequest, 
    ParallelTaskResult,
    TaskComplexity,
    TaskType,
    ProviderStrength,
    ParallelStrategy,
    enhanced_controller
)
from token_usage_tracker import token_tracker
from orchestrator_switcher import orchestrator, SwitchReason

class CommandType(Enum):
    """Slash command types"""
    SMART = "smart"               # /tq - Smart execution with auto-optimization
    FAST = "fast"                 # /tq-fast - Speed-optimized parallel
    QUALITY = "quality"           # /tq-quality - Quality consensus
    COST = "cost"                 # /tq-cost - Cost-optimized
    REDUNDANT = "redundant"       # /tq-redundant - High reliability
    STATUS = "status"             # /tq-status - System status
    SWITCH = "switch"             # /tq-switch - Manual orchestrator switch
    HELP = "help"                 # /tq-help - Show commands
    BENCHMARK = "benchmark"       # /tq-benchmark - Test all providers

@dataclass
class CommandResult:
    """Result from command execution"""
    success: bool
    content: str
    execution_time: float
    tokens_saved: int = 0
    orchestrator_used: str = "claude_code"
    provider_used: str = "none"
    cost: float = 0.0
    command_type: str = "unknown"

class MinimalTokenCommandRouter:
    """Lightweight command router with minimal token usage"""
    
    def __init__(self):
        self.controller = enhanced_controller
        self.logger = logging.getLogger(__name__)
        
        # Command patterns (minimal for token efficiency)
        self.command_patterns = {
            r'^/tq-fast\s+(.+)$': CommandType.FAST,
            r'^/tq-quality\s+(.+)$': CommandType.QUALITY,
            r'^/tq-cost\s+(.+)$': CommandType.COST,
            r'^/tq-redundant\s+(.+)$': CommandType.REDUNDANT,
            r'^/tq-status$': CommandType.STATUS,
            r'^/tq-switch$': CommandType.SWITCH,
            r'^/tq-help$': CommandType.HELP,
            r'^/tq-benchmark\s+(.+)$': CommandType.BENCHMARK,
            r'^/tq\s+(.+)$': CommandType.SMART,  # Default smart execution
        }
        
        # Token usage tracking
        self.command_count = 0
        self.total_tokens_saved = 0
        
        self.logger.info("🔧 Minimal Token Command Router initialized")
    
    async def route_command(self, command_text: str) -> CommandResult:
        """Route slash command with minimal token usage"""
        start_time = time.time()
        self.command_count += 1
        
        # Track minimal command input tokens
        token_tracker.track_input(command_text, "command")
        
        # Parse command
        command_type, prompt = self._parse_command(command_text)
        
        if command_type is None:
            return CommandResult(
                success=False,
                content=f"❌ Unknown command. Use /tq-help for available commands.",
                execution_time=time.time() - start_time,
                command_type="unknown"
            )
        
        # Check if orchestrator switch is needed before execution
        if token_tracker.should_switch_orchestrator():
            decision = orchestrator.make_switch_decision(SwitchReason.TOKEN_THRESHOLD)
            if decision.should_switch:
                await orchestrator.execute_switch(decision)
                self.logger.info("🔄 Auto-switched to Gemini CLI for token efficiency")
        
        # Execute command
        try:
            result = await self._execute_command(command_type, prompt)
            
            # Calculate tokens saved by using minimal interface
            estimated_claude_tokens = len(command_text.split()) * 10  # Estimate
            actual_tokens = len(result.content.split()) + len(command_text.split())
            tokens_saved = max(0, estimated_claude_tokens - actual_tokens)
            self.total_tokens_saved += tokens_saved
            
            result.tokens_saved = tokens_saved
            result.execution_time = time.time() - start_time
            result.command_type = command_type.value
            
            # Track output tokens
            token_tracker.track_output(result.content, "command_result")
            
            return result
            
        except Exception as e:
            return CommandResult(
                success=False,
                content=f"❌ Command execution failed: {str(e)}",
                execution_time=time.time() - start_time,
                command_type=command_type.value
            )
    
    def _parse_command(self, command_text: str) -> Tuple[Optional[CommandType], str]:
        """Parse command text to extract type and prompt"""
        command_text = command_text.strip()
        
        for pattern, command_type in self.command_patterns.items():
            match = re.match(pattern, command_text, re.IGNORECASE)
            if match:
                if command_type in [CommandType.STATUS, CommandType.SWITCH, CommandType.HELP]:
                    return command_type, ""
                else:
                    return command_type, match.group(1).strip()
        
        return None, ""
    
    async def _execute_command(self, command_type: CommandType, prompt: str) -> CommandResult:
        """Execute specific command type"""
        
        if command_type == CommandType.SMART:
            return await self._execute_smart_command(prompt)
        elif command_type == CommandType.FAST:
            return await self._execute_fast_command(prompt)
        elif command_type == CommandType.QUALITY:
            return await self._execute_quality_command(prompt)
        elif command_type == CommandType.COST:
            return await self._execute_cost_command(prompt)
        elif command_type == CommandType.REDUNDANT:
            return await self._execute_redundant_command(prompt)
        elif command_type == CommandType.STATUS:
            return await self._execute_status_command()
        elif command_type == CommandType.SWITCH:
            return await self._execute_switch_command()
        elif command_type == CommandType.HELP:
            return self._execute_help_command()
        elif command_type == CommandType.BENCHMARK:
            return await self._execute_benchmark_command(prompt)
        else:
            return CommandResult(
                success=False,
                content="❌ Unknown command type",
                execution_time=0.0
            )
    
    async def _execute_smart_command(self, prompt: str) -> CommandResult:
        """Execute smart command with auto-optimization"""
        # Auto-detect optimal strategy
        task_type = self._detect_task_type(prompt)
        
        # Choose strategy based on task characteristics
        if len(prompt) < 50:  # Simple query
            strategy = ParallelStrategy.FASTEST_FIRST
            priority = ProviderStrength.SPEED
        elif any(keyword in prompt.lower() for keyword in ['important', 'critical', 'production']):
            strategy = ParallelStrategy.QUALITY_CONSENSUS
            priority = ProviderStrength.ACCURACY
        elif any(keyword in prompt.lower() for keyword in ['quick', 'fast', 'urgent']):
            strategy = ParallelStrategy.FASTEST_FIRST
            priority = ProviderStrength.SPEED
        else:
            strategy = ParallelStrategy.LOAD_BALANCED
            priority = ProviderStrength.BALANCE
        
        request = ParallelTaskRequest(
            prompt=prompt,
            task_type=task_type,
            priority=priority,
            parallel_strategy=strategy,
            max_parallel_providers=2,
            orchestrator_preference="gemini_cli" if orchestrator.current_state.active_orchestrator.value == "gemini_cli" else "claude_code"
        )
        
        result = await self.controller.execute_parallel_task(request)
        
        return CommandResult(
            success=result.success,
            content=result.content,
            execution_time=result.execution_time,
            orchestrator_used=result.orchestrator_used,
            provider_used=result.provider,
            cost=result.cost
        )
    
    async def _execute_fast_command(self, prompt: str) -> CommandResult:
        """Execute fast command for speed-optimized results"""
        request = ParallelTaskRequest(
            prompt=prompt,
            priority=ProviderStrength.SPEED,
            parallel_strategy=ParallelStrategy.FASTEST_FIRST,
            max_parallel_providers=2,
            speed_requirement='urgent',
            orchestrator_preference="gemini_cli" if orchestrator.current_state.active_orchestrator.value == "gemini_cli" else "claude_code"
        )
        
        result = await self.controller.execute_parallel_task(request)
        
        return CommandResult(
            success=result.success,
            content=f"⚡ **Fast Result ({result.execution_time:.1f}s)**\n\n{result.content}",
            execution_time=result.execution_time,
            orchestrator_used=result.orchestrator_used,
            provider_used=result.provider,
            cost=result.cost
        )
    
    async def _execute_quality_command(self, prompt: str) -> CommandResult:
        """Execute quality command for high-accuracy results"""
        request = ParallelTaskRequest(
            prompt=prompt,
            priority=ProviderStrength.ACCURACY,
            parallel_strategy=ParallelStrategy.QUALITY_CONSENSUS,
            max_parallel_providers=3,
            speed_requirement='quality',
            orchestrator_preference="claude_code"  # Prefer Claude Code for quality
        )
        
        result = await self.controller.execute_parallel_task(request)
        
        quality_info = ""
        if result.parallel_results:
            providers_used = list(result.parallel_results.keys())
            quality_info = f"\n\n*Quality consensus from {len(providers_used)} providers: {', '.join(providers_used)}*"
        
        return CommandResult(
            success=result.success,
            content=f"🎯 **Quality Result (Score: {result.quality_score:.2f})**\n\n{result.content}{quality_info}",
            execution_time=result.execution_time,
            orchestrator_used=result.orchestrator_used,
            provider_used=result.provider,
            cost=result.cost
        )
    
    async def _execute_cost_command(self, prompt: str) -> CommandResult:
        """Execute cost-optimized command"""
        request = ParallelTaskRequest(
            prompt=prompt,
            priority=ProviderStrength.COST,
            parallel_strategy=ParallelStrategy.COST_OPTIMIZED,
            max_cost=0.001,
            speed_requirement='normal',
            orchestrator_preference="gemini_cli"  # Prefer Gemini CLI for cost
        )
        
        result = await self.controller.execute_parallel_task(request)
        
        return CommandResult(
            success=result.success,
            content=f"💰 **Cost-Optimized Result (${result.cost:.6f})**\n\n{result.content}",
            execution_time=result.execution_time,
            orchestrator_used=result.orchestrator_used,
            provider_used=result.provider,
            cost=result.cost
        )
    
    async def _execute_redundant_command(self, prompt: str) -> CommandResult:
        """Execute redundant command for high reliability"""
        request = ParallelTaskRequest(
            prompt=prompt,
            priority=ProviderStrength.BALANCE,
            parallel_strategy=ParallelStrategy.REDUNDANT,
            max_parallel_providers=3,
            speed_requirement='normal'
        )
        
        result = await self.controller.execute_parallel_task(request)
        
        redundancy_info = ""
        if result.parallel_results:
            providers_count = len(result.parallel_results)
            redundancy_info = f"\n\n*Redundant execution across {providers_count} providers for reliability*"
        
        return CommandResult(
            success=result.success,
            content=f"🔄 **Redundant Result (Confidence: {result.confidence_score:.2f})**\n\n{result.content}{redundancy_info}",
            execution_time=result.execution_time,
            orchestrator_used=result.orchestrator_used,
            provider_used=result.provider,
            cost=result.cost
        )
    
    async def _execute_status_command(self) -> CommandResult:
        """Execute status command to show system health"""
        status = self.controller.get_system_status()
        
        # Create compact status report
        orchestrator_status = status['orchestrator']
        token_usage = status['token_usage']
        
        report_lines = [
            f"🚀 **Enhanced TreeQuest Status**",
            f"🔄 Orchestrator: {orchestrator_status['current_orchestrator'].upper()}",
            f"📊 Token Usage: {token_usage.get('percentage', 0):.1f}% ({token_usage.get('remaining', 0):,} remaining)",
            f"🔧 Providers: {status['available_providers']} active, {status['failed_providers']} failed",
            f"💾 Commands: {self.command_count} executed, {self.total_tokens_saved} tokens saved"
        ]
        
        if token_usage.get('should_switch', False):
            report_lines.append("⚠️ **Recommendation: Switch to Gemini CLI orchestrator**")
        
        # Top 3 performing providers
        perf_metrics = status.get('performance_metrics', {})
        if perf_metrics:
            top_providers = sorted(
                perf_metrics.items(), 
                key=lambda x: x[1]['success_rate'], 
                reverse=True
            )[:3]
            
            report_lines.append("\n📈 **Top Performers:**")
            for provider, metrics in top_providers:
                report_lines.append(
                    f"   {provider}: {metrics['success_rate']*100:.0f}% success, "
                    f"{metrics['avg_execution_time']:.1f}s avg"
                )
        
        return CommandResult(
            success=True,
            content="\n".join(report_lines),
            execution_time=0.1,
            orchestrator_used=orchestrator_status['current_orchestrator']
        )
    
    async def _execute_switch_command(self) -> CommandResult:
        """Execute manual orchestrator switch"""
        try:
            decision = orchestrator.make_switch_decision(SwitchReason.MANUAL_OVERRIDE)
            
            if decision.should_switch:
                success = await orchestrator.execute_switch(decision)
                
                if success:
                    return CommandResult(
                        success=True,
                        content=f"✅ **Orchestrator switched to {decision.target_orchestrator.value}**\n"
                               f"Estimated savings: {decision.estimated_savings['tokens']} tokens",
                        execution_time=0.1,
                        orchestrator_used=decision.target_orchestrator.value
                    )
                else:
                    return CommandResult(
                        success=False,
                        content="❌ **Orchestrator switch failed**",
                        execution_time=0.1
                    )
            else:
                current = orchestrator.current_state.active_orchestrator.value
                return CommandResult(
                    success=True,
                    content=f"ℹ️ **Switch not recommended**\nCurrent orchestrator: {current}",
                    execution_time=0.1,
                    orchestrator_used=current
                )
                
        except Exception as e:
            return CommandResult(
                success=False,
                content=f"❌ **Switch error:** {str(e)}",
                execution_time=0.1
            )
    
    def _execute_help_command(self) -> CommandResult:
        """Execute help command to show available commands"""
        help_text = """🤖 **Enhanced TreeQuest Commands**

**Basic Commands:**
• `/tq <prompt>` - Smart execution with auto-optimization
• `/tq-fast <prompt>` - Speed-optimized parallel execution
• `/tq-quality <prompt>` - Quality consensus from multiple providers
• `/tq-cost <prompt>` - Cost-optimized execution
• `/tq-redundant <prompt>` - High-reliability execution

**System Commands:**
• `/tq-status` - Show system status and metrics
• `/tq-switch` - Manual orchestrator switch
• `/tq-help` - Show this help
• `/tq-benchmark <prompt>` - Test all providers

**Examples:**
• `/tq Create a React component for user login`
• `/tq-fast What is 2+2?`
• `/tq-quality Explain quantum computing`
• `/tq-cost Write a simple Python function`

**Features:**
✅ Automatic provider selection
✅ Parallel execution strategies
✅ Token usage optimization
✅ Orchestrator switching (Claude Code ⟷ Gemini CLI)
✅ Cost optimization
✅ Quality consensus"""

        return CommandResult(
            success=True,
            content=help_text,
            execution_time=0.1
        )
    
    async def _execute_benchmark_command(self, prompt: str) -> CommandResult:
        """Execute benchmark command to test all providers"""
        if len(prompt) < 10:
            prompt = "Explain the concept of machine learning in simple terms"
        
        # Execute on multiple providers for comparison
        providers_to_test = ['openai', 'anthropic', 'cerebras', 'groq', 'together']
        results = {}
        
        for provider in providers_to_test:
            if provider in self.controller.all_wrappers:
                try:
                    request = ParallelTaskRequest(prompt=prompt)
                    result = await self.controller._execute_single_provider(request, provider)
                    results[provider] = {
                        'success': result.success,
                        'execution_time': result.execution_time,
                        'quality_score': result.quality_score,
                        'cost': result.cost
                    }
                except Exception as e:
                    results[provider] = {
                        'success': False,
                        'error': str(e)
                    }
        
        # Format benchmark results
        report_lines = ["🏁 **Provider Benchmark Results**\n"]
        
        for provider, metrics in results.items():
            if metrics.get('success', False):
                report_lines.append(
                    f"**{provider.upper()}:** "
                    f"{metrics['execution_time']:.2f}s, "
                    f"Quality: {metrics['quality_score']:.2f}, "
                    f"Cost: ${metrics['cost']:.6f}"
                )
            else:
                report_lines.append(f"**{provider.upper()}:** ❌ Failed")
        
        return CommandResult(
            success=True,
            content="\n".join(report_lines),
            execution_time=sum(r.get('execution_time', 0) for r in results.values() if r.get('success')),
            orchestrator_used=orchestrator.current_state.active_orchestrator.value
        )
    
    def _detect_task_type(self, prompt: str) -> TaskType:
        """Detect task type for optimization"""
        prompt_lower = prompt.lower()
        
        # Task type keywords for auto-detection
        task_keywords = {
            TaskType.FRONTEND: ['react', 'vue', 'html', 'css', 'ui', 'component', 'frontend'],
            TaskType.BACKEND: ['api', 'database', 'server', 'backend', 'endpoint', 'sql'],
            TaskType.TESTING: ['test', 'testing', 'unit test', 'jest', 'pytest'],
            TaskType.DEBUGGING: ['debug', 'error', 'fix', 'bug', 'issue', 'problem'],
            TaskType.SECURITY: ['security', 'vulnerability', 'auth', 'encryption'],
            TaskType.DOCUMENTATION: ['document', 'readme', 'docs', 'manual'],
            TaskType.MATH: ['math', 'calculate', 'equation', 'formula'],
            TaskType.CREATIVE: ['creative', 'story', 'content', 'marketing']
        }
        
        for task_type, keywords in task_keywords.items():
            if any(keyword in prompt_lower for keyword in keywords):
                return task_type
        
        return TaskType.GENERAL

# Global router instance
command_router = MinimalTokenCommandRouter()

# Main execution function for Claude Code integration
async def execute_treequest_command(command: str) -> str:
    """Main function for Claude Code to execute TreeQuest commands"""
    result = await command_router.route_command(command)
    
    if result.success:
        # Add minimal metadata footer
        footer = f"\n\n*{result.provider_used} via {result.orchestrator_used} • {result.execution_time:.1f}s*"
        if result.tokens_saved > 0:
            footer += f" • {result.tokens_saved} tokens saved"
        
        return result.content + footer
    else:
        return result.content

# Batch command execution for multiple commands
async def execute_batch_commands(commands: List[str]) -> List[str]:
    """Execute multiple TreeQuest commands efficiently"""
    results = []
    
    for command in commands:
        result = await command_router.route_command(command)
        results.append(result.content)
    
    return results

# System health check
async def treequest_health_check() -> Dict[str, Any]:
    """Perform system health check"""
    status = command_router.controller.get_system_status()
    
    return {
        'healthy': status['available_providers'] > 0,
        'orchestrator': status['orchestrator']['current_orchestrator'],
        'token_usage_percentage': status['token_usage'].get('percentage', 0),
        'available_providers': status['available_providers'],
        'failed_providers': status['failed_providers'],
        'total_commands': command_router.command_count,
        'tokens_saved': command_router.total_tokens_saved
    }

# Testing function
async def test_command_router():
    """Test the command router functionality"""
    print("🧪 Testing Minimal Token Command Router")
    print("=" * 40)
    
    test_commands = [
        "/tq What is machine learning?",
        "/tq-fast 2+2=?",
        "/tq-quality Explain quantum computing",
        "/tq-cost Write a hello world function",
        "/tq-status",
        "/tq-help"
    ]
    
    for cmd in test_commands:
        print(f"\n📝 Testing: {cmd}")
        result = await command_router.route_command(cmd)
        print(f"   Result: {'✅ Success' if result.success else '❌ Failed'}")
        print(f"   Time: {result.execution_time:.2f}s")
        print(f"   Provider: {result.provider_used}")
        print(f"   Content: {result.content[:100]}...")
    
    # Health check
    health = await treequest_health_check()
    print(f"\n🏥 Health Check: {'✅ Healthy' if health['healthy'] else '❌ Unhealthy'}")
    print(f"   Commands: {health['total_commands']}")
    print(f"   Tokens Saved: {health['tokens_saved']}")

if __name__ == "__main__":
    asyncio.run(test_command_router())