#!/usr/bin/env python3
"""
TreeQuest Multi-LLM Agent Orchestrator for Brain Spark Production Enhancement
Specialized agents for completing pending production tasks
"""

import asyncio
import json
import subprocess
import os
from typing import List, Dict, Any
from datetime import datetime
import sys

# Add project root to path
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')

class ProductionEnhancementOrchestrator:
    """Multi-LLM Agent Orchestrator for Brain Spark Production Enhancement"""

    def __init__(self):
        self.project_root = "/Users/Subho/CascadeProjects/brain-spark-platform"
        self.taskmaster_tag = "production-enhancement"

        # Define specialized agents for each task
        self.agent_assignments = {
            3: {  # Supabase Edge Functions API Layer
                "name": "api-specialist",
                "providers": ["cerebras", "openai", "anthropic"],
                "specialty": "TypeScript, Supabase Edge Functions, API Development",
                "track_name": "api_edge_functions"
            },
            6: {  # Authentication Security System
                "name": "security-specialist",
                "providers": ["anthropic", "openai", "cerebras"],
                "specialty": "Authentication, Security, JWT, Supabase Auth",
                "track_name": "auth_security"
            },
            7: {  # Real-time Data Subscriptions
                "name": "realtime-specialist",
                "providers": ["cerebras", "groq", "openai"],
                "specialty": "Real-time systems, WebSockets, Supabase Realtime",
                "track_name": "realtime_subscriptions"
            },
            8: {  # Room Database for Offline Support
                "name": "android-specialist",
                "providers": ["openai", "anthropic", "together"],
                "specialty": "Android, Room Database, Offline Support, Kotlin",
                "track_name": "room_offline_support"
            }
        }

        # Setup API keys
        self._setup_api_keys()

    def _setup_api_keys(self):
        """Setup and discover available API keys"""
        try:
            from api_keys_config import api_manager
            self.available_providers = api_manager.get_available_providers()
            api_manager.configure_environment()
            print(f"🔑 Discovered {len(self.available_providers)} API providers: {', '.join(self.available_providers)}")
        except ImportError:
            print("⚠️ API key manager not available, using basic setup")
            self.available_providers = ["openai", "anthropic", "cerebras"]  # fallback

    def _get_pending_tasks(self) -> List[Dict]:
        """Get pending tasks from Task Master"""
        try:
            result = subprocess.run([
                "mcp_task-master-ai_get_tasks",
                "--projectRoot", self.project_root,
                "--tag", self.taskmaster_tag
            ], capture_output=True, text=True, check=True)

            data = json.loads(result.stdout)["data"]
            return [task for task in data["tasks"] if task["status"] == "pending"]

        except Exception as e:
            print(f"❌ Failed to get tasks: {e}")
            return []

    def _create_agent_config(self, task_id: int, task: Dict) -> Dict[str, Any]:
        """Create specialized agent configuration for a task"""
        agent = self.agent_assignments.get(task_id, {})
        if not agent:
            return {}

        # Filter available providers based on agent preferences
        preferred_providers = [p for p in agent["providers"] if p in self.available_providers]
        if not preferred_providers:
            preferred_providers = self.available_providers[:3]  # fallback to top 3

        return {
            "agent_name": agent["name"],
            "specialty": agent["specialty"],
            "providers": preferred_providers,
            "track_name": agent["track_name"],
            "task_id": task_id,
            "task_title": task["title"],
            "task_description": task["description"],
            "priority": task.get("priority", "medium")
        }

    async def _launch_specialized_agent(self, agent_config: Dict[str, Any]):
        """Launch a specialized LLM agent for a specific task"""
        track_name = agent_config["track_name"]
        task_title = agent_config["task_title"]
        providers = agent_config["providers"]

        print(f"🚀 Launching {agent_config['agent_name']} for task: {task_title}")
        print(f"   Providers: {', '.join(providers)}")
        print(f"   Specialty: {agent_config['specialty']}")

        # Create environment with specific providers
        env = os.environ.copy()
        for provider in providers:
            env[f"{provider.upper()}_API_KEY"] = os.environ.get(f"{provider.upper()}_API_KEY", "")

        try:
            # Step 1: Create specialized track with agent configuration
            cmd1 = [
                "python3", "treequest_massive_gap_fix_router.py",
                "--track", track_name,
                "--tasks", f'"{task_title}"',
                "--num-subtasks", "8",
                "--force",
                "--providers", ",".join(providers)
            ]

            result1 = await asyncio.create_subprocess_exec(
                *cmd1, cwd=self.project_root, env=env,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )
            stdout1, stderr1 = await result1.communicate()

            if result1.returncode == 0:
                print(f"✅ Track created: {track_name}")
            else:
                print(f"❌ Track creation failed: {stderr1.decode()}")

            # Step 2: Execute the track with specialized agent
            cmd2 = [
                "python3", "treequest_task_executor.py",
                "--track", track_name,
                "--providers", ",".join(providers),
                "--iterations", "3"
            ]

            result2 = await asyncio.create_subprocess_exec(
                *cmd2, cwd=self.project_root, env=env,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )
            stdout2, stderr2 = await result2.communicate()

            if result2.returncode == 0:
                print(f"✅ Agent execution completed: {track_name}")
                print(f"   Output: {stdout2.decode()[:200]}...")
            else:
                print(f"❌ Agent execution failed: {stderr2.decode()}")

            # Step 3: Update Task Master with progress
            await self._update_task_progress(agent_config)

        except Exception as e:
            print(f"❌ Agent launch failed: {e}")

    async def _update_task_progress(self, agent_config: Dict[str, Any]):
        """Update Task Master with agent progress"""
        try:
            # Mark task as in progress
            subprocess.run([
                "mcp_task-master-ai_set_task_status",
                "--id", str(agent_config["task_id"]),
                "--status", "in-progress",
                "--projectRoot", self.project_root
            ], capture_output=True)

            print(f"📝 Updated task {agent_config['task_id']} status to in-progress")

        except Exception as e:
            print(f"❌ Failed to update task status: {e}")

    async def _validate_completion(self, agent_config: Dict[str, Any]) -> bool:
        """Validate if the task has been completed successfully"""
        track_name = agent_config["track_name"]

        # Check for completion indicators
        try:
            # Look for task completion files
            completion_files = [
                f"treequest/tasks/{track_name}_tasks.json",
                f"treequest/reports/{track_name}_report.json"
            ]

            for file_path in completion_files:
                full_path = os.path.join(self.project_root, file_path)
                if os.path.exists(full_path):
                    with open(full_path, 'r') as f:
                        data = json.load(f)
                        if data.get("status") == "completed":
                            return True

            # Check for code artifacts based on task type
            task_id = agent_config["task_id"]
            if task_id == 3:  # Edge Functions
                edge_functions_dir = os.path.join(self.project_root, "database/edge-functions")
                if os.path.exists(edge_functions_dir):
                    files = os.listdir(edge_functions_dir)
                    if len([f for f in files if f.endswith('.ts')]) >= 3:
                        return True

            elif task_id == 6:  # Authentication
                auth_files = [
                    "platforms/android/app/src/main/java/com/secondbrain/app/auth/EnhancedAuthService.kt",
                    "database/edge-functions/auth-api.ts"
                ]
                if all(os.path.exists(os.path.join(self.project_root, f)) for f in auth_files):
                    return True

            elif task_id == 7:  # Real-time
                realtime_files = [
                    "platforms/android/app/src/main/java/com/secondbrain/app/realtime/RealtimeManager.kt"
                ]
                if all(os.path.exists(os.path.join(self.project_root, f)) for f in realtime_files):
                    return True

            elif task_id == 8:  # Room Database
                room_files = [
                    "platforms/android/app/src/main/java/com/secondbrain/app/data/local/EnhancedBookmarkDao.kt",
                    "platforms/android/app/src/main/java/com/secondbrain/app/sync/OfflineSyncManager.kt"
                ]
                if all(os.path.exists(os.path.join(self.project_root, f)) for f in room_files):
                    return True

        except Exception as e:
            print(f"❌ Validation error: {e}")

        return False

    async def _mark_task_complete(self, agent_config: Dict[str, Any]):
        """Mark task as completed in Task Master"""
        try:
            subprocess.run([
                "mcp_task-master-ai_set_task_status",
                "--id", str(agent_config["task_id"]),
                "--status", "done",
                "--projectRoot", self.project_root
            ], capture_output=True)

            print(f"✅ Task {agent_config['task_id']} marked as completed")

        except Exception as e:
            print(f"❌ Failed to mark task complete: {e}")

    async def run_orchestration(self):
        """Run the multi-agent orchestration"""
        print("🎯 Starting Brain Spark Production Enhancement Orchestration")
        print("=" * 60)

        # Get pending tasks
        pending_tasks = self._get_pending_tasks()
        if not pending_tasks:
            print("✅ No pending tasks found!")
            return

        print(f"📋 Found {len(pending_tasks)} pending tasks:")
        for task in pending_tasks:
            agent = self.agent_assignments.get(task["id"], {})
            print(f"   {task['id']}. {task['title']} - Agent: {agent.get('name', 'unassigned')}")

        print("\n🚀 Launching specialized agents...")

        # Launch agents for each pending task in parallel
        agent_tasks = []
        for task in pending_tasks:
            agent_config = self._create_agent_config(task["id"], task)
            if agent_config:
                agent_tasks.append(self._launch_specialized_agent(agent_config))

        # Wait for all agents to complete
        await asyncio.gather(*agent_tasks, return_exceptions=True)

        print("\n🔍 Validating completions...")

        # Validate and mark completions
        for task in pending_tasks:
            agent_config = self._create_agent_config(task["id"], task)
            if agent_config and await self._validate_completion(agent_config):
                await self._mark_task_complete(agent_config)

        print("\n🎉 Orchestration Complete!")
        print("📊 Final Status:")
        final_tasks = self._get_pending_tasks()
        completed = len(pending_tasks) - len(final_tasks)
        print(f"   ✅ Completed: {completed}/{len(pending_tasks)}")
        print(f"   ⏳ Remaining: {len(final_tasks)}")

async def main():
    """Main orchestration function"""
    orchestrator = ProductionEnhancementOrchestrator()
    await orchestrator.run_orchestration()

if __name__ == "__main__":
    asyncio.run(main())
