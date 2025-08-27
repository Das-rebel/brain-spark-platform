#!/usr/bin/env python3
"""
Enhanced Parallel TreeQuest Controller with Complete Integration
Integrates Universal API Key Manager, Token Tracker, Orchestrator Switcher
Provides parallel execution, cost optimization, and minimal Claude Code usage
"""

import asyncio
import json
import time
import subprocess
import tempfile
import os
from typing import Dict, List, Optional, Any, Tuple, Callable, Union
from dataclasses import dataclass, asdict
from enum import Enum
import sys
import logging
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict

# Add the multi-ai-treequest path
sys.path.append('/Users/Subho/CascadeProjects/multi-ai-treequest')
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')

from ai_wrappers import BaseAIWrapper, ModelProvider, TaskResult, AIWrapperFactory
from cost_tracker import CostTracker

# Import our enhanced components
from universal_api_key_manager import UniversalAPIKeyManager, universal_manager, ProviderStatus
from token_usage_tracker import TokenUsageTracker, token_tracker, SessionStatus
from orchestrator_switcher import OrchestratorSwitcher, orchestrator, SwitchReason
from gemini_cli_wrapper import GeminiCLIWrapper, gemini_wrapper, GeminiCommand

class ParallelStrategy(Enum):
    """Parallel execution strategies"""
    FASTEST_FIRST = "fastest_first"      # Return first successful result
    QUALITY_CONSENSUS = "quality_consensus"  # Compare multiple results for quality
    COST_OPTIMIZED = "cost_optimized"    # Distribute across cheapest providers
    LOAD_BALANCED = "load_balanced"      # Distribute evenly across providers
    REDUNDANT = "redundant"              # Execute on multiple providers for reliability

class TaskComplexity(Enum):
    """Task complexity levels for intelligent routing"""
    SIMPLE = "simple"      # Quick queries, basic calculations
    MEDIUM = "medium"      # Code generation, analysis, implementation
    COMPLEX = "complex"    # Multi-step reasoning, architecture design
    EXPERT = "expert"      # Deep analysis, research, specialized knowledge

class TaskType(Enum):
    """Task-specific categories based on benchmark performance"""
    # Development Tasks
    FRONTEND = "frontend"
    BACKEND = "backend"
    TESTING = "testing"
    DEBUGGING = "debugging"
    CODE_REVIEW = "code_review"
    DEVOPS = "devops"
    
    # Analysis Tasks  
    DATA_ANALYSIS = "data_analysis"
    ARCHITECTURE = "architecture"
    SECURITY = "security"
    PERFORMANCE = "performance"
    
    # Content Tasks
    DOCUMENTATION = "documentation"
    EXPLANATION = "explanation"
    RESEARCH = "research"
    
    # Specialized Tasks
    MATH = "math"
    CREATIVE = "creative"
    GENERAL = "general"

class ProviderStrength(Enum):
    """Provider strength categories"""
    SPEED = "speed"
    ACCURACY = "accuracy"
    BALANCE = "balance"
    COST = "cost"

@dataclass
class ParallelTaskRequest:
    """Enhanced task request with parallel execution support"""
    prompt: str
    context: Optional[str] = None
    complexity: TaskComplexity = TaskComplexity.MEDIUM
    priority: ProviderStrength = ProviderStrength.BALANCE
    task_type: TaskType = TaskType.GENERAL
    max_cost: Optional[float] = None
    quality_threshold: float = 0.7
    speed_requirement: str = "normal"
    parallel_strategy: ParallelStrategy = ParallelStrategy.FASTEST_FIRST
    max_parallel_providers: int = 3
    timeout_seconds: int = 60
    description: str = ""
    orchestrator_preference: str = "claude_code"  # "claude_code" or "gemini_cli"

@dataclass
class ParallelTaskResult:
    """Enhanced result with parallel execution metrics"""
    content: str
    provider: str
    cost: float
    execution_time: float
    quality_score: float
    success: bool
    tokens_used: int = 0
    error_message: Optional[str] = None
    confidence_score: float = 0.85
    parallel_results: Optional[Dict[str, Any]] = None
    orchestrator_used: str = "claude_code"
    token_efficiency: float = 0.0  # tokens used / total session tokens

class EnhancedParallelTreeQuestController:
    """Enhanced TreeQuest with parallel execution and complete integration"""
    
    def __init__(self):
        # Initialize logging
        logging.basicConfig(level=logging.INFO)
        self.logger = logging.getLogger(__name__)
        
        # Initialize all integrated components
        self.api_manager = universal_manager
        self.token_tracker = token_tracker
        self.orchestrator = orchestrator
        self.gemini_wrapper = gemini_wrapper
        
        # Initialize AI providers using Universal API Key Manager
        self.all_wrappers = {}
        self.cost_tracker = CostTracker()
        
        # Track failed providers to avoid repeated attempts
        self.failed_providers = set()
        
        # Performance metrics
        self.execution_stats = defaultdict(list)
        self.provider_performance = defaultdict(dict)
        
        # Initialize providers
        self._initialize_providers()
        
        # Setup orchestrator callbacks
        self._setup_orchestrator_callbacks()
        
        # Enhanced routing matrix with cost awareness
        self._setup_routing_matrix()
        
        self.logger.info(f"🚀 Enhanced Parallel TreeQuest initialized")
        self.logger.info(f"📊 Available providers: {len(self.all_wrappers)}")
        self.logger.info(f"🔧 Orchestrator switching enabled at {self.orchestrator.switch_threshold*100:.0f}% token usage")
    
    def _initialize_providers(self):
        """Initialize AI providers using Universal API Key Manager"""
        # Discover and validate API keys
        discovered_keys = self.api_manager.discover_all_keys()
        
        # Initialize standard wrappers with validated keys
        try:
            self.all_wrappers = AIWrapperFactory.create_all_available_wrappers()
            self.logger.info(f"✅ Initialized {len(self.all_wrappers)} AI providers")
        except Exception as e:
            self.logger.error(f"❌ Error initializing providers: {e}")
            self.all_wrappers = {}
        
        # Configure environment for all discovered keys
        self.api_manager.configure_environment()
    
    def _setup_orchestrator_callbacks(self):
        """Setup callbacks for orchestrator switching events"""
        def on_switch_decision(decision):
            self.logger.info(f"🔄 Orchestrator switch decision: {decision.should_switch}")
            if decision.should_switch:
                self.logger.info(f"   Target: {decision.target_orchestrator.value}")
                self.logger.info(f"   Reason: {decision.reason.value}")
        
        def on_switch_complete(decision):
            self.logger.info(f"✅ Orchestrator switch completed to {decision.target_orchestrator.value}")
        
        self.orchestrator.register_callback('decision_made', on_switch_decision)
        self.orchestrator.register_callback('after_switch', on_switch_complete)
    
    def _setup_routing_matrix(self):
        """Setup enhanced routing matrix with cost optimization"""
        # Get active providers with cost information
        active_providers = self.api_manager.get_active_providers()
        
        # Cost-optimized routing (cheapest first)
        cost_routing = self.api_manager.get_optimal_providers('cost')
        
        # Speed-optimized routing
        speed_routing = self.api_manager.get_optimal_providers('urgent')
        
        # Quality-optimized routing  
        quality_routing = self.api_manager.get_optimal_providers('quality')
        
        self.routing_matrix = {
            TaskComplexity.SIMPLE: {
                ProviderStrength.SPEED: speed_routing,
                ProviderStrength.COST: cost_routing,
                ProviderStrength.BALANCE: speed_routing + cost_routing,
                ProviderStrength.ACCURACY: quality_routing
            },
            TaskComplexity.MEDIUM: {
                ProviderStrength.SPEED: speed_routing,
                ProviderStrength.COST: cost_routing,
                ProviderStrength.BALANCE: quality_routing + speed_routing,
                ProviderStrength.ACCURACY: quality_routing
            },
            TaskComplexity.COMPLEX: {
                ProviderStrength.SPEED: quality_routing + speed_routing,
                ProviderStrength.COST: cost_routing + quality_routing,
                ProviderStrength.BALANCE: quality_routing,
                ProviderStrength.ACCURACY: quality_routing
            },
            TaskComplexity.EXPERT: {
                ProviderStrength.SPEED: quality_routing,
                ProviderStrength.COST: quality_routing + cost_routing,
                ProviderStrength.BALANCE: quality_routing,
                ProviderStrength.ACCURACY: quality_routing
            }
        }
        
        self.logger.info(f"📊 Routing matrix configured with {len(active_providers)} active providers")
    
    async def execute_parallel_task(self, request: ParallelTaskRequest) -> ParallelTaskResult:
        """Execute task with parallel execution strategy"""
        start_time = time.time()
        
        # Check if orchestrator switch is needed
        if self.orchestrator.auto_switch and self.token_tracker.should_switch_orchestrator():
            decision = self.orchestrator.make_switch_decision(SwitchReason.TOKEN_THRESHOLD)
            if decision.should_switch:
                await self.orchestrator.execute_switch(decision)
                request.orchestrator_preference = "gemini_cli"
        
        # Track token usage for this request
        self.token_tracker.track_input(request.prompt, "task_request")
        if request.context:
            self.token_tracker.track_context(request.context)
        
        # Get optimal providers for this task
        provider_order = self._get_optimal_provider_order(request)
        
        # Execute based on parallel strategy
        try:
            if request.parallel_strategy == ParallelStrategy.FASTEST_FIRST:
                result = await self._execute_fastest_first(request, provider_order)
            elif request.parallel_strategy == ParallelStrategy.QUALITY_CONSENSUS:
                result = await self._execute_quality_consensus(request, provider_order)
            elif request.parallel_strategy == ParallelStrategy.COST_OPTIMIZED:
                result = await self._execute_cost_optimized(request, provider_order)
            elif request.parallel_strategy == ParallelStrategy.LOAD_BALANCED:
                result = await self._execute_load_balanced(request, provider_order)
            elif request.parallel_strategy == ParallelStrategy.REDUNDANT:
                result = await self._execute_redundant(request, provider_order)
            else:
                result = await self._execute_fastest_first(request, provider_order)
            
            # Track successful execution
            execution_time = time.time() - start_time
            result.execution_time = execution_time
            
            # Calculate token efficiency
            if self.token_tracker.current_session:
                result.token_efficiency = result.tokens_used / max(1, self.token_tracker.current_session.current_tokens)
            
            # Track output tokens
            self.token_tracker.track_output(result.content, "task_result")
            
            # Update performance metrics
            self._update_performance_metrics(result.provider, result)
            
            return result
            
        except Exception as e:
            self.logger.error(f"❌ Parallel execution failed: {e}")
            return ParallelTaskResult(
                content="",
                provider="none",
                cost=0.0,
                execution_time=time.time() - start_time,
                quality_score=0.0,
                success=False,
                error_message=str(e),
                orchestrator_used=request.orchestrator_preference
            )
    
    def _get_optimal_provider_order(self, request: ParallelTaskRequest) -> List[str]:
        """Get optimal provider order based on request parameters"""
        # Start with routing matrix
        base_order = self.routing_matrix.get(
            request.complexity, {}
        ).get(
            request.priority, 
            self.api_manager.get_active_providers()
        )
        
        # Filter by cost if specified
        if request.max_cost:
            active_providers = self.api_manager.get_active_providers()
            cost_filtered = []
            for provider in base_order:
                if provider in active_providers:
                    health = self.api_manager.health_status.get(provider)
                    if health and health.cost_per_token <= request.max_cost:
                        cost_filtered.append(provider)
            base_order = cost_filtered
        
        # Remove failed providers
        filtered_order = [p for p in base_order if p not in self.failed_providers and p in self.all_wrappers]
        
        # Limit to max parallel providers
        return filtered_order[:request.max_parallel_providers]
    
    async def _execute_fastest_first(self, request: ParallelTaskRequest, providers: List[str]) -> ParallelTaskResult:
        """Execute on multiple providers, return first successful result"""
        if not providers:
            return self._create_error_result("No providers available", request)
        
        self.logger.info(f"🏃 Fastest-first execution with providers: {' → '.join(providers)}")
        
        # Create tasks for all providers
        tasks = []
        for provider in providers:
            task = self._execute_single_provider(request, provider)
            tasks.append((provider, task))
        
        # Wait for first successful result
        for coro in asyncio.as_completed([task for _, task in tasks], timeout=request.timeout_seconds):
            try:
                result = await coro
                if result.success:
                    self.logger.info(f"✅ First success from {result.provider}")
                    return result
            except Exception as e:
                self.logger.warning(f"⚠️ Provider failed: {e}")
                continue
        
        # All failed
        return self._create_error_result("All providers failed in fastest-first execution", request)
    
    async def _execute_quality_consensus(self, request: ParallelTaskRequest, providers: List[str]) -> ParallelTaskResult:
        """Execute on multiple providers, compare results for quality"""
        if not providers:
            return self._create_error_result("No providers available", request)
        
        self.logger.info(f"🎯 Quality consensus execution with providers: {' → '.join(providers)}")
        
        # Execute on multiple providers
        tasks = []
        for provider in providers[:3]:  # Limit to top 3 for consensus
            task = self._execute_single_provider(request, provider)
            tasks.append((provider, task))
        
        # Gather all results
        results = []
        completed_tasks = await asyncio.gather(*[task for _, task in tasks], return_exceptions=True)
        
        for i, (provider, _) in enumerate(tasks):
            result = completed_tasks[i]
            if not isinstance(result, Exception) and result.success:
                results.append(result)
        
        if not results:
            return self._create_error_result("No successful results for quality consensus", request)
        
        # Choose best result based on quality score
        best_result = max(results, key=lambda r: r.quality_score)
        
        # Add parallel results for comparison
        parallel_results = {
            r.provider: {
                'content': r.content[:200] + "..." if len(r.content) > 200 else r.content,
                'quality_score': r.quality_score,
                'cost': r.cost,
                'execution_time': r.execution_time
            }
            for r in results
        }
        
        best_result.parallel_results = parallel_results
        self.logger.info(f"🏆 Best quality result from {best_result.provider} (score: {best_result.quality_score:.2f})")
        
        return best_result
    
    async def _execute_cost_optimized(self, request: ParallelTaskRequest, providers: List[str]) -> ParallelTaskResult:
        """Execute using the most cost-effective provider"""
        if not providers:
            return self._create_error_result("No providers available", request)
        
        # Sort providers by cost (cheapest first)
        cost_sorted_providers = []
        for provider in providers:
            health = self.api_manager.health_status.get(provider)
            if health and health.status == ProviderStatus.ACTIVE:
                cost_sorted_providers.append((provider, health.cost_per_token))
        
        cost_sorted_providers.sort(key=lambda x: x[1])
        
        self.logger.info(f"💰 Cost-optimized execution, trying cheapest providers first")
        
        # Try providers in cost order
        for provider, cost_per_token in cost_sorted_providers:
            self.logger.info(f"   💰 Trying {provider} (${cost_per_token:.6f}/token)...")
            
            try:
                result = await self._execute_single_provider(request, provider)
                if result.success:
                    self.logger.info(f"✅ Cost-optimized success with {provider} (${result.cost:.6f})")
                    return result
            except Exception as e:
                self.logger.warning(f"⚠️ {provider} failed: {e}")
                continue
        
        return self._create_error_result("All cost-optimized providers failed", request)
    
    async def _execute_load_balanced(self, request: ParallelTaskRequest, providers: List[str]) -> ParallelTaskResult:
        """Execute with load balancing across providers"""
        if not providers:
            return self._create_error_result("No providers available", request)
        
        # Simple round-robin load balancing based on recent usage
        provider_usage = defaultdict(int)
        for stats in self.execution_stats.values():
            for stat in stats[-10:]:  # Last 10 executions
                provider_usage[stat.get('provider', '')] += 1
        
        # Sort by least used
        sorted_providers = sorted(providers, key=lambda p: provider_usage[p])
        
        self.logger.info(f"⚖️ Load-balanced execution with provider: {sorted_providers[0]}")
        
        # Use least used provider
        return await self._execute_single_provider(request, sorted_providers[0])
    
    async def _execute_redundant(self, request: ParallelTaskRequest, providers: List[str]) -> ParallelTaskResult:
        """Execute on multiple providers for redundancy, return best result"""
        if not providers:
            return self._create_error_result("No providers available", request)
        
        self.logger.info(f"🔄 Redundant execution with providers: {' → '.join(providers)}")
        
        # Execute on multiple providers
        tasks = []
        for provider in providers:
            task = self._execute_single_provider(request, provider)
            tasks.append((provider, task))
        
        # Gather all results
        results = []
        completed_tasks = await asyncio.gather(*[task for _, task in tasks], return_exceptions=True)
        
        for i, (provider, _) in enumerate(tasks):
            result = completed_tasks[i]
            if not isinstance(result, Exception) and result.success:
                results.append(result)
        
        if not results:
            return self._create_error_result("No successful results in redundant execution", request)
        
        # Return result with highest confidence score
        best_result = max(results, key=lambda r: r.confidence_score)
        
        # Add all results for analysis
        parallel_results = {
            r.provider: {
                'content': r.content,
                'quality_score': r.quality_score,
                'confidence_score': r.confidence_score,
                'cost': r.cost
            }
            for r in results
        }
        
        best_result.parallel_results = parallel_results
        self.logger.info(f"🎯 Best redundant result from {best_result.provider} ({len(results)} total results)")
        
        return best_result
    
    async def _execute_single_provider(self, request: ParallelTaskRequest, provider: str) -> ParallelTaskResult:
        """Execute task with a single provider"""
        if provider not in self.all_wrappers:
            return self._create_error_result(f"Provider {provider} not available", request)
        
        start_time = time.time()
        
        try:
            # Determine which orchestrator to use
            if request.orchestrator_preference == "gemini_cli" and self.gemini_wrapper.gemini_binary:
                # Use Gemini CLI for execution (minimal Claude Code usage)
                command = GeminiCommand(
                    prompt=request.prompt,
                    context=request.context,
                    model="gemini-pro",
                    temperature=0.7
                )
                
                gemini_result = await self.gemini_wrapper.execute_command(command)
                
                if gemini_result.success:
                    execution_time = time.time() - start_time
                    quality_score = self._calculate_quality_score(gemini_result.content, request)
                    
                    return ParallelTaskResult(
                        content=gemini_result.content,
                        provider="gemini_cli",
                        cost=0.0001,  # Minimal cost for Gemini
                        execution_time=execution_time,
                        quality_score=quality_score,
                        success=True,
                        tokens_used=len(gemini_result.content.split()),
                        orchestrator_used="gemini_cli"
                    )
            
            # Use standard AI provider through Claude Code orchestration
            wrapper = self.all_wrappers[provider]
            result = await wrapper.execute_task(request.prompt, request.context)
            
            execution_time = time.time() - start_time
            quality_score = self._calculate_quality_score(result.content, request)
            
            return ParallelTaskResult(
                content=result.content,
                provider=provider,
                cost=result.cost,
                execution_time=execution_time,
                quality_score=quality_score,
                success=result.success,
                tokens_used=result.tokens_used,
                error_message=result.error_message,
                orchestrator_used=request.orchestrator_preference
            )
            
        except Exception as e:
            self.failed_providers.add(provider)
            return self._create_error_result(f"Provider {provider} failed: {str(e)}", request)
    
    def _calculate_quality_score(self, content: str, request: ParallelTaskRequest) -> float:
        """Calculate quality score for content"""
        score = 0.5  # Base score
        
        # Content length score
        content_length = len(content)
        if content_length > 1000:
            score += 0.2
        elif content_length > 500:
            score += 0.1
        
        # Task-specific scoring
        if request.task_type == TaskType.FRONTEND:
            if any(keyword in content.lower() for keyword in ['react', 'component', 'jsx', 'html', 'css']):
                score += 0.2
        elif request.task_type == TaskType.BACKEND:
            if any(keyword in content.lower() for keyword in ['api', 'server', 'database', 'endpoint']):
                score += 0.2
        elif request.task_type == TaskType.DEBUGGING:
            if any(keyword in content.lower() for keyword in ['error', 'fix', 'solution', 'debug']):
                score += 0.2
        
        # Structure bonus
        if '\n' in content and len(content.split('\n')) > 3:
            score += 0.1
        
        # Code detection bonus
        if '```' in content or 'def ' in content or 'function ' in content:
            score += 0.15
        
        return min(1.0, score)
    
    def _create_error_result(self, error_message: str, request: ParallelTaskRequest) -> ParallelTaskResult:
        """Create error result"""
        return ParallelTaskResult(
            content="",
            provider="none",
            cost=0.0,
            execution_time=0.0,
            quality_score=0.0,
            success=False,
            error_message=error_message,
            orchestrator_used=request.orchestrator_preference
        )
    
    def _update_performance_metrics(self, provider: str, result: ParallelTaskResult):
        """Update performance metrics for provider"""
        self.execution_stats[provider].append({
            'timestamp': time.time(),
            'execution_time': result.execution_time,
            'quality_score': result.quality_score,
            'cost': result.cost,
            'success': result.success,
            'provider': provider
        })
        
        # Keep only recent stats
        if len(self.execution_stats[provider]) > 100:
            self.execution_stats[provider] = self.execution_stats[provider][-50:]
    
    def get_system_status(self) -> Dict[str, Any]:
        """Get comprehensive system status"""
        orchestrator_status = self.orchestrator.get_status()
        token_summary = self.token_tracker.get_usage_summary()
        api_health = self.api_manager.get_health_report()
        
        return {
            'orchestrator': orchestrator_status,
            'token_usage': token_summary,
            'api_health': api_health,
            'available_providers': len(self.all_wrappers),
            'failed_providers': len(self.failed_providers),
            'performance_metrics': {
                provider: {
                    'avg_execution_time': sum(s['execution_time'] for s in stats[-10:]) / len(stats[-10:]) if stats else 0,
                    'avg_quality_score': sum(s['quality_score'] for s in stats[-10:]) / len(stats[-10:]) if stats else 0,
                    'success_rate': sum(1 for s in stats[-10:] if s['success']) / len(stats[-10:]) if stats else 0
                }
                for provider, stats in self.execution_stats.items()
                if stats
            }
        }

# Global enhanced controller instance
enhanced_controller = EnhancedParallelTreeQuestController()

# Convenience functions with parallel execution
async def parallel_fast_execution(prompt: str, context: str = None, max_providers: int = 2) -> ParallelTaskResult:
    """Execute task with parallel speed optimization"""
    request = ParallelTaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.SPEED,
        parallel_strategy=ParallelStrategy.FASTEST_FIRST,
        max_parallel_providers=max_providers,
        speed_requirement='urgent'
    )
    return await enhanced_controller.execute_parallel_task(request)

async def parallel_quality_execution(prompt: str, context: str = None) -> ParallelTaskResult:
    """Execute task with quality consensus from multiple providers"""
    request = ParallelTaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.ACCURACY,
        parallel_strategy=ParallelStrategy.QUALITY_CONSENSUS,
        max_parallel_providers=3,
        speed_requirement='quality'
    )
    return await enhanced_controller.execute_parallel_task(request)

async def cost_optimized_execution(prompt: str, context: str = None, max_cost: float = 0.001) -> ParallelTaskResult:
    """Execute task with cost optimization"""
    request = ParallelTaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.COST,
        parallel_strategy=ParallelStrategy.COST_OPTIMIZED,
        max_cost=max_cost,
        speed_requirement='normal'
    )
    return await enhanced_controller.execute_parallel_task(request)

async def redundant_execution(prompt: str, context: str = None) -> ParallelTaskResult:
    """Execute task with redundancy for high reliability"""
    request = ParallelTaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.BALANCE,
        parallel_strategy=ParallelStrategy.REDUNDANT,
        max_parallel_providers=3,
        speed_requirement='normal'
    )
    return await enhanced_controller.execute_parallel_task(request)

async def smart_parallel_execution(prompt: str, context: str = None, task_type: TaskType = None) -> ParallelTaskResult:
    """Smart execution with automatic optimization based on task type"""
    if task_type is None:
        task_type = _detect_task_type(prompt)
    
    # Optimize strategy based on task type
    if task_type in [TaskType.DEBUGGING, TaskType.TESTING]:
        strategy = ParallelStrategy.FASTEST_FIRST
        priority = ProviderStrength.SPEED
    elif task_type in [TaskType.ARCHITECTURE, TaskType.SECURITY]:
        strategy = ParallelStrategy.QUALITY_CONSENSUS
        priority = ProviderStrength.ACCURACY
    else:
        strategy = ParallelStrategy.LOAD_BALANCED
        priority = ProviderStrength.BALANCE
    
    request = ParallelTaskRequest(
        prompt=prompt,
        context=context,
        task_type=task_type,
        priority=priority,
        parallel_strategy=strategy,
        max_parallel_providers=2,
        speed_requirement='normal'
    )
    return await enhanced_controller.execute_parallel_task(request)

def _detect_task_type(prompt: str) -> TaskType:
    """Automatically detect task type from prompt content"""
    prompt_lower = prompt.lower()
    
    # Development task keywords
    frontend_keywords = ['react', 'vue', 'html', 'css', 'javascript', 'frontend', 'ui', 'ux', 'component']
    backend_keywords = ['api', 'database', 'server', 'backend', 'express', 'django', 'flask', 'sql']
    testing_keywords = ['test', 'testing', 'unit test', 'integration test', 'jest', 'pytest']
    debugging_keywords = ['debug', 'error', 'fix bug', 'troubleshoot', 'issue', 'problem']
    
    if any(keyword in prompt_lower for keyword in frontend_keywords):
        return TaskType.FRONTEND
    elif any(keyword in prompt_lower for keyword in backend_keywords):
        return TaskType.BACKEND
    elif any(keyword in prompt_lower for keyword in testing_keywords):
        return TaskType.TESTING
    elif any(keyword in prompt_lower for keyword in debugging_keywords):
        return TaskType.DEBUGGING
    else:
        return TaskType.GENERAL

# System monitoring and health check
async def get_enhanced_system_status() -> str:
    """Get comprehensive system status report"""
    status = enhanced_controller.get_system_status()
    
    report = [
        "🚀 Enhanced Parallel TreeQuest System Status",
        "=" * 50,
        f"🔄 Current Orchestrator: {status['orchestrator']['current_orchestrator'].upper()}",
        f"📊 Token Usage: {status['token_usage'].get('percentage', 0):.1f}%",
        f"🔧 Available Providers: {status['available_providers']}",
        f"❌ Failed Providers: {status['failed_providers']}",
        "",
        "📈 Provider Performance (Last 10 executions):"
    ]
    
    for provider, metrics in status['performance_metrics'].items():
        report.append(f"   {provider}: "
                     f"Time: {metrics['avg_execution_time']:.2f}s, "
                     f"Quality: {metrics['avg_quality_score']:.2f}, "
                     f"Success: {metrics['success_rate']*100:.0f}%")
    
    return "\n".join(report)

# Integration test function
async def test_enhanced_parallel_treequest():
    """Test the enhanced parallel TreeQuest system"""
    print("🧪 Testing Enhanced Parallel TreeQuest")
    print("=" * 40)
    
    # Test different execution strategies
    test_prompt = "Create a simple React component for a todo list with state management"
    
    print("\n🏃 Testing fastest-first execution...")
    result1 = await parallel_fast_execution(test_prompt, max_providers=2)
    print(f"   Result: {'✅ Success' if result1.success else '❌ Failed'}")
    print(f"   Provider: {result1.provider}")
    print(f"   Time: {result1.execution_time:.2f}s")
    print(f"   Orchestrator: {result1.orchestrator_used}")
    
    print("\n💰 Testing cost-optimized execution...")
    result2 = await cost_optimized_execution(test_prompt, max_cost=0.001)
    print(f"   Result: {'✅ Success' if result2.success else '❌ Failed'}")
    print(f"   Provider: {result2.provider}")
    print(f"   Cost: ${result2.cost:.6f}")
    
    print("\n🎯 Testing quality consensus execution...")
    result3 = await parallel_quality_execution(test_prompt)
    print(f"   Result: {'✅ Success' if result3.success else '❌ Failed'}")
    print(f"   Provider: {result3.provider}")
    print(f"   Quality Score: {result3.quality_score:.2f}")
    
    # System status
    print("\n" + await get_enhanced_system_status())

if __name__ == "__main__":
    asyncio.run(test_enhanced_parallel_treequest())