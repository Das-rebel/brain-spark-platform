/* Brain Spark Knowledge Management Platform - Card Component */
/* Implementation based on TreeQuest Agent 2 recommendations */

import React, { forwardRef } from 'react';
import { cn } from '../../../utils/classNames';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glassmorphism' | 'elevated' | 'outlined' | 'actionable';
  size?: 'sm' | 'md' | 'lg';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  floating?: boolean;
  gradient?: boolean;
  children: React.ReactNode;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      size = 'md',
      padding = 'md',
      interactive = false,
      floating = false,
      gradient = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = [
      'relative overflow-hidden transition-all duration-300',
      'rounded-xl border',
    ];

    const sizeClasses = {
      sm: 'min-h-[120px]',
      md: 'min-h-[160px]',
      lg: 'min-h-[200px]',
    };

    const paddingClasses = {
      none: 'p-0',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    };

    const variantClasses = {
      default: [
        'bg-card text-card-foreground',
        'border-border',
        'shadow-md',
      ],
      glassmorphism: [
        'glassmorphism',
        'border-white/20 dark:border-white/10',
        'text-foreground',
      ],
      elevated: [
        'bg-card text-card-foreground',
        'border-border',
        'shadow-lg shadow-primary/5',
        'hover:shadow-xl hover:shadow-primary/10',
      ],
      outlined: [
        'bg-transparent text-foreground',
        'border-border border-2',
        'hover:border-primary/50',
      ],
      actionable: [
        'bg-gradient-to-br from-actionable-light to-actionable-secondary/10',
        'border-actionable-primary/20',
        'text-foreground',
        'shadow-lg shadow-actionable/10',
      ],
    };

    const conditionalClasses = [
      interactive && [
        'cursor-pointer',
        'hover:shadow-lg hover:-translate-y-1',
        'active:scale-98',
        'brain-spark-card-hover',
      ],
      floating && 'animate-floating',
      gradient && [
        'bg-gradient-to-br from-primary/5 via-secondary/10 to-actionable/5',
        'before:absolute before:inset-0 before:bg-gradient-to-r',
        'before:from-transparent before:via-white/5 before:to-transparent',
        'before:opacity-0 hover:before:opacity-100',
        'before:transition-opacity before:duration-500',
      ],
    ];

    const combinedClasses = cn(
      baseClasses,
      sizeClasses[size],
      paddingClasses[padding],
      variantClasses[variant],
      conditionalClasses,
      className
    );

    return (
      <div ref={ref} className={combinedClasses} {...props}>
        {/* Background particles for actionable variant */}
        {variant === 'actionable' && (
          <div className="absolute inset-0 particle-bg opacity-30" />
        )}

        {/* Shimmer effect for interactive cards */}
        {interactive && (
          <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
          </div>
        )}

        {/* Content wrapper */}
        <div className="relative z-10">{children}</div>

        {/* Border gradient for glassmorphism */}
        {variant === 'glassmorphism' && (
          <div className="absolute inset-0 rounded-xl p-px bg-gradient-to-r from-primary/20 via-secondary/30 to-actionable/20">
            <div className="absolute inset-px rounded-xl bg-inherit" />
          </div>
        )}
      </div>
    );
  }
);

Card.displayName = 'Card';

// Card sub-components for better organization
export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1.5 pb-6', className)}
      {...props}
    >
      {children}
    </div>
  )
);

CardHeader.displayName = 'CardHeader';

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
}

export const CardTitle = forwardRef<HTMLParagraphElement, CardTitleProps>(
  ({ className, children, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn(
        'text-lg font-semibold leading-none tracking-tight',
        'text-foreground',
        className
      )}
      {...props}
    >
      {children}
    </h3>
  )
);

CardTitle.displayName = 'CardTitle';

export interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
}

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className, children, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    >
      {children}
    </p>
  )
);

CardDescription.displayName = 'CardDescription';

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn('pt-0', className)} {...props}>
      {children}
    </div>
  )
);

CardContent.displayName = 'CardContent';

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center pt-6', className)}
      {...props}
    >
      {children}
    </div>
  )
);

CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };