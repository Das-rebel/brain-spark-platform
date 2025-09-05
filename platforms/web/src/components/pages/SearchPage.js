import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
import { Button, Card, CardContent, CardHeader, CardTitle } from '../ui';
import { SearchInterface, SearchResults, SearchHistory } from '../search';
import AISearchEnhancement from '../ai/AISearchEnhancement';
const SearchPage = () => {
    const { state } = useSearch();
    const [showHistory, setShowHistory] = useState(false);
    const [selectedBookmarks, setSelectedBookmarks] = useState([]);
    // Show search history when there's no active search
    useEffect(() => {
        setShowHistory(!state.query && state.results.length === 0);
    }, [state.query, state.results.length]);
    // Keyboard shortcuts
    useHotkeys('ctrl+h, cmd+h', (event) => {
        event.preventDefault();
        setShowHistory(!showHistory);
    });
    const handleBookmarkClick = (bookmark) => {
        // Open bookmark in new tab
        window.open(bookmark.url, '_blank', 'noopener,noreferrer');
    };
    const handleBookmarkSelect = (bookmark, selected) => {
        setSelectedBookmarks(prev => selected
            ? [...prev, bookmark.id]
            : prev.filter(id => id !== bookmark.id));
    };
    const handleBulkAction = (action) => {
        console.log(`Bulk action: ${action} on bookmarks:`, selectedBookmarks);
        // Implement bulk actions here
    };
    const handleAISuggestionSelect = (suggestion) => {
        // Update search query with AI suggestion
        // This would need to be implemented in the search context
        console.log('AI suggestion selected:', suggestion);
    };
    const handleRelatedBookmarksFound = (bookmarks) => {
        console.log('Related bookmarks found:', bookmarks);
    };
    return (_jsxs("div", { className: "space-y-8 pb-8", children: [_jsx("div", { className: "bg-gradient-to-r from-white to-sage-50 rounded-xl border border-sage-200 p-6", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-ink-800 mb-2", children: "\uD83D\uDD0D Advanced Search & Discovery" }), _jsx("p", { className: "text-ink-600 max-w-2xl", children: "Search through your bookmarks, collections, and content with intelligent filtering, fuzzy matching, and saved searches for quick access to your knowledge base." })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs(Button, { variant: "outline", onClick: () => setShowHistory(!showHistory), className: cn("flex items-center gap-2", showHistory && "bg-sage-100 border-sage-400"), children: [_jsx("span", { children: "\uD83D\uDD52" }), _jsx("span", { className: "hidden sm:inline", children: showHistory ? 'Hide History' : 'Show History' })] }), _jsx("div", { className: "hidden md:flex text-xs text-ink-500 bg-sage-100 px-3 py-2 rounded-lg", children: _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("span", { className: "flex items-center gap-1", children: [_jsx("kbd", { className: "font-mono bg-white px-1.5 py-0.5 rounded border border-sage-300", children: "\u2318K" }), "Search"] }), _jsxs("span", { className: "flex items-center gap-1", children: [_jsx("kbd", { className: "font-mono bg-white px-1.5 py-0.5 rounded border border-sage-300", children: "\u2318H" }), "History"] })] }) })] })] }) }), _jsx(AISearchEnhancement, { onSuggestionSelect: handleAISuggestionSelect, onRelatedBookmarksFound: handleRelatedBookmarksFound }), _jsx(Card, { className: "bg-white border-sage-200", children: _jsx(CardContent, { className: "p-6", children: _jsx(SearchInterface, { placeholder: "Search across all your bookmarks, tags, collections, and content...", showAdvancedFilters: true, autoFocus: false }) }) }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-4 gap-8", children: [_jsx("div", { className: "lg:col-span-3 space-y-6", children: showHistory ? (_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { className: "flex items-center gap-2", children: [_jsx("span", { children: "\uD83D\uDD52" }), "Search History & Saved Searches"] }) }), _jsx(CardContent, { children: _jsx(SearchHistory, { maxItems: 15, showSavedSearches: true }) })] })) : (_jsxs("div", { className: "space-y-6", children: [_jsx(SearchResults, { onBookmarkClick: handleBookmarkClick, onBookmarkSelect: handleBookmarkSelect, selectedBookmarks: selectedBookmarks, showActions: true }), selectedBookmarks.length > 0 && (_jsx(Card, { className: "bg-amber-50 border-amber-200", children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("div", { className: "flex items-center gap-3", children: _jsxs("span", { className: "text-amber-800 font-medium", children: [selectedBookmarks.length, " bookmark(s) selected"] }) }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { variant: "outline", size: "sm", onClick: () => handleBulkAction('add-to-collection'), children: "Add to Collection" }), _jsx(Button, { variant: "outline", size: "sm", onClick: () => handleBulkAction('export'), children: "Export" }), _jsx(Button, { variant: "destructive", size: "sm", onClick: () => handleBulkAction('delete'), children: "Delete" })] })] }) }) }))] })) }), _jsxs("div", { className: "space-y-6", children: [_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-lg", children: "Quick Actions" }) }), _jsxs(CardContent, { className: "space-y-3", children: [_jsxs(Button, { variant: "outline", className: "w-full justify-start", onClick: () => setShowHistory(!showHistory), children: [_jsx("span", { className: "mr-2", children: "\uD83D\uDD52" }), "Search History"] }), _jsxs(Button, { variant: "outline", className: "w-full justify-start", onClick: () => {
                                                    // Implement saved searches
                                                    console.log('Saved searches');
                                                }, children: [_jsx("span", { className: "mr-2", children: "\uD83D\uDCBE" }), "Saved Searches"] }), _jsxs(Button, { variant: "outline", className: "w-full justify-start", onClick: () => {
                                                    // Implement search analytics
                                                    console.log('Search analytics');
                                                }, children: [_jsx("span", { className: "mr-2", children: "\uD83D\uDCCA" }), "Search Analytics"] })] })] }), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-lg", children: "Search Tips" }) }), _jsxs(CardContent, { className: "space-y-3 text-sm text-gray-600", children: [_jsxs("div", { children: [_jsx("strong", { children: "Use quotes" }), " for exact phrases: \"machine learning\""] }), _jsxs("div", { children: [_jsx("strong", { children: "Filter by tag:" }), " tag:react tag:typescript"] }), _jsxs("div", { children: [_jsx("strong", { children: "Search by domain:" }), " site:github.com"] }), _jsxs("div", { children: [_jsx("strong", { children: "Date ranges:" }), " after:2024-01-01 before:2024-12-31"] })] })] }), state.history.length > 0 && (_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-lg", children: "Recent Searches" }) }), _jsx(CardContent, { className: "space-y-2", children: state.history.slice(0, 5).map((search) => (_jsxs("div", { className: "text-sm text-gray-600 hover:text-gray-900 cursor-pointer p-2 rounded hover:bg-gray-50", onClick: () => {
                                                // Re-execute search
                                                console.log('Re-executing search:', search.query);
                                            }, children: [_jsx("div", { className: "font-medium truncate", children: search.query }), _jsx("div", { className: "text-xs text-gray-500", children: new Date(search.timestamp).toLocaleDateString() })] }, search.id))) })] }))] })] })] }));
};
export default SearchPage;
