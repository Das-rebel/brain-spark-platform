import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
}

const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, label, description, size = 'md', id, ...props }, ref) => {
    const switchId = id || `switch-${Math.random().toString(36).substr(2, 9)}`;

    const sizes = {
      sm: {
        track: 'h-4 w-7',
        thumb: 'h-3 w-3',
        translate: 'translate-x-3',
      },
      md: {
        track: 'h-5 w-9',
        thumb: 'h-4 w-4',
        translate: 'translate-x-4',
      },
      lg: {
        track: 'h-6 w-11',
        thumb: 'h-5 w-5',
        translate: 'translate-x-5',
      },
    };

    return (
      <div className="flex items-start space-x-3">
        <div className="flex items-center">
          <label
            htmlFor={switchId}
            className={cn(
              'relative inline-flex cursor-pointer items-center',
              props.disabled && 'cursor-not-allowed opacity-50'
            )}
          >
            <input
              type="checkbox"
              id={switchId}
              ref={ref}
              className="sr-only"
              {...props}
            />
            <div
              className={cn(
                'relative rounded-full transition-colors duration-200 ease-in-out',
                'bg-sage-200 peer-checked:bg-sage-600',
                'peer-focus:ring-2 peer-focus:ring-sage-500 peer-focus:ring-offset-2',
                'peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
                sizes[size].track,
                className
              )}
            >
              <div
                className={cn(
                  'absolute left-0.5 top-0.5 rounded-full bg-white transition-transform duration-200 ease-in-out',
                  'peer-checked:translate-x-full',
                  sizes[size].thumb,
                  `peer-checked:${sizes[size].translate}`
                )}
              />
            </div>
          </label>
        </div>
        {(label || description) && (
          <div className="flex-1">
            {label && (
              <label
                htmlFor={switchId}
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
        )}
      </div>
    );
  }
);

Switch.displayName = 'Switch';

export { Switch };