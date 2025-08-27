import sys
sys.path.append('.')
from enhanced_treequest_controller import EnhancedTreeQuestController, TaskRequest, TaskComplexity
import asyncio

async def analyze_figma_design():
    controller = EnhancedTreeQuestController()
    
    # Read the board data
    with open('out/board_fixed.md', 'r') as f:
        content = f.read()[:10000]  # Smaller chunk to avoid token limits
    
    prompt = f"""Analyze this Figma design export for Brain Spark platform and identify:

1. **UI Components Found:**
   - What specific UI elements are present (buttons, cards, grids, etc.)
   - Layout patterns and structure
   - Interactive elements

2. **Features Identified:**
   - Dashboard components
   - Bookmark management features
   - Learning path elements
   - AI/Chat functionality
   - Search and filtering
   - Stats and analytics

3. **Design System Elements:**
   - Color scheme and theming
   - Typography patterns
   - Spacing and layout grid
   - Component consistency

4. **Missing Implementation Gaps:**
   - What UI components need to be built
   - What functionality is designed but not implemented
   - Priority order for implementation

Design Export Content:
{content}

Provide a structured analysis focusing on implementation requirements."""
    
    task = TaskRequest(
        prompt=prompt,
        complexity=TaskComplexity.MEDIUM
    )
    
    result = await controller.execute_with_fallback(task)
    return result

# Run analysis
if __name__ == "__main__":
    result = asyncio.run(analyze_figma_design())
    print('=== FIGMA DESIGN ANALYSIS ===')
    print(result.content)
    print(f'\nProvider: {result.provider}, Cost: ${result.cost:.4f}')
