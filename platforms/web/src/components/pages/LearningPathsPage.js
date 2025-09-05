import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Learning Paths Page */
/* Implementation based on Figma design specifications */
import { useState } from 'react';
import LearningPathCard from '../learning/LearningPathCard';
import { Card, CardContent, CardHeader } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Input } from '../ui/Input/Input';
export const LearningPathsPage = ({ className = '' }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDifficulty, setSelectedDifficulty] = useState('all');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [viewMode, setViewMode] = useState('grid');
    const samplePaths = [
        {
            id: '1',
            title: 'React Fundamentals to Advanced',
            description: 'Master React from basics to advanced patterns including hooks, context, and performance optimization',
            difficulty: 'intermediate',
            totalItems: 12,
            completedItems: 8,
            estimatedTime: 24,
            category: 'Frontend Development',
            tags: ['react', 'javascript', 'frontend', 'hooks'],
            items: [
                { id: '1.1', title: 'React Basics', type: 'course', completed: true, estimatedTime: 120 },
                { id: '1.2', title: 'Hooks Deep Dive', type: 'article', completed: true, estimatedTime: 45 },
                { id: '1.3', title: 'Context API', type: 'video', completed: false, estimatedTime: 60 }
            ],
            lastAccessed: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
            isActive: true
        },
        {
            id: '2',
            title: 'TypeScript Mastery',
            description: 'Learn TypeScript from scratch to advanced type system features',
            difficulty: 'advanced',
            totalItems: 8,
            completedItems: 3,
            estimatedTime: 16,
            category: 'Programming Languages',
            tags: ['typescript', 'javascript', 'types'],
            items: [
                { id: '2.1', title: 'TypeScript Basics', type: 'course', completed: true, estimatedTime: 90 },
                { id: '2.2', title: 'Advanced Types', type: 'article', completed: true, estimatedTime: 60 },
                { id: '2.3', title: 'Generic Types', type: 'video', completed: false, estimatedTime: 75 }
            ],
            lastAccessed: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
            isActive: true
        },
        {
            id: '3',
            title: 'CSS Grid & Flexbox',
            description: 'Master modern CSS layout techniques with Grid and Flexbox',
            difficulty: 'beginner',
            totalItems: 6,
            completedItems: 6,
            estimatedTime: 8,
            category: 'CSS & Design',
            tags: ['css', 'grid', 'flexbox', 'layout'],
            items: [
                { id: '3.1', title: 'Flexbox Basics', type: 'course', completed: true, estimatedTime: 60 },
                { id: '3.2', title: 'CSS Grid Layout', type: 'video', completed: true, estimatedTime: 90 },
                { id: '3.3', title: 'Responsive Design', type: 'project', completed: true, estimatedTime: 120 }
            ],
            lastAccessed: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
            isActive: false
        },
        {
            id: '4',
            title: 'Node.js Backend Development',
            description: 'Build scalable backend applications with Node.js and Express',
            difficulty: 'intermediate',
            totalItems: 10,
            completedItems: 2,
            estimatedTime: 20,
            category: 'Backend Development',
            tags: ['nodejs', 'express', 'backend', 'api'],
            items: [
                { id: '4.1', title: 'Node.js Fundamentals', type: 'course', completed: true, estimatedTime: 120 },
                { id: '4.2', title: 'Express Framework', type: 'video', completed: true, estimatedTime: 90 },
                { id: '4.3', title: 'Database Integration', type: 'article', completed: false, estimatedTime: 60 }
            ],
            lastAccessed: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
            isActive: true
        }
    ];
    const categories = ['all', 'Frontend Development', 'Backend Development', 'Programming Languages', 'CSS & Design', 'DevOps', 'Data Science'];
    const filteredPaths = samplePaths.filter(path => {
        const matchesSearch = path.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            path.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            path.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesDifficulty = selectedDifficulty === 'all' || path.difficulty === selectedDifficulty;
        const matchesCategory = selectedCategory === 'all' || path.category === selectedCategory;
        return matchesSearch && matchesDifficulty && matchesCategory;
    });
    const handleCreatePath = () => {
        console.log('Create new learning path');
        // Navigate to path creation wizard
    };
    const handlePathClick = (path) => {
        console.log('Path clicked:', path);
        // Navigate to path details
    };
    const handleResumePath = (path) => {
        console.log('Resume path:', path);
        // Navigate to next incomplete item
    };
    return (_jsxs("div", { className: `space-y-6 ${className}`, children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-foreground", children: "Learning Paths" }), _jsx("p", { className: "text-muted-foreground", children: "Structured learning journeys for your knowledge" })] }), _jsxs("div", { className: "flex items-center space-x-3", children: [_jsxs(Button, { variant: "outline", className: "glassmorphism-light", children: [_jsx("svg", { className: "w-4 h-4 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" }) }), "Filter"] }), _jsxs(Button, { variant: "actionable", onClick: handleCreatePath, className: "relative overflow-hidden group", children: [_jsx("svg", { className: "w-4 h-4 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 4v16m8-8H4" }) }), "Create Path", _jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" })] })] })] }), _jsx(Card, { variant: "glassmorphism", children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4", children: [_jsx("div", { className: "md:col-span-2", children: _jsx(Input, { placeholder: "Search learning paths...", value: searchTerm, onChange: (e) => setSearchTerm(e.target.value), className: "glassmorphism-light" }) }), _jsx("div", { children: _jsxs("select", { value: selectedDifficulty, onChange: (e) => setSelectedDifficulty(e.target.value), className: "w-full px-3 py-2 border border-border rounded-md bg-background glassmorphism-light focus:outline-none focus:ring-2 focus:ring-primary/20", children: [_jsx("option", { value: "all", children: "All Difficulties" }), _jsx("option", { value: "beginner", children: "Beginner" }), _jsx("option", { value: "intermediate", children: "Intermediate" }), _jsx("option", { value: "advanced", children: "Advanced" })] }) }), _jsx("div", { children: _jsx("select", { value: selectedCategory, onChange: (e) => setSelectedCategory(e.target.value), className: "w-full px-3 py-2 border border-border rounded-md bg-background glassmorphism-light focus:outline-none focus:ring-2 focus:ring-primary/20", children: categories.map(category => (_jsx("option", { value: category, children: category === 'all' ? 'All Categories' : category }, category))) }) })] }) }) }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-sm text-muted-foreground", children: "View:" }), _jsx(Button, { variant: viewMode === 'grid' ? 'default' : 'outline', size: "sm", onClick: () => setViewMode('grid'), className: "glassmorphism-light", children: _jsx("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" }) }) }), _jsx(Button, { variant: viewMode === 'list' ? 'default' : 'outline', size: "sm", onClick: () => setViewMode('list'), className: "glassmorphism-light", children: _jsx("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M4 6h16M4 10h16M4 14h16M4 18h16" }) }) })] }), _jsxs("div", { className: "text-sm text-muted-foreground", children: [filteredPaths.length, " of ", samplePaths.length, " paths"] })] }), filteredPaths.length > 0 ? (_jsx("div", { className: viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4', children: filteredPaths.map((path) => (_jsx(LearningPathCard, { path: path, variant: viewMode === 'list' ? 'compact' : 'default', onPathClick: handlePathClick, onResume: handleResumePath }, path.id))) })) : (_jsx(Card, { variant: "glassmorphism", children: _jsxs(CardContent, { className: "p-8 text-center", children: [_jsx("div", { className: "w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4", children: _jsx("svg", { className: "w-8 h-8 text-muted-foreground", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" }) }) }), _jsx("h3", { className: "text-lg font-semibold mb-2", children: "No learning paths found" }), _jsx("p", { className: "text-muted-foreground mb-4", children: "Try adjusting your search criteria or create a new learning path" }), _jsxs(Button, { variant: "actionable", onClick: handleCreatePath, className: "relative overflow-hidden group", children: [_jsx("svg", { className: "w-4 h-4 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 4v16m8-8H4" }) }), "Create Your First Path", _jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" })] })] }) })), _jsxs(Card, { variant: "glassmorphism", children: [_jsxs(CardHeader, { children: [_jsx("h3", { className: "text-lg font-semibold", children: "Quick Actions" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Common tasks for learning paths" })] }), _jsx(CardContent, { children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs(Button, { variant: "outline", className: "justify-start glassmorphism-light hover:glassmorphism", children: [_jsx("svg", { className: "w-5 h-5 mr-3", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 10V3L4 14h7v7l9-11h-7z" }) }), _jsxs("div", { className: "text-left", children: [_jsx("div", { className: "font-medium", children: "AI-Generated Paths" }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Create paths from your bookmarks" })] })] }), _jsxs(Button, { variant: "outline", className: "justify-start glassmorphism-light hover:glassmorphism", children: [_jsx("svg", { className: "w-5 h-5 mr-3", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" }) }), _jsxs("div", { className: "text-left", children: [_jsx("div", { className: "font-medium", children: "Import Templates" }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Use pre-built learning templates" })] })] }), _jsxs(Button, { variant: "outline", className: "justify-start glassmorphism-light hover:glassmorphism", children: [_jsx("svg", { className: "w-5 h-5 mr-3", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" }) }), _jsxs("div", { className: "text-left", children: [_jsx("div", { className: "font-medium", children: "Schedule Learning" }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Plan your learning sessions" })] })] })] }) })] })] }));
};
export default LearningPathsPage;
