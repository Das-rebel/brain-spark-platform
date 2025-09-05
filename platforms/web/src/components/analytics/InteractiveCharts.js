import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Interactive Charts Component */
import { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
// Mock data for demonstration
const mockData = {
    learningProgress: [
        { label: 'Completed', value: 75, color: 'from-green-400 to-green-600', icon: '✅' },
        { label: 'In Progress', value: 20, color: 'from-blue-400 to-blue-600', icon: '🔄' },
        { label: 'Planned', value: 5, color: 'from-gray-400 to-gray-600', icon: '📋' }
    ],
    weeklyActivity: [
        { date: 'Mon', value: 8 },
        { date: 'Tue', value: 12 },
        { date: 'Wed', value: 6 },
        { date: 'Thu', value: 15 },
        { date: 'Fri', value: 10 },
        { date: 'Sat', value: 4 },
        { date: 'Sun', value: 7 }
    ],
    categoryBreakdown: [
        { label: 'Technology', value: 45, color: 'from-purple-400 to-purple-600', icon: '💻' },
        { label: 'Design', value: 25, color: 'from-pink-400 to-pink-600', icon: '🎨' },
        { label: 'Business', value: 20, color: 'from-blue-400 to-blue-600', icon: '📊' },
        { label: 'Other', value: 10, color: 'from-gray-400 to-gray-600', icon: '📚' }
    ],
    streakData: [
        { date: '1', value: 1 },
        { date: '2', value: 2 },
        { date: '3', value: 3 },
        { date: '4', value: 4 },
        { date: '5', value: 5 },
        { date: '6', value: 6 },
        { date: '7', value: 7 }
    ]
};
export const InteractiveCharts = ({ className, data = mockData }) => {
    const [activeChart, setActiveChart] = useState('progress');
    const [hoveredItem, setHoveredItem] = useState(null);
    const [animationProgress, setAnimationProgress] = useState(0);
    // Animation effect
    useEffect(() => {
        const timer = setTimeout(() => setAnimationProgress(100), 500);
        return () => clearTimeout(timer);
    }, [activeChart]);
    // Donut Chart Component
    const DonutChart = ({ data, title }) => {
        const total = data.reduce((sum, item) => sum + item.value, 0);
        let cumulativeValue = 0;
        return (_jsxs("div", { className: "relative w-48 h-48 mx-auto", children: [_jsx("svg", { className: "w-full h-full transform -rotate-90", viewBox: "0 0 100 100", children: data.map((item, index) => {
                        const percentage = (item.value / total) * 100;
                        const strokeDasharray = `${percentage} ${100 - percentage}`;
                        const strokeDashoffset = -cumulativeValue;
                        cumulativeValue += percentage;
                        return (_jsx("circle", { cx: "50", cy: "50", r: "30", fill: "none", strokeWidth: "8", className: cn("transition-all duration-1000 cursor-pointer", `stroke-current text-${item.color?.split('-')[1]}-500`), style: {
                                strokeDasharray,
                                strokeDashoffset: `${strokeDashoffset}%`,
                                opacity: hoveredItem === item.label || !hoveredItem ? 1 : 0.3
                            }, onMouseEnter: () => setHoveredItem(item.label), onMouseLeave: () => setHoveredItem(null) }, index));
                    }) }), _jsx("div", { className: "absolute inset-0 flex items-center justify-center", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-2xl font-bold text-gray-800", children: total }), _jsx("div", { className: "text-xs text-gray-500", children: title })] }) })] }));
    };
    // Bar Chart Component
    const BarChart = ({ data, title }) => {
        const maxValue = Math.max(...data.map(d => d.value));
        return (_jsxs("div", { className: "space-y-4", children: [_jsx("h4", { className: "text-center font-medium text-gray-700", children: title }), _jsx("div", { className: "flex items-end justify-between h-32 space-x-2", children: data.map((item, index) => (_jsxs("div", { className: "flex flex-col items-center space-y-2 flex-1", children: [_jsx("div", { className: "relative w-full bg-gradient-to-t from-actionable to-actionable-secondary rounded-t-md transition-all duration-1000 hover:scale-105 cursor-pointer", style: {
                                    height: `${(item.value / maxValue) * 100}%`,
                                    minHeight: '4px',
                                    transitionDelay: `${index * 100}ms`
                                }, onMouseEnter: () => setHoveredItem(item.date), onMouseLeave: () => setHoveredItem(null), children: hoveredItem === item.date && (_jsx("div", { className: "absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded", children: item.value })) }), _jsx("span", { className: "text-xs text-gray-600", children: item.date })] }, index))) })] }));
    };
    const chartTabs = [
        { id: 'progress', label: 'Progress', icon: '📊' },
        { id: 'activity', label: 'Activity', icon: '📈' },
        { id: 'categories', label: 'Categories', icon: '🏷️' },
        { id: 'streak', label: 'Streak', icon: '🔥' }
    ];
    return (_jsxs("div", { className: cn("glassmorphism p-6 rounded-xl", className), children: [_jsxs("div", { className: "text-center mb-6", children: [_jsx("h3", { className: "text-xl font-semibold text-primary mb-2", children: "\uD83D\uDCCA Learning Analytics" }), _jsx("p", { className: "text-sm text-gray-600", children: "Interactive insights into your learning journey" })] }), _jsx("div", { className: "flex justify-center mb-6", children: _jsx("div", { className: "flex bg-gray-100 rounded-lg p-1", children: chartTabs.map((tab) => (_jsxs("button", { onClick: () => setActiveChart(tab.id), className: cn("flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-300", activeChart === tab.id
                            ? "bg-white shadow-md text-primary scale-105"
                            : "text-gray-600 hover:text-primary"), children: [_jsx("span", { children: tab.icon }), _jsx("span", { className: "text-sm font-medium", children: tab.label })] }, tab.id))) }) }), _jsxs("div", { className: "min-h-[300px] flex items-center justify-center", children: [activeChart === 'progress' && (_jsxs("div", { className: "space-y-6", children: [_jsx(DonutChart, { data: data.learningProgress, title: "Items" }), _jsx("div", { className: "grid grid-cols-3 gap-4", children: data.learningProgress.map((item, index) => (_jsxs("div", { className: cn("text-center p-3 rounded-lg transition-all duration-300 cursor-pointer", hoveredItem === item.label ? "bg-white shadow-md scale-105" : "hover:bg-white/50"), onMouseEnter: () => setHoveredItem(item.label), onMouseLeave: () => setHoveredItem(null), children: [_jsx("div", { className: "text-2xl mb-1", children: item.icon }), _jsxs("div", { className: "font-semibold text-gray-800", children: [item.value, "%"] }), _jsx("div", { className: "text-xs text-gray-600", children: item.label })] }, index))) })] })), activeChart === 'activity' && (_jsx("div", { className: "w-full max-w-md", children: _jsx(BarChart, { data: data.weeklyActivity, title: "Weekly Activity" }) })), activeChart === 'categories' && (_jsxs("div", { className: "space-y-6", children: [_jsx(DonutChart, { data: data.categoryBreakdown, title: "Categories" }), _jsx("div", { className: "grid grid-cols-2 gap-3", children: data.categoryBreakdown.map((item, index) => (_jsxs("div", { className: "flex items-center space-x-3 p-3 rounded-lg hover:bg-white/50 transition-all cursor-pointer", onMouseEnter: () => setHoveredItem(item.label), onMouseLeave: () => setHoveredItem(null), children: [_jsx("span", { className: "text-xl", children: item.icon }), _jsxs("div", { children: [_jsx("div", { className: "font-medium text-gray-800", children: item.label }), _jsxs("div", { className: "text-sm text-gray-600", children: [item.value, "%"] })] })] }, index))) })] })), activeChart === 'streak' && (_jsxs("div", { className: "w-full max-w-md", children: [_jsx(BarChart, { data: data.streakData, title: "7-Day Streak" }), _jsxs("div", { className: "text-center mt-4 p-4 bg-gradient-to-r from-orange-100 to-red-100 rounded-lg", children: [_jsx("div", { className: "text-2xl mb-2", children: "\uD83D\uDD25" }), _jsx("div", { className: "font-bold text-orange-600 text-xl", children: "7 Days" }), _jsx("div", { className: "text-sm text-orange-700", children: "Current Streak" })] })] }))] }), _jsx("div", { className: "mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg", children: _jsxs("div", { className: "flex items-start space-x-3", children: [_jsx("div", { className: "w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm", children: "\uD83D\uDCA1" }), _jsxs("div", { children: [_jsx("div", { className: "font-medium text-blue-800 mb-1", children: "AI Insight" }), _jsxs("div", { className: "text-sm text-blue-700", children: [activeChart === 'progress' && "You're making great progress! Consider focusing on completing current items before starting new ones.", activeChart === 'activity' && "Your learning activity peaks mid-week. Try to maintain consistency throughout the week.", activeChart === 'categories' && "Technology content dominates your learning. Consider exploring other areas for a well-rounded approach.", activeChart === 'streak' && "Amazing streak! Keep up the momentum by setting small daily learning goals."] })] })] }) })] }));
};
export default InteractiveCharts;
