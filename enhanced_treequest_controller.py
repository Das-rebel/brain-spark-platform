#!/usr/bin/env python3
"""
Enhanced TreeQuest Controller with OpenAI, Cerebras, and Claude Code Integration
Optimizes task routing for accuracy and speed with intelligent provider selection
"""

import asyncio
import json
import time
import subprocess
import tempfile
import os
from typing import Dict, List, Optional, Any, Tuple, Callable
from dataclasses import dataclass
from enum import Enum
import sys

# Add the multi-ai-treequest path
sys.path.append('/Users/Subho/CascadeProjects/multi-ai-treequest')

from ai_wrappers import BaseAIWrapper, ModelProvider, TaskResult, AIWrapperFactory
from cost_tracker import CostTracker

class TaskComplexity(Enum):
    """Task complexity levels for intelligent routing"""
    SIMPLE = "simple"      # Quick queries, basic calculations
    MEDIUM = "medium"      # Code generation, analysis, implementation
    COMPLEX = "complex"    # Multi-step reasoning, architecture design
    EXPERT = "expert"      # Deep analysis, research, specialized knowledge

class ProviderStrength(Enum):
    """Provider strength categories"""
    SPEED = "speed"           # Cerebras - ultra-fast inference
    ACCURACY = "accuracy"     # Claude Code - high-quality reasoning
    BALANCE = "balance"       # OpenAI - good speed/accuracy balance

@dataclass
class TaskRequest:
    """Enhanced task request with routing preferences"""
    prompt: str
    context: Optional[str] = None
    complexity: TaskComplexity = TaskComplexity.MEDIUM
    priority: ProviderStrength = ProviderStrength.BALANCE
    max_cost: Optional[float] = None
    quality_threshold: float = 0.7
    speed_requirement: str = "normal"  # "urgent", "normal", "quality"
    description: str = ""

@dataclass  
class EnhancedTaskResult:
    """Enhanced result with provider performance metrics"""
    content: str
    provider: str
    cost: float
    execution_time: float
    quality_score: float
    success: bool
    tokens_used: int = 0
    error_message: Optional[str] = None
    confidence_score: float = 0.85

class ClaudeCodeWrapper:
    """Wrapper for Claude Code CLI integration"""
    
    def __init__(self):
        self.provider = "claude_code"
        self.cost_per_token = 0.000015  # Approximate Claude cost
        
    async def execute_task(self, prompt: str, context: Optional[str] = None) -> TaskResult:
        """Execute task using Claude Code CLI"""
        start_time = time.time()
        
        try:
            # Create a temporary file with the task
            with tempfile.NamedTemporaryFile(mode='w', suffix='.md', delete=False) as f:
                full_prompt = f"{context}\n\n{prompt}" if context else prompt
                f.write(full_prompt)
                temp_file = f.name
            
            # Execute Claude Code in headless mode
            cmd = [
                'claude', 
                '--headless',
                '--file', temp_file
            ]
            
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=60  # 60 second timeout
            )
            
            execution_time = time.time() - start_time
            
            if result.returncode == 0:
                content = result.stdout.strip()
                tokens_used = len(content.split())  # Rough token estimate
                cost = tokens_used * self.cost_per_token
                
                return TaskResult(
                    content=content,
                    tokens_used=tokens_used,
                    cost=cost,
                    execution_time=execution_time,
                    success=True,
                    provider=ModelProvider.ANTHROPIC,  # Claude provider
                    model_name="claude-sonnet-4"
                )
            else:
                return TaskResult(
                    content="",
                    tokens_used=0,
                    cost=0.0,
                    execution_time=execution_time,
                    success=False,
                    error_message=result.stderr,
                    provider=ModelProvider.ANTHROPIC
                )
                
        except Exception as e:
            execution_time = time.time() - start_time
            return TaskResult(
                content="",
                tokens_used=0,
                cost=0.0,
                execution_time=execution_time,
                success=False,
                error_message=str(e),
                provider=ModelProvider.ANTHROPIC
            )
        finally:
            # Clean up temp file
            if 'temp_file' in locals():
                try:
                    os.unlink(temp_file)
                except:
                    pass

class EnhancedTreeQuestController:
    """Enhanced multi-AI controller with intelligent routing"""
    
    def __init__(self):
        # Initialize standard wrappers only (Claude Code is orchestrator only)
        self.standard_wrappers = AIWrapperFactory.create_all_available_wrappers()
        
        # Claude Code wrapper for orchestration only (not as AI provider)
        self.claude_wrapper = ClaudeCodeWrapper()
        
        # AI providers only (excluding Claude Code)
        self.all_wrappers = self.standard_wrappers
        
        self.cost_tracker = CostTracker()
        
        # Enhanced routing matrix with latest 2025 models (August 2025): [Complexity][Priority] -> Provider Order
        self.routing_matrix = {
            TaskComplexity.SIMPLE: {
                ProviderStrength.SPEED: ['groq', 'ollama', 'deepseek', 'cerebras', 'huggingface', 'together', 'xai', 'openai'],
                ProviderStrength.BALANCE: ['ollama', 'deepseek', 'groq', 'together', 'cerebras', 'openai', 'gemini', 'mistral'],
                ProviderStrength.ACCURACY: ['openai', 'anthropic', 'gemini', 'together', 'mistral', 'openrouter', 'groq', 'cerebras']  # GPT-5 and Claude 4 prioritized
            },
            TaskComplexity.MEDIUM: {
                ProviderStrength.SPEED: ['groq', 'deepseek', 'together', 'cerebras', 'ollama', 'xai', 'openai', 'gemini'],
                ProviderStrength.BALANCE: ['together', 'deepseek', 'groq', 'openai', 'anthropic', 'gemini', 'mistral', 'ollama', 'cerebras'],
                ProviderStrength.ACCURACY: ['openai', 'anthropic', 'gemini', 'together', 'mistral', 'openrouter', 'groq', 'cerebras']  # Latest models first
            },
            TaskComplexity.COMPLEX: {
                ProviderStrength.SPEED: ['groq', 'together', 'deepseek', 'openai', 'anthropic', 'cerebras', 'gemini', 'xai'],
                ProviderStrength.BALANCE: ['anthropic', 'openai', 'together', 'gemini', 'mistral', 'openrouter', 'groq', 'deepseek', 'cerebras'],
                ProviderStrength.ACCURACY: ['anthropic', 'openai', 'gemini', 'together', 'mistral', 'openrouter', 'groq', 'cerebras']  # Claude 4 Opus prioritized for complex tasks
            },
            TaskComplexity.EXPERT: {
                ProviderStrength.SPEED: ['anthropic', 'openai', 'gemini', 'together', 'mistral', 'groq', 'deepseek', 'cerebras'],
                ProviderStrength.BALANCE: ['anthropic', 'openai', 'gemini', 'together', 'mistral', 'openrouter', 'groq', 'deepseek', 'cerebras'],
                ProviderStrength.ACCURACY: ['anthropic', 'openai', 'gemini', 'together', 'mistral', 'openrouter', 'groq', 'cerebras']  # Claude 4 Opus & GPT-5 for expert tasks
            }
        }
        
        # Speed-based routing for urgent tasks (prioritizing free/cheap options, Claude Code excluded)
        self.speed_routing = {
            'urgent': ['groq', 'ollama', 'deepseek', 'cerebras', 'together', 'xai', 'openai', 'gemini'],
            'normal': ['ollama', 'deepseek', 'together', 'groq', 'openai', 'cerebras', 'gemini', 'mistral'],
            'quality': ['gemini', 'together', 'openai', 'mistral', 'openrouter', 'groq', 'cerebras', 'ollama']
        }
        
        print(f"🚀 Enhanced TreeQuest initialized with {len(self.all_wrappers)} AI providers:")
        for provider in self.all_wrappers.keys():
            print(f"   ✅ {provider}")
    
    def get_optimal_provider_order(self, task_request: TaskRequest) -> List[str]:
        """Get optimal provider order based on task requirements"""
        
        # Speed override for urgent tasks
        if task_request.speed_requirement == 'urgent':
            return self.speed_routing['urgent']
        elif task_request.speed_requirement == 'quality':
            return self.speed_routing['quality']
        
        # Use routing matrix for normal tasks
        complexity = task_request.complexity
        priority = task_request.priority
        
        return self.routing_matrix.get(complexity, {}).get(
            priority, 
            ['ollama', 'deepseek', 'together', 'groq', 'openai', 'cerebras', 'gemini', 'mistral']
        )
    
    async def execute_with_fallback(self, task_request: TaskRequest) -> EnhancedTaskResult:
        """Execute task with intelligent fallback chain"""
        
        provider_order = self.get_optimal_provider_order(task_request)
        last_error = None
        
        print(f"🎯 Executing task with provider order: {' → '.join(provider_order)}")
        
        for provider_name in provider_order:
            if provider_name not in self.all_wrappers:
                continue
                
            print(f"   🔄 Trying {provider_name}...")
            
            try:
                wrapper = self.all_wrappers[provider_name]
                start_time = time.time()
                
                # Execute task with AI provider (Claude Code not included as provider)
                result = await wrapper.execute_task(task_request.prompt, task_request.context)
                
                if result.success:
                    # Calculate quality score
                    quality_score = self.calculate_quality_score(result, task_request)
                    execution_time = time.time() - start_time
                    
                    # Provider-specific confidence scores (Updated August 2025)
                    confidence_scores = {
                        'claude_code': 0.95,
                        'anthropic': 0.92,  # Claude 4 models - excellent reasoning and coding
                        'openai': 0.94,     # GPT-5 models - smartest, fastest
                        'together': 0.87,   # Strong open-source models including Llama 3.3
                        'gemini': 0.89,     # Gemini 2.0 with improved capabilities
                        'mistral': 0.86,    # Mistral Large latest
                        'openrouter': 0.87,
                        'groq': 0.82,       # Ultra-fast inference with Llama 3.3
                        'xai': 0.80,        # Grok beta improving
                        'deepseek': 0.78,   # Competitive Chinese models
                        'ollama': 0.75,
                        'huggingface': 0.72,
                        'cerebras': 0.84    # Fast inference with Llama 3.3 70B
                    }
                    
                    enhanced_result = EnhancedTaskResult(
                        content=result.content,
                        provider=provider_name,
                        cost=result.cost,
                        execution_time=execution_time,
                        quality_score=quality_score,
                        success=True,
                        tokens_used=result.tokens_used,
                        confidence_score=confidence_scores.get(provider_name, 0.75)
                    )
                    
                    print(f"   ✅ Success with {provider_name} (Quality: {quality_score:.2f})")
                    return enhanced_result
                    
            except Exception as e:
                last_error = str(e)
                print(f"   ❌ {provider_name} failed: {e}")
                continue
        
        # All providers failed
        return EnhancedTaskResult(
            content="",
            provider="none",
            cost=0.0,
            execution_time=0.0,
            quality_score=0.0,
            success=False,
            error_message=f"All providers failed. Last error: {last_error}"
        )
    
    def calculate_quality_score(self, result: TaskResult, task_request: TaskRequest) -> float:
        """Calculate quality score based on result characteristics"""
        score = 0.5  # Base score
        
        # Content length score
        content_length = len(result.content)
        if content_length > 1000:
            score += 0.2
        elif content_length > 500:
            score += 0.1
        
        # Code detection bonus for code tasks
        if 'code' in task_request.prompt.lower() or 'implement' in task_request.prompt.lower():
            if '```' in result.content or 'def ' in result.content:
                score += 0.2
        
        # Structure bonus
        if '\n' in result.content and len(result.content.split('\n')) > 3:
            score += 0.1
        
        # Provider-specific quality adjustments
        provider_quality_bonus = {
            'claude_code': 0.1,    # High quality reasoning
            'together': 0.05,      # Good open-source models
            'openai': 0.08,        # Reliable commercial
            'gemini': 0.07,        # Strong Google models
            'mistral': 0.06,       # High-quality European AI
            'openrouter': 0.06,    # Access to premium models
            'groq': 0.03,          # Fast but variable quality
            'xai': 0.04,           # Grok models
            'deepseek': 0.05,      # Strong Chinese models
            'ollama': 0.02,        # Local, depends on model
            'huggingface': 0.01,   # Variable quality
            'cerebras': 0.04       # Fast, decent quality
        }
        
        provider_name = getattr(result, 'provider', None)
        if isinstance(provider_name, str):
            score += provider_quality_bonus.get(provider_name, 0)
        elif hasattr(provider_name, 'value'):
            score += provider_quality_bonus.get(provider_name.value, 0)
        
        return min(1.0, score)
    
    async def execute_parallel_validation(self, task_request: TaskRequest) -> Dict[str, EnhancedTaskResult]:
        """Execute task across multiple providers for validation"""
        
        provider_order = self.get_optimal_provider_order(task_request)[:2]  # Top 2 providers
        tasks = []
        
        for provider_name in provider_order:
            if provider_name in self.all_wrappers:
                task = self.execute_single_provider(task_request, provider_name)
                tasks.append((provider_name, task))
        
        results = {}
        completed_tasks = await asyncio.gather(*[task for _, task in tasks], return_exceptions=True)
        
        for i, (provider_name, _) in enumerate(tasks):
            result = completed_tasks[i]
            if not isinstance(result, Exception):
                results[provider_name] = result
        
        return results
    
    async def execute_single_provider(self, task_request: TaskRequest, provider_name: str) -> EnhancedTaskResult:
        """Execute task with a single provider"""
        if provider_name not in self.all_wrappers:
            return EnhancedTaskResult(
                content="", provider=provider_name, cost=0.0, execution_time=0.0,
                quality_score=0.0, success=False, error_message="Provider not available"
            )
        
        try:
            wrapper = self.all_wrappers[provider_name]
            start_time = time.time()
            
            result = await wrapper.execute_task(task_request.prompt, task_request.context)
            execution_time = time.time() - start_time
            quality_score = self.calculate_quality_score(result, task_request)
            
            return EnhancedTaskResult(
                content=result.content,
                provider=provider_name,
                cost=result.cost,
                execution_time=execution_time,
                quality_score=quality_score,
                success=result.success,
                tokens_used=result.tokens_used,
                error_message=result.error_message
            )
            
        except Exception as e:
            return EnhancedTaskResult(
                content="", provider=provider_name, cost=0.0, execution_time=0.0,
                quality_score=0.0, success=False, error_message=str(e)
            )

# Convenience functions for different use cases
async def fast_execution(prompt: str, context: str = None) -> EnhancedTaskResult:
    """Execute task prioritizing speed (Cerebras → OpenAI → Claude)"""
    controller = EnhancedTreeQuestController()
    task = TaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.SPEED,
        speed_requirement='urgent'
    )
    return await controller.execute_with_fallback(task)

async def accurate_execution(prompt: str, context: str = None) -> EnhancedTaskResult:
    """Execute task prioritizing accuracy (Claude → OpenAI → Cerebras)"""
    controller = EnhancedTreeQuestController()
    task = TaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.ACCURACY,
        speed_requirement='quality'
    )
    return await controller.execute_with_fallback(task)

async def balanced_execution(prompt: str, context: str = None) -> EnhancedTaskResult:
    """Execute task with balanced speed/accuracy (Together → Groq → OpenAI)"""
    controller = EnhancedTreeQuestController()
    task = TaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.BALANCE,
        speed_requirement='normal'
    )
    return await controller.execute_with_fallback(task)

async def cost_optimized_execution(prompt: str, context: str = None) -> EnhancedTaskResult:
    """Execute task prioritizing cost efficiency (Ollama → HuggingFace → Groq)"""
    controller = EnhancedTreeQuestController()
    task = TaskRequest(
        prompt=prompt,
        context=context,
        complexity=TaskComplexity.SIMPLE,
        priority=ProviderStrength.SPEED,
        speed_requirement='normal',
        max_cost=0.001  # Very low cost threshold
    )
    return await controller.execute_with_fallback(task)

async def local_execution(prompt: str, context: str = None) -> EnhancedTaskResult:
    """Execute task using only local/free providers (Ollama → HuggingFace)"""
    controller = EnhancedTreeQuestController()
    
    # Override routing to only use free providers
    free_providers = ['ollama', 'huggingface']
    
    for provider_name in free_providers:
        if provider_name in controller.all_wrappers:
            try:
                result = await controller.execute_single_provider(
                    TaskRequest(prompt=prompt, context=context), 
                    provider_name
                )
                if result.success:
                    return result
            except Exception as e:
                continue
    
    # If all free providers fail, return error
    return EnhancedTaskResult(
        content="",
        provider="none",
        cost=0.0,
        execution_time=0.0,
        quality_score=0.0,
        success=False,
        error_message="All free providers failed"
    )

# New convenience functions for latest 2025 models
async def gpt5_execution(prompt: str, context: str = None) -> EnhancedTaskResult:
    """Execute task using GPT-5 (latest OpenAI model, August 2025)"""
    controller = EnhancedTreeQuestController()
    task = TaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.ACCURACY,
        complexity=TaskComplexity.EXPERT,
        speed_requirement='quality',
        description="GPT-5 execution for highest quality results"
    )
    
    # Force use of OpenAI first
    if 'openai' in controller.all_wrappers:
        try:
            result = await controller.execute_single_provider(task, 'openai')
            if result.success:
                return result
        except:
            pass
    
    # Fallback to standard execution
    return await controller.execute_with_fallback(task)

async def claude4_execution(prompt: str, context: str = None, model_variant: str = "opus") -> EnhancedTaskResult:
    """Execute task using Claude 4 models (latest Anthropic models, 2025)
    
    Args:
        model_variant: 'opus' for Claude Opus 4.1 (best coding), 'sonnet' for Claude Sonnet 4
    """
    controller = EnhancedTreeQuestController()
    
    # Set complexity based on variant
    complexity = TaskComplexity.EXPERT if model_variant == "opus" else TaskComplexity.COMPLEX
    
    task = TaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.ACCURACY,
        complexity=complexity,
        speed_requirement='quality',
        description=f"Claude 4 {model_variant.title()} execution for advanced reasoning"
    )
    
    # Force use of Anthropic first
    if 'anthropic' in controller.all_wrappers:
        try:
            result = await controller.execute_single_provider(task, 'anthropic')
            if result.success:
                return result
        except:
            pass
    
    # Fallback to standard execution
    return await controller.execute_with_fallback(task)

async def llama33_execution(prompt: str, context: str = None, provider: str = "cerebras") -> EnhancedTaskResult:
    """Execute task using Llama 3.3 70B models (latest open-source, 2025)
    
    Args:
        provider: 'cerebras' (ultra-fast), 'groq' (fast), or 'together' (balanced)
    """
    controller = EnhancedTreeQuestController()
    
    # Map provider preferences
    provider_map = {
        'cerebras': ProviderStrength.SPEED,
        'groq': ProviderStrength.SPEED, 
        'together': ProviderStrength.BALANCE
    }
    
    task = TaskRequest(
        prompt=prompt,
        context=context,
        priority=provider_map.get(provider, ProviderStrength.BALANCE),
        complexity=TaskComplexity.MEDIUM,
        speed_requirement='urgent' if provider in ['cerebras', 'groq'] else 'normal',
        description=f"Llama 3.3 70B execution via {provider}"
    )
    
    # Force use of specified provider first
    if provider in controller.all_wrappers:
        try:
            result = await controller.execute_single_provider(task, provider)
            if result.success:
                return result
        except:
            pass
    
    # Fallback to standard execution
    return await controller.execute_with_fallback(task)

async def latest_models_execution(prompt: str, context: str = None) -> EnhancedTaskResult:
    """Execute task using only the latest 2025 models (GPT-5, Claude 4, Gemini 2.0)"""
    controller = EnhancedTreeQuestController()
    task = TaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.ACCURACY,
        complexity=TaskComplexity.EXPERT,
        speed_requirement='quality',
        description="Latest 2025 models execution"
    )
    
    # Try latest models in order of capability
    latest_providers = ['anthropic', 'openai', 'gemini']
    
    for provider_name in latest_providers:
        if provider_name in controller.all_wrappers:
            try:
                result = await controller.execute_single_provider(task, provider_name)
                if result.success:
                    return result
            except:
                continue
    
    # Fallback to standard execution if latest models fail
    return await controller.execute_with_fallback(task)

async def benchmark_latest_models(prompt: str, context: str = None) -> Dict[str, EnhancedTaskResult]:
    """Benchmark latest 2025 models against each other"""
    controller = EnhancedTreeQuestController()
    task = TaskRequest(
        prompt=prompt,
        context=context,
        priority=ProviderStrength.ACCURACY,
        complexity=TaskComplexity.EXPERT
    )
    
    # Test all latest models
    latest_providers = ['openai', 'anthropic', 'gemini', 'together', 'cerebras', 'groq']
    results = {}
    
    for provider_name in latest_providers:
        if provider_name in controller.all_wrappers:
            try:
                result = await controller.execute_single_provider(task, provider_name)
                results[provider_name] = result
            except Exception as e:
                results[provider_name] = EnhancedTaskResult(
                    content="", provider=provider_name, cost=0.0, execution_time=0.0,
                    quality_score=0.0, success=False, error_message=str(e)
                )
    
    return results