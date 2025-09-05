import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Badge } from '../ui/Badge/Badge';
import { Button } from '../ui/Button/Button';
import { useAuth } from '../../contexts/AuthContext';
import { getUserActionables, generateAIActionables, markCompleted, markDismissed } from '../../lib/smartActionablesAPI';
export const SmartActionablesEnhanced = () => {
    const { user } = useAuth();
    const [actionables, setActionables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [selectedActionable, setSelectedActionable] = useState(null);
    useEffect(() => {
        if (user) {
            fetchUserActionables();
        }
    }, [user]);
    const fetchUserActionables = async () => {
        if (!user)
            return;
        try {
            setLoading(true);
            const data = await getUserActionables(user.id);
            setActionables(data);
        }
        catch (error) {
            console.error('Error fetching actionables:', error);
        }
        finally {
            setLoading(false);
        }
    };
    const handleGenerateAI = async () => {
        if (!user || generating)
            return;
        try {
            setGenerating(true);
            const newActionables = await generateAIActionables(user.id);
            if (newActionables && newActionables.length > 0) {
                setActionables(prev => [...newActionables, ...prev]);
            }
        }
        catch (error) {
            console.error('Error generating AI actionables:', error);
        }
        finally {
            setGenerating(false);
        }
    };
    const handleMarkCompleted = async (id) => {
        try {
            await markCompleted(id);
            setActionables(prev => prev.map(item => item.id === id ? { ...item, status: 'completed' } : item));
        }
        catch (error) {
            console.error('Error marking completed:', error);
        }
    };
    const handleMarkDismissed = async (id) => {
        try {
            await markDismissed(id);
            setActionables(prev => prev.map(item => item.id === id ? { ...item, status: 'dismissed' } : item));
        }
        catch (error) {
            console.error('Error marking dismissed:', error);
        }
    };
    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-800';
            case 'medium': return 'bg-yellow-100 text-yellow-800';
            case 'low': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800';
            case 'dismissed': return 'bg-gray-100 text-gray-800';
            case 'pending': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    const getActionTypeIcon = (actionType) => {
        switch (actionType) {
            case 'learning_path': return '🛤️';
            case 'content_organization': return '📁';
            case 'research': return '🔍';
            case 'practice': return '💪';
            case 'review': return '📖';
            case 'collaboration': return '🤝';
            default: return '💡';
        }
    };
    const filteredActionables = actionables.filter(item => item.status === 'pending');
    if (loading) {
        return (_jsx(Card, { children: _jsx(CardContent, { className: "p-6", children: _jsxs("div", { className: "animate-pulse space-y-4", children: [_jsx("div", { className: "h-4 bg-gray-200 rounded w-3/4" }), _jsx("div", { className: "h-6 bg-gray-200 rounded w-1/2" }), _jsx("div", { className: "h-4 bg-gray-200 rounded w-2/3" })] }) }) }));
    }
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(Card, { children: _jsx(CardHeader, { children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx(CardTitle, { className: "text-xl font-bold text-gray-800", children: "\uD83E\uDD16 Smart Actionables" }), _jsx("p", { className: "text-sm text-gray-600", children: "AI-powered suggestions to enhance your learning journey" })] }), _jsx(Button, { onClick: handleGenerateAI, disabled: generating, className: "bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700", children: generating ? 'Generating...' : '🎯 Generate AI Suggestions' })] }) }) }), filteredActionables.length === 0 ? (_jsx(Card, { children: _jsxs(CardContent, { className: "p-8 text-center", children: [_jsx("div", { className: "text-4xl mb-4", children: "\uD83E\uDD16" }), _jsx("div", { className: "text-lg font-medium text-gray-800 mb-2", children: "No AI suggestions yet" }), _jsx("div", { className: "text-gray-600 mb-4", children: "Click \"Generate AI Suggestions\" to get personalized recommendations" }), _jsx(Button, { onClick: handleGenerateAI, disabled: generating, variant: "outline", children: generating ? 'Generating...' : 'Generate First Suggestions' })] }) })) : (_jsx("div", { className: "space-y-4", children: filteredActionables.map((actionable) => (_jsx(Card, { className: "hover:shadow-md transition-shadow", children: _jsxs(CardContent, { className: "p-6", children: [_jsx("div", { className: "flex items-start justify-between", children: _jsxs("div", { className: "flex-1", children: [_jsxs("div", { className: "flex items-center space-x-3 mb-3", children: [_jsx("span", { className: "text-2xl", children: getActionTypeIcon(actionable.action_type) }), _jsxs("div", { className: "flex-1", children: [_jsx("h3", { className: "font-semibold text-gray-800 text-lg", children: actionable.title }), _jsx("p", { className: "text-gray-600 text-sm", children: actionable.description })] })] }), _jsxs("div", { className: "flex items-center space-x-3 mb-4", children: [_jsxs(Badge, { className: getPriorityColor(actionable.priority), children: [actionable.priority.charAt(0).toUpperCase() + actionable.priority.slice(1), " Priority"] }), _jsx(Badge, { className: getStatusColor(actionable.status), children: actionable.status.charAt(0).toUpperCase() + actionable.status.slice(1) }), _jsxs("div", { className: "text-sm text-gray-500", children: ["Confidence: ", Math.round(actionable.confidence_score * 100), "%"] })] }), actionable.source_content && (_jsxs("div", { className: "bg-gray-50 p-3 rounded-lg mb-4", children: [_jsx("div", { className: "text-sm font-medium text-gray-700 mb-1", children: "Based on:" }), _jsx("div", { className: "text-sm text-gray-600 line-clamp-2", children: actionable.source_content })] }))] }) }), _jsxs("div", { className: "flex space-x-2 pt-4 border-t border-gray-100", children: [_jsx(Button, { onClick: () => handleMarkCompleted(actionable.id), size: "sm", className: "bg-green-600 hover:bg-green-700", children: "\u2705 Mark Complete" }), _jsx(Button, { onClick: () => handleMarkDismissed(actionable.id), size: "sm", variant: "outline", className: "text-gray-600 border-gray-300 hover:bg-gray-50", children: "\u274C Dismiss" }), _jsx(Button, { onClick: () => setSelectedActionable(actionable), size: "sm", variant: "outline", className: "text-blue-600 border-blue-300 hover:bg-blue-50", children: "\uD83D\uDCCB View Details" })] })] }) }, actionable.id))) })), actionables.some(item => item.status !== 'pending') && (_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-lg font-semibold text-gray-800", children: "\uD83D\uDCCA Summary" }) }), _jsx(CardContent, { children: _jsxs("div", { className: "grid grid-cols-3 gap-4 text-center", children: [_jsxs("div", { children: [_jsx("div", { className: "text-2xl font-bold text-blue-600", children: filteredActionables.length }), _jsx("div", { className: "text-sm text-gray-600", children: "Pending" })] }), _jsxs("div", { children: [_jsx("div", { className: "text-2xl font-bold text-green-600", children: actionables.filter(item => item.status === 'completed').length }), _jsx("div", { className: "text-sm text-gray-600", children: "Completed" })] }), _jsxs("div", { children: [_jsx("div", { className: "text-2xl font-bold text-gray-600", children: actionables.filter(item => item.status === 'dismissed').length }), _jsx("div", { className: "text-sm text-gray-600", children: "Dismissed" })] })] }) })] })), selectedActionable && (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50", children: _jsxs(Card, { className: "w-full max-w-2xl max-h-[80vh] overflow-y-auto", children: [_jsx(CardHeader, { children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsx(CardTitle, { className: "text-xl font-bold text-gray-800", children: selectedActionable.title }), _jsx(Button, { onClick: () => setSelectedActionable(null), variant: "outline", size: "sm", children: "\u2715" })] }) }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("div", { className: "font-medium text-gray-700 mb-2", children: "Description:" }), _jsx("p", { className: "text-gray-600", children: selectedActionable.description })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("div", { className: "font-medium text-gray-700 mb-1", children: "Action Type:" }), _jsx(Badge, { className: "bg-blue-100 text-blue-800", children: selectedActionable.action_type.replace('_', ' ') })] }), _jsxs("div", { children: [_jsx("div", { className: "font-medium text-gray-700 mb-1", children: "Priority:" }), _jsx(Badge, { className: getPriorityColor(selectedActionable.priority), children: selectedActionable.priority })] })] }), selectedActionable.source_content && (_jsxs("div", { children: [_jsx("div", { className: "font-medium text-gray-700 mb-2", children: "Source Content:" }), _jsx("div", { className: "bg-gray-50 p-3 rounded-lg text-sm text-gray-600", children: selectedActionable.source_content })] })), _jsxs("div", { className: "text-sm text-gray-500", children: ["Created: ", new Date(selectedActionable.created_at).toLocaleDateString()] })] })] }) }))] }));
};
