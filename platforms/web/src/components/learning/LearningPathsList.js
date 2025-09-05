import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Learning Paths List Component */
/* Implementation for managing and displaying multiple learning paths */
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card/Card';
import { Button } from '../../ui/Button/Button';
import { Badge } from '../../ui/Badge/Badge';
import { ProgressTracker } from './ProgressTracker';
import { DifficultyLevelSelector } from './DifficultyLevelSelector';
import { ContentTypeManager } from './ContentTypeManager';
export const LearningPathsList = ({ paths, onPathSelect, onPathStart, onPathContinue, onCreateNew }) => {
    const [selectedDifficulty, setSelectedDifficulty] = useState([]);
    const [selectedContentTypes, setSelectedContentTypes] = useState([]);
    const [sortBy, setSortBy] = useState('recent');
    const filteredAndSortedPaths = React.useMemo(() => {
        let filtered = paths;
        // Filter by difficulty
        if (selectedDifficulty.length > 0) {
            filtered = filtered.filter(path => selectedDifficulty.includes(path.difficulty));
        }
        // Sort paths
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'progress':
                    return b.progress - a.progress;
                case 'recent':
                    if (!a.lastAccessed && !b.lastAccessed)
                        return 0;
                    if (!a.lastAccessed)
                        return 1;
                    if (!b.lastAccessed)
                        return -1;
                    return new Date(b.lastAccessed).getTime() - new Date(a.lastAccessed).getTime();
                case 'difficulty':
                    const difficultyOrder = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3 };
                    return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
                case 'title':
                    return a.title.localeCompare(b.title);
                default:
                    return 0;
            }
        });
        return filtered;
    }, [paths, selectedDifficulty, selectedContentTypes, sortBy]);
    const activePaths = paths.filter(path => path.isActive);
    const completedPaths = paths.filter(path => path.progress === 100);
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs(Card, { variant: "glassmorphism", className: "brain-spark-hover", children: [_jsx(CardHeader, { children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsxs(CardTitle, { className: "flex items-center gap-2", children: ["\uD83C\uDFAF Learning Paths", _jsxs(Badge, { variant: "outline", size: "sm", children: [paths.length, " total"] })] }), _jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Track your learning journey across multiple subjects" })] }), onCreateNew && (_jsx(Button, { className: "bg-actionable hover:bg-actionable/90", onClick: onCreateNew, children: "+ Create New Path" }))] }) }), _jsx(CardContent, { children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs(Card, { className: "p-4 text-center", children: [_jsx("div", { className: "text-2xl font-bold text-actionable", children: activePaths.length }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Active Paths" })] }), _jsxs(Card, { className: "p-4 text-center", children: [_jsx("div", { className: "text-2xl font-bold text-green-600", children: completedPaths.length }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Completed" })] }), _jsxs(Card, { className: "p-4 text-center", children: [_jsxs("div", { className: "text-2xl font-bold text-primary", children: [Math.round(paths.reduce((acc, path) => acc + path.progress, 0) / paths.length) || 0, "%"] }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Average Progress" })] })] }) })] }), _jsxs(Card, { variant: "glassmorphism", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-lg", children: "Filter & Sort" }) }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { className: "flex flex-wrap gap-4", children: [_jsx("div", { className: "flex-1 min-w-48", children: _jsx(DifficultyLevelSelector, { selectedDifficulties: selectedDifficulty, onSelectionChange: setSelectedDifficulty, allowMultiple: true }) }), _jsx("div", { className: "flex-1 min-w-48", children: _jsx(ContentTypeManager, { selectedTypes: selectedContentTypes, onSelectionChange: setSelectedContentTypes, showAsFilter: true }) })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-sm text-muted-foreground", children: "Sort by:" }), _jsx("div", { className: "flex gap-1", children: [
                                            { key: 'recent', label: 'Recent' },
                                            { key: 'progress', label: 'Progress' },
                                            { key: 'difficulty', label: 'Difficulty' },
                                            { key: 'title', label: 'Title' }
                                        ].map(({ key, label }) => (_jsx(Button, { variant: sortBy === key ? 'default' : 'ghost', size: "sm", onClick: () => setSortBy(key), children: label }, key))) })] })] })] }), _jsx("div", { className: "grid gap-6", children: filteredAndSortedPaths.map((path) => (_jsx(Card, { variant: "glassmorphism", className: "brain-spark-hover cursor-pointer transition-all duration-300 hover:shadow-lg", onClick: () => onPathSelect?.(path.id), children: _jsx(CardContent, { className: "p-6", children: _jsxs("div", { className: "flex items-start gap-6", children: [_jsx("div", { className: `w-16 h-16 rounded-xl flex items-center justify-center text-white text-2xl ${path.color} shadow-lg animate-brain-spark-float flex-shrink-0`, children: path.icon }), _jsxs("div", { className: "flex-1 space-y-3", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("h3", { className: "text-lg font-semibold text-foreground", children: path.title }), _jsx("p", { className: "text-muted-foreground text-sm", children: path.description })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Badge, { variant: path.difficulty === 'Beginner' ? 'success' : path.difficulty === 'Intermediate' ? 'warning' : 'destructive', size: "sm", children: path.difficulty }), path.isActive && (_jsx(Badge, { variant: "actionable", size: "sm", className: "animate-brain-spark-glow", children: "Active" })), path.progress === 100 && (_jsx(Badge, { variant: "success", size: "sm", children: "\u2713 Complete" }))] })] }), _jsx(ProgressTracker, { progress: path.progress, totalItems: path.totalItems, completedItems: path.completedItems, size: "sm", showMilestones: false }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2", children: [path.tags.slice(0, 3).map((tag, index) => (_jsx(Badge, { variant: "outline", size: "sm", children: tag }, index))), path.tags.length > 3 && (_jsxs(Badge, { variant: "outline", size: "sm", children: ["+", path.tags.length - 3, " more"] }))] }), _jsxs("div", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [_jsxs("span", { children: ["\u23F1\uFE0F ", path.estimatedTime] }), path.lastAccessed && (_jsxs("span", { children: ["\u2022 Last accessed ", new Date(path.lastAccessed).toLocaleDateString()] }))] })] }), _jsxs("div", { className: "flex items-center gap-2 pt-2", children: [_jsx(Button, { size: "sm", variant: "outline", onClick: (e) => {
                                                        e.stopPropagation();
                                                        onPathSelect?.(path.id);
                                                    }, children: "View Details" }), path.progress > 0 ? (_jsx(Button, { size: "sm", className: "bg-actionable hover:bg-actionable/90", onClick: (e) => {
                                                        e.stopPropagation();
                                                        onPathContinue?.(path.id);
                                                    }, children: "Continue Learning" })) : (_jsx(Button, { size: "sm", variant: "default", onClick: (e) => {
                                                        e.stopPropagation();
                                                        onPathStart?.(path.id);
                                                    }, children: "Start Path" }))] })] })] }) }) }, path.id))) }), filteredAndSortedPaths.length === 0 && (_jsx(Card, { variant: "glassmorphism", children: _jsxs(CardContent, { className: "p-12 text-center", children: [_jsx("div", { className: "text-6xl mb-4", children: "\uD83D\uDCDA" }), _jsx("h3", { className: "text-lg font-semibold text-foreground mb-2", children: "No learning paths found" }), _jsx("p", { className: "text-muted-foreground mb-4", children: selectedDifficulty.length > 0 || selectedContentTypes.length > 0
                                ? 'Try adjusting your filters or create a new learning path.'
                                : 'Create your first learning path to get started on your learning journey.' }), onCreateNew && (_jsx(Button, { className: "bg-actionable hover:bg-actionable/90", onClick: onCreateNew, children: "Create New Learning Path" }))] }) }))] }));
};
