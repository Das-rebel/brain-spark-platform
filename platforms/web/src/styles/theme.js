// Brain Spark Theme Configuration
// Japanese stationery-inspired design system
export const brainSparkColors = {
    // Primary Pink Palette
    primary: {
        50: '#fdf2f8',
        100: '#fce7f3',
        200: '#fbcfe8',
        300: '#f9a8d4',
        400: '#f472b6',
        500: '#e91e63', // Main primary pink
        600: '#db2777',
        700: '#be185d',
        800: '#9d174d',
        900: '#831843',
        default: '#e91e63',
        foreground: '#FBF9F5'
    },
    // Secondary Pink Palette
    secondary: {
        50: '#fef7f9',
        100: '#fdf2f5',
        200: '#fce7f0',
        300: '#fbd1e6',
        400: '#f8c8d4', // Main secondary pink
        500: '#f4a5c7',
        600: '#f087b8',
        700: '#e85a9a',
        800: '#d61f69',
        900: '#b91c47',
        default: '#f8c8d4',
        foreground: '#1A1412'
    },
    // Navy Dark Palette
    navy: {
        50: '#f8fafc',
        100: '#f1f5f9',
        200: '#e2e8f0',
        300: '#cbd5e1',
        400: '#94a3b8',
        500: '#64748b',
        600: '#475569',
        700: '#334155',
        800: '#2c3e50', // Main navy dark
        900: '#1e293b',
        default: '#2c3e50',
        foreground: '#FBF9F5'
    },
    // Sage Green Palette
    sage: {
        50: '#f6f7f6',
        100: '#e3e7e3',
        200: '#c7d0c7',
        300: '#a3b1a3',
        400: '#7c9885', // Main sage green
        500: '#5a7a5a',
        600: '#4a6b4a',
        700: '#3d5a3d',
        800: '#334a33',
        900: '#2b3d2b',
        default: '#7c9885',
        foreground: '#FBF9F5'
    },
    // Actionable Green Palette
    actionable: {
        50: '#ecfdf5',
        100: '#d1fae5',
        200: '#a7f3d0',
        300: '#6ee7b7',
        400: '#34d399',
        500: '#059669', // Main actionable green
        600: '#047857',
        700: '#065f46',
        800: '#064e3b',
        900: '#064e3b',
        default: '#059669',
        foreground: '#FBF9F5'
    },
    // Base Colors
    base: {
        background: '#FBF9F5',
        foreground: '#1A1412',
        card: '#FFFDF7',
        cardForeground: '#1A1412',
        popover: '#FFFDF7',
        popoverForeground: '#1A1412'
    },
    // Semantic Colors
    muted: {
        default: '#F2F0EA',
        foreground: '#6B645C'
    },
    accent: {
        default: '#e91e63',
        foreground: '#FBF9F5'
    },
    destructive: {
        default: '#DC2626',
        foreground: '#FBF9F5'
    },
    border: '#E8E4DB',
    input: '#E8E4DB',
    ring: '#e91e63'
};
export const brainSparkGradients = {
    brainSparkGradient: 'linear-gradient(135deg, #e91e63 0%, #f8c8d4 50%, #2c3e50 100%)',
    brainSparkPinkGradient: 'linear-gradient(135deg, #e91e63 0%, #f8c8d4 100%)',
    brainSparkNavyGradient: 'linear-gradient(135deg, #2c3e50 0%, #7c9885 100%)',
    brainSparkSageGradient: 'linear-gradient(135deg, #7c9885 0%, #059669 100%)',
    paperTexture: 'linear-gradient(135deg, #FBF9F5 0%, #F7F3E9 100%)',
    washiGradient: 'linear-gradient(135deg, #F7F3E9 0%, #F2F0EA 100%)',
    inkGradient: 'linear-gradient(135deg, #2c3e50 0%, #1A202C 100%)',
    sakuraGradient: 'radial-gradient(circle, #e91e63 0%, #f8c8d4 100%)',
    goldGradient: 'linear-gradient(135deg, #F0D175 0%, #D4AF37 100%)',
    backgroundGradient: 'linear-gradient(to bottom, #FBF9F5 0%, #F7F3E9 100%)',
    cardGradient: 'linear-gradient(135deg, #FFFDF7 0%, #FBF9F5 100%)'
};
// Color utility functions
export const getColor = (colorPath) => {
    const path = colorPath.split('.');
    let current = brainSparkColors;
    for (const key of path) {
        if (current[key] === undefined) {
            console.warn(`Color not found: ${colorPath}`);
            return '#000000';
        }
        current = current[key];
    }
    return current;
};
export const getGradient = (gradientName) => {
    return brainSparkGradients[gradientName] || '';
};
// Theme variants
export const lightTheme = {
    ...brainSparkColors,
    mode: 'light'
};
export const darkTheme = {
    ...brainSparkColors,
    mode: 'dark',
    // Override base colors for dark mode
    base: {
        background: '#1A1412',
        foreground: '#FBF9F5',
        card: '#2D3748',
        cardForeground: '#FBF9F5',
        popover: '#2D3748',
        popoverForeground: '#FBF9F5'
    },
    muted: {
        default: '#2D3748',
        foreground: '#A0AEC0'
    }
};
// CSS Custom Properties mapping
export const cssCustomProperties = {
    '--color-primary-default': brainSparkColors.primary.default,
    '--color-secondary-default': brainSparkColors.secondary.default,
    '--color-navy-default': brainSparkColors.navy.default,
    '--color-sage-default': brainSparkColors.sage.default,
    '--color-actionable-default': brainSparkColors.actionable.default,
    '--color-base-background': brainSparkColors.base.background,
    '--color-base-foreground': brainSparkColors.base.foreground,
    '--color-accent-default': brainSparkColors.accent.default,
    '--color-ring': brainSparkColors.ring,
    '--gradient-brain-spark-gradient': brainSparkGradients.brainSparkGradient,
    '--gradient-brain-spark-pink-gradient': brainSparkGradients.brainSparkPinkGradient,
    '--gradient-brain-spark-navy-gradient': brainSparkGradients.brainSparkNavyGradient,
    '--gradient-brain-spark-sage-gradient': brainSparkGradients.brainSparkSageGradient
};
export default brainSparkColors;
