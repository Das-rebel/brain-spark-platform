#!/usr/bin/env python3
"""
TreeQuest System Quick Start Script
Demonstrates different execution modes and allows user selection
"""

import asyncio
import sys
import os
from typing import Dict, List, Any

def print_banner():
    """Print TreeQuest system banner"""
    print("""
🚀 TREEQUEST TASK-SPECIFIC LLM ROUTING SYSTEM
================================================

🎯 Intelligent Task Routing for Faster Completion
🤖 Specialized AI Agents for Different Task Types
📊 Real-Time Monitoring and Execution
⚡ Multi-LLM Orchestration for Optimal Performance

Available Execution Modes:
1. 🎨 Figma Compliance Specialist - UI/UX tasks
2. 🤖 Android Development Engineer - Kotlin/Compose tasks  
3. 🌐 Web Development Engineer - React/TypeScript tasks
4. 📋 Task Analysis & Planning - Task breakdown and planning
5. 🚀 Real-Time Execution - Continuous monitoring and execution
6. 📊 System Overview - View all capabilities and configurations

Press Ctrl+C to exit at any time
""")

async def run_figma_specialist():
    """Run Figma compliance specialist agent"""
    print("\n🎨 Starting Figma Compliance Specialist...")
    
    try:
        from treequest_specialized_agents import FigmaComplianceAgent
        
        agent = FigmaComplianceAgent()
        
        # Sample Figma task
        sample_task = {
            "id": "figma_sample",
            "title": "Implement Figma-Compliant Dashboard",
            "description": "Create pixel-perfect UI matching Figma designs with Background+Blur rectangles",
            "details": "Implement exact Figma measurements, glassmorphism effects, platform icons, and BrainSparkDesign system",
            "priority": "high",
            "status": "pending"
        }
        
        print(f"📋 Executing sample task: {sample_task['title']}")
        result = await agent.execute_figma_task(sample_task)
        
        print("\n✅ Figma Specialist Execution Complete!")
        print(f"Result: {result['result']}")
        
    except ImportError as e:
        print(f"❌ Error importing Figma agent: {e}")
        print("Make sure treequest_specialized_agents.py is in the same directory")

async def run_android_engineer():
    """Run Android development engineer agent"""
    print("\n🤖 Starting Android Development Engineer...")
    
    try:
        from treequest_specialized_agents import AndroidDevelopmentAgent
        
        agent = AndroidDevelopmentAgent()
        
        # Sample Android task
        sample_task = {
            "id": "android_sample",
            "title": "Implement Android Screen with Compose",
            "description": "Create Android screen using Jetpack Compose and BrainSparkDesign system",
            "details": "Implement proper Compose layout constraints, state management, and Material 3 design principles",
            "priority": "high",
            "status": "pending"
        }
        
        print(f"📋 Executing sample task: {sample_task['title']}")
        result = await agent.execute_android_task(sample_task)
        
        print("\n✅ Android Engineer Execution Complete!")
        print(f"Result: {result['result']}")
        
    except ImportError as e:
        print(f"❌ Error importing Android agent: {e}")
        print("Make sure treequest_specialized_agents.py is in the same directory")

async def run_web_engineer():
    """Run web development engineer agent"""
    print("\n🌐 Starting Web Development Engineer...")
    
    try:
        from treequest_specialized_agents import WebDevelopmentAgent
        
        agent = WebDevelopmentAgent()
        
        # Sample web task
        sample_task = {
            "id": "web_sample",
            "title": "Fix Web Platform Build Issues",
            "description": "Resolve npm run build errors and TypeScript compilation issues",
            "details": "Fix build errors, TypeScript issues, bundle optimization, responsive design validation",
            "priority": "high",
            "status": "pending"
        }
        
        print(f"📋 Executing sample task: {sample_task['title']}")
        result = await agent.execute_web_task(sample_task)
        
        print("\n✅ Web Engineer Execution Complete!")
        print(f"Result: {result['result']}")
        
    except ImportError as e:
        print(f"❌ Error importing Web agent: {e}")
        print("Make sure treequest_specialized_agents.py is in the same directory")

async def run_task_analysis():
    """Run task analysis and planning"""
    print("\n📋 Starting Task Analysis & Planning...")
    
    try:
        from treequest_specialized_agents import TaskExecutionOrchestrator
        
        orchestrator = TaskExecutionOrchestrator()
        
        # Get sample tasks for analysis
        sample_tasks = [
            {
                "id": "1",
                "title": "Figma UI Compliance",
                "description": "Ensure pixel-perfect Figma compliance across all screens",
                "priority": "high"
            },
            {
                "id": "2", 
                "title": "Android Development",
                "description": "Implement Android features using Jetpack Compose",
                "priority": "high"
            },
            {
                "id": "3",
                "title": "Web Platform Build",
                "description": "Fix web platform build issues and TypeScript errors",
                "priority": "high"
            }
        ]
        
        print("🔍 Analyzing tasks for optimal routing...")
        
        for task in sample_tasks:
            agent_type = orchestrator.classify_task_for_agent(task)
            print(f"Task {task['id']}: {task['title']} → {agent_type.value}")
        
        print("\n✅ Task Analysis Complete!")
        print("Each task has been classified for optimal agent routing")
        
    except ImportError as e:
        print(f"❌ Error importing orchestrator: {e}")
        print("Make sure treequest_specialized_agents.py is in the same directory")

async def run_real_time_execution():
    """Run real-time task execution"""
    print("\n🚀 Starting Real-Time Task Execution...")
    print("⚠️  This will start continuous monitoring of Taskmaster tasks")
    print("Press Ctrl+C to stop when ready")
    
    try:
        from treequest_realtime_executor import RealTimeTaskExecutor
        
        executor = RealTimeTaskExecutor()
        
        # Start real-time execution for a short demo
        print("🔄 Starting 30-second demo of real-time execution...")
        await executor.start_real_time_execution(tag="figma-enhancement", interval=10)
        
        # Demo for 30 seconds
        await asyncio.sleep(30)
        
        # Stop execution
        executor.stop_execution()
        
        print("\n✅ Real-Time Execution Demo Complete!")
        
    except ImportError as e:
        print(f"❌ Error importing real-time executor: {e}")
        print("Make sure treequest_realtime_executor.py is in the same directory")

def show_system_overview():
    """Show system overview and capabilities"""
    print("\n📊 TREEQUEST SYSTEM OVERVIEW")
    print("="*50)
    
    print("\n🤖 SPECIALIZED AGENTS:")
    print("• FigmaComplianceAgent - UI/UX design and Figma compliance")
    print("• AndroidDevelopmentAgent - Kotlin and Jetpack Compose development")
    print("• WebDevelopmentAgent - React, TypeScript, and web development")
    
    print("\n🎯 TASK CATEGORIES:")
    print("• FIGMA_COMPLIANCE - Pixel-perfect UI matching")
    print("• ANDROID_DEVELOPMENT - Android app development")
    print("• WEB_DEVELOPMENT - Web platform development")
    print("• TESTING - Test creation and execution")
    print("• DEBUGGING - Bug fixing and error resolution")
    print("• AI_INTEGRATION - AI features and ML models")
    print("• TASK_PLANNING - Task breakdown and planning")
    
    print("\n🚀 EXECUTION MODES:")
    print("• Single Task Execution - Execute individual tasks")
    print("• Batch Processing - Process multiple tasks efficiently")
    print("• Real-Time Monitoring - Continuous task monitoring")
    print("• Intelligent Routing - Optimal AI model selection")
    
    print("\n📈 PERFORMANCE FEATURES:")
    print("• Model Performance Tracking - Monitor AI model effectiveness")
    print("• Task Complexity Analysis - Intelligent task classification")
    print("• Quality Thresholds - Ensure output quality standards")
    print("• Cost Optimization - Balance quality and cost")
    
    print("\n🔧 INTEGRATION:")
    print("• Taskmaster CLI Integration - Direct task management")
    print("• Real-Time Status Updates - Live task progress tracking")
    print("• Error Handling - Robust error management and recovery")
    print("• Metrics Collection - Comprehensive execution analytics")

async def main():
    """Main execution function"""
    print_banner()
    
    while True:
        try:
            print("\n🎮 Select execution mode (1-6) or 'q' to quit:")
            choice = input("> ").strip().lower()
            
            if choice == 'q' or choice == 'quit':
                print("👋 Goodbye! TreeQuest system shutting down...")
                break
            
            elif choice == '1':
                await run_figma_specialist()
                
            elif choice == '2':
                await run_android_engineer()
                
            elif choice == '3':
                await run_web_engineer()
                
            elif choice == '4':
                await run_task_analysis()
                
            elif choice == '5':
                await run_real_time_execution()
                
            elif choice == '6':
                show_system_overview()
                
            else:
                print("❌ Invalid choice. Please select 1-6 or 'q' to quit.")
            
            # Wait for user to continue
            input("\nPress Enter to continue...")
            
        except KeyboardInterrupt:
            print("\n\n🛑 Interrupted by user. Shutting down...")
            break
        except Exception as e:
            print(f"\n❌ Error in main execution: {e}")
            print("Please check your setup and try again.")
            break

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n\n👋 TreeQuest system stopped by user.")
    except Exception as e:
        print(f"\n❌ Fatal error: {e}")
        sys.exit(1)
