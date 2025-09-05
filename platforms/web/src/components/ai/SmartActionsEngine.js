import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { Textarea } from '../ui/Textarea';
import { useAIFeatures } from './AIFeaturesProvider';
import { cn } from '../../lib/utils';
const categoryConfig = {
    learning: {
        color: 'from-blue-500 to-cyan-500',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        icon: '🎓'
    },
    organization: {
        color: 'from-purple-500 to-indigo-500',
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-200',
        icon: '📋'
    },
    productivity: {
        color: 'from-green-500 to-emerald-500',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        icon: '⚡'
    },
    research: {
        color: 'from-orange-500 to-red-500',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200',
        icon: '🔬'
    },
    health: {
        color: 'from-pink-500 to-rose-500',
        bgColor: 'bg-pink-50',
        borderColor: 'border-pink-200',
        icon: '🏥'
    },
    social: {
        color: 'from-yellow-500 to-amber-500',
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-200',
        icon: '👥'
    }
};
export const SmartActionsEngine = ({ className, contextItems = [], onActionExecute, onActionDismiss }) => {
    const { aiStatus } = useAIFeatures();
    const [actions, setActions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterPriority, setFilterPriority] = useState('all');
    const [customPrompt, setCustomPrompt] = useState('');
    const [showCustomPrompt, setShowCustomPrompt] = useState(false);
    // Generate AI-powered smart actions based on context
    const generateSmartActions = async () => {
        setLoading(true);
        try {
            // Simulate AI processing
            await new Promise(resolve => setTimeout(resolve, 2000));
            const mockActions = [
                {
                    id: '1',
                    title: 'Optimize Learning Schedule',
                    description: 'Based on your reading patterns, you should allocate more time to technical content during your peak focus hours (9-11 AM).',
                    category: 'productivity',
                    priority: 'high',
                    confidence: 89,
                    estimatedImpact: 75,
                    estimatedTime: '15 minutes',
                    relatedItems: ['bookmark-1', 'bookmark-2'],
                    suggestedBy: 'Claude-3.5-Sonnet',
                    prerequisites: [],
                    tags: ['time-management', 'learning-optimization'],
                    createdAt: new Date(),
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
                },
                {
                    id: '2',
                    title: 'Create Research Collection',
                    description: 'You have 12 unread bookmarks about React performance. Create a dedicated collection to organize and track your learning progress.',
                    category: 'organization',
                    priority: 'medium',
                    confidence: 92,
                    estimatedImpact: 60,
                    estimatedTime: '10 minutes',
                    relatedItems: ['bookmark-3', 'bookmark-4', 'bookmark-5'],
                    suggestedBy: 'GPT-4o',
                    prerequisites: [],
                    tags: ['collection-management', 'react'],
                    createdAt: new Date(),
                    expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
                },
                {
                    id: '3',
                    title: 'Deep Dive Session',
                    description: 'You\'ve been collecting AI-related content for 2 weeks. Schedule a 2-hour focused reading session to synthesize your learnings.',
                    category: 'learning',
                    priority: 'high',
                    confidence: 85,
                    estimatedImpact: 80,
                    estimatedTime: '120 minutes',
                    relatedItems: ['bookmark-6', 'bookmark-7', 'bookmark-8', 'bookmark-9'],
                    suggestedBy: 'Claude-3.5-Sonnet',
                    prerequisites: ['Complete current reading queue'],
                    tags: ['deep-work', 'ai-research'],
                    createdAt: new Date(),
                    expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
                },
                {
                    id: '4',
                    title: 'Weekly Review Ritual',
                    description: 'Set up a weekly review process to reflect on your learning, identify knowledge gaps, and plan next week\'s focus areas.',
                    category: 'productivity',
                    priority: 'medium',
                    confidence: 78,
                    estimatedImpact: 70,
                    estimatedTime: '30 minutes',
                    relatedItems: [],
                    suggestedBy: 'Perplexity-Sonar',
                    prerequisites: [],
                    tags: ['weekly-review', 'reflection'],
                    createdAt: new Date(),
                    expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
                },
                {
                    id: '5',
                    title: 'Knowledge Health Check',
                    description: 'Your bookmark collection shows gaps in cloud architecture knowledge. Consider adding 3-5 resources to balance your learning portfolio.',
                    category: 'research',
                    priority: 'low',
                    confidence: 73,
                    estimatedImpact: 45,
                    estimatedTime: '20 minutes',
                    relatedItems: [],
                    suggestedBy: 'Claude-3.5-Sonnet',
                    prerequisites: [],
                    tags: ['knowledge-gaps', 'cloud-architecture'],
                    createdAt: new Date(),
                    expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
                }
            ];
            setActions(mockActions);
        }
        catch (error) {
            console.error('Failed to generate smart actions:', error);
        }
        finally {
            setLoading(false);
        }
    };
    // Generate custom action from user prompt
    const generateCustomAction = async () => {
        if (!customPrompt.trim())
            return;
        setLoading(true);
        try {
            // Simulate AI processing
            await new Promise(resolve => setTimeout(resolve, 1500));
            const customAction = {
                id: `custom-${Date.now()}`,
                title: 'Custom Action',
                description: `AI-generated action based on: "${customPrompt}"`,
                category: 'productivity',
                priority: 'medium',
                confidence: 65,
                estimatedImpact: 50,
                estimatedTime: 'TBD',
                relatedItems: [],
                suggestedBy: 'Claude-3.5-Sonnet',
                prerequisites: [],
                tags: ['custom'],
                createdAt: new Date(),
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            };
            setActions(prev => [customAction, ...prev]);
            setCustomPrompt('');
            setShowCustomPrompt(false);
        }
        catch (error) {
            console.error('Failed to generate custom action:', error);
        }
        finally {
            setLoading(false);
        }
    };
    // Filter and sort actions
    const filteredActions = useMemo(() => {
        let filtered = actions;
        if (filterCategory !== 'all') {
            filtered = filtered.filter(action => action.category === filterCategory);
        }
        if (filterPriority !== 'all') {
            filtered = filtered.filter(action => action.priority === filterPriority);
        }
        // Sort by priority and confidence
        return filtered.sort((a, b) => {
            const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
            const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
            if (priorityDiff !== 0)
                return priorityDiff;
            return b.confidence - a.confidence;
        });
    }, [actions, filterCategory, filterPriority]);
    // Auto-generate actions on mount
    useEffect(() => {
        if (contextItems.length > 0) {
            generateSmartActions();
        }
    }, [contextItems]);
    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'urgent': return 'border-red-500 bg-red-50';
            case 'high': return 'border-orange-500 bg-orange-50';
            case 'medium': return 'border-yellow-500 bg-yellow-50';
            case 'low': return 'border-green-500 bg-green-50';
            default: return 'border-gray-500 bg-gray-50';
        }
    };
    const getConfidenceColor = (confidence) => {
        if (confidence >= 90)
            return 'text-green-600';
        if (confidence >= 75)
            return 'text-yellow-600';
        return 'text-red-600';
    };
    return (_jsxs("div", { className: cn("space-y-6", className), children: [_jsxs("div", { className: "relative", children: [_jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 opacity-10 blur-3xl" }), _jsx(Card, { className: "relative border-0 shadow-2xl bg-white/80 backdrop-blur-sm", children: _jsxs(CardHeader, { className: "text-center pb-2", children: [_jsxs("div", { className: "flex items-center justify-center space-x-4 mb-4", children: [_jsx("div", { className: "w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg", children: "\uD83E\uDDE0" }), _jsxs("div", { children: [_jsx(CardTitle, { className: "text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent", children: "Smart Actions Engine" }), _jsx("p", { className: "text-gray-600 mt-1 text-lg", children: "AI-powered task suggestions and productivity recommendations" })] })] }), _jsxs("div", { className: "flex items-center justify-center space-x-2", children: [_jsx("div", { className: cn("w-3 h-3 rounded-full animate-pulse", aiStatus === 'online' && "bg-green-500", aiStatus === 'processing' && "bg-blue-500", aiStatus === 'offline' && "bg-red-500") }), _jsxs("span", { className: "text-sm text-gray-600 font-medium", children: ["AI Status: ", aiStatus === 'online' ? 'Online' : aiStatus === 'processing' ? 'Processing...' : 'Offline'] })] })] }) })] }), _jsx(Card, { children: _jsxs(CardContent, { className: "p-4", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-4", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("label", { className: "text-sm font-medium text-gray-700", children: "Category:" }), _jsxs("select", { value: filterCategory, onChange: (e) => setFilterCategory(e.target.value), className: "px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", children: [_jsx("option", { value: "all", children: "All Categories" }), _jsx("option", { value: "learning", children: "Learning" }), _jsx("option", { value: "organization", children: "Organization" }), _jsx("option", { value: "productivity", children: "Productivity" }), _jsx("option", { value: "research", children: "Research" }), _jsx("option", { value: "health", children: "Health" }), _jsx("option", { value: "social", children: "Social" })] })] }), _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("label", { className: "text-sm font-medium text-gray-700", children: "Priority:" }), _jsxs("select", { value: filterPriority, onChange: (e) => setFilterPriority(e.target.value), className: "px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", children: [_jsx("option", { value: "all", children: "All Priorities" }), _jsx("option", { value: "urgent", children: "Urgent" }), _jsx("option", { value: "high", children: "High" }), _jsx("option", { value: "medium", children: "Medium" }), _jsx("option", { value: "low", children: "Low" })] })] }), _jsx(Button, { onClick: generateSmartActions, disabled: loading, className: "flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700", children: loading ? (_jsxs(_Fragment, { children: [_jsx("div", { className: "w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" }), _jsx("span", { children: "Generating..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "\uD83D\uDD04" }), _jsx("span", { children: "Generate Actions" })] })) }), _jsxs(Button, { onClick: () => setShowCustomPrompt(!showCustomPrompt), variant: "outline", className: "flex items-center space-x-2", children: [_jsx("span", { children: "\uD83D\uDCA1" }), _jsx("span", { children: "Custom Prompt" })] })] }), showCustomPrompt && (_jsxs("div", { className: "mt-4 p-4 bg-gray-50 rounded-lg", children: [_jsx(Textarea, { placeholder: "Describe what you want the AI to suggest actions for...", value: customPrompt, onChange: (e) => setCustomPrompt(e.target.value), className: "mb-3", rows: 3 }), _jsxs("div", { className: "flex justify-end space-x-2", children: [_jsx(Button, { onClick: () => setShowCustomPrompt(false), variant: "outline", size: "sm", children: "Cancel" }), _jsx(Button, { onClick: generateCustomAction, disabled: !customPrompt.trim() || loading, size: "sm", children: "Generate Action" })] })] }))] }) }), _jsx("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: filteredActions.map((action) => {
                    const config = categoryConfig[action.category];
                    return (_jsxs(Card, { className: cn("transition-all duration-300 hover:shadow-xl hover:scale-[1.02]", getPriorityColor(action.priority)), children: [_jsx(CardHeader, { children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("div", { className: cn("w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl shadow-lg", `bg-gradient-to-br ${config.color}`), children: config.icon }), _jsxs("div", { children: [_jsx(CardTitle, { className: "text-lg", children: action.title }), _jsxs("div", { className: "flex items-center space-x-2 mt-1", children: [_jsx(Badge, { variant: "secondary", className: "text-xs", children: action.category }), _jsx(Badge, { variant: "outline", className: "text-xs", children: action.priority }), _jsxs(Badge, { variant: "outline", className: cn("text-xs", getConfidenceColor(action.confidence)), children: [action.confidence, "% confidence"] })] })] })] }), _jsxs("div", { className: "text-right", children: [_jsxs("div", { className: "text-sm font-medium text-gray-900", children: ["Impact: ", action.estimatedImpact, "%"] }), _jsxs("div", { className: "text-xs text-gray-500", children: ["\u23F1\uFE0F ", action.estimatedTime] })] })] }) }), _jsxs(CardContent, { className: "space-y-4", children: [_jsx("p", { className: "text-gray-700", children: action.description }), action.prerequisites.length > 0 && (_jsxs("div", { children: [_jsx("div", { className: "text-sm font-medium text-gray-900 mb-2", children: "Prerequisites:" }), _jsx("div", { className: "flex flex-wrap gap-1", children: action.prerequisites.map((prereq, index) => (_jsx(Badge, { variant: "outline", className: "text-xs", children: prereq }, index))) })] })), action.tags.length > 0 && (_jsxs("div", { children: [_jsx("div", { className: "text-sm font-medium text-gray-900 mb-2", children: "Tags:" }), _jsx("div", { className: "flex flex-wrap gap-1", children: action.tags.map((tag) => (_jsxs(Badge, { variant: "secondary", className: "text-xs", children: ["#", tag] }, tag))) })] })), action.relatedItems.length > 0 && (_jsxs("div", { className: "text-sm text-gray-600", children: ["Related to ", action.relatedItems.length, " item", action.relatedItems.length !== 1 ? 's' : ''] })), _jsxs("div", { className: "text-xs text-gray-500 border-t pt-2", children: ["Suggested by ", action.suggestedBy, action.expiresAt && (_jsxs("span", { className: "ml-2", children: ["\u2022 Expires ", action.expiresAt.toLocaleDateString()] }))] }), _jsxs("div", { className: "flex justify-end space-x-2 pt-2", children: [_jsx(Button, { onClick: () => onActionDismiss?.(action), variant: "outline", size: "sm", children: "Dismiss" }), _jsx(Button, { onClick: () => onActionExecute?.(action), className: "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700", size: "sm", children: "Execute Action" })] })] })] }, action.id));
                }) }), filteredActions.length === 0 && !loading && (_jsx(Card, { className: "text-center py-12", children: _jsxs(CardContent, { children: [_jsx("div", { className: "text-6xl mb-4", children: "\uD83E\uDD16" }), _jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: actions.length === 0 ? 'No Smart Actions Yet' : 'No Actions Match Filters' }), _jsx("p", { className: "text-gray-600 mb-6", children: actions.length === 0
                                ? 'Generate AI-powered action suggestions based on your data and habits.'
                                : 'Try adjusting your filters to see more actions.' }), actions.length === 0 && (_jsx(Button, { onClick: generateSmartActions, children: "Generate Smart Actions" }))] }) })), actions.length > 0 && (_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4", children: [_jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsx("div", { className: "text-2xl font-bold text-indigo-600", children: actions.length }), _jsx("p", { className: "text-sm text-gray-600", children: "Total Actions" })] }) }), _jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsx("div", { className: "text-2xl font-bold text-red-600", children: actions.filter(a => a.priority === 'urgent' || a.priority === 'high').length }), _jsx("p", { className: "text-sm text-gray-600", children: "High Priority" })] }) }), _jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsx("div", { className: "text-2xl font-bold text-green-600", children: Math.round(actions.reduce((acc, a) => acc + a.confidence, 0) / actions.length) }), _jsx("p", { className: "text-sm text-gray-600", children: "Avg Confidence" })] }) }), _jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsx("div", { className: "text-2xl font-bold text-purple-600", children: Math.round(actions.reduce((acc, a) => acc + a.estimatedImpact, 0) / actions.length) }), _jsx("p", { className: "text-sm text-gray-600", children: "Avg Impact" })] }) })] }))] }));
};
export default SmartActionsEngine;
