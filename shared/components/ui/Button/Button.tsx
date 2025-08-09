/* Brain Spark Knowledge Management Platform - Button Component */
/* Implementation based on TreeQuest Agent 2 recommendations */

import React, { forwardRef } from 'react';
import { cn } from '../../../utils/classNames';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'actionable' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  glassmorphism?: boolean;
  floating?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      glassmorphism = false,
      floating = false,
      children,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseClasses = [
      // Base button styles
      'inline-flex items-center justify-center',
      'font-medium rounded-lg transition-all duration-300',
      'focus:outline-none focus:ring-2 focus:ring-offset-2',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      'relative overflow-hidden',
    ];

    const sizeClasses = {
      sm: ['px-3 py-1.5 text-sm', 'min-h-[2rem]'],
      md: ['px-4 py-2 text-base', 'min-h-[2.5rem]'],
      lg: ['px-6 py-3 text-lg', 'min-h-[3rem]'],
    };

    const variantClasses = {
      primary: [
        'bg-primary text-primary-foreground',
        'hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25',
        'focus:ring-primary/50',
        'active:scale-95',
      ],
      secondary: [
        'bg-secondary text-secondary-foreground',
        'hover:bg-secondary/90 hover:shadow-lg hover:shadow-secondary/25',
        'focus:ring-secondary/50',
        'active:scale-95',
      ],
      actionable: [
        'bg-actionable text-white',
        'hover:bg-actionable-600 hover:shadow-lg hover:shadow-actionable/25',
        'focus:ring-actionable/50',
        'active:scale-95',
        'relative',
        // Actionable gradient effect
        'before:absolute before:inset-0 before:bg-gradient-to-r',
        'before:from-actionable-600 before:to-actionable-primary',
        'before:opacity-0 before:transition-opacity before:duration-300',
        'hover:before:opacity-100',
      ],
      ghost: [
        'bg-transparent text-foreground',
        'hover:bg-muted hover:shadow-md',
        'focus:ring-muted',
        'border border-border',
        'active:scale-95',
      ],
      outline: [
        'bg-transparent text-primary',
        'border border-primary',
        'hover:bg-primary hover:text-primary-foreground',
        'focus:ring-primary/50',
        'active:scale-95',
      ],
    };

    const conditionalClasses = [
      fullWidth && 'w-full',
      glassmorphism && [
        'backdrop-blur-md',
        'bg-white/10 dark:bg-black/10',
        'border border-white/20 dark:border-white/10',
        'shadow-lg',
      ],
      floating && 'animate-floating',
      isLoading && 'pointer-events-none',
    ];

    const combinedClasses = cn(
      baseClasses,
      sizeClasses[size],
      variantClasses[variant],
      conditionalClasses,
      className
    );

    return (
      <button
        ref={ref}
        className={combinedClasses}
        disabled={disabled || isLoading}
        {...props}
      >
        {/* Loading spinner */}
        {isLoading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        )}

        {/* Left icon */}
        {!isLoading && leftIcon && (
          <span className="mr-2 flex-shrink-0">{leftIcon}</span>
        )}

        {/* Button content */}
        <span className="relative z-10 flex items-center">
          {isLoading ? loadingText || 'Loading...' : children}
        </span>

        {/* Right icon */}
        {!isLoading && rightIcon && (
          <span className="ml-2 flex-shrink-0">{rightIcon}</span>
        )}

        {/* Shimmer effect for actionable variant */}
        {variant === 'actionable' && !isLoading && (
          <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
          </div>
        )}

        {/* Ripple effect */}
        <span className="absolute inset-0 overflow-hidden rounded-lg">
          <span className="absolute inset-0 transform scale-0 bg-current opacity-20 rounded-lg transition-transform duration-200 group-active:scale-100"></span>
        </span>
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };