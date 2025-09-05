#!/usr/bin/env python3
"""
TreeQuest Real-Time Task Executor
Provides continuous monitoring and execution of Taskmaster tasks using specialized agents
"""

import asyncio
import json
import time
import subprocess
import os
import signal
import sys
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
from datetime import datetime, timedelta
import threading
import queue

# Import specialized agents
from treequest_specialized_agents import (
    TaskExecutionOrchestrator, 
    AgentType, 
    FigmaComplianceAgent, 
    AndroidDevelopmentAgent, 
    WebDevelopmentAgent
)

@dataclass
class ExecutionMetrics:
    """Real-time execution metrics"""
    start_time: datetime
    tasks_processed: int
    tasks_completed: int
    tasks_failed: int
    avg_execution_time: float
    success_rate: float
    active_agents: int
    queue_size: int

class RealTimeTaskExecutor:
    """Real-time task executor with continuous monitoring"""
    
    def __init__(self):
        self.orchestrator = TaskExecutionOrchestrator()
        self.execution_queue = queue.Queue()
        self.active_tasks = {}
        self.completed_tasks = []
        self.failed_tasks = []
        self.metrics = ExecutionMetrics(
            start_time=datetime.now(),
            tasks_processed=0,
            tasks_completed=0,
            tasks_failed=0,
            avg_execution_time=0.0,
            success_rate=0.0,
            active_agents=0,
            queue_size=0
        )
        self.running = False
        self.monitoring_thread = None
        self.execution_thread = None
        
    async def start_real_time_execution(self, tag: str = "figma-enhancement", interval: int = 30):
        """Start real-time task execution with continuous monitoring"""
        print(f"🚀 Starting TreeQuest Real-Time Task Executor")
        print(f"📋 Monitoring tag: {tag}")
        print(f"⏱️  Check interval: {interval} seconds")
        print("="*60)
        
        self.running = True
        
        # Start monitoring thread
        self.monitoring_thread = threading.Thread(
            target=self._monitor_taskmaster_tasks,
            args=(tag, interval),
            daemon=True
        )
        self.monitoring_thread.start()
        
        # Start execution thread
        self.execution_thread = threading.Thread(
            target=self._execute_tasks_continuously,
            daemon=True
        )
        self.execution_thread.start()
        
        # Start real-time metrics display
        await self._display_real_time_metrics()
    
    def _monitor_taskmaster_tasks(self, tag: str, interval: int):
        """Monitor Taskmaster for new pending tasks"""
        while self.running:
            try:
                # Get pending tasks from Taskmaster
                pending_tasks = self._get_pending_tasks_from_taskmaster(tag)
                
                # Add new tasks to execution queue
                for task in pending_tasks:
                    if task.get('id') not in self.active_tasks and task.get('id') not in [t.get('id') for t in self.completed_tasks]:
                        self.execution_queue.put(task)
                        print(f"📥 Added task {task.get('id')} to execution queue")
                
                # Update queue size metric
                self.metrics.queue_size = self.execution_queue.qsize()
                
                time.sleep(interval)
                
            except Exception as e:
                print(f"❌ Error in monitoring thread: {e}")
                time.sleep(interval)
    
    def _execute_tasks_continuously(self):
        """Continuously execute tasks from the queue"""
        while self.running:
            try:
                # Get task from queue (non-blocking)
                try:
                    task = self.execution_queue.get_nowait()
                except queue.Empty:
                    time.sleep(1)
                    continue
                
                # Mark task as active
                self.active_tasks[task.get('id')] = {
                    'task': task,
                    'start_time': datetime.now(),
                    'status': 'executing'
                }
                
                # Execute task with specialized agent
                asyncio.run(self._execute_single_task(task))
                
            except Exception as e:
                print(f"❌ Error in execution thread: {e}")
                time.sleep(1)
    
    async def _execute_single_task(self, task: Dict[str, Any]):
        """Execute a single task with specialized agent"""
        task_id = task.get('id')
        print(f"🎯 Executing task {task_id}: {task.get('title', 'Unknown')}")
        
        try:
            # Execute with specialized agent
            result = await self.orchestrator.execute_task_with_specialized_agent(task)
            
            if result.get('success', False):
                # Mark as completed
                self.completed_tasks.append(result)
                self.metrics.tasks_completed += 1
                
                # Update task status in Taskmaster
                await self._update_taskmaster_status(task_id, 'done')
                
                print(f"✅ Task {task_id} completed successfully")
            else:
                # Mark as failed
                self.failed_tasks.append(result)
                self.metrics.tasks_failed += 1
                
                # Update task status in Taskmaster
                await self._update_taskmaster_status(task_id, 'blocked')
                
                print(f"❌ Task {task_id} failed")
            
            # Remove from active tasks
            if task_id in self.active_tasks:
                execution_time = (datetime.now() - self.active_tasks[task_id]['start_time']).total_seconds()
                del self.active_tasks[task_id]
                
                # Update metrics
                self.metrics.tasks_processed += 1
                self._update_execution_metrics(execution_time)
            
        except Exception as e:
            print(f"❌ Error executing task {task_id}: {e}")
            self.failed_tasks.append({
                "task_id": task_id,
                "error": str(e),
                "success": False
            })
            self.metrics.tasks_failed += 1
            
            # Remove from active tasks
            if task_id in self.active_tasks:
                del self.active_tasks[task_id]
    
    def _get_pending_tasks_from_taskmaster(self, tag: str) -> List[Dict[str, Any]]:
        """Get pending tasks from Taskmaster CLI"""
        try:
            # Use task-master CLI to get pending tasks
            cmd = f"task-master list --tag={tag} --status=pending"
            result = subprocess.run(cmd, shell=True, capture_output=True, text=True, check=True)
            
            # Parse the output to extract task information
            # This is a simplified parser - in production, you'd want more robust parsing
            lines = result.stdout.split('\n')
            tasks = []
            
            for line in lines:
                if '│' in line and '│' in line:
                    parts = [part.strip() for part in line.split('│')]
                    if len(parts) >= 4 and parts[1].strip().isdigit():
                        task_id = parts[1].strip()
                        title = parts[2].strip()
                        status = parts[3].strip()
                        
                        if status == 'pending':
                            tasks.append({
                                'id': task_id,
                                'title': title,
                                'status': status,
                                'description': f'Task {task_id}: {title}',
                                'details': f'Executing {title}',
                                'priority': 'high'
                            })
            
            return tasks
            
        except subprocess.CalledProcessError as e:
            print(f"⚠️ Failed to get tasks from Taskmaster: {e}")
            return []
        except Exception as e:
            print(f"❌ Error parsing Taskmaster output: {e}")
            return []
    
    async def _update_taskmaster_status(self, task_id: str, status: str):
        """Update task status in Taskmaster"""
        try:
            cmd = f"task-master set-status --id={task_id} --status={status}"
            subprocess.run(cmd, shell=True, check=True)
            print(f"📝 Updated task {task_id} status to {status}")
        except subprocess.CalledProcessError as e:
            print(f"⚠️ Failed to update task {task_id} status: {e}")
    
    def _update_execution_metrics(self, execution_time: float):
        """Update execution metrics"""
        # Update average execution time
        if self.metrics.tasks_processed > 0:
            total_time = self.metrics.avg_execution_time * (self.metrics.tasks_processed - 1) + execution_time
            self.metrics.avg_execution_time = total_time / self.metrics.tasks_processed
        
        # Update success rate
        if self.metrics.tasks_processed > 0:
            self.metrics.success_rate = (self.metrics.tasks_completed / self.metrics.tasks_processed) * 100
        
        # Update active agents
        self.metrics.active_agents = len(self.active_tasks)
    
    async def _display_real_time_metrics(self):
        """Display real-time execution metrics"""
        while self.running:
            # Clear screen (works on most terminals)
            os.system('clear' if os.name == 'posix' else 'cls')
            
            # Display header
            print("🚀 TreeQuest Real-Time Task Executor")
            print("="*60)
            
            # Display current time and uptime
            current_time = datetime.now()
            uptime = current_time - self.metrics.start_time
            print(f"🕐 Current Time: {current_time.strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"⏱️  Uptime: {str(uptime).split('.')[0]}")
            print()
            
            # Display execution metrics
            print("📊 EXECUTION METRICS")
            print("-" * 30)
            print(f"Tasks Processed: {self.metrics.tasks_processed}")
            print(f"Tasks Completed: {self.metrics.tasks_completed}")
            print(f"Tasks Failed: {self.metrics.tasks_failed}")
            print(f"Success Rate: {self.metrics.success_rate:.1f}%")
            print(f"Avg Execution Time: {self.metrics.avg_execution_time:.2f}s")
            print(f"Queue Size: {self.metrics.queue_size}")
            print(f"Active Agents: {self.metrics.active_agents}")
            print()
            
            # Display active tasks
            if self.active_tasks:
                print("🔄 ACTIVE TASKS")
                print("-" * 30)
                for task_id, task_info in self.active_tasks.items():
                    task = task_info['task']
                    start_time = task_info['start_time']
                    duration = (current_time - start_time).total_seconds()
                    print(f"Task {task_id}: {task.get('title', 'Unknown')} ({duration:.1f}s)")
                print()
            
            # Display recent completed tasks
            if self.completed_tasks:
                print("✅ RECENTLY COMPLETED")
                print("-" * 30)
                recent_completed = self.completed_tasks[-5:]  # Show last 5
                for result in recent_completed:
                    task_id = result.get('task_id', 'Unknown')
                    agent = result.get('agent', 'Unknown')
                    model = result.get('model', 'Unknown')
                    print(f"Task {task_id}: {agent} using {model}")
                print()
            
            # Display recent failed tasks
            if self.failed_tasks:
                print("❌ RECENTLY FAILED")
                print("-" * 30)
                recent_failed = self.failed_tasks[-3:]  # Show last 3
                for result in recent_failed:
                    task_id = result.get('task_id', 'Unknown')
                    error = result.get('error', 'Unknown error')
                    print(f"Task {task_id}: {error[:50]}...")
                print()
            
            # Display agent performance
            if hasattr(self.orchestrator, 'execution_stats') and self.orchestrator.execution_stats.get('agent_performance'):
                print("🤖 AGENT PERFORMANCE")
                print("-" * 30)
                for agent, stats in self.orchestrator.execution_stats['agent_performance'].items():
                    if stats['total'] > 0:
                        success_rate = (stats['success'] / stats['total'] * 100)
                        print(f"{agent}: {stats['success']}/{stats['total']} ({success_rate:.1f}%)")
                print()
            
            # Display controls
            print("🎮 CONTROLS")
            print("-" * 30)
            print("Press Ctrl+C to stop execution")
            print("Press Enter to refresh metrics")
            print("="*60)
            
            # Wait for refresh or stop
            try:
                # Non-blocking input check
                await asyncio.wait_for(self._check_for_input(), timeout=5.0)
            except asyncio.TimeoutError:
                pass
    
    async def _check_for_input(self):
        """Check for user input (non-blocking)"""
        # This is a simplified input check
        # In production, you'd want a more sophisticated input handling system
        pass
    
    def stop_execution(self):
        """Stop real-time execution"""
        print("\n🛑 Stopping TreeQuest Real-Time Task Executor...")
        self.running = False
        
        # Wait for threads to finish
        if self.monitoring_thread and self.monitoring_thread.is_alive():
            self.monitoring_thread.join(timeout=5)
        
        if self.execution_thread and self.execution_thread.is_alive():
            self.execution_thread.join(timeout=5)
        
        # Final metrics display
        self._display_final_metrics()
        
        print("✅ TreeQuest Real-Time Task Executor stopped.")
    
    def _display_final_metrics(self):
        """Display final execution metrics"""
        print("\n" + "="*60)
        print("📊 FINAL EXECUTION METRICS")
        print("="*60)
        
        total_time = datetime.now() - self.metrics.start_time
        
        print(f"Total Execution Time: {str(total_time).split('.')[0]}")
        print(f"Tasks Processed: {self.metrics.tasks_processed}")
        print(f"Tasks Completed: {self.metrics.tasks_completed}")
        print(f"Tasks Failed: {self.metrics.tasks_failed}")
        print(f"Final Success Rate: {self.metrics.success_rate:.1f}%")
        print(f"Average Execution Time: {self.metrics.avg_execution_time:.2f}s")
        print(f"Peak Queue Size: {self.metrics.queue_size}")
        
        print("\n🎯 RECOMMENDATIONS:")
        if self.metrics.success_rate < 80:
            print("- Investigate failed tasks for common patterns")
            print("- Review agent configurations and model selections")
            print("- Check Taskmaster integration and task parsing")
        
        if self.metrics.avg_execution_time > 30:
            print("- Consider optimizing agent execution strategies")
            print("- Review model selection for faster execution")
            print("- Implement task batching for efficiency")
        
        if self.metrics.queue_size > 10:
            print("- Increase execution thread count")
            print("- Optimize task processing pipeline")
            print("- Review task complexity and breakdown")
        
        print("="*60)

def signal_handler(signum, frame):
    """Handle interrupt signals"""
    print(f"\n🛑 Received signal {signum}, stopping execution...")
    if hasattr(signal_handler, 'executor'):
        signal_handler.executor.stop_execution()
    sys.exit(0)

async def main():
    """Main execution function"""
    print("🚀 TreeQuest Real-Time Task Executor")
    print("="*50)
    
    # Create executor
    executor = RealTimeTaskExecutor()
    
    # Set up signal handling
    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)
    signal_handler.executor = executor
    
    try:
        # Start real-time execution
        await executor.start_real_time_execution(tag="figma-enhancement", interval=30)
        
        # Keep main thread alive
        while executor.running:
            await asyncio.sleep(1)
            
    except KeyboardInterrupt:
        print("\n🛑 Keyboard interrupt received...")
    except Exception as e:
        print(f"❌ Error in main execution: {e}")
    finally:
        executor.stop_execution()

if __name__ == "__main__":
    asyncio.run(main())
