import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
const SearchSuggestions = ({ query, onSelect, className, maxSuggestions = 8, }) => {
    const { getSuggestions, state } = useSearch();
    const [suggestions, setSuggestions] = useState([]);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [isLoading, setIsLoading] = useState(false);
    // Fetch suggestions when query changes
    useEffect(() => {
        if (!query.trim()) {
            setSuggestions([]);
            return;
        }
        const fetchSuggestions = async () => {
            setIsLoading(true);
            try {
                const results = await getSuggestions(query);
                setSuggestions(results.slice(0, maxSuggestions));
            }
            catch (error) {
                console.error('Failed to fetch suggestions:', error);
                setSuggestions([]);
            }
            finally {
                setIsLoading(false);
            }
        };
        // Debounce suggestion fetching
        const timeoutId = setTimeout(fetchSuggestions, 150);
        return () => clearTimeout(timeoutId);
    }, [query, getSuggestions, maxSuggestions]);
    // Reset selection when suggestions change
    useEffect(() => {
        setSelectedIndex(-1);
    }, [suggestions]);
    // Handle keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (suggestions.length === 0)
                return;
            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    setSelectedIndex(prev => prev < suggestions.length - 1 ? prev + 1 : prev);
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setSelectedIndex(prev => prev > -1 ? prev - 1 : -1);
                    break;
                case 'Enter':
                    if (selectedIndex >= 0) {
                        e.preventDefault();
                        onSelect(suggestions[selectedIndex].text);
                    }
                    break;
                case 'Escape':
                    setSelectedIndex(-1);
                    break;
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [suggestions, selectedIndex, onSelect]);
    if (!query.trim() || (suggestions.length === 0 && !isLoading)) {
        return null;
    }
    const handleSuggestionClick = (suggestion) => {
        onSelect(suggestion.text);
    };
    const getSuggestionIcon = (type) => {
        switch (type) {
            case 'recent':
                return '🕒';
            case 'popular':
                return '⭐';
            case 'tag':
                return '#';
            case 'collection':
                return '📁';
            case 'domain':
                return '🌐';
            case 'autocomplete':
                return '💡';
            default:
                return '🔍';
        }
    };
    const getSuggestionTypeLabel = (type) => {
        switch (type) {
            case 'recent':
                return 'Recent search';
            case 'popular':
                return 'Popular search';
            case 'tag':
                return 'Tag';
            case 'collection':
                return 'Collection';
            case 'domain':
                return 'Domain';
            case 'autocomplete':
                return 'Suggestion';
            default:
                return 'Search';
        }
    };
    // Group suggestions by type
    const groupedSuggestions = suggestions.reduce((groups, suggestion) => {
        const type = suggestion.type;
        if (!groups[type]) {
            groups[type] = [];
        }
        groups[type].push(suggestion);
        return groups;
    }, {});
    // Define the order of suggestion groups
    const groupOrder = [
        'recent',
        'popular',
        'tag',
        'collection',
        'domain',
        'autocomplete'
    ];
    return (_jsxs("div", { className: cn("bg-white border border-sage-300 rounded-lg shadow-floating", "max-h-96 overflow-y-auto", "py-2", className), children: [isLoading ? (_jsx("div", { className: "px-4 py-3 text-center text-ink-500", children: _jsxs("div", { className: "inline-flex items-center gap-2", children: [_jsx("div", { className: "animate-spin w-4 h-4 border-2 border-sage-500 border-t-transparent rounded-full" }), "Loading suggestions..."] }) })) : (_jsxs("div", { className: "space-y-1", children: [groupOrder.map(groupType => {
                        const groupSuggestions = groupedSuggestions[groupType];
                        if (!groupSuggestions || groupSuggestions.length === 0)
                            return null;
                        return (_jsxs("div", { children: [_jsx("div", { className: "px-4 py-1 text-xs font-medium text-ink-500 uppercase tracking-wide bg-sage-50", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { children: getSuggestionIcon(groupType) }), _jsxs("span", { children: [getSuggestionTypeLabel(groupType), "s"] })] }) }), groupSuggestions.map((suggestion, index) => {
                                    const globalIndex = suggestions.findIndex(s => s.id === suggestion.id);
                                    const isSelected = globalIndex === selectedIndex;
                                    return (_jsxs("button", { onClick: () => handleSuggestionClick(suggestion), className: cn("w-full flex items-center gap-3 px-4 py-2 text-left", "hover:bg-sage-50 transition-colors duration-150", "focus:outline-none focus:bg-sage-50", isSelected && "bg-sage-100"), onMouseEnter: () => setSelectedIndex(globalIndex), children: [_jsx("div", { className: "flex-shrink-0 w-6 text-center", children: suggestion.icon || getSuggestionIcon(suggestion.type) }), _jsx("div", { className: "flex-1 min-w-0", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-ink-700 truncate", children: highlightQuery(suggestion.text, query) }), suggestion.count && (_jsx("span", { className: "text-xs text-ink-400 ml-2", children: suggestion.count }))] }) }), isSelected && (_jsx("div", { className: "flex-shrink-0 text-xs text-ink-400", children: _jsx("kbd", { className: "px-1.5 py-0.5 bg-sage-200 rounded text-xs", children: "Enter" }) }))] }, suggestion.id));
                                })] }, groupType));
                    }), Object.keys(groupedSuggestions).length === 0 && (_jsxs("div", { className: "px-4 py-6 text-center text-ink-500", children: [_jsx("div", { className: "mb-2", children: "\uD83D\uDD0D" }), _jsx("div", { className: "text-sm", children: "No suggestions found" }), _jsx("div", { className: "text-xs text-ink-400 mt-1", children: "Try a different search term" })] }))] })), suggestions.length > 0 && (_jsx("div", { className: "border-t border-sage-200 mt-2 pt-2 px-4 py-2", children: _jsxs("div", { className: "flex items-center justify-between text-xs text-ink-400", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("span", { className: "flex items-center gap-1", children: [_jsx("kbd", { className: "px-1 py-0.5 bg-sage-100 rounded", children: "\u2191\u2193" }), "navigate"] }), _jsxs("span", { className: "flex items-center gap-1", children: [_jsx("kbd", { className: "px-1 py-0.5 bg-sage-100 rounded", children: "Enter" }), "select"] }), _jsxs("span", { className: "flex items-center gap-1", children: [_jsx("kbd", { className: "px-1 py-0.5 bg-sage-100 rounded", children: "Esc" }), "close"] })] }), _jsxs("div", { className: "text-ink-300", children: [suggestions.length, " suggestion", suggestions.length !== 1 ? 's' : ''] })] }) }))] }));
};
// Helper function to highlight matching text
const highlightQuery = (text, query) => {
    if (!query.trim())
        return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, index) => regex.test(part) ? (_jsx("mark", { className: "bg-yellow-200 text-ink-800 px-0.5 rounded", children: part }, index)) : (part));
};
export default SearchSuggestions;
