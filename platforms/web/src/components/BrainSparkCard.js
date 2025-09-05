import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../lib/utils';
export const BrainSparkCard = ({ title, description, icon, iconColor = '#2D3748', gradient = 'primary', onClick, className, children, role, 'aria-label': ariaLabel }) => {
    const getGradientClass = (type) => {
        switch (type) {
            case 'primary':
                return 'bg-gradient-to-br from-purple-600 to-indigo-700';
            case 'sakura':
                return 'bg-gradient-to-br from-pink-300 to-pink-400';
            case 'washi':
                return 'bg-gradient-to-br from-amber-50 to-amber-100';
            case 'gold':
                return 'bg-gradient-to-br from-yellow-300 to-yellow-400';
            case 'bamboo':
                return 'bg-gradient-to-br from-green-600 to-green-700';
            default:
                return 'bg-gradient-to-br from-purple-600 to-indigo-700';
        }
    };
    const getTextColor = (type) => {
        switch (type) {
            case 'primary':
            case 'bamboo':
                return 'text-white';
            case 'sakura':
            case 'washi':
            case 'gold':
                return 'text-gray-800';
            default:
                return 'text-white';
        }
    };
    const baseClasses = `
    relative overflow-hidden rounded-2xl shadow-lg transition-all duration-250 ease-out
    ${onClick ? 'cursor-pointer hover:shadow-xl hover:-translate-y-1' : ''}
    ${getGradientClass(gradient)}
  `;
    const handleClick = () => {
        if (onClick) {
            onClick();
        }
    };
    return (_jsxs("div", { className: cn(baseClasses, className), onClick: handleClick, role: role || (onClick ? 'button' : undefined), tabIndex: onClick ? 0 : undefined, "aria-label": ariaLabel, onKeyDown: (e) => {
            if (onClick && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onClick();
            }
        }, children: [_jsx("div", { className: "absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white/5" }), _jsxs("div", { className: "relative p-6", children: [_jsxs("div", { className: "flex items-center gap-3 mb-3", children: [icon && (_jsx("div", { className: "w-10 h-10 rounded-lg flex items-center justify-center text-xl", style: {
                                    backgroundColor: iconColor + '1A', // 10% opacity
                                    color: iconColor
                                }, children: icon })), _jsx("h3", { className: cn("text-lg font-medium leading-tight flex-1", getTextColor(gradient)), children: title })] }), description && (_jsx("p", { className: cn("text-sm mb-4 leading-relaxed opacity-90", getTextColor(gradient)), children: description })), children && (_jsx("div", { className: "mt-4", children: children }))] }), onClick && (_jsx("div", { className: "absolute inset-0 bg-white/5 opacity-0 hover:opacity-100 transition-opacity duration-200" }))] }));
};
// Pre-configured card variants for common use cases
export const BrainSparkFeatureCard = ({ title, description, icon, onClick }) => (_jsx(BrainSparkCard, { title: title, description: description, icon: icon, gradient: "sakura", onClick: onClick, className: "w-full" }));
export const BrainSparkStatCard = ({ value, label, change, icon }) => (_jsx(BrainSparkCard, { title: value, description: label, icon: icon, gradient: "washi", className: "min-w-[140px]", children: _jsx("div", { className: cn("inline-block px-2 py-1 rounded text-xs font-medium", change.startsWith('+')
            ? "bg-green-100 text-green-800"
            : "bg-red-100 text-red-800"), children: change }) }));
export const BrainSparkActionCard = ({ title, description, icon, action, onClick }) => (_jsx(BrainSparkCard, { title: title, description: description, icon: icon, gradient: "primary", onClick: onClick, className: "w-full", children: _jsx("button", { className: "mt-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium text-white transition-colors", children: action }) }));
