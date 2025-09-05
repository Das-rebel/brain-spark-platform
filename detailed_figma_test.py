#!/usr/bin/env python3
"""
Detailed Figma Compliance Test
Tests each UI component individually for proper implementation
"""

import os
import json
import re
from pathlib import Path

def check_component_implementation(component_path, component_name):
    """Check if a component is properly implemented with glassmorphism"""
    if not os.path.exists(component_path):
        return False, f"Component file does not exist: {component_path}"
    
    try:
        with open(component_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Check for glassmorphism classes
        glassmorphism_patterns = [
            r'bg-white/\d+',  # bg-white/10, bg-white/20, etc.
            r'backdrop-blur-\w+',  # backdrop-blur-sm, backdrop-blur-md, etc.
            r'border-white/\d+',  # border-white/10, border-white/20, etc.
            r'shadow-\w+',  # shadow-lg, shadow-xl, etc.
        ]
        
        glassmorphism_score = 0
        for pattern in glassmorphism_patterns:
            if re.search(pattern, content):
                glassmorphism_score += 1
        
        # Check for proper component structure
        has_export = 'export' in content
        has_interface = 'interface' in content or 'type' in content
        has_jsx = 'return (' in content or 'return(' in content
        
        implementation_score = sum([has_export, has_interface, has_jsx])
        
        return True, {
            'glassmorphism_score': glassmorphism_score,
            'implementation_score': implementation_score,
            'has_export': has_export,
            'has_interface': has_interface,
            'has_jsx': has_jsx
        }
        
    except Exception as e:
        return False, f"Error reading component: {str(e)}"

def main():
    print("🎨 DETAILED FIGMA COMPLIANCE TEST")
    print("=" * 50)
    print()
    
    # Define components to test
    components_to_test = {
        'MicroInteractions': 'platforms/web/src/components/ui/MicroInteractions.tsx',
        'Dropdown': 'platforms/web/src/components/ui/Dropdown.tsx',
        'GlassmorphismCard': 'platforms/web/src/components/ui/GlassmorphismCard.tsx',
        'BulkActionsPanel': 'platforms/web/src/components/bookmarks/BulkActionsPanel.tsx',
        'AdvancedSearchPanel': 'platforms/web/src/components/search/AdvancedSearchPanel.tsx',
        'CustomActionBuilder': 'platforms/web/src/components/automation/CustomActionBuilder.tsx',
        'AILearningPathBuilder': 'platforms/web/src/components/ai/AILearningPathBuilder.tsx',
        'PlatformIcon': 'platforms/web/src/components/ui/PlatformIcon.tsx',
        'PlatformIconShowcase': 'platforms/web/src/components/ui/PlatformIconShowcase.tsx'
    }
    
    results = {}
    total_score = 0
    max_score = len(components_to_test) * 10  # 10 points per component
    
    print("🔍 Testing individual components:")
    print("-" * 40)
    
    for component_name, component_path in components_to_test.items():
        print(f"\n📱 Testing {component_name}...")
        
        exists, details = check_component_implementation(component_path, component_name)
        
        if exists and isinstance(details, dict):
            # Calculate component score
            glassmorphism_score = details['glassmorphism_score'] * 2  # 2 points per glassmorphism pattern
            implementation_score = details['implementation_score'] * 2  # 2 points per implementation aspect
            component_score = min(10, glassmorphism_score + implementation_score)
            
            print(f"  ✅ Glassmorphism: {details['glassmorphism_score']}/4 patterns")
            print(f"  ✅ Implementation: {details['implementation_score']}/3 aspects")
            print(f"  📊 Component Score: {component_score}/10")
            
            results[component_name] = {
                'path': component_path,
                'exists': True,
                'score': component_score,
                'details': details
            }
            total_score += component_score
            
        else:
            print(f"  ❌ {details}")
            results[component_name] = {
                'path': component_path,
                'exists': False,
                'score': 0,
                'details': details
            }
    
    print("\n" + "=" * 50)
    print("📊 DETAILED TEST RESULTS")
    print("=" * 50)
    
    # Calculate overall score
    overall_score = (total_score / max_score) * 100
    
    print(f"\n🎯 Overall Implementation Score: {overall_score:.1f}/100")
    print(f"📱 Components Tested: {len(components_to_test)}")
    print(f"✅ Total Points: {total_score}/{max_score}")
    
    print("\n📋 Component Breakdown:")
    print("-" * 30)
    
    for component_name, result in results.items():
        status = "✅" if result['exists'] else "❌"
        score = result['score']
        print(f"{status} {component_name}: {score}/10")
    
    # Identify missing or incomplete components
    print("\n🔍 Issues Found:")
    print("-" * 20)
    
    missing_components = [name for name, result in results.items() if not result['exists']]
    low_score_components = [name for name, result in results.items() if result['exists'] and result['score'] < 5]
    
    if missing_components:
        print(f"❌ Missing Components ({len(missing_components)}):")
        for comp in missing_components:
            print(f"   - {comp}")
    
    if low_score_components:
        print(f"⚠️  Low Score Components ({len(low_score_components)}):")
        for comp in low_score_components:
            score = results[comp]['score']
            print(f"   - {comp}: {score}/10")
    
    if not missing_components and not low_score_components:
        print("✅ All components are properly implemented!")
    
    # Save detailed results
    output_file = "detailed_figma_test_results.json"
    with open(output_file, 'w') as f:
        json.dump({
            'overall_score': overall_score,
            'total_points': total_score,
            'max_points': max_score,
            'components_tested': len(components_to_test),
            'results': results,
            'missing_components': missing_components,
            'low_score_components': low_score_components
        }, f, indent=2)
    
    print(f"\n💾 Detailed results saved to: {output_file}")
    
    return overall_score

if __name__ == "__main__":
    main()
