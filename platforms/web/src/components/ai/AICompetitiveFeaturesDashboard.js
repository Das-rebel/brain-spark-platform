import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { LearningPathGenerator } from './LearningPathGenerator';
import { ContentRecommendations } from './ContentRecommendations';
import { SmartContentOrganization } from './SmartContentOrganization';
import { ContentAnalyticsDashboard } from './ContentAnalyticsDashboard';
import { CrossPlatformSync } from './CrossPlatformSync';
import { ExportImportData } from './ExportImportData';
export const AICompetitiveFeaturesDashboard = ({ bookmarks, onFeatureAction }) => {
    const [activeFeature, setActiveFeature] = useState('overview');
    const [isExpanded, setIsExpanded] = useState(false);
    const features = [
        {
            id: 'learning-paths',
            name: 'AI Learning Paths',
            icon: '🧠',
            description: 'Generate personalized learning journeys from your bookmarks',
            color: 'blue',
            component: LearningPathGenerator,
            competitiveAdvantage: 'Beats GoodLinks with AI-powered learning path generation'
        },
        {
            id: 'content-recommendations',
            name: 'Smart Recommendations',
            icon: '🎯',
            description: 'AI-powered content suggestions and related bookmark discovery',
            color: 'green',
            component: ContentRecommendations,
            competitiveAdvantage: 'Surpasses Matter with intelligent content recommendations'
        },
        {
            id: 'smart-organization',
            name: 'Smart Organization',
            icon: '📁',
            description: 'Automatically organize and categorize your content with AI',
            color: 'purple',
            component: SmartContentOrganization,
            competitiveAdvantage: 'Outperforms Raindrop.io with intelligent auto-categorization'
        },
        {
            id: 'content-analytics',
            name: 'Content Analytics',
            icon: '📊',
            description: 'Deep insights into your reading patterns and learning progress',
            color: 'indigo',
            component: ContentAnalyticsDashboard,
            competitiveAdvantage: 'Exceeds Readwise with comprehensive learning analytics'
        },
        {
            id: 'cross-platform-sync',
            name: 'Cross-Platform Sync',
            icon: '🔄',
            description: 'Real-time synchronization across all your devices and platforms',
            color: 'teal',
            component: CrossPlatformSync,
            competitiveAdvantage: 'Beats Instapaper with real-time multi-platform sync'
        },
        {
            id: 'export-import',
            name: 'Export & Import',
            icon: '📤',
            description: 'Seamlessly migrate from other platforms or export your data',
            color: 'orange',
            component: ExportImportData,
            competitiveAdvantage: 'Superior to competitors with comprehensive migration tools'
        }
    ];
    const getColorClasses = (color) => {
        const colorMap = {
            blue: 'bg-blue-50 border-blue-200 text-blue-800',
            green: 'bg-green-50 border-green-200 text-green-800',
            purple: 'bg-purple-50 border-purple-200 text-purple-800',
            indigo: 'bg-indigo-50 border-indigo-200 text-indigo-800',
            teal: 'bg-teal-50 border-teal-200 text-teal-800',
            orange: 'bg-orange-50 border-orange-200 text-orange-800'
        };
        return colorMap[color] || 'bg-gray-50 border-gray-200 text-gray-800';
    };
    const getButtonColorClasses = (color) => {
        const colorMap = {
            blue: 'bg-blue-600 hover:bg-blue-700',
            green: 'bg-green-600 hover:bg-green-700',
            purple: 'bg-purple-600 hover:bg-purple-700',
            indigo: 'bg-indigo-600 hover:bg-indigo-700',
            teal: 'bg-teal-600 hover:bg-teal-700',
            orange: 'bg-orange-600 hover:bg-orange-700'
        };
        return colorMap[color] || 'bg-gray-600 hover:bg-gray-700';
    };
    const handleFeatureSelect = (featureId) => {
        setActiveFeature(featureId);
        setIsExpanded(true);
    };
    const handleBackToOverview = () => {
        setActiveFeature('overview');
        setIsExpanded(false);
    };
    const renderFeatureComponent = () => {
        const feature = features.find(f => f.id === activeFeature);
        if (!feature)
            return null;
        const Component = feature.component;
        return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("span", { className: "text-2xl", children: feature.icon }), _jsx("h2", { className: "text-2xl font-bold text-gray-900", children: feature.name })] }), _jsx("button", { onClick: handleBackToOverview, className: "px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors", children: "\u2190 Back to Overview" })] }), _jsx("p", { className: "text-gray-600 text-lg", children: feature.description }), _jsxs("div", { className: `p-4 rounded-lg border ${getColorClasses(feature.color)}`, children: [_jsx("strong", { children: "Competitive Advantage:" }), " ", feature.competitiveAdvantage] }), _jsx(Component, { bookmarks: bookmarks })] }));
    };
    if (isExpanded && activeFeature !== 'overview') {
        return (_jsx("div", { className: "ai-competitive-features-dashboard bg-white rounded-lg shadow-md p-6", children: renderFeatureComponent() }));
    }
    return (_jsxs("div", { className: "ai-competitive-features-dashboard bg-white rounded-lg shadow-md p-6", children: [_jsxs("div", { className: "mb-8", children: [_jsx("h2", { className: "text-3xl font-bold text-gray-900 mb-3", children: "\uD83D\uDE80 AI-Powered Competitive Features" }), _jsx("p", { className: "text-gray-600 text-lg", children: "Discover how Brain Spark beats the competition with cutting-edge AI features" }), _jsxs("div", { className: "mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200", children: [_jsx("h3", { className: "font-semibold text-blue-900 mb-2", children: "\uD83C\uDFC6 Why Choose Brain Spark?" }), _jsx("p", { className: "text-blue-800 text-sm", children: "Our AI-powered features give you a significant advantage over GoodLinks, Matter, Readwise, and other competitors. Experience the future of knowledge management today." })] })] }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: features.map(feature => (_jsxs("div", { className: `p-6 border rounded-lg hover:shadow-lg transition-all duration-200 cursor-pointer ${activeFeature === feature.id ? 'ring-2 ring-blue-500' : 'hover:border-gray-300'}`, onClick: () => handleFeatureSelect(feature.id), children: [_jsxs("div", { className: "text-center mb-4", children: [_jsx("span", { className: "text-4xl mb-3 block", children: feature.icon }), _jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: feature.name }), _jsx("p", { className: "text-gray-600 text-sm mb-4", children: feature.description })] }), _jsxs("div", { className: `p-3 rounded-lg border text-xs ${getColorClasses(feature.color)} mb-4`, children: [_jsx("strong", { children: "Competitive Edge:" }), " ", feature.competitiveAdvantage] }), _jsx("button", { className: `w-full py-2 px-4 text-white rounded-md transition-colors ${getButtonColorClasses(feature.color)}`, onClick: (e) => {
                                e.stopPropagation();
                                handleFeatureSelect(feature.id);
                            }, children: "Explore Feature \u2192" })] }, feature.id))) }), _jsxs("div", { className: "mt-12 p-6 bg-gray-50 rounded-lg", children: [_jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-4", children: "\uD83D\uDCCA How We Beat the Competition" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900 mb-3", children: "\uD83C\uDFAF Key Advantages" }), _jsxs("ul", { className: "space-y-2 text-sm text-gray-700", children: [_jsxs("li", { className: "flex items-center", children: [_jsx("span", { className: "text-green-500 mr-2", children: "\u2705" }), "AI-powered learning path generation (GoodLinks doesn't have this)"] }), _jsxs("li", { className: "flex items-center", children: [_jsx("span", { className: "text-green-500 mr-2", children: "\u2705" }), "Smart content organization with confidence scoring (Raindrop.io lacks this)"] }), _jsxs("li", { className: "flex items-center", children: [_jsx("span", { className: "text-green-500 mr-2", children: "\u2705" }), "Real-time cross-platform sync with conflict resolution (Matter is limited)"] }), _jsxs("li", { className: "flex items-center", children: [_jsx("span", { className: "text-green-500 mr-2", children: "\u2705" }), "Comprehensive content analytics and insights (Readwise is basic)"] }), _jsxs("li", { className: "flex items-center", children: [_jsx("span", { className: "text-green-500 mr-2", children: "\u2705" }), "Seamless migration from any competitor platform"] })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900 mb-3", children: "\uD83D\uDE80 Innovation Features" }), _jsxs("ul", { className: "space-y-2 text-sm text-gray-700", children: [_jsxs("li", { className: "flex items-center", children: [_jsx("span", { className: "text-blue-500 mr-2", children: "\uD83D\uDCA1" }), "TreeQuest AI orchestration for cost-effective development"] }), _jsxs("li", { className: "flex items-center", children: [_jsx("span", { className: "text-blue-500 mr-2", children: "\uD83D\uDCA1" }), "Multi-provider AI model support (11 providers)"] }), _jsxs("li", { className: "flex items-center", children: [_jsx("span", { className: "text-blue-500 mr-2", children: "\uD83D\uDCA1" }), "Intelligent duplicate detection and merging"] }), _jsxs("li", { className: "flex items-center", children: [_jsx("span", { className: "text-blue-500 mr-2", children: "\uD83D\uDCA1" }), "Predictive content recommendations"] }), _jsxs("li", { className: "flex items-center", children: [_jsx("span", { className: "text-blue-500 mr-2", children: "\uD83D\uDCA1" }), "Learning progress tracking and mastery assessment"] })] })] })] })] }), _jsxs("div", { className: "mt-8 text-center p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200", children: [_jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: "Ready to Experience the Future?" }), _jsx("p", { className: "text-gray-600 mb-4", children: "Click on any feature above to explore how Brain Spark can transform your knowledge management workflow." }), _jsx("div", { className: "flex justify-center space-x-4", children: features.slice(0, 3).map(feature => (_jsxs("button", { onClick: () => handleFeatureSelect(feature.id), className: `px-4 py-2 text-white rounded-md transition-colors ${getButtonColorClasses(feature.color)}`, children: ["Try ", feature.name] }, feature.id))) })] })] }));
};
export default AICompetitiveFeaturesDashboard;
