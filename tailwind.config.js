/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./shared/**/*.{js,ts,jsx,tsx,mdx}",
    "./platforms/web/src/**/*.{js,ts,jsx,tsx,mdx}",
    "./platforms/android/app/src/main/assets/web/**/*.{js,ts,jsx,tsx,html}",
  ],
  theme: {
    extend: {
      // Brain Spark Color System
      colors: {
        // CSS Custom Properties Integration
        background: 'var(--bs-color-background-primary)',
        foreground: 'var(--bs-color-text-primary)',
        
        // Primary Brand Colors
        primary: {
          50: '#fdf2f8',
          100: '#fce7f3',
          200: '#fbcfe8',
          300: '#f9a8d4',
          400: '#f472b6',
          500: 'var(--bs-color-primary)', // #e91e63
          600: '#db2777',
          700: '#be185d',
          800: '#9d174d',
          900: '#831843',
          DEFAULT: 'var(--bs-color-primary)',
          foreground: 'var(--bs-color-primary-contrast)',
        },
        
        // Secondary Brand Colors  
        secondary: {
          50: '#fefcfd',
          100: 'var(--bs-color-secondary)', // #f8c8d4
          200: '#f5b5c6',
          300: '#f2a3b8',
          400: '#ef90aa',
          500: '#ec7e9c',
          600: '#d76b8e',
          700: '#c25880',
          800: '#ad4672',
          900: '#983364',
          DEFAULT: 'var(--bs-color-secondary)',
          foreground: 'var(--bs-color-secondary-contrast)',
        },
        
        // Neutral System
        navy: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: 'var(--bs-color-navy-light)', // #34495e
          800: 'var(--bs-color-navy-dark)', // #2c3e50
          900: '#1e293b',
          DEFAULT: 'var(--bs-color-navy-dark)',
        },
        
        // Sage Green Accents
        sage: {
          50: '#f6f8f7',
          100: '#ecf0ed',
          200: '#d9e2db',
          300: '#c1d0c4',
          400: '#a3b8a8',
          500: 'var(--bs-color-sage-green)', // #7c9885
          600: '#6b8471',
          700: '#58705d',
          800: '#485c4a',
          900: '#3a4a3c',
          DEFAULT: 'var(--bs-color-sage-green)',
        },
        
        // Actionable Green System
        actionable: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: 'var(--bs-color-actionable-primary)', // #059669
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          DEFAULT: 'var(--bs-color-actionable-primary)',
          foreground: 'var(--bs-color-actionable-contrast)',
        },
        
        // Semantic Colors
        success: 'var(--bs-color-success)',
        warning: 'var(--bs-color-warning)',
        error: 'var(--bs-color-error)',
        info: 'var(--bs-color-info)',
        
        // UI Colors
        border: 'var(--bs-color-border-primary)',
        input: 'var(--bs-color-background-secondary)',
        ring: 'var(--bs-color-primary)',
        muted: {
          DEFAULT: 'var(--bs-color-background-tertiary)',
          foreground: 'var(--bs-color-text-muted)',
        },
        accent: {
          DEFAULT: 'var(--bs-color-secondary)',
          foreground: 'var(--bs-color-secondary-contrast)',
        },
        destructive: {
          DEFAULT: 'var(--bs-color-error)',
          foreground: 'var(--bs-color-text-inverse)',
        },
        card: {
          DEFAULT: 'var(--bs-color-background-secondary)',
          foreground: 'var(--bs-color-text-primary)',
        },
      },
      
      // Typography System
      fontFamily: {
        sans: 'var(--bs-font-family-primary)',
        mono: 'var(--bs-font-family-mono)',
      },
      
      fontSize: {
        xs: ['var(--bs-font-size-xs)', { lineHeight: 'var(--bs-line-height-tight)' }],
        sm: ['var(--bs-font-size-sm)', { lineHeight: 'var(--bs-line-height-tight)' }],
        base: ['var(--bs-font-size-md)', { lineHeight: 'var(--bs-line-height-normal)' }],
        lg: ['var(--bs-font-size-lg)', { lineHeight: 'var(--bs-line-height-normal)' }],
        xl: ['var(--bs-font-size-xl)', { lineHeight: 'var(--bs-line-height-tight)' }],
        '2xl': ['var(--bs-font-size-2xl)', { lineHeight: 'var(--bs-line-height-tight)' }],
        '3xl': ['var(--bs-font-size-3xl)', { lineHeight: 'var(--bs-line-height-tight)' }],
        '4xl': ['var(--bs-font-size-4xl)', { lineHeight: 'var(--bs-line-height-tight)' }],
        '5xl': ['var(--bs-font-size-5xl)', { lineHeight: 'var(--bs-line-height-tight)' }],
        '6xl': ['var(--bs-font-size-6xl)', { lineHeight: 'var(--bs-line-height-tight)' }],
      },
      
      fontWeight: {
        light: 'var(--bs-font-weight-light)',
        normal: 'var(--bs-font-weight-normal)',
        medium: 'var(--bs-font-weight-medium)',
        semibold: 'var(--bs-font-weight-semibold)',
        bold: 'var(--bs-font-weight-bold)',
        extrabold: 'var(--bs-font-weight-extrabold)',
      },
      
      // Spacing System
      spacing: {
        xs: 'var(--bs-space-xs)',
        sm: 'var(--bs-space-sm)',
        md: 'var(--bs-space-md)',
        lg: 'var(--bs-space-lg)',
        xl: 'var(--bs-space-xl)',
        '2xl': 'var(--bs-space-2xl)',
        '3xl': 'var(--bs-space-3xl)',
        '4xl': 'var(--bs-space-4xl)',
        '5xl': 'var(--bs-space-5xl)',
        '6xl': 'var(--bs-space-6xl)',
      },
      
      // Border Radius
      borderRadius: {
        none: 'var(--bs-radius-none)',
        sm: 'var(--bs-radius-sm)',
        DEFAULT: 'var(--bs-radius-md)',
        md: 'var(--bs-radius-md)',
        lg: 'var(--bs-radius-lg)',
        xl: 'var(--bs-radius-xl)',
        '2xl': 'var(--bs-radius-2xl)',
        '3xl': 'var(--bs-radius-3xl)',
        full: 'var(--bs-radius-full)',
      },
      
      // Box Shadow System
      boxShadow: {
        sm: 'var(--bs-shadow-sm)',
        DEFAULT: 'var(--bs-shadow-md)',
        md: 'var(--bs-shadow-md)',
        lg: 'var(--bs-shadow-lg)',
        xl: 'var(--bs-shadow-xl)',
        '2xl': 'var(--bs-shadow-2xl)',
        primary: 'var(--bs-shadow-primary)',
        actionable: 'var(--bs-shadow-actionable)',
        glass: 'var(--bs-shadow-glass)',
      },
      
      // Animation System
      animation: {
        floating: 'floating var(--bs-transition-floating)',
        'floating-delayed': 'floating var(--bs-transition-floating) 2s',
        shimmer: 'shimmer 6s infinite',
        'fade-in': 'fadeIn var(--bs-transition-normal) ease-out',
        'slide-up': 'slideUp var(--bs-transition-normal) ease-out',
        'scale-in': 'scaleIn var(--bs-transition-fast) ease-out',
      },
      
      // Keyframes
      keyframes: {
        floating: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        shimmer: {
          '0%': { left: '-100%' },
          '100%': { left: '100%' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      
      // Transition Timing
      transitionTimingFunction: {
        'brain-spark': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'brain-spark-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      
      transitionDuration: {
        fast: '150ms',
        normal: '250ms',
        slow: '350ms',
      },
      
      // Backdrop Blur
      backdropBlur: {
        glass: 'var(--bs-glass-backdrop-blur)',
        'glass-strong': 'var(--bs-glass-backdrop-blur-strong)',
      },
      
      // Z-Index
      zIndex: {
        dropdown: 'var(--bs-z-index-dropdown)',
        sticky: 'var(--bs-z-index-sticky)',
        fixed: 'var(--bs-z-index-fixed)',
        modal: 'var(--bs-z-index-modal)',
        popover: 'var(--bs-z-index-popover)',
        tooltip: 'var(--bs-z-index-tooltip)',
      },
      
      // Content Width
      maxWidth: {
        'content-sm': 'var(--bs-content-width-sm)',
        'content-md': 'var(--bs-content-width-md)',
        'content-lg': 'var(--bs-content-width-lg)',
        'content-xl': 'var(--bs-content-width-xl)',
        'content-2xl': 'var(--bs-content-width-2xl)',
      },
    },
  },
  plugins: [
    // Custom Brain Spark Utilities
    function({ addUtilities, addComponents, theme }) {
      // Glassmorphism Utilities
      addUtilities({
        '.glass-card': {
          background: 'var(--bs-glass-background)',
          backdropFilter: 'var(--bs-glass-backdrop-blur)',
          border: '1px solid var(--bs-glass-border)',
          boxShadow: 'var(--bs-shadow-glass)',
        },
        '.glass-card-strong': {
          background: 'var(--bs-glass-background-strong)',
          backdropFilter: 'var(--bs-glass-backdrop-blur-strong)',
          border: '1px solid var(--bs-glass-border)',
          boxShadow: 'var(--bs-shadow-glass)',
        },
        '.glass-card-light': {
          background: 'var(--bs-glass-background-light)',
          backdropFilter: 'var(--bs-glass-backdrop-blur)',
          border: '1px solid var(--bs-glass-border)',
          boxShadow: 'var(--bs-shadow-sm)',
        },
      });
      
      // Brain Spark Gradient Utilities
      addUtilities({
        '.bg-brain-spark-gradient': {
          background: 'linear-gradient(135deg, var(--bs-color-primary) 0%, var(--bs-color-navy-dark) 100%)',
        },
        '.bg-brain-spark-pink-gradient': {
          background: 'linear-gradient(135deg, var(--bs-color-secondary) 0%, #f8d7da 100%)',
        },
        '.bg-actionable-gradient': {
          background: 'var(--bs-actionable-gradient)',
        },
        '.text-brain-spark-gradient': {
          background: 'linear-gradient(135deg, var(--bs-color-primary), var(--bs-color-navy-dark))',
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
        },
        '.text-actionable-gradient': {
          background: 'var(--bs-actionable-gradient)',
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
        },
      });
      
      // Particle Background Utility
      addUtilities({
        '.particle-bg': {
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            backgroundImage: [
              'radial-gradient(circle at 20% 50%, rgba(233, 30, 99, 0.08) 0%, transparent 50%)',
              'radial-gradient(circle at 80% 20%, rgba(248, 200, 212, 0.1) 0%, transparent 50%)',
              'radial-gradient(circle at 40% 80%, rgba(44, 62, 80, 0.05) 0%, transparent 50%)',
            ].join(', '),
            pointerEvents: 'none',
          },
        },
      });
      
      // Interactive Hover Effects
      addUtilities({
        '.brain-spark-hover': {
          transition: 'all var(--bs-transition-hover)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: 'var(--bs-shadow-primary)',
          },
        },
        '.brain-spark-card-hover': {
          transition: 'all var(--bs-transition-hover)',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
          },
        },
        '.actionable-hover': {
          transition: 'all var(--bs-transition-hover)',
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: 'var(--bs-shadow-actionable)',
          },
        },
      });
      
      // Component Base Styles
      addComponents({
        '.btn-brain-spark': {
          background: 'var(--bs-color-primary)',
          color: 'var(--bs-color-primary-contrast)',
          padding: `${theme('spacing.md')} ${theme('spacing.xl')}`,
          borderRadius: theme('borderRadius.lg'),
          fontWeight: theme('fontWeight.medium'),
          transition: 'all var(--bs-transition-hover)',
          '&:hover': {
            background: 'var(--bs-color-primary-dark)',
            transform: 'translateY(-1px)',
            boxShadow: 'var(--bs-shadow-primary)',
          },
          '&:focus': {
            outline: 'none',
            boxShadow: `0 0 0 2px var(--bs-color-primary)`,
          },
        },
        '.btn-actionable': {
          background: 'var(--bs-actionable-gradient)',
          color: 'var(--bs-color-actionable-contrast)',
          padding: `${theme('spacing.md')} ${theme('spacing.xl')}`,
          borderRadius: theme('borderRadius.lg'),
          fontWeight: theme('fontWeight.medium'),
          border: 'none',
          transition: 'all var(--bs-transition-hover)',
          '&:hover': {
            background: 'var(--bs-color-actionable-hover)',
            transform: 'translateY(-1px)',
            boxShadow: 'var(--bs-shadow-actionable)',
          },
        },
        '.card-brain-spark': {
          background: 'var(--bs-color-card)',
          color: 'var(--bs-color-card-foreground)',
          borderRadius: theme('borderRadius.xl'),
          padding: theme('spacing.xl'),
          boxShadow: theme('boxShadow.md'),
          border: `1px solid ${theme('colors.border')}`,
        },
      });
    },
  ],
  darkMode: 'class',
}