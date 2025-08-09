#!/usr/bin/env python3
"""
Fixed Multi-AI Builder using direct provider access
OpenAI, Cerebras, and Claude Code integration for fast development
"""

import asyncio
import sys
import os
import json
import time
from pathlib import Path

# Add the multi-ai-treequest path
sys.path.append('/Users/Subho/CascadeProjects/multi-ai-treequest')

from ai_wrappers import AIWrapperFactory, ModelProvider

async def build_analytics_components():
    """Build analytics components using direct multi-AI access"""
    
    print("🚀 Multi-AI Analytics Dashboard Builder")
    print("=" * 50)
    
    # Initialize AI wrappers
    wrappers = AIWrapperFactory.create_all_available_wrappers()
    
    if not wrappers:
        print("❌ No AI providers available")
        return
    
    print(f"✅ Available providers: {list(wrappers.keys())}")
    
    # Define tasks with provider preferences
    tasks = [
        {
            'name': 'Analytics Data Utilities',
            'file': 'lib/analytics.ts',
            'provider': ModelProvider.CEREBRAS,  # Fast for utilities
            'prompt': '''Create TypeScript utilities for Brain Spark analytics data:

1. Mock data generation for different time ranges (7d, 30d, 90d, 1y)
2. KPI calculation functions (totalItems, readingTime, aiInteractions, learningScore)
3. Chart data structures for Chart.js (line, bar, doughnut)
4. Data transformation and aggregation utilities
5. TypeScript interfaces for all data types
6. Learning insights generation
7. Japanese stationery themed sample data

Export all interfaces and functions. Include comprehensive JSDoc comments.'''
        },
        {
            'name': 'Chart.js Installation Script',
            'file': 'install_chartjs.sh',
            'provider': ModelProvider.CEREBRAS,  # Fast for simple scripts
            'prompt': '''Create a shell script to install Chart.js dependencies:

#!/bin/bash
# Chart.js and React Chart.js 2 installation for Brain Spark

Include npm install commands for:
- chart.js
- react-chartjs-2  
- @types/chart.js
- date-fns (for date handling)

Add brief usage instructions in comments.'''
        },
        {
            'name': 'Enhanced Analytics Dashboard',
            'file': 'components/analytics/EnhancedAnalyticsDashboard.tsx',
            'provider': ModelProvider.OPENAI,  # Balanced for complex React components
            'prompt': '''Create an enhanced version of the Analytics Dashboard with:

1. Real-time data updates
2. Advanced filtering and search
3. Interactive chart controls
4. Export functionality (PDF, CSV, PNG)
5. Responsive design with mobile support
6. Loading states and error handling
7. Brain Spark theming with Japanese aesthetics
8. TypeScript with comprehensive interfaces
9. Accessibility features (ARIA labels, keyboard navigation)
10. Performance optimizations (memoization, lazy loading)

Use the existing BrainSparkCard and integrate with Chart.js components.
Include proper error boundaries and SEO optimization.'''
        },
        {
            'name': 'Advanced Chart Components',
            'file': 'components/analytics/AdvancedChartComponents.tsx',
            'provider': ModelProvider.OPENAI,  # Complex charting logic
            'prompt': '''Create advanced chart components for Brain Spark analytics:

1. InteractiveLineChart - with zoom, pan, and data point selection
2. AnimatedBarChart - with smooth transitions and hover effects
3. ResponsiveDoughnutChart - with legends and drill-down
4. SparklineChart - for KPI trend indicators
5. HeatmapChart - for activity patterns
6. RadarChart - for skill assessments

Features for all charts:
- Brain Spark color schemes and Japanese aesthetics
- Responsive design
- Loading states and error handling
- Export functionality
- Accessibility compliance
- TypeScript interfaces
- Performance optimizations

Use Chart.js with react-chartjs-2. Include comprehensive JSDoc.'''
        },
        {
            'name': 'KPI Dashboard',
            'file': 'components/analytics/KPIDashboard.tsx',
            'provider': ModelProvider.CEREBRAS,  # Fast for KPI components
            'prompt': '''Create an advanced KPI Dashboard component:

1. Real-time KPI cards with trend indicators
2. Customizable layouts (grid, list, carousel)
3. Comparison views (vs last period, vs goals)
4. Alert system for threshold breaches
5. Drill-down capabilities
6. Sparkline charts for trends
7. Mobile-responsive design
8. Export and sharing functionality
9. Brain Spark theming
10. TypeScript with full type safety

Use existing BrainSparkCard as base. Include loading states and error handling.'''
        },
        {
            'name': 'Analytics Hooks',
            'file': 'hooks/useAnalytics.ts',
            'provider': ModelProvider.CEREBRAS,  # Fast for utility hooks
            'prompt': '''Create React hooks for analytics functionality:

1. useAnalyticsData - data fetching with caching
2. useChartOptimization - Chart.js performance optimization
3. useRealTimeUpdates - WebSocket integration for live data
4. useAnalyticsFilters - filtering and search functionality
5. useExportAnalytics - export functionality hook
6. useAnalyticsTheme - theme switching for charts
7. useAnalyticsPerformance - performance monitoring

All hooks should:
- Use TypeScript with comprehensive types
- Include error handling
- Support loading states
- Be optimized for performance
- Include JSDoc documentation'''
        }
    ]
    
    results = []
    output_dir = Path("/Users/Subho/CascadeProjects/brain-spark-platform/platforms/web/src")
    
    for i, task in enumerate(tasks, 1):
        print(f"\n📊 Task {i}/{len(tasks)}: {task['name']}")
        print(f"   📁 File: {task['file']}")
        print(f"   🤖 Provider: {task['provider'].value}")
        
        # Get the appropriate wrapper
        wrapper = wrappers.get(task['provider'])
        if not wrapper:
            print(f"   ❌ Provider {task['provider'].value} not available")
            results.append({
                'task': task['name'],
                'success': False,
                'error': 'Provider not available'
            })
            continue
            
        start_time = time.time()
        
        try:
            # Execute the task
            result = await wrapper.execute_task(task['prompt'])
            execution_time = time.time() - start_time
            
            if result.success:
                # Save the generated file
                file_path = output_dir / task['file']
                file_path.parent.mkdir(parents=True, exist_ok=True)
                
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(result.content)
                
                print(f"   ✅ Success!")
                print(f"   💰 Cost: ${result.cost:.4f}")
                print(f"   ⏱️  Time: {execution_time:.2f}s")
                print(f"   📊 Tokens: {result.tokens_used}")
                print(f"   📄 Saved to: {file_path}")
                
                results.append({
                    'task': task['name'],
                    'file': str(file_path),
                    'provider': task['provider'].value,
                    'cost': result.cost,
                    'time': execution_time,
                    'tokens': result.tokens_used,
                    'success': True
                })
                
            else:
                print(f"   ❌ Failed: {result.error_message}")
                results.append({
                    'task': task['name'],
                    'success': False,
                    'error': result.error_message
                })
                
        except Exception as e:
            execution_time = time.time() - start_time
            print(f"   ❌ Exception: {str(e)}")
            results.append({
                'task': task['name'],
                'success': False,
                'error': str(e),
                'time': execution_time
            })
    
    # Generate summary
    successful = [r for r in results if r.get('success', False)]
    failed = [r for r in results if not r.get('success', False)]
    
    print(f"\n🎉 Multi-AI Build Complete!")
    print("=" * 40)
    print(f"✅ Successful: {len(successful)}/{len(results)}")
    
    if successful:
        total_cost = sum(r.get('cost', 0) for r in successful)
        total_time = sum(r.get('time', 0) for r in successful)
        total_tokens = sum(r.get('tokens', 0) for r in successful)
        
        print(f"💰 Total cost: ${total_cost:.4f}")
        print(f"⏱️  Total time: {total_time:.2f}s")
        print(f"📊 Total tokens: {total_tokens}")
        
        # Provider stats
        provider_stats = {}
        for r in successful:
            provider = r.get('provider', 'unknown')
            if provider not in provider_stats:
                provider_stats[provider] = {'count': 0, 'cost': 0, 'time': 0}
            provider_stats[provider]['count'] += 1
            provider_stats[provider]['cost'] += r.get('cost', 0)
            provider_stats[provider]['time'] += r.get('time', 0)
        
        print(f"\n🤖 Provider Performance:")
        for provider, stats in provider_stats.items():
            avg_time = stats['time'] / stats['count'] if stats['count'] > 0 else 0
            print(f"   {provider}: {stats['count']} tasks, ${stats['cost']:.4f}, {avg_time:.2f}s avg")
    
    if failed:
        print(f"\n❌ Failed tasks:")
        for r in failed:
            print(f"   - {r['task']}: {r.get('error', 'Unknown error')}")
    
    # Save results
    report_path = Path("/Users/Subho/CascadeProjects/brain-spark-platform/multi_ai_build_report.json")
    with open(report_path, 'w') as f:
        json.dump({
            'timestamp': time.time(),
            'total_tasks': len(results),
            'successful_tasks': len(successful),
            'failed_tasks': len(failed),
            'results': results
        }, f, indent=2)
    
    print(f"\n📄 Build report saved to: {report_path}")
    
    return len(successful) > 0

if __name__ == "__main__":
    success = asyncio.run(build_analytics_components())
    exit(0 if success else 1)