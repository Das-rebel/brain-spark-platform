#!/usr/bin/env python3
"""
TreeQuest Task-Specific LLM Routing System
Intelligently routes different task types to optimal AI models for faster completion
"""

import asyncio
import json
import time
import subprocess
import os
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass
from enum import Enum
import sys

# Add TreeQuest paths
current_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(current_dir)

class TaskCategory(Enum):
    """Task categories for intelligent routing"""
    # UI/Design Tasks
    FIGMA_COMPLIANCE = "figma_compliance"      # Pixel-perfect UI matching
    SCREEN_DESIGN = "screen_design"            # Screen layout and components
    COMPONENT_CREATION = "component_creation"  # UI components and widgets
    
    # Development Tasks
    ANDROID_DEVELOPMENT = "android_development" # Kotlin/Compose development
    WEB_DEVELOPMENT = "web_development"        # React/TypeScript development
    BACKEND_INTEGRATION = "backend_integration" # API and database work
    
    # Testing & Quality
    TESTING = "testing"                        # Unit, integration, E2E tests
    DEBUGGING = "debugging"                    # Bug fixes and error resolution
    PERFORMANCE_OPTIMIZATION = "performance"   # Speed and efficiency improvements
    
    # AI & Features
    AI_INTEGRATION = "ai_integration"          # AI features and ML models
    FEATURE_IMPLEMENTATION = "feature_impl"    # New functionality development
    
    # Architecture & Planning
    SYSTEM_ARCHITECTURE = "architecture"       # System design and patterns
    TASK_PLANNING = "task_planning"            # Task breakdown and planning

class AIModel(Enum):
    """Available AI models for different task types"""
    CLAUDE_3_5_SONNET = "claude-3-5-sonnet-20241022"      # Best for reasoning and planning
    CLAUDE_3_5_HAIKU = "claude-3-5-haiku-20241022"        # Fast for simple tasks
    GPT_4O = "gpt-4o"                                      # Good balance for development
    GPT_4O_MINI = "gpt-4o-mini"                            # Fast and cost-effective
    PERPLEXITY_SONAR = "sonar-reasoning"                    # Research and analysis
    GEMINI_PRO = "gemini-1.5-pro"                          # Creative and content tasks

@dataclass
class TaskRoutingConfig:
    """Configuration for task-specific routing"""
    task_category: TaskCategory
    preferred_model: AIModel
    fallback_models: List[AIModel]
    max_tokens: int
    temperature: float
    quality_threshold: float
    speed_requirement: str
    description: str

class TreeQuestTaskRouter:
    """Intelligent task router for optimal AI model selection"""
    
    def __init__(self):
        self.routing_configs = self._initialize_routing_configs()
        self.model_performance = self._initialize_model_performance()
        self.task_queue = []
        self.active_tasks = {}
        self.completed_tasks = []
        
    def _initialize_routing_configs(self) -> Dict[TaskCategory, TaskRoutingConfig]:
        """Initialize routing configurations for different task types"""
        return {
            TaskCategory.FIGMA_COMPLIANCE: TaskRoutingConfig(
                task_category=TaskCategory.FIGMA_COMPLIANCE,
                preferred_model=AIModel.CLAUDE_3_5_SONNET,
                fallback_models=[AIModel.GPT_4O, AIModel.CLAUDE_3_5_HAIKU],
                max_tokens=8000,
                temperature=0.1,  # Low temperature for precise UI matching
                quality_threshold=0.95,  # High quality for pixel-perfect compliance
                speed_requirement="quality",  # Prioritize quality over speed
                description="UI/UX tasks requiring exact Figma compliance"
            ),
            
            TaskCategory.SCREEN_DESIGN: TaskRoutingConfig(
                task_category=TaskCategory.SCREEN_DESIGN,
                preferred_model=AIModel.CLAUDE_3_5_SONNET,
                fallback_models=[AIModel.GPT_4O, AIModel.GEMINI_PRO],
                max_tokens=12000,
                temperature=0.2,
                quality_threshold=0.9,
                speed_requirement="normal",
                description="Screen layout and component design tasks"
            ),
            
            TaskCategory.ANDROID_DEVELOPMENT: TaskRoutingConfig(
                task_category=TaskCategory.ANDROID_DEVELOPMENT,
                preferred_model=AIModel.CLAUDE_3_5_SONNET,
                fallback_models=[AIModel.GPT_4O, AIModel.CLAUDE_3_5_HAIKU],
                max_tokens=10000,
                temperature=0.1,
                quality_threshold=0.9,
                speed_requirement="normal",
                description="Kotlin and Jetpack Compose development"
            ),
            
            TaskCategory.WEB_DEVELOPMENT: TaskRoutingConfig(
                task_category=TaskCategory.WEB_DEVELOPMENT,
                preferred_model=AIModel.GPT_4O,
                fallback_models=[AIModel.CLAUDE_3_5_SONNET, AIModel.CLAUDE_3_5_HAIKU],
                max_tokens=8000,
                temperature=0.2,
                quality_threshold=0.85,
                speed_requirement="normal",
                description="React, TypeScript, and web development"
            ),
            
            TaskCategory.TESTING: TaskRoutingConfig(
                task_category=TaskCategory.TESTING,
                preferred_model=AIModel.CLAUDE_3_5_HAIKU,
                fallback_models=[AIModel.GPT_4O_MINI, AIModel.CLAUDE_3_5_SONNET],
                max_tokens=6000,
                temperature=0.1,
                quality_threshold=0.9,
                speed_requirement="fast",  # Testing should be fast
                description="Test creation and execution"
            ),
            
            TaskCategory.DEBUGGING: TaskRoutingConfig(
                task_category=TaskCategory.DEBUGGING,
                preferred_model=AIModel.CLAUDE_3_5_SONNET,
                fallback_models=[AIModel.GPT_4O, AIModel.CLAUDE_3_5_HAIKU],
                max_tokens=8000,
                temperature=0.0,  # Zero temperature for precise debugging
                quality_threshold=0.95,
                speed_requirement="urgent",  # Debugging is urgent
                description="Bug fixing and error resolution"
            ),
            
            TaskCategory.AI_INTEGRATION: TaskRoutingConfig(
                task_category=TaskCategory.AI_INTEGRATION,
                preferred_model=AIModel.PERPLEXITY_SONAR,
                fallback_models=[AIModel.CLAUDE_3_5_SONNET, AIModel.GPT_4O],
                max_tokens=15000,
                temperature=0.3,
                quality_threshold=0.9,
                speed_requirement="normal",
                description="AI features and machine learning integration"
            ),
            
            TaskCategory.TASK_PLANNING: TaskRoutingConfig(
                task_category=TaskCategory.TASK_PLANNING,
                preferred_model=AIModel.CLAUDE_3_5_SONNET,
                fallback_models=[AIModel.GPT_4O, AIModel.CLAUDE_3_5_HAIKU],
                max_tokens=10000,
                temperature=0.2,
                quality_threshold=0.9,
                speed_requirement="normal",
                description="Task breakdown and project planning"
            )
        }
    
    def _initialize_model_performance(self) -> Dict[AIModel, Dict[str, Any]]:
        """Initialize performance tracking for each model"""
        return {
            model: {
                "success_rate": 0.9,
                "avg_response_time": 5.0,
                "cost_per_token": 0.001,
                "quality_score": 0.85,
                "specializations": []
            } for model in AIModel
        }
    
    def classify_task(self, task_description: str, task_title: str) -> TaskCategory:
        """Classify a task based on its description and title"""
        description_lower = (task_description + " " + task_title).lower()
        
        # Figma and UI tasks
        if any(keyword in description_lower for keyword in ["figma", "ui", "design", "pixel", "glassmorphism", "background+blur"]):
            return TaskCategory.FIGMA_COMPLIANCE
        
        # Screen design tasks
        if any(keyword in description_lower for keyword in ["screen", "layout", "component", "dashboard"]):
            return TaskCategory.SCREEN_DESIGN
        
        # Android development
        if any(keyword in description_lower for keyword in ["android", "kotlin", "compose", "jetpack"]):
            return TaskCategory.ANDROID_DEVELOPMENT
        
        # Web development
        if any(keyword in description_lower for keyword in ["web", "react", "typescript", "npm", "build"]):
            return TaskCategory.WEB_DEVELOPMENT
        
        # Testing tasks
        if any(keyword in description_lower for keyword in ["test", "testing", "jest", "cypress", "unit", "integration"]):
            return TaskCategory.TESTING
        
        # Debugging tasks
        if any(keyword in description_lower for keyword in ["fix", "bug", "error", "debug", "issue", "problem"]):
            return TaskCategory.DEBUGGING
        
        # AI integration
        if any(keyword in description_lower for keyword in ["ai", "machine learning", "ml", "intelligence", "smart"]):
            return TaskCategory.AI_INTEGRATION
        
        # Task planning
        if any(keyword in description_lower for keyword in ["plan", "planning", "breakdown", "subtask", "organize"]):
            return TaskCategory.TASK_PLANNING
        
        # Default to general development
        return TaskCategory.WEB_DEVELOPMENT
    
    def get_optimal_model(self, task_category: TaskCategory, priority: str = "normal") -> AIModel:
        """Get the optimal AI model for a given task category and priority"""
        config = self.routing_configs.get(task_category)
        if not config:
            return AIModel.CLAUDE_3_5_SONNET  # Default fallback
        
        # Adjust model selection based on priority
        if priority == "urgent":
            # Prefer faster models for urgent tasks
            if task_category in [TaskCategory.DEBUGGING, TaskCategory.TESTING]:
                return AIModel.CLAUDE_3_5_HAIKU
            elif task_category == TaskCategory.WEB_DEVELOPMENT:
                return AIModel.GPT_4O_MINI
        
        # Return preferred model for the category
        return config.preferred_model
    
    def create_task_prompt(self, task: Dict[str, Any], task_category: TaskCategory) -> str:
        """Create an optimized prompt for the specific task category"""
        config = self.routing_configs.get(task_category)
        
        base_prompt = f"""
Task: {task.get('title', 'Unknown Task')}
Description: {task.get('description', 'No description')}
Details: {task.get('details', 'No details')}
Priority: {task.get('priority', 'medium')}
Status: {task.get('status', 'pending')}

"""
        
        # Add category-specific instructions
        if task_category == TaskCategory.FIGMA_COMPLIANCE:
            base_prompt += """
SPECIFIC INSTRUCTIONS FOR FIGMA COMPLIANCE:
- Use exact pixel measurements from Figma designs
- Implement Background+Blur rectangles with precise positioning
- Apply exact color gradients and glassmorphism effects
- Ensure platform icons match Figma specifications
- Use BrainSparkDesign system components exclusively
- Focus on pixel-perfect matching, not approximation
"""
        elif task_category == TaskCategory.ANDROID_DEVELOPMENT:
            base_prompt += """
SPECIFIC INSTRUCTIONS FOR ANDROID DEVELOPMENT:
- Use Kotlin and Jetpack Compose best practices
- Implement proper Compose layout constraints
- Use BrainSparkDesign system for styling
- Ensure proper state management and lifecycle handling
- Follow Material 3 design principles
- Optimize for performance and memory usage
"""
        elif task_category == TaskCategory.WEB_DEVELOPMENT:
            base_prompt += """
SPECIFIC INSTRUCTIONS FOR WEB DEVELOPMENT:
- Use React 18+ and TypeScript best practices
- Implement responsive design with Tailwind CSS
- Use shadcn/ui components when appropriate
- Ensure proper error handling and loading states
- Optimize bundle size and performance
- Follow accessibility guidelines
"""
        elif task_category == TaskCategory.DEBUGGING:
            base_prompt += """
SPECIFIC INSTRUCTIONS FOR DEBUGGING:
- Analyze error messages and stack traces carefully
- Identify root cause, not just symptoms
- Provide specific code fixes with explanations
- Consider multiple approaches to problem resolution
- Test fixes before suggesting them
- Document the debugging process
"""
        
        base_prompt += f"""
Please provide a comprehensive solution for this task. Focus on:
1. Immediate implementation steps
2. Code examples and solutions
3. Testing and validation approach
4. Any potential issues or considerations

Quality threshold: {config.quality_threshold if config else 0.9}
Speed requirement: {config.speed_requirement if config else 'normal'}
"""
        
        return base_prompt
    
    async def execute_task_with_optimal_model(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """Execute a task using the optimal AI model for its category"""
        task_category = self.classify_task(
            task.get('description', ''), 
            task.get('title', '')
        )
        
        optimal_model = self.get_optimal_model(task_category, task.get('priority', 'normal'))
        optimized_prompt = self.create_task_prompt(task, task_category)
        
        print(f"🎯 Routing task '{task.get('title', 'Unknown')}' to {optimal_model.value}")
        print(f"📋 Category: {task_category.value}")
        print(f"🤖 Model: {optimal_model.value}")
        
        # Simulate AI execution (replace with actual AI calls)
        result = await self._simulate_ai_execution(optimal_model, optimized_prompt, task_category)
        
        return {
            "task_id": task.get('id'),
            "category": task_category.value,
            "model_used": optimal_model.value,
            "result": result,
            "execution_time": time.time(),
            "success": True
        }
    
    async def _simulate_ai_execution(self, model: AIModel, prompt: str, category: TaskCategory) -> str:
        """Simulate AI execution (replace with actual AI integration)"""
        await asyncio.sleep(1)  # Simulate processing time
        
        if category == TaskCategory.FIGMA_COMPLIANCE:
            return f"✅ {model.value} completed Figma compliance task with pixel-perfect accuracy"
        elif category == TaskCategory.ANDROID_DEVELOPMENT:
            return f"✅ {model.value} completed Android development task with best practices"
        elif category == TaskCategory.WEB_DEVELOPMENT:
            return f"✅ {model.value} completed web development task with TypeScript compliance"
        elif category == TaskCategory.DEBUGGING:
            return f"✅ {model.value} completed debugging task with root cause analysis"
        else:
            return f"✅ {model.value} completed {category.value} task successfully"
    
    async def process_task_queue(self, tasks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Process multiple tasks using optimal routing"""
        print(f"🚀 Processing {len(tasks)} tasks with TreeQuest routing...")
        
        results = []
        for task in tasks:
            try:
                result = await self.execute_task_with_optimal_model(task)
                results.append(result)
                
                # Update task status in Taskmaster
                await self._update_taskmaster_status(task.get('id'), 'in-progress')
                
            except Exception as e:
                print(f"❌ Error processing task {task.get('id')}: {e}")
                results.append({
                    "task_id": task.get('id'),
                    "error": str(e),
                    "success": False
                })
        
        return results
    
    async def _update_taskmaster_status(self, task_id: str, status: str):
        """Update task status in Taskmaster"""
        try:
            cmd = f"task-master set-status --id={task_id} --status={status}"
            subprocess.run(cmd, shell=True, check=True)
            print(f"📝 Updated task {task_id} status to {status}")
        except subprocess.CalledProcessError as e:
            print(f"⚠️ Failed to update task {task_id} status: {e}")

class TaskExecutionOrchestrator:
    """Orchestrates the execution of multiple tasks using TreeQuest routing"""
    
    def __init__(self):
        self.router = TreeQuestTaskRouter()
        self.execution_stats = {
            "total_tasks": 0,
            "completed_tasks": 0,
            "failed_tasks": 0,
            "avg_execution_time": 0.0
        }
    
    async def execute_all_pending_tasks(self, tag: str = "figma-enhancement"):
        """Execute all pending tasks using intelligent routing"""
        print(f"🎯 Executing all pending tasks from tag: {tag}")
        
        # Get pending tasks from Taskmaster
        tasks = await self._get_pending_tasks(tag)
        
        if not tasks:
            print("✅ No pending tasks found!")
            return
        
        print(f"📋 Found {len(tasks)} pending tasks")
        
        # Process tasks with optimal routing
        results = await self.router.process_task_queue(tasks)
        
        # Update execution statistics
        self._update_execution_stats(results)
        
        # Generate execution report
        self._generate_execution_report(results)
        
        return results
    
    async def _get_pending_tasks(self, tag: str) -> List[Dict[str, Any]]:
        """Get pending tasks from Taskmaster"""
        try:
            # This would integrate with Taskmaster to get actual tasks
            # For now, return sample tasks
            return [
                {
                    "id": "2",
                    "title": "Fix Web Platform Build Issues",
                    "description": "Resolve npm run build errors, fix TypeScript compilation issues",
                    "details": "Fix build errors, TypeScript issues, bundle optimization, responsive design validation",
                    "priority": "high",
                    "status": "pending"
                },
                {
                    "id": "10",
                    "title": "Continue Android Screen Redesigns",
                    "description": "Continue Android screen redesigns using Figma design elements",
                    "details": "Redesign remaining screens to use Background+Blur rectangles, proper glassmorphism, platform icons",
                    "priority": "high",
                    "status": "pending"
                }
            ]
        except Exception as e:
            print(f"❌ Error getting tasks: {e}")
            return []
    
    def _update_execution_stats(self, results: List[Dict[str, Any]]):
        """Update execution statistics"""
        self.execution_stats["total_tasks"] = len(results)
        self.execution_stats["completed_tasks"] = len([r for r in results if r.get("success", False)])
        self.execution_stats["failed_tasks"] = len([r for r in results if not r.get("success", False)])
        
        # Calculate average execution time
        execution_times = [r.get("execution_time", 0) for r in results if r.get("success", False)]
        if execution_times:
            self.execution_stats["avg_execution_time"] = sum(execution_times) / len(execution_times)
    
    def _generate_execution_report(self, results: List[Dict[str, Any]]):
        """Generate execution report"""
        print("\n" + "="*60)
        print("📊 TREEQUEST TASK EXECUTION REPORT")
        print("="*60)
        
        print(f"Total Tasks: {self.execution_stats['total_tasks']}")
        print(f"Completed: {self.execution_stats['completed_tasks']}")
        print(f"Failed: {self.execution_stats['failed_tasks']}")
        print(f"Success Rate: {(self.execution_stats['completed_tasks']/self.execution_stats['total_tasks']*100):.1f}%")
        print(f"Avg Execution Time: {self.execution_stats['avg_execution_time']:.2f}s")
        
        print("\n📋 Task Results:")
        for result in results:
            status = "✅" if result.get("success", False) else "❌"
            print(f"{status} Task {result.get('task_id')}: {result.get('result', 'Error')}")
        
        print("="*60)

async def main():
    """Main execution function"""
    print("🚀 TreeQuest Task-Specific LLM Routing System")
    print("="*50)
    
    orchestrator = TaskExecutionOrchestrator()
    
    # Execute all pending tasks
    results = await orchestrator.execute_all_pending_tasks()
    
    print(f"\n🎉 Execution completed! Processed {len(results)} tasks.")

if __name__ == "__main__":
    asyncio.run(main())
