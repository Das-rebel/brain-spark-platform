import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card } from '@/components/ui/Card/Card';
import { Button } from '@/components/ui/Button/Button';
import { Badge } from '@/components/ui/Badge/Badge';
import { useSmartActionables } from '@/hooks/useSmartActionables';
const ActionableCard = ({ actionable, onComplete, onDismiss }) => {
    const getActionIcon = (type) => {
        switch (type) {
            case 'create_learning_path': return '🛤️';
            case 'organize_collection': return '📁';
            case 'review_content': return '👀';
            case 'explore_topic': return '🔍';
            case 'connect_ideas': return '🔗';
            case 'optimize_workflow': return '⚡';
            default: return '💡';
        }
    };
    const getPriorityColor = (score) => {
        if (score >= 0.8)
            return 'destructive';
        if (score >= 0.6)
            return 'default';
        return 'secondary';
    };
    return (_jsx(Card, { className: "p-4 border border-green-200/30 bg-gradient-to-br from-green-50/80 to-emerald-100/60 hover:shadow-md transition-all duration-300", children: _jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { className: "flex gap-3 flex-1", children: [_jsx("div", { className: "text-2xl", children: getActionIcon(actionable.action_type) }), _jsxs("div", { className: "space-y-2 flex-1", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("h4", { className: "font-semibold text-navy-dark", children: actionable.title }), _jsxs(Badge, { variant: getPriorityColor(actionable.priority_score), className: "text-xs", children: [Math.round(actionable.priority_score * 100), "% match"] })] }), _jsx("p", { className: "text-sm text-gray-600", children: actionable.description }), actionable.ai_reasoning && (_jsxs("p", { className: "text-xs text-gray-500", children: ["AI Insight: ", actionable.ai_reasoning.trigger || 'Pattern detected'] }))] })] }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Button, { onClick: onComplete, size: "sm", className: "bg-green-500 hover:bg-green-600 text-white", children: "Do it" }), _jsx(Button, { onClick: onDismiss, size: "sm", variant: "ghost", className: "text-gray-500", children: "Later" })] })] }) }));
};
export const SmartActionables = ({ className }) => {
    const { actionables, completeAction, dismissAction, generateMore, isLoading } = useSmartActionables();
    if (isLoading) {
        return (_jsxs("div", { className: `space-y-4 ${className}`, children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h3", { className: "text-lg font-semibold", children: "\u26A1 Smart Actions" }), _jsx("div", { className: "w-20 h-6 bg-gray-200 animate-pulse rounded" })] }), _jsx("div", { className: "space-y-3", children: Array.from({ length: 3 }).map((_, i) => (_jsx(Card, { className: "p-4 animate-pulse", children: _jsxs("div", { className: "flex gap-3", children: [_jsx("div", { className: "w-8 h-8 bg-gray-200 rounded" }), _jsxs("div", { className: "space-y-2 flex-1", children: [_jsx("div", { className: "h-4 bg-gray-200 rounded w-3/4" }), _jsx("div", { className: "h-3 bg-gray-200 rounded w-full" })] })] }) }, i))) })] }));
    }
    return (_jsxs("div", { className: `space-y-4 ${className}`, children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("h3", { className: "text-lg font-semibold flex items-center gap-2", children: [_jsx("span", { children: "\u26A1" }), " Smart Actions"] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs(Badge, { variant: "outline", className: "text-xs", children: [actionables.length, " suggestions"] }), _jsx(Button, { onClick: generateMore, size: "sm", variant: "ghost", className: "text-green-600 hover:text-green-700", children: "Refresh" })] })] }), _jsx("p", { className: "text-sm text-gray-600", children: "AI-generated task suggestions based on your bookmarks and learning patterns." }), _jsx("div", { className: "space-y-3", children: actionables.length === 0 ? (_jsx(Card, { className: "p-6 text-center border-dashed border-2 border-gray-200", children: _jsxs("div", { className: "space-y-2", children: [_jsx("div", { className: "text-2xl", children: "\uD83C\uDFAF" }), _jsx("p", { className: "text-gray-600", children: "No smart actions available right now." }), _jsx("p", { className: "text-sm text-gray-500", children: "Keep using Brain Spark and we'll suggest helpful actions based on your patterns." }), _jsx(Button, { onClick: generateMore, variant: "outline", size: "sm", className: "mt-2", children: "Check for suggestions" })] }) })) : (actionables.map(actionable => (_jsx(ActionableCard, { actionable: actionable, onComplete: () => completeAction(actionable.id), onDismiss: () => dismissAction(actionable.id) }, actionable.id)))) })] }));
};
