import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Learning Path Component */
/* Implementation based on TreeQuest Agent 4 recommendations and reference design */
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card/Card';
import { Button } from '../../ui/Button/Button';
import { Badge } from '../../ui/Badge/Badge';
import { ProgressTracker } from './ProgressTracker';
const difficultyColors = {
    'Beginner': 'bg-green-500',
    'Intermediate': 'bg-yellow-500',
    'Advanced': 'bg-red-500'
};
const typeIcons = {
    article: '📄',
    video: '🎥',
    course: '🎓',
    project: '🔧'
};
export const LearningPath = ({ id, title, description, progress, totalItems, completedItems, estimatedTime, difficulty, icon, color, items, onItemClick, onContinue, onBack }) => {
    const [expandedItems, setExpandedItems] = useState(new Set());
    const toggleItemExpand = (itemId) => {
        setExpandedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(itemId)) {
                newSet.delete(itemId);
            }
            else {
                newSet.add(itemId);
            }
            return newSet;
        });
    };
    return (_jsx("div", { className: "min-h-screen bg-background", children: _jsxs("div", { className: "max-w-4xl mx-auto p-6 space-y-6", children: [_jsxs(Card, { variant: "glassmorphism", className: "brain-spark-hover", children: [_jsx(CardHeader, { children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex items-start gap-4", children: [_jsx("div", { className: `w-16 h-16 rounded-xl flex items-center justify-center text-white text-2xl ${color} shadow-lg animate-brain-spark-float`, children: icon }), _jsxs("div", { className: "space-y-2", children: [_jsx("h1", { className: "text-2xl font-bold text-foreground", children: title }), _jsx("p", { className: "text-muted-foreground", children: description }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Badge, { variant: difficulty === 'Beginner' ? 'success' : difficulty === 'Intermediate' ? 'warning' : 'destructive', size: "sm", children: difficulty }), _jsxs(Badge, { variant: "outline", size: "sm", children: ["\u23F1\uFE0F ", estimatedTime] }), _jsxs(Badge, { variant: "outline", size: "sm", children: [completedItems, "/", totalItems, " completed"] })] })] })] }), _jsxs("div", { className: "flex gap-2", children: [onBack && (_jsx(Button, { variant: "outline", onClick: onBack, children: "\u2190 Back to Paths" })), onContinue && (_jsx(Button, { className: "bg-actionable hover:bg-actionable/90", onClick: onContinue, children: "Continue Learning" }))] })] }) }), _jsx(CardContent, { children: _jsx(ProgressTracker, { progress: progress, totalItems: totalItems, completedItems: completedItems, showMilestones: true }) })] }), _jsxs(Card, { variant: "glassmorphism", children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { className: "flex items-center gap-2", children: ["\uD83D\uDCDA Learning Journey", _jsxs(Badge, { variant: "outline", size: "sm", children: [items.length, " items"] })] }) }), _jsx(CardContent, { children: _jsx("div", { className: "space-y-3", children: items.map((item, index) => (_jsx(Card, { className: `transition-all duration-300 cursor-pointer brain-spark-hover ${item.completed
                                        ? 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800'
                                        : item.current
                                            ? 'bg-actionable/5 border-actionable/30 shadow-md'
                                            : 'hover:bg-accent/50'}`, onClick: () => onItemClick?.(item.id), children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-start gap-4", children: [_jsx("div", { className: "flex-shrink-0 pt-1", children: item.completed ? (_jsx("div", { className: "w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white animate-scale-in", children: "\u2713" })) : item.current ? (_jsx("div", { className: "w-8 h-8 bg-actionable rounded-full flex items-center justify-center text-white animate-brain-spark-glow", children: index + 1 })) : (_jsx("div", { className: "w-8 h-8 bg-muted rounded-full flex items-center justify-center text-muted-foreground", children: index + 1 })) }), _jsxs("div", { className: "flex-1 space-y-2", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("h3", { className: `font-medium ${item.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`, children: item.title }), _jsxs(Badge, { variant: "outline", size: "sm", className: "flex items-center gap-1", children: [_jsx("span", { children: typeIcons[item.type] }), item.type] }), _jsx(Badge, { variant: "outline", size: "sm", children: item.duration })] }), expandedItems.has(item.id) && (_jsx("div", { className: "text-sm text-muted-foreground animate-fade-in", children: _jsx("p", { children: item.description }) }))] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Button, { variant: "ghost", size: "sm", onClick: (e) => {
                                                                e.stopPropagation();
                                                                toggleItemExpand(item.id);
                                                            }, children: expandedItems.has(item.id) ? '▲' : '▼' }), item.current && !item.completed && (_jsx(Badge, { variant: "actionable", size: "sm", className: "animate-brain-spark-glow", children: "Current" }))] })] }) }) }, item.id))) }) })] }), _jsxs("div", { className: "grid md:grid-cols-3 gap-4", children: [_jsx(Card, { variant: "glassmorphism", className: "brain-spark-hover", children: _jsxs(CardContent, { className: "p-4 text-center", children: [_jsx("div", { className: "text-2xl font-bold text-primary", children: completedItems }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Completed Items" })] }) }), _jsx(Card, { variant: "glassmorphism", className: "brain-spark-hover", children: _jsxs(CardContent, { className: "p-4 text-center", children: [_jsxs("div", { className: "text-2xl font-bold text-actionable", children: [progress, "%"] }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Progress" })] }) }), _jsx(Card, { variant: "glassmorphism", className: "brain-spark-hover", children: _jsxs(CardContent, { className: "p-4 text-center", children: [_jsx("div", { className: "text-2xl font-bold text-foreground", children: totalItems - completedItems }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Remaining" })] }) })] })] }) }));
};
