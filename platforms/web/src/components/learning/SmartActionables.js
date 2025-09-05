import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Badge } from '../ui/Badge/Badge';
import { Button } from '../ui/Button/Button';
export const SmartActionables = () => {
    const [actionables, setActionables] = useState([
        {
            id: '1',
            actionType: 'create_learning_path',
            title: 'Create AI Learning Path',
            description: 'Based on your recent bookmarks about machine learning, I suggest creating a structured learning path.',
            aiConfidence: 0.92,
            priorityScore: 0.9,
            isCompleted: false,
            isDismissed: false,
            suggestedContentIds: ['bookmark1', 'bookmark2']
        },
        {
            id: '2',
            actionType: 'organize_collection',
            title: 'Organize JavaScript Collection',
            description: 'You have 15 JavaScript-related bookmarks. Consider organizing them into focused collections.',
            aiConfidence: 0.87,
            priorityScore: 0.7,
            isCompleted: false,
            isDismissed: false,
            suggestedContentIds: ['js1', 'js2', 'js3']
        },
        {
            id: '3',
            actionType: 'review_content',
            title: 'Review Last Week\'s Content',
            description: 'You added 8 bookmarks last week. Take time to review and reflect on what you learned.',
            aiConfidence: 0.78,
            priorityScore: 0.6,
            isCompleted: false,
            isDismissed: false,
            suggestedContentIds: ['week1', 'week2']
        }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const getActionTypeIcon = (type) => {
        switch (type) {
            case 'create_learning_path': return '🛤️';
            case 'organize_collection': return '📁';
            case 'review_content': return '📖';
            case 'explore_topic': return '🔍';
            case 'connect_ideas': return '🔗';
            default: return '💡';
        }
    };
    const getActionTypeColor = (type) => {
        switch (type) {
            case 'create_learning_path': return 'bg-blue-100 text-blue-800';
            case 'organize_collection': return 'bg-green-100 text-green-800';
            case 'review_content': return 'bg-purple-100 text-purple-800';
            case 'explore_topic': return 'bg-orange-100 text-orange-800';
            case 'connect_ideas': return 'bg-pink-100 text-pink-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    const getPriorityColor = (score) => {
        if (score >= 0.8)
            return 'text-red-600';
        if (score >= 0.6)
            return 'text-orange-600';
        if (score >= 0.4)
            return 'text-yellow-600';
        return 'text-green-600';
    };
    const handleCompleteAction = async (id) => {
        setIsLoading(true);
        try {
            // TODO: Call Supabase to mark action as completed
            // await supabase.from('smart_actionables').update({ is_completed: true }).eq('id', id);
            setActionables(prev => prev.map(action => action.id === id ? { ...action, isCompleted: true } : action));
            console.log('✅ Action marked as completed!');
        }
        catch (error) {
            console.error('❌ Error completing action:', error);
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleDismissAction = async (id) => {
        setIsLoading(true);
        try {
            // TODO: Call Supabase to mark action as dismissed
            // await supabase.from('smart_actionables').update({ is_dismissed: true }).eq('id', id);
            setActionables(prev => prev.map(action => action.id === id ? { ...action, isDismissed: true } : action));
            console.log('✅ Action dismissed!');
        }
        catch (error) {
            console.error('❌ Error dismissing action:', error);
        }
        finally {
            setIsLoading(false);
        }
    };
    const activeActionables = actionables.filter(action => !action.isCompleted && !action.isDismissed);
    return (_jsxs(Card, { className: "w-full", children: [_jsxs(CardHeader, { children: [_jsxs(CardTitle, { className: "text-xl font-bold text-gray-800 flex items-center space-x-2", children: [_jsx("span", { children: "\uD83E\uDD16" }), _jsx("span", { children: "Smart Actionables" }), _jsxs(Badge, { variant: "secondary", className: "ml-2", children: [activeActionables.length, " suggestions"] })] }), _jsx("p", { className: "text-gray-600 text-sm", children: "AI-powered suggestions to enhance your learning journey" })] }), _jsxs(CardContent, { className: "space-y-4", children: [activeActionables.length === 0 ? (_jsxs("div", { className: "text-center py-8 text-gray-500", children: [_jsx("div", { className: "text-2xl mb-2", children: "\uD83C\uDF89" }), _jsx("p", { children: "All caught up! No pending actions." })] })) : (activeActionables.map((action) => (_jsxs("div", { className: "border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow", children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-xl", children: getActionTypeIcon(action.actionType) }), _jsx(Badge, { className: getActionTypeColor(action.actionType), children: action.actionType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) })] }), _jsxs("div", { className: "text-right", children: [_jsxs("div", { className: `text-sm font-medium ${getPriorityColor(action.priorityScore)}`, children: ["Priority: ", Math.round(action.priorityScore * 100), "%"] }), _jsxs("div", { className: "text-xs text-gray-500", children: ["AI Confidence: ", Math.round(action.aiConfidence * 100), "%"] })] })] }), _jsx("h3", { className: "font-semibold text-gray-800 mb-2", children: action.title }), _jsx("p", { className: "text-gray-600 text-sm mb-4", children: action.description }), _jsxs("div", { className: "flex space-x-2", children: [_jsx(Button, { onClick: () => handleCompleteAction(action.id), disabled: isLoading, size: "sm", className: "bg-green-500 hover:bg-green-600 text-white", children: "\u2705 Complete" }), _jsx(Button, { onClick: () => handleDismissAction(action.id), disabled: isLoading, size: "sm", variant: "outline", className: "text-gray-600", children: "\u274C Dismiss" })] })] }, action.id)))), _jsx("div", { className: "text-center pt-4", children: _jsx(Button, { onClick: () => console.log('Generate new suggestions'), variant: "outline", className: "text-blue-600 border-blue-600 hover:bg-blue-50", children: "\uD83D\uDD04 Generate New Suggestions" }) })] })] }));
};
