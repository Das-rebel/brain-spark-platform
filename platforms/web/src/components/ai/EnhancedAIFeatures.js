import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import GlassmorphismCard from '../ui/GlassmorphismCard';
import { LoadingSpinner, Skeleton } from '../ui/MicroInteractions';
const EnhancedAIFeatures = ({ className, bookmarks = [], learningPaths = [], userId }) => {
    const [aiFeatures, setAiFeatures] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortBy, setSortBy] = useState('priority');
    // Simulate AI feature generation based on user data
    useEffect(() => {
        if (bookmarks.length > 0 || learningPaths.length > 0) {
            generateAIFeatures();
        }
    }, [bookmarks, learningPaths]);
    const generateAIFeatures = async () => {
        setLoading(true);
        // Simulate AI processing time
        await new Promise(resolve => setTimeout(resolve, 1500));
        const generatedFeatures = [
            {
                id: '1',
                title: 'Create Learning Path from Recent Bookmarks',
                description: 'Based on your recent bookmarking activity, I can create a structured learning path covering React, TypeScript, and UI design principles.',
                category: 'learning',
                priority: 'high',
                estimatedTime: '2-3 hours',
                tags: ['React', 'TypeScript', 'UI Design', 'Learning Path']
            },
            {
                id: '2',
                title: 'Organize Bookmarks by Topic Clusters',
                description: 'AI-powered clustering of your bookmarks to identify common themes and create topic-based collections.',
                category: 'organization',
                priority: 'high',
                estimatedTime: '30 minutes',
                tags: ['Organization', 'Clustering', 'Collections', 'AI']
            },
            {
                id: '3',
                title: 'Research Paper Summary & Key Insights',
                description: 'Generate concise summaries and extract key insights from your research bookmarks for quick reference.',
                category: 'research',
                priority: 'medium',
                estimatedTime: '1 hour',
                tags: ['Research', 'Summary', 'Insights', 'Analysis']
            },
            {
                id: '4',
                title: 'Follow-up Task Generation',
                description: 'Create actionable follow-up tasks based on your learning progress and bookmark completion status.',
                category: 'follow-up',
                priority: 'medium',
                estimatedTime: '45 minutes',
                tags: ['Tasks', 'Follow-up', 'Productivity', 'Progress']
            },
            {
                id: '5',
                title: 'Personalized Content Recommendations',
                description: 'Get AI-curated content recommendations based on your learning history and current interests.',
                category: 'learning',
                priority: 'low',
                estimatedTime: '20 minutes',
                tags: ['Recommendations', 'Personalization', 'Discovery']
            }
        ];
        setAiFeatures(generatedFeatures);
        setLoading(false);
    };
    const filteredFeatures = aiFeatures.filter(feature => selectedCategory === 'all' || feature.category === selectedCategory);
    const sortedFeatures = [...filteredFeatures].sort((a, b) => {
        switch (sortBy) {
            case 'priority':
                const priorityOrder = { high: 3, medium: 2, low: 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            case 'time':
                return a.estimatedTime.localeCompare(b.estimatedTime);
            case 'category':
                return a.category.localeCompare(b.category);
            default:
                return 0;
        }
    });
    const categoryColors = {
        learning: 'bg-blue-500/20 text-blue-700 border-blue-500/30',
        research: 'bg-green-500/20 text-green-700 border-green-500/30',
        organization: 'bg-purple-500/20 text-purple-700 border-purple-500/30',
        'follow-up': 'bg-orange-500/20 text-orange-700 border-orange-500/30'
    };
    const priorityColors = {
        high: 'bg-red-500 text-white',
        medium: 'bg-yellow-500 text-white',
        low: 'bg-gray-500 text-white'
    };
    if (loading) {
        return (_jsxs("div", { className: cn('space-y-4', className), children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx(LoadingSpinner, { size: "sm" }), _jsx("span", { className: "text-sm text-gray-600", children: "Generating AI features..." })] }), _jsx("div", { className: "grid gap-4 md:grid-cols-2 lg:grid-cols-3", children: [1, 2, 3].map(i => (_jsx(GlassmorphismCard, { variant: "subtle", children: _jsx(Skeleton, { lines: 3, height: "md" }) }, i))) })] }));
    }
    return (_jsxs("div", { className: cn('space-y-6', className), children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900 dark:text-white", children: "AI-Powered Features" }), _jsx("p", { className: "text-gray-600 dark:text-gray-400", children: "Intelligent suggestions based on your learning patterns" })] }), _jsx("button", { onClick: generateAIFeatures, className: "px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl", children: "Refresh AI Features" })] }), _jsxs("div", { className: "flex flex-col sm:flex-row gap-4", children: [_jsxs("select", { value: selectedCategory, onChange: (e) => setSelectedCategory(e.target.value), className: "px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent", children: [_jsx("option", { value: "all", children: "All Categories" }), _jsx("option", { value: "learning", children: "Learning" }), _jsx("option", { value: "research", children: "Research" }), _jsx("option", { value: "organization", children: "Organization" }), _jsx("option", { value: "follow-up", children: "Follow-up" })] }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent", children: [_jsx("option", { value: "priority", children: "Sort by Priority" }), _jsx("option", { value: "time", children: "Sort by Time" }), _jsx("option", { value: "category", children: "Sort by Category" })] })] }), _jsx("div", { className: "grid gap-6 md:grid-cols-2 lg:grid-cols-3", children: sortedFeatures.map((feature) => (_jsx(GlassmorphismCard, { variant: "elevated", className: "hover:scale-105 transition-transform duration-300", children: _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsx("div", { className: "flex-1", children: _jsx("h3", { className: "font-semibold text-gray-900 dark:text-white text-lg leading-tight", children: feature.title }) }), _jsx("span", { className: cn('px-2 py-1 text-xs font-medium rounded-full', priorityColors[feature.priority]), children: feature.priority })] }), _jsx("p", { className: "text-gray-600 dark:text-gray-400 text-sm leading-relaxed", children: feature.description }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: cn('px-3 py-1 text-xs font-medium rounded-full border', categoryColors[feature.category]), children: feature.category }), _jsx("span", { className: "text-xs text-gray-500", children: feature.estimatedTime })] }), _jsx("div", { className: "flex flex-wrap gap-2", children: feature.tags.map((tag, index) => (_jsx("span", { className: "px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md", children: tag }, index))) }), _jsxs("div", { className: "flex space-x-2 pt-2", children: [_jsx("button", { className: "flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200", children: "Implement" }), _jsx("button", { className: "px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors duration-200", children: "Details" })] })] }) }, feature.id))) }), sortedFeatures.length === 0 && (_jsxs("div", { className: "text-center py-12", children: [_jsx("div", { className: "text-gray-400 text-6xl mb-4", children: "\uD83E\uDD16" }), _jsx("h3", { className: "text-lg font-medium text-gray-900 dark:text-white mb-2", children: "No AI Features Available" }), _jsx("p", { className: "text-gray-600 dark:text-gray-400 mb-4", children: "Add some bookmarks or learning paths to get personalized AI suggestions" }), _jsx("button", { onClick: generateAIFeatures, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200", children: "Generate Features" })] }))] }));
};
export default EnhancedAIFeatures;
