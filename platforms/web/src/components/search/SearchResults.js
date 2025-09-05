import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
import { Button, Badge, Card, CardContent, Spinner } from '../ui';
const SearchResults = ({ className, onBookmarkClick, onBookmarkSelect, selectedBookmarks = [], showActions = true, }) => {
    const { state, searchMore, exportResults } = useSearch();
    const [loadingMore, setLoadingMore] = useState(false);
    const handleLoadMore = async () => {
        if (state.hasMore && !state.isSearching) {
            setLoadingMore(true);
            try {
                await searchMore();
            }
            finally {
                setLoadingMore(false);
            }
        }
    };
    const handleBookmarkClick = (bookmark) => {
        onBookmarkClick?.(bookmark);
    };
    const handleBookmarkSelect = (bookmark, event) => {
        onBookmarkSelect?.(bookmark, event.target.checked);
    };
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };
    const formatDomain = (url) => {
        try {
            return new URL(url).hostname;
        }
        catch {
            return url;
        }
    };
    const renderHighlights = (result) => {
        if (!result.highlights || result.highlights.length === 0)
            return null;
        return (_jsx("div", { className: "mt-2 space-y-1", children: result.highlights.slice(0, 3).map((highlight, index) => (_jsxs("div", { className: "text-xs text-ink-600", children: [_jsxs("span", { className: "font-medium capitalize", children: [highlight.field, ":"] }), ' ', _jsx("span", { dangerouslySetInnerHTML: {
                            __html: highlightText(highlight.text, highlight.matched_indices)
                        } })] }, index))) }));
    };
    const renderListView = () => (_jsx("div", { className: "space-y-4", children: state.results.map((result, index) => {
            const isSelected = selectedBookmarks.includes(result.bookmark.id);
            return (_jsx(Card, { className: cn("transition-all duration-200 hover:shadow-floating hover:-translate-y-0.5", isSelected && "ring-2 ring-sage-400 bg-sage-50"), children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-start gap-4", children: [onBookmarkSelect && (_jsx("div", { className: "pt-1", children: _jsx("input", { type: "checkbox", checked: isSelected, onChange: (e) => handleBookmarkSelect(result.bookmark, e), className: "w-4 h-4 text-sage-600 bg-white border-sage-300 rounded focus:ring-sage-500" }) })), _jsx("div", { className: "flex-shrink-0", children: result.bookmark.thumbnail_url ? (_jsx("img", { src: result.bookmark.thumbnail_url, alt: "", className: "w-16 h-16 object-cover rounded-lg border border-sage-200", onError: (e) => {
                                        e.target.style.display = 'none';
                                    } })) : (_jsx("div", { className: "w-16 h-16 bg-sage-100 rounded-lg border border-sage-200 flex items-center justify-center", children: _jsx("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "currentColor", className: "text-sage-400", children: _jsx("path", { d: "M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" }) }) })) }), _jsx("div", { className: "flex-1 min-w-0", children: _jsxs("div", { className: "flex items-start justify-between gap-4", children: [_jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("h3", { className: "text-lg font-semibold text-ink-800 hover:text-sage-600 cursor-pointer truncate", onClick: () => handleBookmarkClick(result.bookmark), children: result.bookmark.title }), _jsx("p", { className: "text-sm text-ink-500 truncate mt-1", children: formatDomain(result.bookmark.url) }), (result.snippet || result.bookmark.description) && (_jsx("p", { className: "text-sm text-ink-600 mt-2 line-clamp-2", children: result.snippet || result.bookmark.description })), renderHighlights(result), result.bookmark.tags.length > 0 && (_jsxs("div", { className: "flex flex-wrap gap-1 mt-3", children: [result.bookmark.tags.slice(0, 5).map(tag => (_jsxs(Badge, { variant: "secondary", className: "text-xs bg-sage-100 text-sage-700", children: ["#", tag] }, tag))), result.bookmark.tags.length > 5 && (_jsxs(Badge, { variant: "outline", className: "text-xs", children: ["+", result.bookmark.tags.length - 5, " more"] }))] }))] }), _jsxs("div", { className: "flex-shrink-0 text-right space-y-2", children: [_jsxs("div", { className: "text-xs text-ink-500", children: [Math.round(result.score * 100), "% match"] }), _jsx("div", { className: "text-xs text-ink-500", children: formatDate(result.bookmark.created_at) }), result.bookmark.is_thread && (_jsx(Badge, { variant: "outline", className: "text-xs", children: "\uD83E\uDDF5 Thread" }))] })] }) })] }) }) }, `${result.bookmark.id}-${index}`));
        }) }));
    const renderGridView = () => (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", children: state.results.map((result, index) => {
            const isSelected = selectedBookmarks.includes(result.bookmark.id);
            return (_jsx(Card, { className: cn("transition-all duration-200 hover:shadow-floating hover:-translate-y-1", "cursor-pointer", isSelected && "ring-2 ring-sage-400 bg-sage-50"), onClick: () => handleBookmarkClick(result.bookmark), children: _jsxs(CardContent, { className: "p-4", children: [onBookmarkSelect && (_jsx("div", { className: "absolute top-2 right-2", children: _jsx("input", { type: "checkbox", checked: isSelected, onChange: (e) => {
                                    e.stopPropagation();
                                    handleBookmarkSelect(result.bookmark, e);
                                }, className: "w-4 h-4 text-sage-600 bg-white border-sage-300 rounded focus:ring-sage-500" }) })), result.bookmark.thumbnail_url ? (_jsx("img", { src: result.bookmark.thumbnail_url, alt: "", className: "w-full h-32 object-cover rounded-lg border border-sage-200 mb-3", onError: (e) => {
                                e.target.style.display = 'none';
                            } })) : (_jsx("div", { className: "w-full h-32 bg-sage-100 rounded-lg border border-sage-200 flex items-center justify-center mb-3", children: _jsx("svg", { width: "32", height: "32", viewBox: "0 0 24 24", fill: "currentColor", className: "text-sage-400", children: _jsx("path", { d: "M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" }) }) })), _jsxs("div", { className: "space-y-2", children: [_jsx("h3", { className: "font-semibold text-ink-800 line-clamp-2 text-sm", children: result.bookmark.title }), _jsx("p", { className: "text-xs text-ink-500 truncate", children: formatDomain(result.bookmark.url) }), result.bookmark.description && (_jsx("p", { className: "text-xs text-ink-600 line-clamp-3", children: result.bookmark.description })), result.bookmark.tags.length > 0 && (_jsxs("div", { className: "flex flex-wrap gap-1", children: [result.bookmark.tags.slice(0, 3).map(tag => (_jsxs(Badge, { variant: "secondary", className: "text-xs bg-sage-100 text-sage-700", children: ["#", tag] }, tag))), result.bookmark.tags.length > 3 && (_jsxs(Badge, { variant: "outline", className: "text-xs", children: ["+", result.bookmark.tags.length - 3] }))] })), _jsxs("div", { className: "flex items-center justify-between pt-2 border-t border-sage-100", children: [_jsxs("div", { className: "text-xs text-ink-500", children: [Math.round(result.score * 100), "% match"] }), _jsx("div", { className: "text-xs text-ink-500", children: formatDate(result.bookmark.created_at) })] })] })] }) }, `${result.bookmark.id}-${index}`));
        }) }));
    const renderCompactView = () => (_jsx("div", { className: "space-y-2", children: state.results.map((result, index) => {
            const isSelected = selectedBookmarks.includes(result.bookmark.id);
            return (_jsxs("div", { className: cn("flex items-center gap-3 p-3 rounded-lg border border-sage-200", "hover:bg-sage-50 hover:border-sage-300 transition-all duration-200", "cursor-pointer", isSelected && "bg-sage-50 border-sage-400"), onClick: () => handleBookmarkClick(result.bookmark), children: [onBookmarkSelect && (_jsx("input", { type: "checkbox", checked: isSelected, onChange: (e) => {
                            e.stopPropagation();
                            handleBookmarkSelect(result.bookmark, e);
                        }, className: "w-4 h-4 text-sage-600 bg-white border-sage-300 rounded focus:ring-sage-500" })), _jsx("div", { className: "flex-shrink-0", children: _jsx("div", { className: "w-8 h-8 bg-sage-100 rounded border border-sage-200 flex items-center justify-center", children: _jsx("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "currentColor", className: "text-sage-400", children: _jsx("path", { d: "M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" }) }) }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("h3", { className: "font-medium text-ink-800 truncate", children: result.bookmark.title }), result.bookmark.is_thread && (_jsx(Badge, { variant: "outline", className: "text-xs", children: "\uD83E\uDDF5" }))] }), _jsx("p", { className: "text-xs text-ink-500 truncate", children: formatDomain(result.bookmark.url) })] }), result.bookmark.tags.length > 0 && (_jsxs("div", { className: "flex-shrink-0 flex gap-1", children: [result.bookmark.tags.slice(0, 2).map(tag => (_jsxs(Badge, { variant: "secondary", className: "text-xs bg-sage-100 text-sage-700", children: ["#", tag] }, tag))), result.bookmark.tags.length > 2 && (_jsxs(Badge, { variant: "outline", className: "text-xs", children: ["+", result.bookmark.tags.length - 2] }))] })), _jsxs("div", { className: "flex-shrink-0 text-right space-y-1", children: [_jsxs("div", { className: "text-xs text-ink-500", children: [Math.round(result.score * 100), "%"] }), _jsx("div", { className: "text-xs text-ink-500", children: formatDate(result.bookmark.created_at) })] })] }, `${result.bookmark.id}-${index}`));
        }) }));
    if (state.isSearching && state.results.length === 0) {
        return (_jsx("div", { className: cn("flex items-center justify-center py-12", className), children: _jsxs("div", { className: "text-center space-y-4", children: [_jsx(Spinner, { size: "lg" }), _jsx("div", { className: "text-ink-600", children: "Searching..." })] }) }));
    }
    if (!state.isSearching && state.results.length === 0 && state.query) {
        return (_jsx("div", { className: cn("text-center py-12", className), children: _jsxs("div", { className: "space-y-4", children: [_jsx("div", { className: "text-6xl", children: "\uD83D\uDD0D" }), _jsx("div", { className: "text-xl font-semibold text-ink-700", children: "No results found" }), _jsx("div", { className: "text-ink-500 max-w-md mx-auto", children: "Try adjusting your search terms or filters to find what you're looking for." }), showActions && (_jsxs("div", { className: "flex items-center justify-center gap-3 pt-4", children: [_jsx(Button, { variant: "outline", children: "Clear Filters" }), _jsx(Button, { variant: "outline", children: "Browse All Bookmarks" })] }))] }) }));
    }
    if (state.results.length === 0) {
        return null;
    }
    return (_jsxs("div", { className: cn("space-y-6", className), children: [_jsxs("div", { children: [state.viewMode === 'list' && renderListView(), state.viewMode === 'grid' && renderGridView(), state.viewMode === 'compact' && renderCompactView()] }), state.hasMore && (_jsx("div", { className: "flex justify-center pt-6", children: _jsx(Button, { onClick: handleLoadMore, disabled: loadingMore || state.isSearching, variant: "outline", className: "min-w-[160px]", children: loadingMore ? (_jsxs(_Fragment, { children: [_jsx(Spinner, { size: "sm", className: "mr-2" }), "Loading..."] })) : ('Load More Results') }) })), showActions && state.results.length > 0 && (_jsx("div", { className: "flex justify-center border-t border-sage-200 pt-6", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Button, { variant: "outline", size: "sm", onClick: () => exportResults('json'), children: "Export JSON" }), _jsx(Button, { variant: "outline", size: "sm", onClick: () => exportResults('csv'), children: "Export CSV" })] }) }))] }));
};
// Helper function to highlight matched text
const highlightText = (text, matchedIndices) => {
    if (!matchedIndices || matchedIndices.length === 0)
        return text;
    let highlightedText = '';
    let lastIndex = 0;
    matchedIndices.forEach(([start, end]) => {
        highlightedText += text.slice(lastIndex, start);
        highlightedText += `<mark class="bg-yellow-200 text-ink-800 px-0.5 rounded">${text.slice(start, end + 1)}</mark>`;
        lastIndex = end + 1;
    });
    highlightedText += text.slice(lastIndex);
    return highlightedText;
};
export default SearchResults;
