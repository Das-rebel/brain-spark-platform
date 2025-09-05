import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const LoadingSpinner = ({ size = 'md', message, fullScreen = true, className = '' }) => {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-8 h-8',
        lg: 'w-12 h-12'
    };
    const spinner = (_jsxs("div", { className: `flex flex-col items-center justify-center space-y-4 ${className}`, children: [_jsx("div", { className: `${sizeClasses[size]} border-2 border-sage-200 border-t-sage-500 rounded-full animate-spin`, role: "status", "aria-label": "Loading" }), message && (_jsx("p", { className: "text-ink-600 text-sm font-medium animate-pulse", children: message }))] }));
    if (fullScreen) {
        return (_jsx("div", { className: "min-h-screen bg-cream-50 flex items-center justify-center", children: spinner }));
    }
    return spinner;
};
export default LoadingSpinner;
