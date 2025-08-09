// Brain Spark Base Component Architecture
// Defines common interfaces, prop types, and component patterns

import { ReactNode } from 'react';

// ==========================================
// BASE COMPONENT INTERFACES
// ==========================================

export interface BaseComponentProps {
  className?: string;
  children?: ReactNode;
  id?: string;
  'data-testid'?: string;
}

export interface StyledComponentProps extends BaseComponentProps {
  variant?: string;
  size?: ComponentSize;
  state?: ComponentState;
}

// ==========================================
// COMPONENT SIZES
// ==========================================

export type ComponentSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const componentSizes = {
  xs: 'text-xs px-2 py-1',
  sm: 'text-sm px-3 py-1.5',
  md: 'text-base px-4 py-2',
  lg: 'text-lg px-6 py-3',
  xl: 'text-xl px-8 py-4'
} as const;

// ==========================================
// COMPONENT VARIANTS
// ==========================================

export type ComponentVariant = 
  | 'primary' 
  | 'secondary' 
  | 'navy' 
  | 'sage' 
  | 'actionable' 
  | 'ghost' 
  | 'outline' 
  | 'destructive';

export const componentVariants = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  navy: 'bg-navy-default text-navy-foreground hover:bg-navy-600',
  sage: 'bg-sage-default text-sage-foreground hover:bg-sage-600',
  actionable: 'bg-actionable-default text-actionable-foreground hover:bg-actionable-600',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
  outline: 'border border-border bg-background hover:bg-accent',
  destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
} as const;

// ==========================================
// COMPONENT STATES
// ==========================================

export type ComponentState = 'default' | 'hover' | 'active' | 'disabled' | 'loading' | 'error';

export const componentStates = {
  default: '',
  hover: 'hover:scale-105 hover:shadow-lg',
  active: 'active:scale-95',
  disabled: 'opacity-50 cursor-not-allowed pointer-events-none',
  loading: 'opacity-75 cursor-wait',
  error: 'border-destructive text-destructive'
} as const;

// ==========================================
// ANIMATION PATTERNS
// ==========================================

export type AnimationType = 'floating' | 'fade-in' | 'slide-in' | 'scale-in' | 'none';

export const animationPatterns = {
  floating: 'animate-floating',
  'fade-in': 'animate-fade-in',
  'slide-in': 'animate-slide-in-right',
  'scale-in': 'animate-scale-in',
  none: ''
} as const;

// ==========================================
// GLASSMORPHISM PATTERNS
// ==========================================

export type GlassmorphismType = 'none' | 'light' | 'medium' | 'strong' | 'pink' | 'navy' | 'actionable';

export const glassmorphismPatterns = {
  none: '',
  light: 'glassmorphism-light',
  medium: 'glassmorphism',
  strong: 'glassmorphism-strong',
  pink: 'glassmorphism-pink',
  navy: 'glassmorphism-navy',
  actionable: 'glassmorphism-actionable'
} as const;

// ==========================================
// COMPONENT COMPOSITION PATTERNS
// ==========================================

export interface ComponentComposition {
  // Layout patterns
  container?: boolean;
  stack?: boolean;
  grid?: boolean;
  
  // Interactive patterns
  clickable?: boolean;
  draggable?: boolean;
  focusable?: boolean;
  
  // Visual patterns
  glassmorphism?: GlassmorphismType;
  animation?: AnimationType;
  gradient?: boolean;
}

// ==========================================
// THEME INTEGRATION
// ==========================================

export interface ThemeIntegration {
  // Color integration
  useThemeColors?: boolean;
  useCSSVariables?: boolean;
  
  // Responsive integration
  responsive?: boolean;
  mobileFirst?: boolean;
  
  // Accessibility integration
  accessible?: boolean;
  highContrast?: boolean;
  reducedMotion?: boolean;
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

export const createComponentClasses = (
  baseClasses: string,
  variant?: ComponentVariant,
  size?: ComponentSize,
  state?: ComponentState,
  glassmorphism?: GlassmorphismType,
  animation?: AnimationType,
  additionalClasses?: string
): string => {
  const classes = [
    baseClasses,
    variant && componentVariants[variant],
    size && componentSizes[size],
    state && componentStates[state],
    glassmorphism && glassmorphismPatterns[glassmorphism],
    animation && animationPatterns[animation],
    additionalClasses
  ].filter(Boolean);
  
  return classes.join(' ');
};

export const createResponsiveClasses = (
  baseClasses: string,
  breakpoint?: 'sm' | 'md' | 'lg' | 'xl'
): string => {
  if (!breakpoint) return baseClasses;
  
  const responsiveMap = {
    sm: 'sm:',
    md: 'md:',
    lg: 'lg:',
    xl: 'xl:'
  };
  
  return `${baseClasses} ${responsiveMap[breakpoint]}${baseClasses}`;
};

// ==========================================
// TYPE GUARDS
// ==========================================

export const isValidSize = (size: string): size is ComponentSize => {
  return Object.keys(componentSizes).includes(size);
};

export const isValidVariant = (variant: string): variant is ComponentVariant => {
  return Object.keys(componentVariants).includes(variant);
};

export const isValidState = (state: string): state is ComponentState => {
  return Object.keys(componentStates).includes(state);
};

// ==========================================
// DEFAULT PROPS
// ==========================================

export const defaultComponentProps = {
  size: 'md' as ComponentSize,
  variant: 'primary' as ComponentVariant,
  state: 'default' as ComponentState,
  glassmorphism: 'none' as GlassmorphismType,
  animation: 'none' as AnimationType
};

// ==========================================
// EXPORT TYPES
// ==========================================

export type {
  ComponentSize,
  ComponentVariant,
  ComponentState,
  AnimationType,
  GlassmorphismType,
  ComponentComposition,
  ThemeIntegration
};

export {
  componentSizes,
  componentVariants,
  componentStates,
  animationPatterns,
  glassmorphismPatterns,
  createComponentClasses,
  createResponsiveClasses,
  isValidSize,
  isValidVariant,
  isValidState,
  defaultComponentProps
};
