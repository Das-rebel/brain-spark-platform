// Brain Spark Base Component Architecture
// Defines common interfaces, prop types, and component patterns
export const componentSizes = {
    xs: 'text-xs px-2 py-1',
    sm: 'text-sm px-3 py-1.5',
    md: 'text-base px-4 py-2',
    lg: 'text-lg px-6 py-3',
    xl: 'text-xl px-8 py-4'
};
export const componentVariants = {
    primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    navy: 'bg-navy-default text-navy-foreground hover:bg-navy-600',
    sage: 'bg-sage-default text-sage-foreground hover:bg-sage-600',
    actionable: 'bg-actionable-default text-actionable-foreground hover:bg-actionable-600',
    ghost: 'hover:bg-accent hover:text-accent-foreground',
    outline: 'border border-border bg-background hover:bg-accent',
    destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
};
export const componentStates = {
    default: '',
    hover: 'hover:scale-105 hover:shadow-lg',
    active: 'active:scale-95',
    disabled: 'opacity-50 cursor-not-allowed pointer-events-none',
    loading: 'opacity-75 cursor-wait',
    error: 'border-destructive text-destructive'
};
export const animationPatterns = {
    floating: 'animate-floating',
    'fade-in': 'animate-fade-in',
    'slide-in': 'animate-slide-in-right',
    'scale-in': 'animate-scale-in',
    none: ''
};
export const glassmorphismPatterns = {
    none: '',
    light: 'glassmorphism-light',
    medium: 'glassmorphism',
    strong: 'glassmorphism-strong',
    pink: 'glassmorphism-pink',
    navy: 'glassmorphism-navy',
    actionable: 'glassmorphism-actionable'
};
// ==========================================
// UTILITY FUNCTIONS
// ==========================================
export const createComponentClasses = (baseClasses, variant, size, state, glassmorphism, animation, additionalClasses) => {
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
export const createResponsiveClasses = (baseClasses, breakpoint) => {
    if (!breakpoint)
        return baseClasses;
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
export const isValidSize = (size) => {
    return Object.keys(componentSizes).includes(size);
};
export const isValidVariant = (variant) => {
    return Object.keys(componentVariants).includes(variant);
};
export const isValidState = (state) => {
    return Object.keys(componentStates).includes(state);
};
// ==========================================
// DEFAULT PROPS
// ==========================================
export const defaultComponentProps = {
    size: 'md',
    variant: 'primary',
    state: 'default',
    glassmorphism: 'none',
    animation: 'none'
};
