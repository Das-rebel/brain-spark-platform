#!/usr/bin/env python3
"""
🚀 TreeQuest Parallel Task Executor
====================================

Executes multiple tasks in parallel using specialized AI agents
for maximum efficiency and task completion speed.
"""

import asyncio
import json
import os
import time
from typing import Dict, List, Any
from treequest_specialized_agents import (
    FigmaComplianceAgent,
    AndroidDevelopmentAgent,
    WebDevelopmentAgent
)

class TreeQuestParallelExecutor:
    """Parallel task executor using TreeQuest specialized agents"""
    
    def __init__(self):
        self.figma_agent = FigmaComplianceAgent()
        self.android_agent = AndroidDevelopmentAgent()
        self.web_agent = WebDevelopmentAgent()
        
        print("🚀 TreeQuest Parallel Executor Initialized")
        print("🤖 Specialized Agents Ready:")
        print("   🎨 FigmaComplianceAgent")
        print("   🤖 AndroidDevelopmentAgent") 
        print("   🌐 WebDevelopmentAgent")
    
    async def execute_task_with_agent(self, task: Dict[str, Any], agent_type: str) -> Dict[str, Any]:
        """Execute a single task with the appropriate agent"""
        task_id = task.get('id', 'unknown')
        title = task.get('title', 'No title')
        
        print(f"🎯 Executing Task #{task_id}: {title}")
        print(f"🤖 Using Agent: {agent_type}")
        
        try:
            if agent_type == "figma":
                result = await self.figma_agent.execute_figma_task(task)
            elif agent_type == "android":
                result = await self.android_agent.execute_android_task(task)
            elif agent_type == "web":
                result = await self.web_agent.execute_web_task(task)
            else:
                result = {"error": f"Unknown agent type: {agent_type}"}
            
            print(f"✅ Task #{task_id} completed successfully!")
            return result
            
        except Exception as e:
            print(f"❌ Error executing Task #{task_id}: {e}")
            return {"error": str(e), "task_id": task_id}
    
    def classify_task(self, task: Dict[str, Any]) -> str:
        """Classify task for optimal agent assignment"""
        title = task.get('title', '').lower()
        description = task.get('description', '').lower()
        
        # Figma compliance tasks
        if any(word in title + description for word in ["figma", "design", "ui", "ux", "pixel", "glassmorphism", "background+blur"]):
            return "figma"
        
        # Android development tasks
        if any(word in title + description for word in ["android", "kotlin", "compose", "screen", "navigation"]):
            return "android"
        
        # Web development tasks
        if any(word in title + description for word in ["web", "react", "typescript", "build", "npm"]):
            return "web"
        
        # Default to figma for UI-related tasks
        return "figma"
    
    async def execute_tasks_parallel(self, tasks: List[Dict[str, Any]], max_concurrent: int = 5):
        """Execute multiple tasks in parallel"""
        if not tasks:
            print("📋 No tasks to execute")
            return
        
        print(f"🚀 Starting parallel execution of {len(tasks)} tasks (max {max_concurrent} concurrent)")
        
        # Classify tasks by agent type
        tasks_by_agent = {"figma": [], "android": [], "web": []}
        for task in tasks:
            agent_type = self.classify_task(task)
            tasks_by_agent[agent_type].append(task)
        
        print(f"📊 Task Distribution:")
        print(f"   🎨 Figma tasks: {len(tasks_by_agent['figma'])}")
        print(f"   🤖 Android tasks: {len(tasks_by_agent['android'])}")
        print(f"   🌐 Web tasks: {len(tasks_by_agent['web'])}")
        
        # Execute tasks in parallel
        all_tasks = []
        
        # Add Figma tasks
        for task in tasks_by_agent['figma'][:max_concurrent//3]:
            all_tasks.append(self.execute_task_with_agent(task, "figma"))
        
        # Add Android tasks
        for task in tasks_by_agent['android'][:max_concurrent//3]:
            all_tasks.append(self.execute_task_with_agent(task, "android"))
        
        # Add Web tasks
        for task in tasks_by_agent['web'][:max_concurrent//3]:
            all_tasks.append(self.execute_task_with_agent(task, "web"))
        
        # Execute all tasks concurrently
        results = await asyncio.gather(*all_tasks, return_exceptions=True)
        
        # Process results
        successful = 0
        failed = 0
        
        for result in results:
            if isinstance(result, Exception):
                failed += 1
                print(f"❌ Task failed with exception: {result}")
            elif result.get("error"):
                failed += 1
                print(f"❌ Task failed: {result['error']}")
            else:
                successful += 1
        
        print(f"\n🎉 Parallel execution completed!")
        print(f"   ✅ Successful: {successful}")
        print(f"   ❌ Failed: {failed}")
        print(f"   📊 Success Rate: {successful / max(1, successful + failed) * 100:.1f}%")
        
        return results
    
    async def execute_all_pending_tasks(self):
        """Execute all pending tasks from Taskmaster"""
        # Read tasks from Taskmaster
        tasks_file = os.path.join('.taskmaster', 'tasks', 'tasks.json')
        
        if not os.path.exists(tasks_file):
            print(f"❌ Tasks file not found: {tasks_file}")
            return
        
        with open(tasks_file, 'r') as f:
            data = json.load(f)
        
        # Get pending tasks from figma-enhancement tag
        if 'figma-enhancement' in data:
            tasks = data['figma-enhancement'].get('tasks', [])
            pending_tasks = [task for task in tasks if task.get('status') == 'pending']
            
            print(f"📋 Found {len(pending_tasks)} pending tasks")
            
            if pending_tasks:
                # Execute tasks in batches for better performance
                batch_size = 10
                for i in range(0, len(pending_tasks), batch_size):
                    batch = pending_tasks[i:i + batch_size]
                    print(f"\n🔄 Processing batch {i//batch_size + 1} ({len(batch)} tasks)")
                    await self.execute_tasks_parallel(batch, max_concurrent=5)
                    
                    # Small delay between batches
                    if i + batch_size < len(pending_tasks):
                        print("⏳ Waiting 2 seconds before next batch...")
                        await asyncio.sleep(2)
            else:
                print("🎉 No pending tasks found!")
        else:
            print("❌ figma-enhancement tag not found in tasks.json")

async def main():
    """Main execution function"""
    executor = TreeQuestParallelExecutor()
    
    print("\n🚀 TreeQuest Parallel Execution Starting...")
    print("=" * 60)
    
    # Execute all pending tasks
    await executor.execute_all_pending_tasks()
    
    print("\n🎉 TreeQuest execution completed!")

if __name__ == "__main__":
    # Run the async main function
    asyncio.run(main())
