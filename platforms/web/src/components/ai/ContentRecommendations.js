import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback, useEffect } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
export const ContentRecommendations = ({ bookmarks, currentBookmarkId, onBookmarkSelect }) => {
    const { getContentRecommendations, isProcessing, error } = useAIFeatures();
    const [recommendations, setRecommendations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedType, setSelectedType] = useState('all');
    const loadRecommendations = useCallback(async () => {
        if (bookmarks.length === 0)
            return;
        setIsLoading(true);
        try {
            const recs = await getContentRecommendations(currentBookmarkId);
            setRecommendations(recs);
        }
        catch (err) {
            console.error('Failed to load recommendations:', err);
        }
        finally {
            setIsLoading(false);
        }
    }, [bookmarks.length, currentBookmarkId, getContentRecommendations]);
    useEffect(() => {
        loadRecommendations();
    }, [loadRecommendations]);
    const handleBookmarkSelect = useCallback((bookmarkId) => {
        onBookmarkSelect?.(bookmarkId);
    }, [onBookmarkSelect]);
    const filteredRecommendations = selectedType === 'all'
        ? recommendations
        : recommendations.filter(rec => rec.type === selectedType);
    const getTypeIcon = (type) => {
        switch (type) {
            case 'similar-content': return '🔄';
            case 'next-step': return '➡️';
            case 'prerequisite': return '⬅️';
            case 'related-topic': return '🔗';
            default: return '💡';
        }
    };
    const getTypeLabel = (type) => {
        switch (type) {
            case 'similar-content': return 'Similar Content';
            case 'next-step': return 'Next Step';
            case 'prerequisite': return 'Prerequisite';
            case 'related-topic': return 'Related Topic';
            default: return 'Recommendation';
        }
    };
    const getRelevanceColor = (relevance) => {
        if (relevance >= 0.8)
            return 'text-green-600 bg-green-100';
        if (relevance >= 0.6)
            return 'text-yellow-600 bg-yellow-100';
        return 'text-red-600 bg-red-100';
    };
    const getValueColor = (value) => {
        if (value >= 0.8)
            return 'text-green-600 bg-green-100';
        if (value >= 0.6)
            return 'text-yellow-600 bg-yellow-100';
        return 'text-red-600 bg-red-100';
    };
    return (_jsxs("div", { className: "content-recommendations bg-white rounded-lg shadow-md p-6", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: "\uD83C\uDFAF AI-Powered Content Recommendations" }), _jsx("p", { className: "text-gray-600 text-sm", children: "Discover related content and learning opportunities from your bookmarks" })] }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Recommendation Type" }), _jsx("div", { className: "flex flex-wrap gap-2", children: ['all', 'similar-content', 'next-step', 'prerequisite', 'related-topic'].map(type => (_jsx("button", { onClick: () => setSelectedType(type), className: `px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedType === type
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`, children: type === 'all' ? 'All Types' : getTypeLabel(type) }, type))) })] }), isLoading && (_jsxs("div", { className: "text-center py-8", children: [_jsx("div", { className: "animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2" }), _jsx("p", { className: "text-gray-600 text-sm", children: "Finding recommendations..." })] })), error && (_jsx("div", { className: "mb-4 p-3 bg-red-50 border border-red-200 rounded-md", children: _jsx("p", { className: "text-red-800 text-sm", children: error }) })), !isLoading && filteredRecommendations.length > 0 && (_jsx("div", { className: "space-y-4", children: filteredRecommendations.map((recommendation) => {
                    const bookmark = bookmarks.find(b => b.id === recommendation.bookmarkId);
                    if (!bookmark)
                        return null;
                    return (_jsxs("div", { className: "p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all cursor-pointer", onClick: () => handleBookmarkSelect(recommendation.bookmarkId), children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-lg", children: getTypeIcon(recommendation.type) }), _jsx("span", { className: "text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded", children: getTypeLabel(recommendation.type) })] }), _jsxs("div", { className: "flex space-x-2", children: [_jsxs("span", { className: `text-xs px-2 py-1 rounded ${getRelevanceColor(recommendation.relevance)}`, children: ["Relevance: ", Math.round(recommendation.relevance * 100), "%"] }), _jsxs("span", { className: `text-xs px-2 py-1 rounded ${getValueColor(recommendation.estimatedValue)}`, children: ["Value: ", Math.round(recommendation.estimatedValue * 100), "%"] })] })] }), _jsx("h4", { className: "font-medium text-gray-900 mb-2 line-clamp-2", children: bookmark.title }), bookmark.description && (_jsx("p", { className: "text-gray-600 text-sm mb-3 line-clamp-2", children: bookmark.description })), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "text-xs text-gray-500", children: ["Confidence: ", Math.round(recommendation.confidence * 100), "%"] }), _jsx("div", { className: "text-xs text-blue-600 font-medium", children: "Click to view \u2192" })] }), recommendation.reason && (_jsxs("div", { className: "mt-3 p-2 bg-blue-50 rounded text-xs text-blue-800", children: [_jsx("span", { className: "font-medium", children: "Why recommended:" }), " ", recommendation.reason] }))] }, recommendation.id));
                }) })), !isLoading && filteredRecommendations.length === 0 && (_jsxs("div", { className: "text-center py-8", children: [_jsx("div", { className: "text-gray-400 text-4xl mb-2", children: "\uD83D\uDD0D" }), _jsx("p", { className: "text-gray-600 text-sm", children: selectedType === 'all'
                            ? 'No recommendations available yet. Add more bookmarks to get personalized suggestions.'
                            : `No ${getTypeLabel(selectedType).toLowerCase()} recommendations available.` })] })), _jsx("div", { className: "mt-6 text-center", children: _jsx("button", { onClick: loadRecommendations, disabled: isLoading || isProcessing, className: "px-4 py-2 text-sm text-blue-600 hover:text-blue-700 disabled:text-gray-400 transition-colors", children: isLoading ? 'Loading...' : '🔄 Refresh Recommendations' }) })] }));
};
export default ContentRecommendations;
