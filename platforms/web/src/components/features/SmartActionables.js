import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Smart Actionables */
/* Implementation based on Figma design specifications */
import { useState } from 'react';
import { Card, CardContent } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
export const SmartActionables = ({ tasks = [], onTaskComplete, onTaskClick, onGenerateMore, maxTasks = 5 }) => {
    const [filter, setFilter] = useState('all');
    const defaultTasks = [
        {
            id: '1',
            title: 'Review React Hooks Tutorial',
            description: 'Complete the advanced React Hooks tutorial you bookmarked last week',
            priority: 'high',
            category: 'learning',
            estimatedTime: 45,
            dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
            completed: false,
            source: {
                type: 'bookmark',
                id: 'bookmark-1',
                title: 'React Hooks Deep Dive'
            },
            tags: ['react', 'javascript', 'tutorial'],
            aiConfidence: 95
        },
        {
            id: '2',
            title: 'Organize TypeScript Collection',
            description: 'Create a new collection for TypeScript resources and organize existing bookmarks',
            priority: 'medium',
            category: 'organize',
            estimatedTime: 20,
            completed: false,
            source: {
                type: 'ai-suggestion',
                id: 'ai-1',
                title: 'AI Suggestion'
            },
            tags: ['typescript', 'organization'],
            aiConfidence: 87
        },
        {
            id: '3',
            title: 'Create Learning Path for State Management',
            description: 'Build a comprehensive learning path covering Redux, Zustand, and Context API',
            priority: 'medium',
            category: 'create',
            estimatedTime: 30,
            completed: false,
            tags: ['state-management', 'redux', 'zustand'],
            aiConfidence: 92
        },
        {
            id: '4',
            title: 'Review Weekly Bookmarks',
            description: 'Go through all bookmarks from this week and add tags',
            priority: 'low',
            category: 'review',
            estimatedTime: 15,
            completed: false,
            tags: ['review', 'organization'],
            aiConfidence: 78
        },
        {
            id: '5',
            title: 'Complete CSS Grid Course',
            description: 'Finish the remaining 2 modules of the CSS Grid course',
            priority: 'high',
            category: 'learning',
            estimatedTime: 60,
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
            completed: false,
            source: {
                type: 'learning-path',
                id: 'path-1',
                title: 'CSS Grid Mastery'
            },
            tags: ['css', 'grid', 'course'],
            aiConfidence: 89
        }
    ];
    const displayTasks = tasks.length > 0 ? tasks : defaultTasks;
    const filteredTasks = displayTasks
        .filter(task => filter === 'all' || task.priority === filter)
        .slice(0, maxTasks);
    const getPriorityColor = (priority) => {
        const colors = {
            low: 'bg-sage-default/20 text-sage-default border-sage-default/30',
            medium: 'bg-primary/20 text-primary border-primary/30',
            high: 'bg-actionable/20 text-actionable border-actionable/30',
            urgent: 'bg-red-500/20 text-red-500 border-red-500/30'
        };
        return colors[priority];
    };
    const getPriorityIcon = (priority) => {
        const icons = {
            low: '🌱',
            medium: '📋',
            high: '🔥',
            urgent: '⚡'
        };
        return icons[priority];
    };
    const getCategoryIcon = (category) => {
        const icons = {
            learning: '📚',
            bookmark: '🔖',
            review: '👀',
            create: '✨',
            organize: '🗂️'
        };
        return icons[category];
    };
    const formatTime = (minutes) => {
        if (minutes < 60)
            return `${minutes}m`;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    };
    const formatDueDate = (date) => {
        const now = new Date();
        const diffTime = date.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays < 0)
            return 'Overdue';
        if (diffDays === 0)
            return 'Today';
        if (diffDays === 1)
            return 'Tomorrow';
        if (diffDays <= 7)
            return `In ${diffDays} days`;
        return date.toLocaleDateString();
    };
    const handleTaskComplete = (taskId) => {
        onTaskComplete?.(taskId);
    };
    const handleTaskClick = (task) => {
        onTaskClick?.(task);
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-xl font-semibold text-foreground", children: "Smart Actionables" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "AI-generated tasks from your content" })] }), _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx(Button, { variant: "outline", size: "sm", onClick: () => setFilter('all'), className: filter === 'all' ? 'bg-actionable/10 text-actionable border-actionable/30' : '', children: "All" }), _jsx(Button, { variant: "outline", size: "sm", onClick: () => setFilter('high'), className: filter === 'high' ? 'bg-actionable/10 text-actionable border-actionable/30' : '', children: "High" }), _jsx(Button, { variant: "outline", size: "sm", onClick: () => setFilter('medium'), className: filter === 'medium' ? 'bg-primary/10 text-primary border-primary/30' : '', children: "Medium" }), _jsx(Button, { variant: "outline", size: "sm", onClick: () => setFilter('low'), className: filter === 'low' ? 'bg-sage-default/10 text-sage-default border-sage-default/30' : '', children: "Low" })] })] }), _jsx("div", { className: "space-y-4", children: filteredTasks.map((task) => (_jsx(Card, { variant: "glassmorphism", interactive: true, className: `transition-all duration-300 hover:scale-105 ${task.completed ? 'opacity-60' : ''}`, onClick: () => handleTaskClick(task), children: _jsxs(CardContent, { className: "p-4", children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsxs("div", { className: "flex items-start space-x-3 flex-1", children: [_jsx("div", { className: "w-10 h-10 rounded-lg bg-gradient-to-br from-actionable/10 to-actionable/20 flex items-center justify-center", children: _jsx("span", { className: "text-lg", children: getPriorityIcon(task.priority) }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center space-x-2 mb-1", children: [_jsx("h3", { className: `font-semibold text-sm ${task.completed ? 'line-through' : ''}`, children: task.title }), _jsx(Badge, { variant: "outline", className: getPriorityColor(task.priority), children: task.priority }), _jsxs(Badge, { variant: "secondary", className: "text-xs", children: [getCategoryIcon(task.category), " ", task.category] })] }), _jsx("p", { className: "text-sm text-muted-foreground mb-2", children: task.description }), task.source && (_jsxs("div", { className: "flex items-center space-x-2 text-xs text-muted-foreground mb-2", children: [_jsx("span", { children: "From:" }), _jsx("span", { className: "bg-muted px-2 py-1 rounded", children: task.source.title }), _jsxs("span", { className: "text-actionable", children: [task.aiConfidence, "% confidence"] })] })), task.tags.length > 0 && (_jsxs("div", { className: "flex flex-wrap gap-1 mb-3", children: [task.tags.slice(0, 3).map((tag) => (_jsx(Badge, { variant: "outline", className: "text-xs", children: tag }, tag))), task.tags.length > 3 && (_jsxs(Badge, { variant: "outline", className: "text-xs", children: ["+", task.tags.length - 3] }))] }))] })] }), _jsx("div", { className: "flex items-center space-x-2 ml-4", children: _jsx(Button, { variant: task.completed ? "outline" : "actionable", size: "sm", onClick: (e) => {
                                                e.stopPropagation();
                                                handleTaskComplete(task.id);
                                            }, className: "relative overflow-hidden group", children: task.completed ? (_jsxs(_Fragment, { children: [_jsx("svg", { className: "w-4 h-4 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 13l4 4L19 7" }) }), "Completed"] })) : (_jsxs(_Fragment, { children: [_jsx("svg", { className: "w-4 h-4 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 13l4 4L19 7" }) }), "Complete", _jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" })] })) }) })] }), _jsxs("div", { className: "flex items-center justify-between text-xs text-muted-foreground", children: [_jsxs("div", { className: "flex items-center space-x-4", children: [_jsxs("span", { children: ["\u23F1\uFE0F ", formatTime(task.estimatedTime)] }), task.dueDate && (_jsxs("span", { className: `${task.dueDate < new Date() ? 'text-red-500' : ''}`, children: ["\uD83D\uDCC5 ", formatDueDate(task.dueDate)] }))] }), _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("div", { className: "w-16 h-1.5 bg-muted rounded-full overflow-hidden", children: _jsx("div", { className: "h-full bg-gradient-to-r from-actionable to-primary transition-all duration-300", style: { width: `${task.aiConfidence}%` } }) }), _jsxs("span", { children: [task.aiConfidence, "%"] })] })] })] }) }, task.id))) }), _jsx("div", { className: "text-center", children: _jsxs(Button, { variant: "outline", onClick: onGenerateMore, className: "glassmorphism-light hover:glassmorphism", children: [_jsx("svg", { className: "w-4 h-4 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 10V3L4 14h7v7l9-11h-7z" }) }), "Generate More Actionables"] }) })] }));
};
export default SmartActionables;
