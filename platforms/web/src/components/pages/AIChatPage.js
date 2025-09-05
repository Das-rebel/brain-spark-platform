import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - AI Chat Page */
/* Implementation based on Figma design specifications */
import { useState } from 'react';
import AIChatInterface from '../ai/AIChatInterface';
import { Card, CardContent, CardHeader } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
export const AIChatPage = ({ className = '' }) => {
    const [chatHistory, setChatHistory] = useState([]);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const handleSendMessage = (message) => {
        console.log('Sending message:', message);
        // Here you would integrate with the actual AI service
    };
    const handleActionClick = (action) => {
        console.log('Action clicked:', action);
        // Handle different actions like creating bookmarks, learning paths, etc.
    };
    const handleSourceClick = (source) => {
        console.log('Source clicked:', source);
        // Navigate to the source bookmark or learning path
    };
    const quickActions = [
        {
            title: 'Organize Bookmarks',
            description: 'Help me organize my bookmarks by topic',
            icon: '🔖'
        },
        {
            title: 'Create Learning Path',
            description: 'Build a learning path from my bookmarks',
            icon: '📚'
        },
        {
            title: 'Find Similar Content',
            description: 'Find content similar to what I\'ve saved',
            icon: '🔍'
        },
        {
            title: 'Generate Actionables',
            description: 'Create actionable tasks from my content',
            icon: '✅'
        }
    ];
    if (isFullscreen) {
        return (_jsxs("div", { className: "fixed inset-0 z-50 bg-background", children: [_jsxs("div", { className: "flex items-center justify-between p-4 border-b border-border", children: [_jsx("h1", { className: "text-xl font-semibold", children: "Brain Spark AI Assistant" }), _jsx(Button, { variant: "ghost", onClick: () => setIsFullscreen(false), className: "glassmorphism-light", children: _jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M6 18L18 6M6 6l12 12" }) }) })] }), _jsx("div", { className: "flex-1 h-[calc(100vh-80px)]", children: _jsx(AIChatInterface, { onSendMessage: handleSendMessage, onActionClick: handleActionClick, onSourceClick: handleSourceClick, className: "h-full" }) })] }));
    }
    return (_jsxs("div", { className: `space-y-6 ${className}`, children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-foreground", children: "AI Assistant" }), _jsx("p", { className: "text-muted-foreground", children: "Your intelligent knowledge companion" })] }), _jsxs("div", { className: "flex items-center space-x-3", children: [_jsxs(Button, { variant: "outline", className: "glassmorphism-light", children: [_jsx("svg", { className: "w-4 h-4 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" }) }), "Settings"] }), _jsxs(Button, { variant: "actionable", onClick: () => setIsFullscreen(true), className: "relative overflow-hidden group", children: [_jsx("svg", { className: "w-4 h-4 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" }) }), "Fullscreen", _jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsxs("div", { className: "lg:col-span-1 space-y-6", children: [_jsxs(Card, { variant: "glassmorphism", children: [_jsxs(CardHeader, { children: [_jsx("h3", { className: "text-lg font-semibold", children: "Quick Actions" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Common tasks to get started" })] }), _jsx(CardContent, { className: "space-y-3", children: quickActions.map((action, index) => (_jsxs(Button, { variant: "outline", className: "w-full justify-start glassmorphism-light hover:glassmorphism", onClick: () => handleActionClick(action), children: [_jsx("span", { className: "text-lg mr-3", children: action.icon }), _jsxs("div", { className: "text-left", children: [_jsx("div", { className: "font-medium", children: action.title }), _jsx("div", { className: "text-xs text-muted-foreground", children: action.description })] })] }, index))) })] }), _jsxs(Card, { variant: "glassmorphism", children: [_jsxs(CardHeader, { children: [_jsx("h3", { className: "text-lg font-semibold", children: "AI Capabilities" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "What I can help you with" })] }), _jsxs(CardContent, { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center space-x-3 p-3 rounded-lg bg-primary/5", children: [_jsx("div", { className: "w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center", children: _jsx("svg", { className: "w-4 h-4 text-primary", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" }) }) }), _jsxs("div", { children: [_jsx("div", { className: "font-medium text-sm", children: "Smart Search" }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Find content across all your bookmarks" })] })] }), _jsxs("div", { className: "flex items-center space-x-3 p-3 rounded-lg bg-actionable/5", children: [_jsx("div", { className: "w-8 h-8 bg-actionable/10 rounded-full flex items-center justify-center", children: _jsx("svg", { className: "w-4 h-4 text-actionable", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("div", { children: [_jsx("div", { className: "font-medium text-sm", children: "Task Generation" }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Create actionable tasks from content" })] })] }), _jsxs("div", { className: "flex items-center space-x-3 p-3 rounded-lg bg-sage-default/5", children: [_jsx("div", { className: "w-8 h-8 bg-sage-default/10 rounded-full flex items-center justify-center", children: _jsx("svg", { className: "w-4 h-4 text-sage-default", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 11H5m14-7l2 2m0 0l2 2m-2-2v6a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2z" }) }) }), _jsxs("div", { children: [_jsx("div", { className: "font-medium text-sm", children: "Content Organization" }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Organize and categorize your knowledge" })] })] }), _jsxs("div", { className: "flex items-center space-x-3 p-3 rounded-lg bg-secondary/5", children: [_jsx("div", { className: "w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center", children: _jsx("svg", { className: "w-4 h-4 text-secondary", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 10V3L4 14h7v7l9-11h-7z" }) }) }), _jsxs("div", { children: [_jsx("div", { className: "font-medium text-sm", children: "Learning Paths" }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Create structured learning journeys" })] })] })] })] }), _jsxs(Card, { variant: "glassmorphism", children: [_jsxs(CardHeader, { children: [_jsx("h3", { className: "text-lg font-semibold", children: "Recent Conversations" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Continue where you left off" })] }), _jsxs(CardContent, { className: "space-y-2", children: [_jsxs("div", { className: "p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors", children: [_jsx("div", { className: "font-medium text-sm", children: "Bookmark Organization" }), _jsx("div", { className: "text-xs text-muted-foreground", children: "2 hours ago" })] }), _jsxs("div", { className: "p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors", children: [_jsx("div", { className: "font-medium text-sm", children: "React Learning Path" }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Yesterday" })] }), _jsxs("div", { className: "p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors", children: [_jsx("div", { className: "font-medium text-sm", children: "TypeScript Resources" }), _jsx("div", { className: "text-xs text-muted-foreground", children: "3 days ago" })] })] })] })] }), _jsx("div", { className: "lg:col-span-2", children: _jsx(Card, { variant: "glassmorphism", className: "h-[600px]", children: _jsx(AIChatInterface, { onSendMessage: handleSendMessage, onActionClick: handleActionClick, onSourceClick: handleSourceClick, className: "h-full" }) }) })] })] }));
};
export default AIChatPage;
