import React, { forwardRef } from 'react';
import { clsx } from 'clsx';

interface FormCheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: React.ReactNode;
  error?: string;
  helperText?: string;
}

export const FormCheckbox = forwardRef<HTMLInputElement, FormCheckboxProps>(
  ({ label, error, helperText, className, id, ...props }, ref) => {
    const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = `${checkboxId}-error`;
    const helperId = `${checkboxId}-helper`;

    return (
      <div className="space-y-2">
        <div className="flex items-start gap-3">
          <input
            ref={ref}
            id={checkboxId}
            type="checkbox"
            className={clsx(
              'mt-1 h-4 w-4 rounded border-input text-primary-default',
              'focus:ring-2 focus:ring-ring focus:ring-offset-2',
              'disabled:cursor-not-allowed disabled:opacity-50',
              {
                'border-destructive-default': error,
              },
              className
            )}
            aria-invalid={!!error}
            aria-describedby={clsx({
              [errorId]: !!error,
              [helperId]: !!helperText,
            })}
            {...props}
          />
          <label
            htmlFor={checkboxId}
            className="text-sm text-base-foreground leading-5 cursor-pointer"
          >
            {label}
          </label>
        </div>
        
        {error && (
          <p
            id={errorId}
            className="text-sm text-destructive-default flex items-center gap-1 ml-7"
            role="alert"
          >
            <svg
              className="h-4 w-4 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {error}
          </p>
        )}
        
        {helperText && !error && (
          <p id={helperId} className="text-sm text-muted-foreground ml-7">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

FormCheckbox.displayName = 'FormCheckbox';