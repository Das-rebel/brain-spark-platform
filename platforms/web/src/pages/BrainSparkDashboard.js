import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { BrainSparkCard, BrainSparkStatCard, BrainSparkFeatureCard, BrainSparkActionCard } from '../components/BrainSparkCard';
export const BrainSparkDashboard = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    // Mock dashboard data
    const stats = {
        totalItems: '2.8k',
        thisWeek: '47',
        readingTime: '24h',
        aiTrained: '94%'
    };
    const features = [
        {
            id: 'collections',
            title: 'Smart Collections',
            description: 'AI-curated bookmark collections with learning paths and beautiful organization',
            icon: '📚',
            onClick: () => console.log('Navigate to collections')
        },
        {
            id: 'search',
            title: 'Semantic Search',
            description: 'Find anything with AI-powered natural language understanding and smart suggestions',
            icon: '🔍',
            onClick: () => console.log('Navigate to search')
        },
        {
            id: 'chat',
            title: 'AI Knowledge Assistant',
            description: 'Chat with your saved knowledge using natural language queries and get intelligent responses',
            icon: '🤖',
            onClick: () => console.log('Navigate to AI chat')
        },
        {
            id: 'analytics',
            title: 'Learning Analytics',
            description: 'Insights into your reading patterns, knowledge growth, and learning recommendations',
            icon: '📊',
            onClick: () => console.log('Navigate to analytics')
        }
    ];
    const quickActions = [
        {
            title: 'Add Bookmark',
            description: 'Save interesting content with AI tagging',
            icon: '➕',
            action: 'Add New',
            onClick: () => console.log('Add bookmark')
        },
        {
            title: 'Ask AI Assistant',
            description: 'Get answers from your knowledge base',
            icon: '💬',
            action: 'Start Chat',
            onClick: () => console.log('Start AI chat')
        }
    ];
    useEffect(() => {
        const timer = setTimeout(() => setIsVisible(true), 300);
        const interval = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => {
            clearTimeout(timer);
            clearInterval(interval);
        };
    }, []);
    const getGreeting = () => {
        const hour = currentTime.getHours();
        if (hour < 12)
            return 'Good morning';
        if (hour < 18)
            return 'Good afternoon';
        return 'Good evening';
    };
    return (_jsxs("div", { className: "min-h-screen bg-gradient-to-br from-amber-50 to-pink-50", children: [_jsxs("div", { className: `
          relative bg-gradient-to-br from-purple-600 via-indigo-700 to-purple-800 text-white
          transition-all duration-1000 ease-out
          ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
        `, children: [_jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-white/5" }), _jsx("div", { className: "absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent)]" }), _jsxs("div", { className: "relative max-w-4xl mx-auto px-6 py-12 text-center", children: [_jsxs("div", { className: "flex justify-center items-center gap-3 mb-8", children: [_jsx("div", { className: "w-12 h-12 bg-pink-200/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl", children: "\uD83E\uDDE0" }), _jsx("div", { className: "w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl", children: "\u2728" })] }), _jsx("h1", { className: "text-5xl font-light mb-3 tracking-wide", children: "Brain Spark" }), _jsx("p", { className: "text-xl text-pink-200 mb-4 font-medium", children: "Knowledge Management" }), _jsx("p", { className: "text-lg text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed", children: "Your digital knowledge companion. Organize, discover, and connect your thoughts with Japanese stationery elegance and modern AI intelligence." }), _jsxs("div", { className: "flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto", children: [_jsx("button", { className: "px-6 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl font-medium transition-all duration-200 hover:scale-105", children: "\uD83D\uDD17 Explore Knowledge" }), _jsx("button", { className: "px-6 py-3 bg-pink-200/80 hover:bg-pink-200 text-pink-900 rounded-xl font-medium transition-all duration-200 hover:scale-105", children: "\uD83D\uDCF1 Quick Actions" })] })] })] }), _jsxs("div", { className: "max-w-6xl mx-auto px-6 py-8", children: [_jsxs("div", { className: "mb-8", children: [_jsxs("h2", { className: "text-2xl font-medium text-gray-800 mb-2", children: [getGreeting(), "! \uD83C\uDF1F"] }), _jsx("p", { className: "text-gray-600", children: currentTime.toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                }) })] }), _jsxs("div", { className: "mb-8", children: [_jsx("h3", { className: "text-xl font-medium text-gray-800 mb-4", children: "\uD83D\uDCCA Quick Overview" }), _jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4", children: [_jsx(BrainSparkStatCard, { value: stats.totalItems, label: "Total Items", change: "+18%", icon: "\uD83D\uDCDA" }), _jsx(BrainSparkStatCard, { value: stats.thisWeek, label: "This Week", change: "+8%", icon: "\u2B50" }), _jsx(BrainSparkStatCard, { value: stats.readingTime, label: "Reading Time", change: "+2.5h", icon: "\u23F1\uFE0F" }), _jsx(BrainSparkStatCard, { value: stats.aiTrained, label: "AI Trained", change: "+5%", icon: "\uD83E\uDDE0" })] })] }), _jsxs("div", { className: "mb-8", children: [_jsx("h3", { className: "text-xl font-medium text-gray-800 mb-4", children: "\u2728 Explore Features" }), _jsx("div", { className: "grid md:grid-cols-2 gap-6", children: features.map((feature) => (_jsx(BrainSparkFeatureCard, { title: feature.title, description: feature.description, icon: feature.icon, onClick: feature.onClick }, feature.id))) })] }), _jsxs("div", { className: "grid md:grid-cols-2 gap-6 mb-8", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-xl font-medium text-gray-800 mb-4", children: "\uD83D\uDE80 Quick Actions" }), _jsx("div", { className: "space-y-4", children: quickActions.map((action, index) => (_jsx(BrainSparkActionCard, { title: action.title, description: action.description, icon: action.icon, action: action.action, onClick: action.onClick }, index))) })] }), _jsxs("div", { children: [_jsx("h3", { className: "text-xl font-medium text-gray-800 mb-4", children: "\uD83C\uDF8C Wisdom" }), _jsx(BrainSparkCard, { title: "\u300C\u77E5\u8B58\u306F\u529B\u306A\u308A\u300D", description: "Knowledge is power", gradient: "gold", className: "h-full", children: _jsx("div", { className: "flex justify-center mt-4", children: _jsx("div", { className: "w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white font-bold text-lg", children: "\u667A" }) }) })] })] }), _jsx("div", { className: "mb-8", children: _jsx(BrainSparkCard, { title: "AI Training Progress", description: "Your personal AI is learning your preferences and improving recommendations", icon: "\uD83E\uDD16", gradient: "primary", className: "w-full", children: _jsxs("div", { className: "mt-4", children: [_jsxs("div", { className: "flex justify-between text-sm mb-2", children: [_jsx("span", { className: "text-white/90", children: "Training Completion" }), _jsx("span", { className: "text-white font-medium", children: stats.aiTrained })] }), _jsx("div", { className: "w-full bg-white/20 rounded-full h-2", children: _jsx("div", { className: "bg-white h-2 rounded-full transition-all duration-1000 ease-out", style: { width: stats.aiTrained } }) })] }) }) })] })] }));
};
export default BrainSparkDashboard;
