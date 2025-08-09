#!/usr/bin/env python3
"""
Deploy real Cerebras agent for ResumeTailor PDF text replacement fixes
"""

import asyncio
import sys
import os
sys.path.append('/Users/Subho/CascadeProjects/brain-spark-platform')
from enhanced_treequest_controller import EnhancedTreeQuestController

async def deploy_cerebras_for_pdf():
    print('⚡ Deploying Cerebras Agent for PDF Text Replacement Fixes')
    print('=' * 60)
    
    controller = EnhancedTreeQuestController()
    
    # Force Cerebras usage for this specific task
    if 'cerebras' not in controller.all_wrappers:
        print('❌ Cerebras not available')
        return
    
    prompt = '''Task: Fix PDF Text Replacement & Content Preservation in ResumeTailor

PROBLEM ANALYSIS:
- Location: /Users/Subho/second-brain-android/resumetailor-app/api/utils/pdf_text_replacer.py
- Issue: Experience section content completely missing from generated PDFs
- Root Cause: Text replacement removing content instead of replacing it
- Impact: Users get empty sections instead of tailored content

CRITICAL FIXES NEEDED:
1. Fix content validation in replace_multiple_sections() method
2. Ensure original content preserved when replacement fails
3. Add boundary detection to prevent over-aggressive text removal
4. Implement safe fallback when AI content is empty

CODE ANALYSIS - Current Issues:
```python
# Line 262-264 in pdf_text_replacer.py - PROBLEMATIC
if not new_content or not new_content.strip():
    logger.info(f"📝 Preserving original content for '{section_name}' (no replacement provided)")
    continue  # This SKIPS the section entirely!
```

SOLUTION ARCHITECTURE:
1. Replace the "continue" logic with proper content preservation
2. Add original content extraction and reinjection when no AI content
3. Improve section boundary detection to avoid removing too much text
4. Add content validation before replacement

SPECIFIC CODE CHANGES REQUIRED:

1. In replace_multiple_sections() method around line 262:
   - Remove the "continue" that skips sections
   - Extract and preserve original content
   - Only replace when we have valid new content

2. Add new method get_original_content() to extract current section text:
   - Use section detection to get current content
   - Format properly for reinjection
   - Handle multi-line content correctly

3. Enhance replace_section_text() method:
   - Add original content fallback parameter
   - Validate new content before replacement
   - Use original content if new content is invalid

4. Add content validation helper:
   - Check if content is meaningful (not empty, not debug text)
   - Validate length and structure
   - Detect mock/debug content patterns

IMPLEMENTATION PRIORITY:
1. HIGH: Fix the content skipping bug (lines 262-264)
2. HIGH: Add original content preservation
3. MEDIUM: Enhance boundary detection
4. LOW: Add advanced validation

Provide specific Python code changes for the pdf_text_replacer.py file.'''
    
    try:
        # Execute with Cerebras specifically  
        wrapper = controller.all_wrappers['cerebras']
        result = await wrapper.execute_task(prompt)
        
        print(f'⚡ Cerebras Agent Results:')
        print(f'   Provider: {result.provider.value if hasattr(result.provider, "value") else result.provider}')
        print(f'   Success: {result.success}')
        print(f'   Execution Time: {result.execution_time:.2f}s')
        print(f'   Tokens Used: {result.tokens_used}')
        print(f'   Cost: ${result.cost:.6f}')
        
        if result.success:
            print(f'\n🔧 Cerebras Response:')
            print('-' * 40)
            print(result.content[:2000] + '...' if len(result.content) > 2000 else result.content)
        else:
            print(f'❌ Error: {result.error_message}')
            
    except Exception as e:
        print(f'❌ Failed to deploy Cerebras agent: {str(e)}')

if __name__ == "__main__":
    asyncio.run(deploy_cerebras_for_pdf())