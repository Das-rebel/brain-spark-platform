# BrainSparkCard Component Specification

## Overview
The BrainSparkCard is a fundamental UI component that displays content with Japanese stationery-inspired aesthetics. It supports multiple gradient styles, icons, and interactive states.

## Design Tokens
- Uses `brain-spark-tokens.json` for consistent styling
- Supports Japanese color gradients: sakura, washi, gold, bamboo
- Implements paper-like shadows and soft corner radius

## Props Interface
```typescript
interface BrainSparkCardProps {
  title: string;
  description?: string;
  icon?: string;
  iconColor?: string;
  gradient?: 'primary' | 'sakura' | 'washi' | 'gold' | 'bamboo';
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}
```

## Visual States
1. **Default**: Soft paper-like appearance with subtle shadow
2. **Hover**: Gentle elevation increase with brightness boost
3. **Active**: Slight scale down with deeper shadow
4. **Disabled**: Reduced opacity with muted colors

## Gradient Variations
- **primary**: Brain Spark purple gradient
- **sakura**: Cherry blossom pink gradient  
- **washi**: Traditional paper beige gradient
- **gold**: Traditional gold foil gradient
- **bamboo**: Forest green gradient

## Platform Implementations

### Android (Jetpack Compose)
```kotlin
@Composable
fun BrainSparkCard(
    title: String,
    description: String? = null,
    icon: String? = null,
    iconColor: Color = SparkThreadDesign.Colors.Primary,
    gradient: BrainSparkGradient = BrainSparkGradient.Primary,
    onClick: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit = {}
)
```

### Web (React + CSS)
```tsx
interface BrainSparkCardProps {
  title: string;
  description?: string;
  icon?: string;
  iconColor?: string;
  gradient?: 'primary' | 'sakura' | 'washi' | 'gold' | 'bamboo';
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export const BrainSparkCard: React.FC<BrainSparkCardProps>
```

### iOS (SwiftUI) - Future
```swift
struct BrainSparkCard: View {
    let title: String
    let description: String?
    let icon: String?
    let iconColor: Color
    let gradient: BrainSparkGradient
    let onClick: (() -> Void)?
}
```

## Accessibility Requirements
- Minimum 44pt/44px touch target size
- Proper contrast ratios (WCAG AA)
- Screen reader support with meaningful labels
- Keyboard navigation support
- Focus indicators

## Animation Specifications
- Hover transition: 250ms ease-out
- Press animation: 150ms ease-in
- Gradient shifts: 300ms ease-in-out
- Smooth elevation changes

## Usage Examples

### Feature Highlight Card
```
Title: "Smart Collections"
Description: "AI-curated bookmark collections with learning paths"
Icon: "📚"
Gradient: "sakura"
```

### Quick Action Card
```
Title: "Add Bookmark"
Description: "Save interesting content with AI tagging"
Icon: "➕"
Gradient: "primary"
```

### Analytics Card
```
Title: "Reading Progress"
Description: "24h reading time this week"
Icon: "📊"
Gradient: "gold"
```

## Design Mockups
- Default state with soft paper shadow
- Hover state with elevated appearance
- All gradient variations displayed
- Icon placement and sizing examples

## Testing Requirements
- Visual regression tests for all gradient variations
- Interaction tests (hover, click, keyboard)
- Accessibility compliance tests
- Cross-platform consistency validation
- Performance tests for animation smoothness

## Implementation Notes
- Use shared design tokens for consistent colors
- Implement proper focus management
- Support both light and dark themes
- Optimize for performance on mobile devices
- Follow platform-specific design guidelines while maintaining brand consistency