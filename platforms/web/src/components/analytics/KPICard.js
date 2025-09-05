import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrainSparkCard } from '../BrainSparkCard';
export const KPICard = ({ title, value, change, icon, trend, subtitle, className = '' }) => {
    const getTrendColor = (trend) => {
        switch (trend) {
            case 'up':
                return 'text-green-600 bg-green-50';
            case 'down':
                return 'text-red-600 bg-red-50';
            case 'neutral':
            default:
                return 'text-gray-600 bg-gray-50';
        }
    };
    const getTrendIcon = (trend) => {
        switch (trend) {
            case 'up':
                return '📈';
            case 'down':
                return '📉';
            case 'neutral':
            default:
                return '➡️';
        }
    };
    const formatChange = (change) => {
        if (change.startsWith('+') || change.startsWith('-')) {
            return change;
        }
        return `+${change}`;
    };
    return (_jsx(BrainSparkCard, { title: title, icon: icon, gradient: "washi", className: `w-full ${className}`, role: "region", "aria-label": `${title} KPI card showing ${value} with ${change} change`, children: _jsxs("div", { className: "mt-4 space-y-3", children: [_jsxs("div", { className: "flex items-end gap-2", children: [_jsx("span", { className: "text-3xl font-bold text-gray-800 leading-none", children: value }), subtitle && (_jsx("span", { className: "text-sm text-gray-600 mb-1", children: subtitle }))] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: `
            inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium
            ${getTrendColor(trend)}
          `, children: [_jsx("span", { className: "text-xs", "aria-hidden": "true", children: getTrendIcon(trend) }), _jsx("span", { children: formatChange(change) })] }), _jsx("span", { className: "text-xs text-gray-500", children: "vs last period" })] }), typeof value === 'string' && value.includes('%') && (_jsx("div", { className: "w-full bg-gray-200 rounded-full h-1.5", children: _jsx("div", { className: "bg-gradient-to-r from-purple-500 to-indigo-600 h-1.5 rounded-full transition-all duration-1000 ease-out", style: {
                            width: `${Math.min(parseInt(value.replace('%', '')), 100)}%`
                        }, "aria-hidden": "true" }) }))] }) }));
};
export default KPICard;
