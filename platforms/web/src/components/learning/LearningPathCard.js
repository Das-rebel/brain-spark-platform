import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card, CardContent, CardHeader } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
export const LearningPathCard = ({ path, onPathClick, onItemClick, onResume, variant = 'default' }) => {
    const progress = (path.completedItems / path.totalItems) * 100;
    const getDifficultyColor = (difficulty) => {
        const colors = {
            beginner: 'bg-sage-default/20 text-sage-default border-sage-default/30',
            intermediate: 'bg-primary/20 text-primary border-primary/30',
            advanced: 'bg-navy-default/20 text-navy-default border-navy-default/30'
        };
        return colors[difficulty];
    };
    const getDifficultyIcon = (difficulty) => {
        const icons = {
            beginner: '🌱',
            intermediate: '🚀',
            advanced: '⚡'
        };
        return icons[difficulty];
    };
    const getTypeIcon = (type) => {
        const icons = {
            article: '📄',
            video: '🎥',
            course: '🎓',
            book: '📚',
            project: '💻'
        };
        return icons[type];
    };
    const formatTime = (minutes) => {
        if (minutes < 60)
            return `${minutes}m`;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    };
    const handleResume = (e) => {
        e.stopPropagation();
        onResume?.(path);
    };
    if (variant === 'compact') {
        return (_jsx(Card, { variant: "glassmorphism", interactive: true, className: `transition-all duration-300 hover:scale-105 ${path.isActive ? 'ring-2 ring-primary/50' : ''}`, onClick: () => onPathClick?.(path), children: _jsxs(CardContent, { className: "p-4", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-lg", children: getDifficultyIcon(path.difficulty) }), _jsx("h3", { className: "font-semibold text-sm truncate", children: path.title })] }), _jsx(Badge, { variant: "outline", className: getDifficultyColor(path.difficulty), children: path.difficulty })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between text-xs text-muted-foreground", children: [_jsxs("span", { children: [path.completedItems, "/", path.totalItems, " items"] }), _jsx("span", { children: formatTime(path.estimatedTime * 60) })] }), _jsx("div", { className: "w-full bg-muted rounded-full h-2", children: _jsx("div", { className: "bg-gradient-to-r from-primary to-actionable h-2 rounded-full transition-all duration-300", style: { width: `${progress}%` } }) })] })] }) }));
    }
    return (_jsxs(Card, { variant: "glassmorphism", interactive: true, className: `transition-all duration-300 hover:scale-105 ${path.isActive ? 'ring-2 ring-primary/50' : ''}`, onClick: () => onPathClick?.(path), children: [_jsx(CardHeader, { className: "pb-3", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("div", { className: "w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-actionable/10 flex items-center justify-center", children: _jsx("span", { className: "text-2xl", children: getDifficultyIcon(path.difficulty) }) }), _jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-lg", children: path.title }), _jsx("p", { className: "text-sm text-muted-foreground", children: path.description })] })] }), _jsx(Badge, { variant: "outline", className: getDifficultyColor(path.difficulty), children: path.difficulty })] }) }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-sm font-medium", children: "Progress" }), _jsxs("span", { className: "text-sm text-muted-foreground", children: [path.completedItems, " of ", path.totalItems, " completed"] })] }), _jsxs("div", { className: "relative", children: [_jsx("div", { className: "w-full bg-muted rounded-full h-3", children: _jsx("div", { className: "bg-gradient-to-r from-primary to-actionable h-3 rounded-full transition-all duration-500 relative overflow-hidden", style: { width: `${progress}%` }, children: _jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" }) }) }), _jsxs("div", { className: "absolute -top-1 right-0 text-xs font-medium text-primary", children: [Math.round(progress), "%"] })] })] }), _jsxs("div", { className: "grid grid-cols-3 gap-3", children: [_jsxs("div", { className: "text-center p-3 rounded-lg bg-muted/50", children: [_jsx("div", { className: "text-lg font-semibold text-primary", children: path.totalItems }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Total Items" })] }), _jsxs("div", { className: "text-center p-3 rounded-lg bg-muted/50", children: [_jsx("div", { className: "text-lg font-semibold text-actionable", children: formatTime(path.estimatedTime * 60) }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Est. Time" })] }), _jsxs("div", { className: "text-center p-3 rounded-lg bg-muted/50", children: [_jsx("div", { className: "text-lg font-semibold text-sage-default", children: path.category }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Category" })] })] }), path.tags.length > 0 && (_jsxs("div", { className: "flex flex-wrap gap-2", children: [path.tags.slice(0, 3).map((tag) => (_jsx(Badge, { variant: "secondary", className: "text-xs", children: tag }, tag))), path.tags.length > 3 && (_jsxs(Badge, { variant: "outline", className: "text-xs", children: ["+", path.tags.length - 3, " more"] }))] })), variant === 'detailed' && path.items.length > 0 && (_jsxs("div", { className: "space-y-2", children: [_jsx("h4", { className: "text-sm font-medium", children: "Recent Items" }), _jsx("div", { className: "space-y-1", children: path.items.slice(0, 3).map((item) => (_jsxs("div", { className: "flex items-center space-x-2 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors", onClick: (e) => {
                                        e.stopPropagation();
                                        onItemClick?.(item);
                                    }, children: [_jsx("span", { className: "text-sm", children: getTypeIcon(item.type) }), _jsx("span", { className: `text-sm flex-1 ${item.completed ? 'line-through text-muted-foreground' : ''}`, children: item.title }), _jsx("span", { className: "text-xs text-muted-foreground", children: formatTime(item.estimatedTime) }), item.completed && (_jsx("svg", { className: "w-4 h-4 text-actionable", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 13l4 4L19 7" }) }))] }, item.id))) })] })), _jsxs("div", { className: "flex items-center justify-between pt-2", children: [_jsx("div", { className: "flex items-center space-x-2", children: path.lastAccessed && (_jsxs("span", { className: "text-xs text-muted-foreground", children: ["Last accessed ", path.lastAccessed.toLocaleDateString()] })) }), _jsxs("div", { className: "flex items-center space-x-2", children: [path.isActive && (_jsxs(Button, { variant: "actionable", size: "sm", onClick: handleResume, className: "relative overflow-hidden group", children: [_jsx("svg", { className: "w-4 h-4 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }), "Resume", _jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" })] })), _jsx(Button, { variant: "outline", size: "sm", className: "glassmorphism-light", children: "View Details" })] })] })] })] }));
};
export default LearningPathCard;
