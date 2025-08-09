#!/usr/bin/env python3
"""
Test script for updated TreeQuest configuration with 2025 models
"""

import asyncio
import sys
import os
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')
from enhanced_treequest_controller import fast_execution, EnhancedTreeQuestController

async def test_updated_treequest():
    print("🚀 Testing Updated TreeQuest with 2025 Models")
    print("=" * 50)
    
    # Initialize controller to see available providers
    controller = EnhancedTreeQuestController()
    print(f"Available providers: {list(controller.all_wrappers.keys())}")
    
    # Test with fast execution
    prompt = 'Test updated TreeQuest with new 2025 models: What is 2+2? Explain briefly.'
    
    print(f"\n📝 Testing prompt: {prompt}")
    print("-" * 50)
    
    try:
        result = await fast_execution(prompt)
        
        print(f"✅ TreeQuest Test Result:")
        print(f"   Provider: {result.provider}")
        print(f"   Success: {result.success}")
        print(f"   Content: {result.content[:200]}...")
        print(f"   Cost: ${result.cost:.6f}")
        print(f"   Tokens: {result.tokens_used}")
        print(f"   Execution Time: {result.execution_time:.2f}s")
        print(f"   Quality Score: {result.quality_score:.2f}")
        print(f"   Confidence: {result.confidence_score:.2f}")
        
        if not result.success:
            print(f"   ❌ Error: {result.error_message}")
            
    except Exception as e:
        print(f"❌ Test failed with exception: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_updated_treequest())