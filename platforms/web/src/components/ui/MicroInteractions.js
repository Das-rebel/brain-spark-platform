import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../lib/utils';
const MicroInteractions = ({ children, className, effect = 'lift', duration = 'normal', disabled = false }) => {
    const effectClasses = {
        lift: 'hover:-translate-y-1 active:translate-y-0',
        glow: 'hover:shadow-lg hover:shadow-blue-500/25',
        scale: 'hover:scale-105 active:scale-95',
        slide: 'hover:translate-x-1 active:-translate-x-1',
        rotate: 'hover:rotate-3 active:-rotate-3'
    };
    const durationClasses = {
        fast: 'transition-all duration-150',
        normal: 'transition-all duration-300',
        slow: 'transition-all duration-500'
    };
    const baseClasses = [
        'transform',
        'ease-out',
        'cursor-pointer',
        'select-none'
    ];
    const allClasses = cn(baseClasses, effectClasses[effect], durationClasses[duration], disabled && 'pointer-events-none opacity-50', className);
    return (_jsx("div", { className: allClasses, children: children }));
};
export const LoadingSpinner = ({ size = 'md', color = 'primary', className }) => {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-6 h-6',
        lg: 'w-8 h-8'
    };
    const colorClasses = {
        primary: 'text-blue-600',
        secondary: 'text-gray-600',
        white: 'text-white'
    };
    return (_jsx("div", { className: cn('animate-spin', sizeClasses[size], colorClasses[color], className), children: _jsxs("svg", { className: "w-full h-full", fill: "none", viewBox: "0 0 24 24", children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" })] }) }));
};
export const Skeleton = ({ className, lines = 1, height = 'md' }) => {
    const heightClasses = {
        sm: 'h-3',
        md: 'h-4',
        lg: 'h-6'
    };
    return (_jsx("div", { className: cn('space-y-2', className), children: Array.from({ length: lines }).map((_, i) => (_jsx("div", { className: cn('bg-gray-200 rounded animate-pulse', heightClasses[height], i === lines - 1 && 'w-3/4') }, i))) }));
};
export const ProgressBar = ({ progress, size = 'md', variant = 'default', showLabel = false, className }) => {
    const sizeClasses = {
        sm: 'h-1',
        md: 'h-2',
        lg: 'h-3'
    };
    const variantClasses = {
        default: 'bg-blue-600',
        success: 'bg-green-600',
        warning: 'bg-yellow-600',
        error: 'bg-red-600'
    };
    const clampedProgress = Math.max(0, Math.min(100, progress));
    return (_jsxs("div", { className: cn('w-full', className), children: [showLabel && (_jsxs("div", { className: "flex justify-between text-sm text-gray-600 mb-1", children: [_jsx("span", { children: "Progress" }), _jsxs("span", { children: [clampedProgress, "%"] })] })), _jsx("div", { className: cn('bg-gray-200 rounded-full overflow-hidden', sizeClasses[size]), children: _jsx("div", { className: cn('h-full rounded-full transition-all duration-300 ease-out', variantClasses[variant]), style: { width: `${clampedProgress}%` } }) })] }));
};
export const Pulse = ({ children, className, delay = 0 }) => {
    return (_jsx("div", { className: cn('animate-pulse', className), style: { animationDelay: `${delay}ms` }, children: children }));
};
export default MicroInteractions;
