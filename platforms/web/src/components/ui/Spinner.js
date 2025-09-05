import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cn } from '../../lib/utils';
const Spinner = forwardRef(({ className, size = 'md', variant = 'default', ...props }, ref) => {
    const sizes = {
        sm: 'h-4 w-4',
        md: 'h-6 w-6',
        lg: 'h-8 w-8',
        xl: 'h-12 w-12',
    };
    const variants = {
        default: 'text-sage-600',
        primary: 'text-ink-900',
        secondary: 'text-ink-500',
    };
    return (_jsx("div", { ref: ref, className: cn('animate-spin rounded-full border-2 border-current border-t-transparent', sizes[size], variants[variant], className), role: "status", "aria-label": "Loading", ...props, children: _jsx("span", { className: "sr-only", children: "Loading..." }) }));
});
Spinner.displayName = 'Spinner';
export { Spinner };
