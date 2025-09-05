import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback, useEffect } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
export const ContentAnalyticsDashboard = ({ bookmarks, onInsightAction }) => {
    const { analyzeContentAnalytics, isProcessing, error } = useAIFeatures();
    const [analytics, setAnalytics] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
    const [selectedInsight, setSelectedInsight] = useState(null);
    const timeRangeOptions = [
        { value: '7d', label: 'Last 7 Days' },
        { value: '30d', label: 'Last 30 Days' },
        { value: '90d', label: 'Last 90 Days' },
        { value: '1y', label: 'Last Year' },
        { value: 'all', label: 'All Time' }
    ];
    const handleAnalyze = useCallback(async () => {
        if (bookmarks.length === 0)
            return;
        setIsAnalyzing(true);
        try {
            const result = await analyzeContentAnalytics(selectedTimeRange);
            setAnalytics(result);
        }
        catch (err) {
            console.error('Failed to analyze content:', err);
        }
        finally {
            setIsAnalyzing(false);
        }
    }, [bookmarks.length, selectedTimeRange, analyzeContentAnalytics]);
    const handleInsightClick = useCallback((insightId) => {
        setSelectedInsight(selectedInsight === insightId ? null : insightId);
    }, [selectedInsight]);
    const handleRecommendationAction = useCallback((recommendation) => {
        onInsightAction?.(recommendation);
    }, [onInsightAction]);
    useEffect(() => {
        if (bookmarks.length > 0) {
            handleAnalyze();
        }
    }, [bookmarks.length, selectedTimeRange]);
    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'text-red-600 bg-red-100';
            case 'medium': return 'text-yellow-600 bg-yellow-100';
            case 'low': return 'text-green-600 bg-green-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };
    const getImpactColor = (impact) => {
        switch (impact) {
            case 'high': return 'text-red-600 bg-red-100';
            case 'medium': return 'text-yellow-600 bg-yellow-100';
            case 'low': return 'text-green-600 bg-green-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };
    const getEffortColor = (effort) => {
        switch (effort) {
            case 'high': return 'text-red-600 bg-red-100';
            case 'medium': return 'text-yellow-600 bg-yellow-100';
            case 'low': return 'text-green-600 bg-green-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };
    return (_jsxs("div", { className: "content-analytics-dashboard bg-white rounded-lg shadow-md p-6", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: "\uD83D\uDCCA AI-Powered Content Analytics Dashboard" }), _jsx("p", { className: "text-gray-600 text-sm", children: "Gain insights into your learning patterns and discover opportunities for growth" })] }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Analysis Time Range" }), _jsx("div", { className: "flex flex-wrap gap-2", children: timeRangeOptions.map(option => (_jsx("button", { onClick: () => setSelectedTimeRange(option.value), className: `px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedTimeRange === option.value
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`, children: option.label }, option.value))) })] }), _jsxs("div", { className: "mb-6", children: [_jsx("button", { onClick: handleAnalyze, disabled: bookmarks.length === 0 || isAnalyzing || isProcessing, className: "w-full bg-indigo-600 text-white py-3 px-4 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors", children: isAnalyzing ? '🔍 AI is analyzing your content...' : '🚀 Analyze Content & Generate Insights' }), _jsxs("p", { className: "text-xs text-gray-500 mt-2 text-center", children: [bookmarks.length, " bookmarks available for analysis"] })] }), error && (_jsx("div", { className: "mb-4 p-3 bg-red-50 border border-red-200 rounded-md", children: _jsx("p", { className: "text-red-800 text-sm", children: error }) })), analytics && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: "\uD83D\uDCC8 Reading Patterns & Habits" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", children: analytics.readingPatterns.map((pattern, index) => (_jsxs("div", { className: "p-4 border border-gray-200 rounded-lg", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsxs("span", { className: "text-sm font-medium text-gray-700", children: [pattern.dayOfWeek, " at ", pattern.timeOfDay] }), _jsxs("span", { className: "text-xs text-gray-500", children: [pattern.sessionDuration, " min"] })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "text-sm text-gray-600", children: ["\uD83D\uDCDA ", pattern.bookmarksRead, " bookmarks read"] }), _jsxs("div", { className: "text-xs text-gray-500", children: ["Topics: ", pattern.topics.slice(0, 3).join(', '), pattern.topics.length > 3 && '...'] })] })] }, index))) })] }), _jsxs("div", { children: [_jsx("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: "\uD83C\uDFAF Learning Progress & Mastery" }), _jsx("div", { className: "space-y-4", children: analytics.learningProgress.map((progress, index) => (_jsxs("div", { className: "p-4 border border-gray-200 rounded-lg", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h5", { className: "font-medium text-gray-900", children: progress.topic }), _jsxs("span", { className: `text-xs px-2 py-1 rounded-full ${progress.confidence >= 0.8 ? 'bg-green-100 text-green-800' :
                                                        progress.confidence >= 0.6 ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-red-100 text-red-800'}`, children: [Math.round(progress.confidence * 100), "% confident"] })] }), _jsxs("div", { className: "mb-3", children: [_jsxs("div", { className: "flex justify-between text-sm text-gray-600 mb-1", children: [_jsx("span", { children: "Progress" }), _jsxs("span", { children: [progress.bookmarksCompleted, "/", progress.totalBookmarks] })] }), _jsx("div", { className: "w-full bg-gray-200 rounded-full h-2", children: _jsx("div", { className: "bg-blue-600 h-2 rounded-full transition-all duration-300", style: { width: `${(progress.bookmarksCompleted / progress.totalBookmarks) * 100}%` } }) })] }), _jsxs("div", { className: "text-sm text-gray-600 mb-2", children: ["\u23F1\uFE0F Time spent: ", progress.timeSpent, " minutes"] }), progress.nextSteps.length > 0 && (_jsxs("div", { children: [_jsx("span", { className: "text-xs font-medium text-gray-700", children: "Next steps:" }), _jsx("ul", { className: "mt-1 space-y-1", children: progress.nextSteps.slice(0, 3).map((step, stepIndex) => (_jsxs("li", { className: "text-xs text-gray-600 flex items-center", children: [_jsx("span", { className: "w-1.5 h-1.5 bg-blue-400 rounded-full mr-2" }), step] }, stepIndex))) })] }))] }, index))) })] }), _jsxs("div", { children: [_jsx("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: "\uD83D\uDCA1 AI-Generated Content Insights" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: analytics.contentInsights.map((insight, index) => (_jsxs("div", { className: `p-4 border rounded-lg cursor-pointer transition-all ${selectedInsight === `${insight.type}-${index}`
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-200 hover:border-gray-300'}`, onClick: () => handleInsightClick(`${insight.type}-${index}`), children: [_jsxs("div", { className: "flex items-start justify-between mb-2", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-lg", children: insight.type === 'trending-topic' ? '🔥' :
                                                                insight.type === 'knowledge-gap' ? '🕳️' :
                                                                    insight.type === 'learning-streak' ? '🔥' :
                                                                        '📊' }), _jsx("span", { className: "text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded", children: insight.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) })] }), _jsxs("span", { className: `text-xs px-2 py-1 rounded-full ${insight.confidence >= 0.8 ? 'bg-green-100 text-green-800' :
                                                        insight.confidence >= 0.6 ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-red-100 text-red-800'}`, children: [Math.round(insight.confidence * 100), "%"] })] }), _jsx("h5", { className: "font-medium text-gray-900 mb-2", children: insight.description }), selectedInsight === `${insight.type}-${index}` && insight.data && (_jsx("div", { className: "mt-3 p-2 bg-gray-50 rounded text-xs text-gray-700", children: _jsx("pre", { className: "whitespace-pre-wrap", children: JSON.stringify(insight.data, null, 2) }) })), _jsx("div", { className: "flex items-center justify-between mt-2", children: _jsx("span", { className: `text-xs px-2 py-1 rounded ${insight.actionable ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`, children: insight.actionable ? '✅ Actionable' : 'ℹ️ Informational' }) })] }, index))) })] }), _jsxs("div", { children: [_jsx("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: "\uD83C\uDFAF Actionable Recommendations" }), _jsx("div", { className: "space-y-3", children: analytics.recommendations.map((recommendation, index) => (_jsxs("div", { className: "p-4 border border-gray-200 rounded-lg", children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-lg", children: recommendation.type === 'focus-area' ? '🎯' :
                                                                recommendation.type === 'explore-topic' ? '🔍' :
                                                                    recommendation.type === 'review-content' ? '📖' :
                                                                        '🤝' }), _jsx("span", { className: "text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded", children: recommendation.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) })] }), _jsxs("div", { className: "flex space-x-2", children: [_jsxs("span", { className: `text-xs px-2 py-1 rounded ${getPriorityColor(recommendation.priority)}`, children: [recommendation.priority, " priority"] }), _jsxs("span", { className: `text-xs px-2 py-1 rounded ${getImpactColor(recommendation.impact)}`, children: [recommendation.impact, " impact"] }), _jsxs("span", { className: `text-xs px-2 py-1 rounded ${getEffortColor(recommendation.effort)}`, children: [recommendation.effort, " effort"] })] })] }), _jsx("p", { className: "text-gray-700 mb-3", children: recommendation.description }), _jsx("div", { className: "flex justify-end", children: _jsx("button", { onClick: () => handleRecommendationAction(recommendation), className: "px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors", children: "Take Action \u2192" }) })] }, index))) })] })] })), !analytics && !isAnalyzing && (_jsxs("div", { className: "text-center py-8", children: [_jsx("div", { className: "text-gray-400 text-4xl mb-2", children: "\uD83D\uDCCA" }), _jsx("p", { className: "text-gray-600 text-sm", children: "Click \"Analyze Content & Generate Insights\" to discover patterns and opportunities in your learning journey." })] }))] }));
};
export default ContentAnalyticsDashboard;
