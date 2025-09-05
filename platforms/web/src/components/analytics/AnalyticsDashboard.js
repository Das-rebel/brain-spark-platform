import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { BrainSparkCard } from '../BrainSparkCard';
import { ChartCard } from './ChartCard';
import { KPICard } from './KPICard';
import { generateMockAnalyticsData } from '../../lib/analytics';
export const AnalyticsDashboard = ({ className = '' }) => {
    const [analyticsData, setAnalyticsData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('30d');
    const [error, setError] = useState(null);
    useEffect(() => {
        const loadAnalyticsData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                // Simulate API call with mock data
                await new Promise(resolve => setTimeout(resolve, 1000));
                const data = generateMockAnalyticsData(timeRange);
                setAnalyticsData(data);
            }
            catch (err) {
                setError('Failed to load analytics data');
                console.error('Analytics data loading error:', err);
            }
            finally {
                setIsLoading(false);
            }
        };
        loadAnalyticsData();
    }, [timeRange]);
    const timeRangeOptions = [
        { value: '7d', label: 'Last 7 days' },
        { value: '30d', label: 'Last 30 days' },
        { value: '90d', label: 'Last 90 days' },
        { value: '1y', label: 'Last year' }
    ];
    if (error) {
        return (_jsx("div", { className: `min-h-screen bg-gradient-to-br from-amber-50 to-pink-50 ${className}`, children: _jsx("div", { className: "max-w-6xl mx-auto px-6 py-8", children: _jsx(BrainSparkCard, { title: "Error Loading Analytics", description: error, icon: "\u26A0\uFE0F", gradient: "washi", className: "w-full", children: _jsx("button", { onClick: () => window.location.reload(), className: "mt-4 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg transition-colors", children: "Retry" }) }) }) }));
    }
    return (_jsxs("div", { className: `min-h-screen bg-gradient-to-br from-amber-50 to-pink-50 ${className}`, children: [_jsx("div", { className: "bg-white border-b shadow-sm sticky top-0 z-10", children: _jsx("div", { className: "max-w-6xl mx-auto px-6 py-4", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: "w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-xl flex items-center justify-center text-white text-lg", children: "\uD83D\uDCCA" }), _jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold text-gray-800", children: "Analytics Dashboard" }), _jsx("p", { className: "text-sm text-gray-600", children: "Brain Spark Knowledge Insights" })] })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("label", { className: "text-sm font-medium text-gray-700", children: "Time Range:" }), _jsx("select", { value: timeRange, onChange: (e) => setTimeRange(e.target.value), className: "px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white", disabled: isLoading, children: timeRangeOptions.map(option => (_jsx("option", { value: option.value, children: option.label }, option.value))) })] })] }) }) }), _jsx("div", { className: "max-w-6xl mx-auto px-6 py-8", children: isLoading ? (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8", children: [...Array(4)].map((_, i) => (_jsx("div", { className: "h-32 bg-white rounded-2xl shadow-lg animate-pulse" }, i))) })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8", children: [_jsx(KPICard, { title: "Total Knowledge Items", value: analyticsData.kpis.totalItems.value, change: analyticsData.kpis.totalItems.change, icon: "\uD83D\uDCDA", trend: analyticsData.kpis.totalItems.trend }), _jsx(KPICard, { title: "Reading Time", value: analyticsData.kpis.readingTime.value, change: analyticsData.kpis.readingTime.change, icon: "\u23F1\uFE0F", trend: analyticsData.kpis.readingTime.trend }), _jsx(KPICard, { title: "AI Interactions", value: analyticsData.kpis.aiInteractions.value, change: analyticsData.kpis.aiInteractions.change, icon: "\uD83E\uDD16", trend: analyticsData.kpis.aiInteractions.trend }), _jsx(KPICard, { title: "Learning Score", value: analyticsData.kpis.learningScore.value, change: analyticsData.kpis.learningScore.change, icon: "\uD83E\uDDE0", trend: analyticsData.kpis.learningScore.trend })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8", children: [_jsx(ChartCard, { title: "Knowledge Growth Over Time", description: "Track your learning progress and content accumulation", chartType: "line", data: analyticsData.charts.knowledgeGrowth, height: 300 }), _jsx(ChartCard, { title: "Content by Category", description: "Distribution of your saved content across different topics", chartType: "doughnut", data: analyticsData.charts.categoryDistribution, height: 300 }), _jsx(ChartCard, { title: "Daily Reading Activity", description: "Your reading patterns and engagement over time", chartType: "bar", data: analyticsData.charts.readingActivity, height: 300 }), _jsx(ChartCard, { title: "AI Assistant Usage", description: "How you interact with your AI knowledge assistant", chartType: "line", data: analyticsData.charts.aiUsage, height: 300 })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsx("div", { className: "lg:col-span-2", children: _jsx(BrainSparkCard, { title: "\uD83D\uDCC8 Learning Insights", description: "AI-powered insights about your knowledge journey", gradient: "primary", className: "h-full", children: _jsx("div", { className: "space-y-4 mt-4", children: analyticsData.insights.map((insight, index) => (_jsx("div", { className: "p-4 bg-white/20 backdrop-blur-sm rounded-xl", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("span", { className: "text-2xl", children: insight.icon }), _jsxs("div", { children: [_jsx("h4", { className: "font-medium text-white mb-1", children: insight.title }), _jsx("p", { className: "text-sm text-white/90 leading-relaxed", children: insight.description })] })] }) }, index))) }) }) }), _jsx("div", { children: _jsx(BrainSparkCard, { title: "\uD83C\uDFAF Learning Goals", description: "Your progress towards knowledge objectives", gradient: "gold", className: "h-full", children: _jsx("div", { className: "space-y-3 mt-4", children: analyticsData.goals.map((goal, index) => (_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-sm font-medium text-gray-800", children: goal.title }), _jsxs("span", { className: "text-sm font-bold text-gray-800", children: [goal.progress, "%"] })] }), _jsx("div", { className: "w-full bg-gray-200 rounded-full h-2", children: _jsx("div", { className: "bg-gradient-to-r from-yellow-400 to-yellow-500 h-2 rounded-full transition-all duration-1000", style: { width: `${goal.progress}%` } }) })] }, index))) }) }) })] })] })) })] }));
};
export default AnalyticsDashboard;
