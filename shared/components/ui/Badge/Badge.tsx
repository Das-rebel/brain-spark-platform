/* Brain Spark Knowledge Management Platform - Badge Component */
/* Implementation based on TreeQuest Agent 2 recommendations */

import React, { forwardRef } from 'react';
import { cn } from '../../../utils/classNames';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'actionable' | 'success' | 'warning' | 'error' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  pill?: boolean;
  removable?: boolean;
  onRemove?: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  (
    {
      variant = 'default',
      size = 'md',
      pill = false,
      removable = false,
      onRemove,
      icon,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = [
      'inline-flex items-center justify-center',
      'font-medium transition-all duration-200',
      'focus:outline-none focus:ring-2 focus:ring-offset-1',
    ];

    const sizeClasses = {
      sm: ['px-2 py-0.5 text-xs', 'h-5'],
      md: ['px-2.5 py-1 text-sm', 'h-6'],
      lg: ['px-3 py-1.5 text-base', 'h-7'],
    };

    const variantClasses = {
      default: [
        'bg-muted text-muted-foreground',
        'hover:bg-muted/80',
        'focus:ring-muted',
      ],
      primary: [
        'bg-primary text-primary-foreground',
        'hover:bg-primary/80',
        'focus:ring-primary/50',
        'shadow-sm shadow-primary/20',
      ],
      secondary: [
        'bg-secondary text-secondary-foreground',
        'hover:bg-secondary/80',
        'focus:ring-secondary/50',
        'shadow-sm shadow-secondary/20',
      ],
      actionable: [
        'bg-actionable text-white',
        'hover:bg-actionable-600',
        'focus:ring-actionable/50',
        'shadow-sm shadow-actionable/25',
        'relative overflow-hidden',
        // Actionable gradient effect
        'before:absolute before:inset-0',
        'before:bg-gradient-to-r before:from-actionable-600 before:to-actionable-primary',
        'before:opacity-0 before:transition-opacity before:duration-200',
        'hover:before:opacity-100',
      ],
      success: [
        'bg-green-100 text-green-800',
        'hover:bg-green-200',
        'focus:ring-green-500/50',
        'dark:bg-green-900/20 dark:text-green-400',
      ],
      warning: [
        'bg-yellow-100 text-yellow-800',
        'hover:bg-yellow-200',
        'focus:ring-yellow-500/50',
        'dark:bg-yellow-900/20 dark:text-yellow-400',
      ],
      error: [
        'bg-red-100 text-red-800',
        'hover:bg-red-200',
        'focus:ring-red-500/50',
        'dark:bg-red-900/20 dark:text-red-400',
      ],
      outline: [
        'bg-transparent text-foreground',
        'border border-border',
        'hover:bg-muted/50',
        'focus:ring-primary/50',
      ],
    };

    const shapeClasses = pill ? 'rounded-full' : 'rounded-md';

    const combinedClasses = cn(
      baseClasses,
      sizeClasses[size],
      variantClasses[variant],
      shapeClasses,
      className
    );

    return (
      <div ref={ref} className={combinedClasses} {...props}>
        {/* Left icon */}
        {icon && (
          <span className={cn('flex-shrink-0', children && 'mr-1.5')}>
            {typeof icon === 'string' ? (
              <span className={cn('w-3 h-3', size === 'lg' && 'w-4 h-4')}>{icon}</span>
            ) : (
              <span className={cn('w-3 h-3', size === 'lg' && 'w-4 h-4')}>{icon}</span>
            )}
          </span>
        )}

        {/* Badge content */}
        <span className="relative z-10 truncate">{children}</span>

        {/* Remove button */}
        {removable && (
          <button
            type="button"
            onClick={onRemove}
            className={cn(
              'flex-shrink-0 ml-1.5 rounded-full p-0.5',
              'hover:bg-black/10 dark:hover:bg-white/10',
              'focus:outline-none focus:bg-black/10 dark:focus:bg-white/10',
              'transition-colors duration-150'
            )}
            aria-label="Remove badge"
          >
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}

        {/* Shimmer effect for actionable variant */}
        {variant === 'actionable' && (
          <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-200">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
        )}
      </div>
    );
  }
);

Badge.displayName = 'Badge';

// Badge group component for managing multiple badges
export interface BadgeGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  spacing?: 'sm' | 'md' | 'lg';
  wrap?: boolean;
}

export const BadgeGroup = forwardRef<HTMLDivElement, BadgeGroupProps>(
  ({ className, children, spacing = 'md', wrap = true, ...props }, ref) => {
    const spacingClasses = {
      sm: 'gap-1',
      md: 'gap-2',
      lg: 'gap-3',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center',
          spacingClasses[spacing],
          wrap && 'flex-wrap',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

BadgeGroup.displayName = 'BadgeGroup';

export { Badge };