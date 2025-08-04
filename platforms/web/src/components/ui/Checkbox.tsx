import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  description?: string;
  error?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, error, id, ...props }, ref) => {
    const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className="space-y-2">
        <div className="flex items-start space-x-3">
          <div className="flex items-center h-5">
            <input
              type="checkbox"
              id={checkboxId}
              ref={ref}
              className={cn(
                'h-4 w-4 rounded border-sage-300 text-sage-600 transition-colors duration-200',
                'focus:ring-2 focus:ring-sage-500 focus:ring-offset-2',
                'disabled:cursor-not-allowed disabled:opacity-50',
                error && 'border-blush-500 focus:ring-blush-500',
                className
              )}
              {...props}
            />
          </div>
          <div className="flex-1">
            {label && (
              <label
                htmlFor={checkboxId}
                className="text-sm font-medium text-ink-900 cursor-pointer"
              >
                {label}
              </label>
            )}
            {description && (
              <p className="text-xs text-ink-600 mt-1">
                {description}
              </p>
            )}
          </div>
        </div>
        {error && (
          <p className="text-xs text-blush-600 ml-7">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export { Checkbox };