import { jsx as _jsx } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Card Component */
/* Implementation based on TreeQuest Agent 2 recommendations */
import { forwardRef } from 'react';
import { cn } from '../utils';
const Card = forwardRef(({ className, variant = 'default', padding = 'md', ...props }, ref) => {
    const paddingClasses = {
        none: '',
        sm: 'p-3',
        md: 'p-6',
        lg: 'p-8',
    };
    const variantClasses = {
        default: 'bg-white border border-gray-200',
        outlined: 'bg-transparent border-2 border-gray-300',
        elevated: 'bg-white shadow-lg border-0',
    };
    return (_jsx("div", { ref: ref, className: cn('rounded-xl transition-all duration-200', paddingClasses[padding], variantClasses[variant], className), ...props }));
});
Card.displayName = 'Card';
const CardHeader = forwardRef(({ className, spacing = 'md', ...props }, ref) => {
    const spacingClasses = {
        none: '',
        sm: 'space-y-2',
        md: 'space-y-3',
        lg: 'space-y-4',
    };
    return (_jsx("div", { ref: ref, className: cn(spacingClasses[spacing], className), ...props }));
});
CardHeader.displayName = 'CardHeader';
const CardTitle = forwardRef(({ className, size = 'lg', children, ...props }, ref) => {
    const sizeClasses = {
        sm: 'text-lg font-semibold',
        md: 'text-xl font-semibold',
        lg: 'text-2xl font-bold',
        xl: 'text-3xl font-bold',
    };
    return (_jsx("h3", { ref: ref, className: cn(sizeClasses[size], 'text-gray-900', className), ...props, children: children }));
});
CardTitle.displayName = 'CardTitle';
const CardDescription = forwardRef(({ className, variant = 'default', children, ...props }, ref) => {
    const variantClasses = {
        default: 'text-gray-600',
        muted: 'text-gray-500',
        accent: 'text-blue-600',
    };
    return (_jsx("p", { ref: ref, className: cn('text-sm leading-relaxed', variantClasses[variant], className), ...props, children: children }));
});
CardDescription.displayName = 'CardDescription';
const CardContent = forwardRef(({ className, padding = 'md', ...props }, ref) => {
    const paddingClasses = {
        none: '',
        sm: 'p-3',
        md: 'p-6',
        lg: 'p-8',
    };
    return (_jsx("div", { ref: ref, className: cn(paddingClasses[padding], className), ...props }));
});
CardContent.displayName = 'CardContent';
const CardFooter = forwardRef(({ className, alignment = 'left', ...props }, ref) => {
    const alignmentClasses = {
        left: 'justify-start',
        center: 'justify-center',
        right: 'justify-end',
        between: 'justify-between',
    };
    return (_jsx("div", { ref: ref, className: cn('flex items-center', alignmentClasses[alignment], className), ...props }));
});
CardFooter.displayName = 'CardFooter';
export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
