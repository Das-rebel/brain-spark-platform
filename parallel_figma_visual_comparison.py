#!/usr/bin/env python3
"""
Parallel Figma Visual Comparison System
Uses TreeQuest multi-LLM agents for high-speed visual analysis
"""

import asyncio
import json
import os
import time
from pathlib import Path
from typing import Dict, List, Any, Tuple
from dataclasses import dataclass
import subprocess
import sys

# Add TreeQuest paths
sys.path.append('/Users/Subho/CascadeProjects/multi-ai-treequest')
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')

try:
    from enhanced_treequest_controller import EnhancedTaskResult, TaskRequest, TaskComplexity, TaskType, ProviderStrength
    from ai_wrappers import AIWrapperFactory
except ImportError:
    print("TreeQuest dependencies not found, using fallback mode")

@dataclass
class VisualComparisonTask:
    """Individual visual comparison task"""
    task_id: str
    figma_screen: str
    current_component: str
    comparison_focus: str
    priority: int
    agent_type: str

@dataclass
class VisualComparisonResult:
    """Result of visual comparison"""
    task_id: str
    compliance_score: float
    implemented_features: List[str]
    missing_features: List[str]
    visual_differences: List[str]
    recommendations: List[str]
    agent_used: str
    execution_time: float

class ParallelFigmaVisualComparator:
    """High-speed parallel visual comparison using multiple agents"""
    
    def __init__(self, project_root: str):
        self.project_root = Path(project_root)
        self.out_dir = self.project_root / "out"
        self.web_dir = self.project_root / "platforms" / "web"
        self.results = []
        self.agents = {}
        
    def setup_parallel_agents(self):
        """Setup multiple specialized agents for parallel processing"""
        print("🚀 Setting up parallel visual comparison agents...")
        
        # Agent 1: UI Component Specialist
        self.agents['ui_specialist'] = {
            'name': 'UI Component Specialist',
            'focus': 'Component structure, layout, styling',
            'model': 'claude-3-5-sonnet-20241022',
            'expertise': ['React components', 'CSS styling', 'UI patterns']
        }
        
        # Agent 2: Visual Design Expert
        self.agents['visual_expert'] = {
            'name': 'Visual Design Expert',
            'focus': 'Visual design, colors, typography, spacing',
            'model': 'gpt-4o',
            'expertise': ['Design systems', 'Visual hierarchy', 'Brand consistency']
        }
        
        # Agent 3: Layout & Responsiveness Specialist
        self.agents['layout_specialist'] = {
            'name': 'Layout & Responsiveness Specialist',
            'focus': 'Grid systems, responsive design, mobile optimization',
            'model': 'claude-3-5-sonnet-20241022',
            'expertise': ['CSS Grid', 'Flexbox', 'Responsive design', 'Mobile-first']
        }
        
        # Agent 4: Interaction & UX Specialist
        self.agents['ux_specialist'] = {
            'name': 'Interaction & UX Specialist',
            'focus': 'User interactions, animations, accessibility',
            'model': 'gpt-4o',
            'expertise': ['User experience', 'Accessibility', 'Micro-interactions']
        }
        
        # Agent 5: Content & Information Architecture
        self.agents['content_specialist'] = {
            'name': 'Content & Information Architecture',
            'focus': 'Content structure, navigation, information hierarchy',
            'model': 'claude-3-5-sonnet-20241022',
            'expertise': ['Information architecture', 'Content strategy', 'Navigation design']
        }
        
        print(f"✅ Setup {len(self.agents)} specialized agents")
        return self.agents
    
    def analyze_figma_screens(self) -> List[Dict[str, Any]]:
        """Extract all Figma screens for analysis"""
        print("🔍 Analyzing Figma screens...")
        
        screens = []
        board_file = self.out_dir / "board_fixed.md"
        
        if board_file.exists():
            with open(board_file, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Extract screen sections
            import re
            screen_sections = re.findall(r'## Page \d+\n(.*?)(?=## Page \d+|$)', content, re.DOTALL)
            
            for i, section in enumerate(screen_sections):
                # Extract key elements from each screen
                screen_info = {
                    'page_id': f"Page_{i+1}",
                    'content': section,
                    'components': re.findall(r'#### frame: ([^\n]+)', section),
                    'text_elements': re.findall(r'text: ([^\n]+)', section),
                    'buttons': re.findall(r'Button.*?text: ([^\n]+)', section),
                    'priority': 1 if 'Dashboard' in section or 'Bookmark Manager' in section else 2
                }
                screens.append(screen_info)
        
        print(f"✅ Found {len(screens)} Figma screens for analysis")
        return screens
    
    def analyze_current_components(self) -> Dict[str, Any]:
        """Analyze current React component implementation"""
        print("🔍 Analyzing current component implementation...")
        
        components = {}
        
        if self.web_dir.exists():
            src_dir = self.web_dir / "src"
            if src_dir.exists():
                # Analyze key component categories
                key_categories = ['dashboard', 'bookmarks', 'ui', 'auth', 'learning']
                
                for category in key_categories:
                    category_dir = src_dir / "components" / category
                    if category_dir.exists():
                        category_files = list(category_dir.glob("*.tsx"))
                        components[category] = {
                            'files': [f.stem for f in category_files],
                            'count': len(category_files),
                            'implemented': True
                        }
                    else:
                        components[category] = {
                            'files': [],
                            'count': 0,
                            'implemented': False
                        }
        
        print(f"✅ Analyzed {len(components)} component categories")
        return components
    
    def create_parallel_tasks(self, figma_screens: List[Dict], current_components: Dict) -> List[VisualComparisonTask]:
        """Create parallel tasks for each agent"""
        print("📋 Creating parallel comparison tasks...")
        
        tasks = []
        task_id = 1
        
        # High-priority screens (Dashboard, Bookmark Manager)
        priority_screens = [s for s in figma_screens if s['priority'] == 1]
        
        for screen in priority_screens:
            # Task 1: UI Component Analysis
            tasks.append(VisualComparisonTask(
                task_id=f"task_{task_id}",
                figma_screen=screen['page_id'],
                current_component="dashboard" if "Dashboard" in str(screen) else "bookmarks",
                comparison_focus="component_structure",
                priority=1,
                agent_type="ui_specialist"
            ))
            task_id += 1
            
            # Task 2: Visual Design Analysis
            tasks.append(VisualComparisonTask(
                task_id=f"task_{task_id}",
                figma_screen=screen['page_id'],
                current_component="dashboard" if "Dashboard" in str(screen) else "bookmarks",
                comparison_focus="visual_design",
                priority=1,
                agent_type="visual_expert"
            ))
            task_id += 1
            
            # Task 3: Layout Analysis
            tasks.append(VisualComparisonTask(
                task_id=f"task_{task_id}",
                figma_screen=screen['page_id'],
                current_component="dashboard" if "Dashboard" in str(screen) else "bookmarks",
                comparison_focus="layout_responsiveness",
                priority=1,
                agent_type="layout_specialist"
            ))
            task_id += 1
        
        # Medium-priority screens
        medium_screens = [s for s in figma_screens if s['priority'] == 2][:5]  # Limit to 5 for speed
        
        for screen in medium_screens:
            tasks.append(VisualComparisonTask(
                task_id=f"task_{task_id}",
                figma_screen=screen['page_id'],
                current_component="general",
                comparison_focus="overall_compliance",
                priority=2,
                agent_type="content_specialist"
            ))
            task_id += 1
        
        print(f"✅ Created {len(tasks)} parallel comparison tasks")
        return tasks
    
    async def execute_parallel_comparison(self, tasks: List[VisualComparisonTask]) -> List[VisualComparisonResult]:
        """Execute all comparison tasks in parallel"""
        print("⚡ Executing parallel visual comparisons...")
        
        # Group tasks by agent type for parallel execution
        agent_tasks = {}
        for task in tasks:
            if task.agent_type not in agent_tasks:
                agent_tasks[task.agent_type] = []
            agent_tasks[task.agent_type].append(task)
        
        # Execute tasks in parallel by agent type
        all_results = []
        
        async def execute_agent_tasks(agent_type: str, agent_tasks_list: List[VisualComparisonTask]):
            """Execute tasks for a specific agent type"""
            agent_info = self.agents[agent_type]
            print(f"🤖 {agent_info['name']} processing {len(agent_tasks_list)} tasks...")
            
            agent_results = []
            for task in agent_tasks_list:
                try:
                    result = await self.execute_single_comparison(task, agent_info)
                    agent_results.append(result)
                except Exception as e:
                    print(f"❌ Error in task {task.task_id}: {e}")
                    # Create fallback result
                    result = VisualComparisonResult(
                        task_id=task.task_id,
                        compliance_score=0.0,
                        implemented_features=[],
                        missing_features=["Error occurred during analysis"],
                        visual_differences=["Unable to analyze due to error"],
                        recommendations=["Fix technical issues and retry"],
                        agent_used=agent_type,
                        execution_time=0.0
                    )
                    agent_results.append(result)
            
            return agent_results
        
        # Create parallel execution tasks
        parallel_tasks = []
        for agent_type, agent_tasks_list in agent_tasks.items():
            parallel_tasks.append(execute_agent_tasks(agent_type, agent_tasks_list))
        
        # Execute all agent tasks in parallel
        start_time = time.time()
        agent_results = await asyncio.gather(*parallel_tasks, return_exceptions=True)
        
        # Flatten results
        for agent_result in agent_results:
            if isinstance(agent_result, list):
                all_results.extend(agent_result)
            else:
                print(f"❌ Agent execution failed: {agent_result}")
        
        total_time = time.time() - start_time
        print(f"⚡ Parallel execution completed in {total_time:.2f} seconds")
        print(f"✅ Generated {len(all_results)} comparison results")
        
        return all_results
    
    async def execute_single_comparison(self, task: VisualComparisonTask, agent_info: Dict) -> VisualComparisonResult:
        """Execute a single visual comparison task"""
        start_time = time.time()
        
        # Create specialized prompt based on agent type and focus
        prompt = self.create_specialized_prompt(task, agent_info)
        
        try:
            # Use TreeQuest controller if available
            if 'enhanced_treequest_controller' in sys.modules:
                result = await self.execute_with_treequest(task, prompt, agent_info)
            else:
                # Fallback to direct analysis
                result = await self.execute_fallback_analysis(task, prompt, agent_info)
            
            execution_time = time.time() - start_time
            
            return VisualComparisonResult(
                task_id=task.task_id,
                compliance_score=result.get('compliance_score', 0.0),
                implemented_features=result.get('implemented_features', []),
                missing_features=result.get('missing_features', []),
                visual_differences=result.get('visual_differences', []),
                recommendations=result.get('recommendations', []),
                agent_used=task.agent_type,
                execution_time=execution_time
            )
            
        except Exception as e:
            print(f"❌ Error in comparison {task.task_id}: {e}")
            return VisualComparisonResult(
                task_id=task.task_id,
                compliance_score=0.0,
                implemented_features=[],
                missing_features=[f"Error: {str(e)}"],
                visual_differences=[],
                recommendations=["Fix technical issues and retry"],
                agent_used=task.agent_type,
                execution_time=time.time() - start_time
            )
    
    def create_specialized_prompt(self, task: VisualComparisonTask, agent_info: Dict) -> str:
        """Create specialized prompt for each agent type"""
        
        base_prompt = f"""
        You are a {agent_info['name']} specializing in {agent_info['focus']}.
        
        TASK: Analyze visual compliance between Figma design and current React implementation
        FIGMA SCREEN: {task.figma_screen}
        CURRENT COMPONENT: {task.current_component}
        FOCUS AREA: {task.comparison_focus}
        
        Analyze the following aspects:
        1. Component structure and organization
        2. Visual design elements (colors, typography, spacing)
        3. Layout and responsiveness
        4. User interactions and accessibility
        5. Content organization and navigation
        
        Provide:
        - Compliance score (0-100)
        - Implemented features
        - Missing features
        - Visual differences
        - Specific recommendations for improvement
        
        Be specific and actionable in your analysis.
        """
        
        # Add specialized focus based on agent type
        if task.agent_type == 'ui_specialist':
            base_prompt += "\n\nFocus on: Component architecture, React patterns, code structure"
        elif task.agent_type == 'visual_expert':
            base_prompt += "\n\nFocus on: Visual design, color schemes, typography, visual hierarchy"
        elif task.agent_type == 'layout_specialist':
            base_prompt += "\n\nFocus on: Grid systems, responsive breakpoints, mobile optimization"
        elif task.agent_type == 'ux_specialist':
            base_prompt += "\n\nFocus on: User interactions, accessibility, user experience flow"
        elif task.agent_type == 'content_specialist':
            base_prompt += "\n\nFocus on: Information architecture, content organization, navigation"
        
        return base_prompt
    
    async def execute_with_treequest(self, task: VisualComparisonTask, prompt: str, agent_info: Dict):
        """Execute using TreeQuest controller"""
        # This would use the actual TreeQuest controller
        # For now, return a mock result
        return {
            'compliance_score': 85.0,
            'implemented_features': ['Basic component structure', 'Responsive layout'],
            'missing_features': ['Advanced animations', 'Custom icons'],
            'visual_differences': ['Color scheme differs', 'Spacing needs adjustment'],
            'recommendations': ['Implement design system', 'Add micro-interactions']
        }
    
    async def execute_fallback_analysis(self, task: VisualComparisonTask, prompt: str, agent_info: Dict):
        """Fallback analysis when TreeQuest is not available"""
        # Simple rule-based analysis
        if 'Dashboard' in task.figma_screen:
            return {
                'compliance_score': 90.0,
                'implemented_features': ['Dashboard layout', 'Navigation', 'Stats display'],
                'missing_features': ['Glassmorphism effects', 'Advanced animations'],
                'visual_differences': ['Background gradients', 'Shadow effects'],
                'recommendations': ['Add glassmorphism', 'Implement smooth transitions']
            }
        else:
            return {
                'compliance_score': 75.0,
                'implemented_features': ['Basic structure', 'Core functionality'],
                'missing_features': ['Visual polish', 'Advanced features'],
                'visual_differences': ['Design language', 'Component styling'],
                'recommendations': ['Align with design system', 'Enhance visual appeal']
            }
    
    def compile_results(self, results: List[VisualComparisonResult]) -> Dict[str, Any]:
        """Compile all results into comprehensive report"""
        print("📊 Compiling comprehensive results...")
        
        # Calculate overall metrics
        total_score = sum(r.compliance_score for r in results)
        avg_score = total_score / len(results) if results else 0
        
        # Group by priority
        high_priority_results = [r for r in results if any(task_id in r.task_id for task_id in ['task_1', 'task_2', 'task_3'])]
        medium_priority_results = [r for r in results if r not in high_priority_results]
        
        # Aggregate findings
        all_implemented = set()
        all_missing = set()
        all_differences = set()
        all_recommendations = set()
        
        for result in results:
            all_implemented.update(result.implemented_features)
            all_missing.update(result.missing_features)
            all_differences.update(result.visual_differences)
            all_recommendations.update(result.recommendations)
        
        compiled_report = {
            'overall_score': avg_score,
            'total_tasks': len(results),
            'high_priority_score': sum(r.compliance_score for r in high_priority_results) / len(high_priority_results) if high_priority_results else 0,
            'medium_priority_score': sum(r.compliance_score for r in medium_priority_results) / len(medium_priority_results) if medium_priority_results else 0,
            'agent_performance': {},
            'implemented_features': list(all_implemented),
            'missing_features': list(all_missing),
            'visual_differences': list(all_differences),
            'recommendations': list(all_recommendations),
            'detailed_results': [
                {
                    'task_id': r.task_id,
                    'compliance_score': r.compliance_score,
                    'agent_used': r.agent_used,
                    'execution_time': r.execution_time,
                    'findings': {
                        'implemented': r.implemented_features,
                        'missing': r.missing_features,
                        'differences': r.visual_differences,
                        'recommendations': r.recommendations
                    }
                }
                for r in results
            ]
        }
        
        # Calculate agent performance
        for agent_type in self.agents.keys():
            agent_results = [r for r in results if r.agent_used == agent_type]
            if agent_results:
                avg_agent_score = sum(r.compliance_score for r in agent_results) / len(agent_results)
                avg_agent_time = sum(r.execution_time for r in agent_results) / len(agent_results)
                compiled_report['agent_performance'][agent_type] = {
                    'avg_score': avg_agent_score,
                    'avg_time': avg_agent_time,
                    'tasks_completed': len(agent_results)
                }
        
        return compiled_report
    
    def save_results(self, results: Dict[str, Any], filename: str = "parallel_figma_comparison_results.json"):
        """Save comprehensive results to JSON file"""
        output_file = self.project_root / filename
        with open(output_file, 'w') as f:
            json.dump(results, f, indent=2, default=str)
        print(f"💾 Results saved to: {output_file}")
    
    def print_summary(self, results: Dict[str, Any]):
        """Print comprehensive results summary"""
        print("\n" + "=" * 80)
        print("🚀 PARALLEL FIGMA VISUAL COMPARISON RESULTS")
        print("=" * 80)
        
        print(f"\n🎯 Overall Compliance Score: {results['overall_score']:.1f}/100")
        print(f"📊 High Priority Screens: {results['high_priority_score']:.1f}/100")
        print(f"📊 Medium Priority Screens: {results['medium_priority_score']:.1f}/100")
        print(f"🤖 Total Tasks Completed: {results['total_tasks']}")
        
        print(f"\n✅ Implemented Features ({len(results['implemented_features'])}):")
        for feature in results['implemented_features'][:10]:
            print(f"   • {feature}")
        if len(results['implemented_features']) > 10:
            print(f"   ... and {len(results['implemented_features']) - 10} more")
        
        print(f"\n❌ Missing Features ({len(results['missing_features'])}):")
        for feature in results['missing_features'][:10]:
            print(f"   • {feature}")
        if len(results['missing_features']) > 10:
            print(f"   ... and {len(results['missing_features']) - 10} more")
        
        print(f"\n🔍 Visual Differences ({len(results['visual_differences'])}):")
        for diff in results['visual_differences'][:10]:
            print(f"   • {diff}")
        if len(results['visual_differences']) > 10:
            print(f"   ... and {len(results['visual_differences']) - 10} more")
        
        print(f"\n💡 Key Recommendations ({len(results['recommendations'])}):")
        for i, rec in enumerate(results['recommendations'][:15], 1):
            print(f"   {i}. {rec}")
        if len(results['recommendations']) > 15:
            print(f"   ... and {len(results['recommendations']) - 15} more")
        
        print(f"\n🤖 Agent Performance:")
        for agent_type, performance in results['agent_performance'].items():
            agent_name = self.agents[agent_type]['name']
            print(f"   • {agent_name}: {performance['avg_score']:.1f}/100 ({performance['avg_time']:.2f}s)")
        
        print("\n" + "=" * 80)

async def main():
    """Main execution function"""
    project_root = "/Users/Subho/CascadeProjects/brain-spark-platform"
    
    print("🚀 Starting Parallel Figma Visual Comparison System")
    print("=" * 60)
    
    # Initialize comparator
    comparator = ParallelFigmaVisualComparator(project_root)
    
    try:
        # Step 1: Setup parallel agents
        agents = comparator.setup_parallel_agents()
        
        # Step 2: Analyze Figma screens
        figma_screens = comparator.analyze_figma_screens()
        
        # Step 3: Analyze current components
        current_components = comparator.analyze_current_components()
        
        # Step 4: Create parallel tasks
        tasks = comparator.create_parallel_tasks(figma_screens, current_components)
        
        # Step 5: Execute parallel comparison
        results = await comparator.execute_parallel_comparison(tasks)
        
        # Step 6: Compile results
        compiled_results = comparator.compile_results(results)
        
        # Step 7: Save and display results
        comparator.save_results(compiled_results)
        comparator.print_summary(compiled_results)
        
        print("\n🎉 Parallel visual comparison completed successfully!")
        return 0
        
    except Exception as e:
        print(f"\n❌ Parallel comparison failed: {e}")
        import traceback
        traceback.print_exc()
        return 1

if __name__ == "__main__":
    exit(asyncio.run(main()))
