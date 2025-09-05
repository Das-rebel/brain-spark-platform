import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useCallback } from 'react';
import { useAIFeatures } from '../ai/AIFeaturesProvider';
import { useSearch } from '../../contexts/SearchContext';
import { Button, Badge, Card, CardContent, Alert, AlertDescription } from '../ui';
import { BrainSparkCard } from '../BrainSparkCard';
const AISearchEnhancement = ({ className, onSuggestionSelect, onRelatedBookmarksFound, }) => {
    const { state } = useSearch();
    const { isAIEnabled, featureStatus, processNLPQuery, findRelatedBookmarks, isProcessing, lastOperation, error, resetError, getCostInfo } = useAIFeatures();
    const [nlpSuggestions, setNlpSuggestions] = useState([]);
    const [relatedBookmarks, setRelatedBookmarks] = useState([]);
    const [showAIInsights, setShowAIInsights] = useState(false);
    // Process NLP query when search query changes
    useEffect(() => {
        if (state.query && isAIEnabled && featureStatus.nlpSearch) {
            const processQuery = async () => {
                try {
                    const result = await processNLPQuery(state.query);
                    if (result.suggestions) {
                        setNlpSuggestions(result.suggestions);
                    }
                }
                catch (err) {
                    console.error('NLP query processing failed:', err);
                }
            };
            // Debounce NLP processing
            const timeoutId = setTimeout(processQuery, 1000);
            return () => clearTimeout(timeoutId);
        }
        else {
            setNlpSuggestions([]);
        }
    }, [state.query, isAIEnabled, featureStatus.nlpSearch, processNLPQuery]);
    // Find related bookmarks for search results
    useEffect(() => {
        if (state.results.length > 0 && isAIEnabled && featureStatus.relatedBookmarks) {
            const findRelated = async () => {
                try {
                    const firstResult = state.results[0].bookmark;
                    const related = await findRelatedBookmarks(firstResult);
                    setRelatedBookmarks(related.map(r => r.bookmark));
                    onRelatedBookmarksFound?.(related.map(r => r.bookmark));
                }
                catch (err) {
                    console.error('Related bookmarks search failed:', err);
                }
            };
            const timeoutId = setTimeout(findRelated, 2000);
            return () => clearTimeout(timeoutId);
        }
        else {
            setRelatedBookmarks([]);
        }
    }, [state.results, isAIEnabled, featureStatus.relatedBookmarks, findRelatedBookmarks, onRelatedBookmarksFound]);
    const handleSuggestionClick = useCallback((suggestion) => {
        onSuggestionSelect?.(suggestion);
    }, [onSuggestionSelect]);
    const handleToggleAIInsights = useCallback(() => {
        setShowAIInsights(!showAIInsights);
    }, [showAIInsights]);
    if (!isAIEnabled) {
        return null;
    }
    const costInfo = getCostInfo();
    return (_jsxs("div", { className: className, children: [_jsx("div", { className: "mb-4", children: _jsxs("div", { className: "flex items-center justify-between bg-gradient-to-r from-sage-50 to-amber-50 border border-sage-200 rounded-lg p-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-lg", children: "\uD83E\uDD16" }), _jsx("span", { className: "text-sm font-medium text-gray-700", children: "AI Enhanced Search" })] }), _jsxs("div", { className: "flex items-center gap-2", children: [featureStatus.nlpSearch && (_jsx(Badge, { variant: "secondary", className: "text-xs", children: "NLP" })), featureStatus.relatedBookmarks && (_jsx(Badge, { variant: "secondary", className: "text-xs", children: "Related" })), featureStatus.categorization && (_jsx(Badge, { variant: "secondary", className: "text-xs", children: "Smart" }))] })] }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "text-xs text-gray-600", children: [_jsxs("span", { children: ["Daily: ", costInfo.daily] }), _jsx("span", { className: "mx-2", children: "\u2022" }), _jsxs("span", { children: ["Limit: ", costInfo.limit] })] }), _jsxs(Button, { variant: "outline", size: "sm", onClick: handleToggleAIInsights, className: "text-xs", children: [showAIInsights ? 'Hide' : 'Show', " AI Insights"] })] })] }) }), error && (_jsx(Alert, { className: "mb-4 bg-red-50 border-red-200", children: _jsxs(AlertDescription, { className: "text-red-800", children: ["AI Error: ", error, _jsx(Button, { variant: "link", size: "sm", onClick: resetError, className: "ml-2 p-0 h-auto text-red-800 underline", children: "Dismiss" })] }) })), isProcessing && (_jsx("div", { className: "mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full" }), _jsxs("span", { className: "text-sm text-blue-800", children: ["AI Processing: ", lastOperation] })] }) })), showAIInsights && (_jsxs("div", { className: "space-y-4", children: [nlpSuggestions.length > 0 && (_jsx(BrainSparkCard, { title: "\uD83E\uDDE0 AI Search Suggestions", description: "Intelligent suggestions based on your search query", gradient: "primary", children: _jsx("div", { className: "flex flex-wrap gap-2 mt-4", children: nlpSuggestions.map((suggestion, index) => (_jsx(Button, { variant: "outline", size: "sm", onClick: () => handleSuggestionClick(suggestion), className: "text-xs", children: suggestion }, index))) }) })), relatedBookmarks.length > 0 && (_jsx(BrainSparkCard, { title: "\uD83D\uDD17 Related Bookmarks", description: "AI-discovered related content you might find interesting", gradient: "sakura", children: _jsx("div", { className: "space-y-3 mt-4", children: relatedBookmarks.slice(0, 5).map((bookmark) => (_jsx(Card, { className: "bg-white/50 border-sage-200", children: _jsx(CardContent, { className: "p-3", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: "w-8 h-8 bg-sage-100 rounded-lg flex items-center justify-center text-sm", children: "\uD83D\uDCC4" }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("h4", { className: "font-medium text-gray-900 text-sm truncate", children: bookmark.title }), _jsx("p", { className: "text-gray-600 text-xs mt-1 line-clamp-2", children: bookmark.description }), _jsxs("div", { className: "flex items-center gap-2 mt-2", children: [_jsx("span", { className: "text-xs text-gray-500", children: new URL(bookmark.url).hostname }), bookmark.tags && bookmark.tags.length > 0 && (_jsx("div", { className: "flex gap-1", children: bookmark.tags.slice(0, 2).map((tag) => (_jsx(Badge, { variant: "secondary", className: "text-xs", children: tag }, tag))) }))] })] }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => window.open(bookmark.url, '_blank'), className: "text-xs", children: "Open" })] }) }) }, bookmark.id))) }) })), state.results.length > 0 && (_jsx(BrainSparkCard, { title: "\uD83D\uDCCA Search Analytics", description: "AI-powered insights about your search results", gradient: "bamboo", children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 mt-4", children: [_jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-2xl font-bold text-gray-800", children: state.totalResults }), _jsx("div", { className: "text-xs text-gray-600", children: "Total Results" })] }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-2xl font-bold text-gray-800", children: state.results.length }), _jsx("div", { className: "text-xs text-gray-600", children: "Displayed" })] }), _jsxs("div", { className: "text-center", children: [_jsxs("div", { className: "text-2xl font-bold text-gray-800", children: [Math.round((state.results.length / state.totalResults) * 100), "%"] }), _jsx("div", { className: "text-xs text-gray-600", children: "Relevance" })] })] }) })), _jsx(BrainSparkCard, { title: "\u2699\uFE0F AI Features Status", description: "Current status of AI-powered features", gradient: "gold", children: _jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-3 mt-4", children: [_jsxs("div", { className: "text-center", children: [_jsx("div", { className: `w-3 h-3 rounded-full mx-auto mb-1 ${featureStatus.nlpSearch ? 'bg-green-500' : 'bg-gray-300'}` }), _jsx("div", { className: "text-xs text-gray-600", children: "NLP Search" })] }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: `w-3 h-3 rounded-full mx-auto mb-1 ${featureStatus.relatedBookmarks ? 'bg-green-500' : 'bg-gray-300'}` }), _jsx("div", { className: "text-xs text-gray-600", children: "Related" })] }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: `w-3 h-3 rounded-full mx-auto mb-1 ${featureStatus.categorization ? 'bg-green-500' : 'bg-gray-300'}` }), _jsx("div", { className: "text-xs text-gray-600", children: "Smart Tags" })] }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: `w-3 h-3 rounded-full mx-auto mb-1 ${featureStatus.duplicates ? 'bg-green-500' : 'bg-gray-300'}` }), _jsx("div", { className: "text-xs text-gray-600", children: "Duplicates" })] })] }) })] }))] }));
};
export default AISearchEnhancement;
