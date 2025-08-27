/* Brain Spark Knowledge Management Platform - Input Component */
/* Implementation based on TreeQuest Agent 2 recommendations */

import React, { forwardRef } from 'react';
import { cn } from '../../../utils/classNames';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: 'default' | 'glassmorphism' | 'actionable' | 'search';
  inputSize?: 'sm' | 'md' | 'lg';
  error?: boolean;
  errorMessage?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
  label?: string;
  required?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant = 'default',
      inputSize = 'md',
      error = false,
      errorMessage,
      helperText,
      leftIcon,
      rightIcon,
      isLoading = false,
      label,
      required = false,
      className,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    const baseClasses = [
      'w-full border transition-all duration-200',
      'focus:outline-none focus:ring-2 focus:ring-offset-1',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      'placeholder:text-muted-foreground',
    ];

    const sizeClasses = {
      sm: [
        'h-8 px-3 py-1 text-sm',
        leftIcon && 'pl-8',
        rightIcon && 'pr-8',
      ],
      md: [
        'h-10 px-3 py-2 text-base',
        leftIcon && 'pl-10',
        rightIcon && 'pr-10',
      ],
      lg: [
        'h-12 px-4 py-3 text-lg',
        leftIcon && 'pl-12',
        rightIcon && 'pr-12',
      ],
    };

    const variantClasses = {
      default: [
        'bg-input-background border-border rounded-lg',
        'focus:border-primary focus:ring-primary/20',
        error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : '',
      ],
      glassmorphism: [
        'glassmorphism-light border-white/30',
        'focus:border-primary/50 focus:ring-primary/20',
        'placeholder:text-white/60 dark:placeholder:text-white/40',
        error ? 'border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20' : '',
      ],
      actionable: [
        'bg-actionable-light/20 border-actionable-primary/30 rounded-lg',
        'focus:border-actionable-primary focus:ring-actionable/20',
        'text-actionable-primary placeholder:text-actionable-primary/60',
        error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : '',
      ],
      search: [
        'bg-muted/50 border-muted rounded-full',
        'focus:bg-background focus:border-primary focus:ring-primary/20',
        error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : '',
      ],
    };

    const iconSizeClasses = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    };

    const iconPositionClasses = {
      sm: { left: 'left-2', right: 'right-2' },
      md: { left: 'left-3', right: 'right-3' },
      lg: { left: 'left-4', right: 'right-4' },
    };

    const combinedClasses = cn(
      baseClasses,
      sizeClasses[inputSize],
      variantClasses[variant],
      className
    );

    return (
      <div className="w-full">
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-foreground mb-2"
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        {/* Input wrapper */}
        <div className="relative">
          {/* Left icon */}
          {leftIcon && (
            <div
              className={cn(
                'absolute top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none',
                iconPositionClasses[inputSize].left
              )}
            >
              {React.cloneElement(leftIcon as React.ReactElement, {
                className: cn(iconSizeClasses[inputSize]),
              })}
            </div>
          )}

          {/* Input field */}
          <input
            ref={ref}
            id={inputId}
            className={combinedClasses}
            disabled={disabled || isLoading}
            aria-invalid={error}
            aria-describedby={
              errorMessage
                ? `${inputId}-error`
                : helperText
                ? `${inputId}-helper`
                : undefined
            }
            {...props}
          />

          {/* Right icon or loading spinner */}
          <div
            className={cn(
              'absolute top-1/2 -translate-y-1/2 text-muted-foreground',
              iconPositionClasses[inputSize].right
            )}
          >
            {isLoading ? (
              <svg
                className={cn('animate-spin', iconSizeClasses[inputSize])}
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
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            ) : (
              rightIcon &&
              React.cloneElement(rightIcon as React.ReactElement, {
                className: cn(iconSizeClasses[inputSize]),
              })
            )}
          </div>

          {/* Focus ring enhancement for glassmorphism */}
          {variant === 'glassmorphism' && (
            <div className="absolute inset-0 rounded-lg opacity-0 focus-within:opacity-100 transition-opacity duration-200 pointer-events-none">
              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary/10 via-secondary/10 to-actionable/10" />
            </div>
          )}
        </div>

        {/* Helper text or error message */}
        {(helperText || errorMessage) && (
          <div className="mt-1.5">
            {error && errorMessage ? (
              <p
                id={`${inputId}-error`}
                className="text-sm text-red-600 dark:text-red-400 flex items-center"
              >
                <svg
                  className="w-4 h-4 mr-1 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                {errorMessage}
              </p>
            ) : (
              helperText && (
                <p
                  id={`${inputId}-helper`}
                  className="text-sm text-muted-foreground"
                >
                  {helperText}
                </p>
              )
            )}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

// Textarea component for longer text inputs
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: 'default' | 'glassmorphism' | 'actionable';
  textareaSize?: 'sm' | 'md' | 'lg';
  error?: boolean;
  errorMessage?: string;
  helperText?: string;
  label?: string;
  required?: boolean;
  resize?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      variant = 'default',
      textareaSize = 'md',
      error = false,
      errorMessage,
      helperText,
      label,
      required = false,
      resize = true,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;

    const baseClasses = [
      'w-full border transition-all duration-200',
      'focus:outline-none focus:ring-2 focus:ring-offset-1',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      'placeholder:text-muted-foreground',
      !resize && 'resize-none',
    ];

    const sizeClasses = {
      sm: 'min-h-[80px] p-3 text-sm',
      md: 'min-h-[120px] p-4 text-base',
      lg: 'min-h-[160px] p-5 text-lg',
    };

    const variantClasses = {
      default: [
        'bg-input-background border-border rounded-lg',
        'focus:border-primary focus:ring-primary/20',
        error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : '',
      ],
      glassmorphism: [
        'glassmorphism-light border-white/30',
        'focus:border-primary/50 focus:ring-primary/20',
        'placeholder:text-white/60 dark:placeholder:text-white/40',
        error ? 'border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20' : '',
      ],
      actionable: [
        'bg-actionable-light/20 border-actionable-primary/30 rounded-lg',
        'focus:border-actionable-primary focus:ring-actionable/20',
        'text-actionable-primary placeholder:text-actionable-primary/60',
        error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : '',
      ],
    };

    const combinedClasses = cn(
      baseClasses,
      sizeClasses[textareaSize],
      variantClasses[variant],
      className
    );

    return (
      <div className="w-full">
        {/* Label */}
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-medium text-foreground mb-2"
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        {/* Textarea wrapper */}
        <div className="relative">
          <textarea
            ref={ref}
            id={textareaId}
            className={combinedClasses}
            aria-invalid={error}
            aria-describedby={
              errorMessage
                ? `${textareaId}-error`
                : helperText
                ? `${textareaId}-helper`
                : undefined
            }
            {...props}
          />

          {/* Focus ring enhancement for glassmorphism */}
          {variant === 'glassmorphism' && (
            <div className="absolute inset-0 rounded-lg opacity-0 focus-within:opacity-100 transition-opacity duration-200 pointer-events-none">
              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary/10 via-secondary/10 to-actionable/10" />
            </div>
          )}
        </div>

        {/* Helper text or error message */}
        {(helperText || errorMessage) && (
          <div className="mt-1.5">
            {error && errorMessage ? (
              <p
                id={`${textareaId}-error`}
                className="text-sm text-red-600 dark:text-red-400 flex items-center"
              >
                <svg
                  className="w-4 h-4 mr-1 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                {errorMessage}
              </p>
            ) : (
              helperText && (
                <p
                  id={`${textareaId}-helper`}
                  className="text-sm text-muted-foreground"
                >
                  {helperText}
                </p>
              )
            )}
          </div>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export { Input };