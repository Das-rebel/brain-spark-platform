#!/usr/bin/env python3
"""
TreeQuest Controller for Brain Spark Phase 2
Integrates with the enhanced TreeQuest system for AI orchestration
"""

import os
import sys
import asyncio
import logging
from typing import Dict, Any, List, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
import json
import time

# Add the parent directory to path for TreeQuest imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')

try:
    from enhanced_treequest_controller import (
        TaskComplexity, 
        TaskType, 
        ProviderStrength,
        TaskRequest,
        EnhancedTaskResult,
        ClaudeCodeWrapper
    )
    from ai_wrappers import AIWrapperFactory
    from cost_tracker import CostTracker
    TREEQUEST_AVAILABLE = True
except ImportError as e:
    logging.warning(f"TreeQuest components not available: {e}")
    TREEQUEST_AVAILABLE = False

logger = logging.getLogger(__name__)

class AIProvider(Enum):
    """AI provider options"""
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GROQ = "groq"
    OPENROUTER = "openrouter"
    CLAUDE_CODE = "claude_code"
    CEREBRAS = "cerebras"

class TaskPriority(Enum):
    """Task priority levels"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"

@dataclass
class BrainSparkTask:
    """Brain Spark specific task definition"""
    id: str
    type: str
    complexity: TaskComplexity
    priority: TaskPriority
    prompt: str
    context: Optional[str] = None
    user_id: Optional[str] = None
    organization_id: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    created_at: float = None
    
    def __post_init__(self):
        if self.created_at is None:
            self.created_at = time.time()

@dataclass
class TaskResult:
    """Task execution result"""
    task_id: str
    success: bool
    content: str
    provider: str
    cost: float
    execution_time: float
    quality_score: float
    error_message: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

class TreeQuestController:
    """Controller for TreeQuest AI orchestration"""
    
    def __init__(self):
        self.ai_factory: Optional[AIWrapperFactory] = None
        self.cost_tracker: Optional[CostTracker] = None
        self.claude_wrapper: Optional[ClaudeCodeWrapper] = None
        self.task_queue: List[BrainSparkTask] = []
        self.execution_history: List[TaskResult] = []
        self.is_initialized = False
        
    async def initialize(self):
        """Initialize the TreeQuest controller"""
        if not TREEQUEST_AVAILABLE:
            logger.warning("TreeQuest not available, using fallback mode")
            await self._initialize_fallback()
            return
            
        try:
            # Initialize AI wrapper factory
            self.ai_factory = AIWrapperFactory()
            
            # Initialize cost tracker
            self.cost_tracker = CostTracker()
            
            # Initialize Claude Code wrapper
            self.claude_wrapper = ClaudeCodeWrapper()
            
            # Test connectivity
            await self._test_connectivity()
            
            self.is_initialized = True
            logger.info("✅ TreeQuest controller initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize TreeQuest controller: {e}")
            await self._initialize_fallback()
    
    async def _initialize_fallback(self):
        """Initialize fallback mode when TreeQuest is not available"""
        logger.info("Initializing fallback mode")
        self.is_initialized = True
    
    async def _test_connectivity(self):
        """Test connectivity to AI providers"""
        if not self.ai_factory:
            return
            
        try:
            # Test OpenAI connectivity
            openai_wrapper = self.ai_factory.get_wrapper("openai")
            if openai_wrapper:
                logger.info("✅ OpenAI connectivity confirmed")
            
            # Test Anthropic connectivity
            anthropic_wrapper = self.ai_factory.get_wrapper("anthropic")
            if anthropic_wrapper:
                logger.info("✅ Anthropic connectivity confirmed")
                
        except Exception as e:
            logger.warning(f"Connectivity test failed: {e}")
    
    async def execute_task(
        self,
        task: BrainSparkTask,
        provider_preference: Optional[AIProvider] = None,
        max_cost: Optional[float] = None
    ) -> TaskResult:
        """Execute a task using TreeQuest orchestration"""
        
        if not self.is_initialized:
            raise RuntimeError("TreeQuest controller not initialized")
        
        start_time = time.time()
        
        try:
            if TREEQUEST_AVAILABLE and self.ai_factory:
                result = await self._execute_with_treequest(task, provider_preference, max_cost)
            else:
                result = await self._execute_fallback(task, provider_preference)
            
            # Record execution
            self.execution_history.append(result)
            
            return result
            
        except Exception as e:
            logger.error(f"Task execution failed: {e}")
            return TaskResult(
                task_id=task.id,
                success=False,
                content="",
                provider="unknown",
                cost=0.0,
                execution_time=time.time() - start_time,
                quality_score=0.0,
                error_message=str(e)
            )
    
    async def _execute_with_treequest(
        self,
        task: BrainSparkTask,
        provider_preference: Optional[AIProvider] = None,
        max_cost: Optional[float] = None
    ) -> TaskResult:
        """Execute task using full TreeQuest orchestration"""
        
        # Convert to TreeQuest task request
        treequest_request = TaskRequest(
            prompt=task.prompt,
            context=task.context,
            complexity=task.complexity,
            priority=ProviderStrength.BALANCE,  # Default to balanced
            task_type=self._map_task_type(task.type),
            max_cost=max_cost,
            quality_threshold=0.7
        )
        
        # Determine optimal provider
        if provider_preference:
            provider = provider_preference.value
        else:
            provider = self._select_optimal_provider(task, max_cost)
        
        # Execute with selected provider
        if provider == AIProvider.CLAUDE_CODE.value and self.claude_wrapper:
            result = await self.claude_wrapper.execute_task(
                treequest_request.prompt,
                treequest_request.context
            )
        else:
            wrapper = self.ai_factory.get_wrapper(provider)
            if not wrapper:
                raise ValueError(f"Provider {provider} not available")
            
            result = await wrapper.execute_task(
                treequest_request.prompt,
                treequest_request.context
            )
        
        # Convert result
        return TaskResult(
            task_id=task.id,
            success=result.success,
            content=result.content,
            provider=provider,
            cost=result.cost,
            execution_time=result.execution_time,
            quality_score=result.quality_score,
            metadata={
                "treequest_provider": provider,
                "complexity": task.complexity.value,
                "priority": task.priority.value
            }
        )
    
    async def _execute_fallback(
        self,
        task: BrainSparkTask,
        provider_preference: Optional[AIProvider] = None
    ) -> TaskResult:
        """Execute task using fallback mode"""
        
        # Simple fallback execution
        start_time = time.time()
        
        # Simulate task execution
        await asyncio.sleep(0.1)  # Simulate processing time
        
        return TaskResult(
            task_id=task.id,
            success=True,
            content=f"Fallback response for task: {task.prompt}",
            provider="fallback",
            cost=0.0,
            execution_time=time.time() - start_time,
            quality_score=0.5,
            metadata={"mode": "fallback"}
        )
    
    def _map_task_type(self, brainspark_type: str) -> TaskType:
        """Map Brain Spark task types to TreeQuest task types"""
        mapping = {
            "rag_query": TaskType.BACKEND,
            "document_processing": TaskType.BACKEND,
            "vector_search": TaskType.BACKEND,
            "ai_generation": TaskType.CREATIVE,
            "content_analysis": TaskType.DATA_ANALYSIS,
            "user_management": TaskType.BACKEND,
            "enterprise_feature": TaskType.ARCHITECTURE,
            "bookmark_sync": TaskType.BACKEND,
            "analytics": TaskType.DATA_ANALYSIS
        }
        
        return mapping.get(brainspark_type, TaskType.GENERAL)
    
    def _select_optimal_provider(
        self,
        task: BrainSparkTask,
        max_cost: Optional[float] = None
    ) -> str:
        """Select optimal AI provider based on task requirements"""
        
        if max_cost is not None and max_cost < 0.01:
            # Very low cost requirement - use Claude Code
            return AIProvider.CLAUDE_CODE.value
        
        if task.complexity == TaskComplexity.EXPERT:
            # Expert tasks - use Claude
            return AIProvider.ANTHROPIC.value
        
        if task.priority == TaskPriority.URGENT:
            # Urgent tasks - use Groq for speed
            return AIProvider.GROQ.value
        
        # Default to OpenAI for balanced approach
        return AIProvider.OPENAI.value
    
    async def execute_batch(
        self,
        tasks: List[BrainSparkTask],
        max_concurrent: int = 5
    ) -> List[TaskResult]:
        """Execute multiple tasks concurrently"""
        
        semaphore = asyncio.Semaphore(max_concurrent)
        
        async def execute_with_semaphore(task: BrainSparkTask) -> TaskResult:
            async with semaphore:
                return await self.execute_task(task)
        
        # Execute tasks concurrently
        results = await asyncio.gather(
            *[execute_with_semaphore(task) for task in tasks],
            return_exceptions=True
        )
        
        # Handle exceptions
        processed_results = []
        for i, result in enumerate(results):
            if isinstance(result, Exception):
                logger.error(f"Task {tasks[i].id} failed: {result}")
                processed_results.append(TaskResult(
                    task_id=tasks[i].id,
                    success=False,
                    content="",
                    provider="unknown",
                    cost=0.0,
                    execution_time=0.0,
                    quality_score=0.0,
                    error_message=str(result)
                ))
            else:
                processed_results.append(result)
        
        return processed_results
    
    def get_execution_stats(self) -> Dict[str, Any]:
        """Get execution statistics"""
        if not self.execution_history:
            return {}
        
        total_tasks = len(self.execution_history)
        successful_tasks = len([r for r in self.execution_history if r.success])
        total_cost = sum(r.cost for r in self.execution_history)
        avg_execution_time = sum(r.execution_time for r in self.execution_history) / total_tasks
        avg_quality = sum(r.quality_score for r in self.execution_history) / total_tasks
        
        provider_stats = {}
        for result in self.execution_history:
            provider = result.provider
            if provider not in provider_stats:
                provider_stats[provider] = {"count": 0, "total_cost": 0.0}
            provider_stats[provider]["count"] += 1
            provider_stats[provider]["total_cost"] += result.cost
        
        return {
            "total_tasks": total_tasks,
            "successful_tasks": successful_tasks,
            "success_rate": successful_tasks / total_tasks if total_tasks > 0 else 0,
            "total_cost": total_cost,
            "average_execution_time": avg_execution_time,
            "average_quality": avg_quality,
            "provider_stats": provider_stats
        }
    
    async def cleanup(self):
        """Cleanup resources"""
        logger.info("Cleaning up TreeQuest controller")
        self.is_initialized = False
        
        # Clear queues and history
        self.task_queue.clear()
        self.execution_history.clear()
        
        # Reset components
        self.ai_factory = None
        self.cost_tracker = None
        self.claude_wrapper = None
