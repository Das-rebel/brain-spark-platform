import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
import { Input, Button, Badge, Dropdown } from '../ui';
import SearchSuggestions from './SearchSuggestions';
import FilterPanel from './FilterPanel';
const SearchInterface = ({ className, placeholder = "Search bookmarks, tags, and collections...", showAdvancedFilters = true, autoFocus = false, onSearchFocus, onSearchBlur, }) => {
    const { state, search, setFilters, clearSearch, setViewMode } = useSearch();
    const [query, setQuery] = useState(state.query);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const inputRef = useRef(null);
    const searchContainerRef = useRef(null);
    // Sync local query state with context
    useEffect(() => {
        setQuery(state.query);
    }, [state.query]);
    // Auto-focus input when requested
    useEffect(() => {
        if (autoFocus && inputRef.current) {
            inputRef.current.focus();
        }
    }, [autoFocus]);
    // Keyboard shortcuts
    useHotkeys('ctrl+k, cmd+k', (event) => {
        event.preventDefault();
        inputRef.current?.focus();
    }, { enableOnFormTags: false });
    useHotkeys('escape', () => {
        if (isInputFocused) {
            inputRef.current?.blur();
            setShowSuggestions(false);
        }
    });
    useHotkeys('ctrl+shift+f, cmd+shift+f', (event) => {
        event.preventDefault();
        setShowFilters(!showFilters);
    });
    // Handle input changes with debouncing
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (query !== state.query) {
                search(query, state.filters);
            }
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [query, state.filters, search, state.query]);
    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    const handleInputChange = (e) => {
        const value = e.target.value;
        setQuery(value);
        setShowSuggestions(value.length > 0);
    };
    const handleInputFocus = () => {
        setIsInputFocused(true);
        setShowSuggestions(query.length > 0);
        onSearchFocus?.();
    };
    const handleInputBlur = () => {
        setIsInputFocused(false);
        // Delay hiding suggestions to allow for clicks
        setTimeout(() => {
            setShowSuggestions(false);
        }, 200);
        onSearchBlur?.();
    };
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            search(query, state.filters);
            setShowSuggestions(false);
            inputRef.current?.blur();
        }
        else if (e.key === 'Escape') {
            setShowSuggestions(false);
            inputRef.current?.blur();
        }
    };
    const handleSuggestionSelect = (suggestion) => {
        setQuery(suggestion);
        search(suggestion, state.filters);
        setShowSuggestions(false);
        inputRef.current?.focus();
    };
    const handleClearSearch = () => {
        setQuery('');
        clearSearch();
        inputRef.current?.focus();
    };
    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
    };
    const handleSortChange = (sortBy) => {
        const newFilters = { ...state.filters, sort_by: sortBy };
        setFilters(newFilters);
    };
    const handleViewModeChange = (viewMode) => {
        setViewMode(viewMode);
    };
    const getActiveFilterCount = () => {
        const filters = state.filters;
        let count = 0;
        if (filters.tags?.length)
            count++;
        if (filters.collections?.length)
            count++;
        if (filters.domains?.length)
            count++;
        if (filters.content_type?.length)
            count++;
        if (filters.date_from || filters.date_to)
            count++;
        if (filters.is_thread !== undefined)
            count++;
        if (filters.has_content)
            count++;
        if (filters.favorite_only)
            count++;
        return count;
    };
    const activeFilterCount = getActiveFilterCount();
    const sortOptions = [
        { value: 'relevance', label: 'Relevance', icon: '🎯' },
        { value: 'date', label: 'Date Added', icon: '📅' },
        { value: 'title', label: 'Title', icon: '🔤' },
        { value: 'popularity', label: 'Popularity', icon: '⭐' },
    ];
    const viewModeOptions = [
        { value: 'list', label: 'List View', icon: '📋' },
        { value: 'grid', label: 'Grid View', icon: '⚏' },
        { value: 'compact', label: 'Compact View', icon: '☰' },
    ];
    return (_jsxs("div", { className: cn("w-full space-y-4", className), children: [_jsxs("div", { ref: searchContainerRef, className: "relative", children: [_jsxs("div", { className: "relative", children: [_jsx("div", { className: "absolute left-3 top-1/2 transform -translate-y-1/2 text-ink-500", children: _jsx("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z" }) }) }), _jsx(Input, { ref: inputRef, type: "text", value: query, onChange: handleInputChange, onFocus: handleInputFocus, onBlur: handleInputBlur, onKeyDown: handleKeyDown, placeholder: placeholder, className: cn("pl-12 pr-12 h-12 text-base", "bg-white border-2 border-sage-300 rounded-xl", "focus:border-sage-500 focus:ring-2 focus:ring-sage-500/20", "transition-all duration-200", isInputFocused && "shadow-floating", state.isSearching && "animate-pulse"), disabled: state.isSearching }), query && (_jsx("button", { onClick: handleClearSearch, className: "absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-ink-400 hover:text-ink-600 transition-colors", "aria-label": "Clear search", children: _jsx("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" }) }) })), state.isSearching && (_jsx("div", { className: "absolute right-10 top-1/2 transform -translate-y-1/2", children: _jsx("div", { className: "animate-spin w-4 h-4 border-2 border-sage-500 border-t-transparent rounded-full" }) }))] }), showSuggestions && (_jsx(SearchSuggestions, { query: query, onSelect: handleSuggestionSelect, className: "absolute top-full left-0 right-0 z-50 mt-2" }))] }), _jsxs("div", { className: "flex items-center justify-between gap-4 flex-wrap", children: [_jsxs("div", { className: "flex items-center gap-3", children: [showAdvancedFilters && (_jsxs(Button, { variant: "outline", size: "sm", onClick: () => setShowFilters(!showFilters), className: cn("relative", showFilters && "bg-sage-100 border-sage-400"), children: [_jsx("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "currentColor", className: "mr-2", children: _jsx("path", { d: "M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z" }) }), "Filters", activeFilterCount > 0 && (_jsx(Badge, { variant: "secondary", className: "ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs bg-blush-500 text-white", children: activeFilterCount }))] })), _jsxs("div", { className: "hidden md:flex text-xs text-ink-500 bg-sage-100 px-2 py-1 rounded", children: [_jsx("kbd", { className: "font-mono", children: "\u2318K" }), " to focus"] })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Dropdown, { options: sortOptions, value: state.filters.sort_by || 'relevance', onChange: handleSortChange, placeholder: "Sort by", className: "min-w-[140px]" }), _jsx("div", { className: "flex bg-sage-100 rounded-lg p-1", children: viewModeOptions.map((option) => (_jsxs("button", { onClick: () => handleViewModeChange(option.value), className: cn("px-3 py-1.5 text-sm rounded-md transition-all duration-200", "flex items-center gap-2", state.viewMode === option.value
                                        ? "bg-white text-ink-700 shadow-soft"
                                        : "text-ink-500 hover:text-ink-700"), title: option.label, children: [_jsx("span", { className: "text-xs", children: option.icon }), _jsx("span", { className: "hidden sm:inline", children: option.label })] }, option.value))) })] })] }), showFilters && (_jsx(FilterPanel, { filters: state.filters, onChange: handleFilterChange, onClose: () => setShowFilters(false) })), (state.results.length > 0 || state.query) && (_jsxs("div", { className: "flex items-center justify-between text-sm text-ink-600 bg-sage-50 px-4 py-2 rounded-lg", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("span", { children: [state.totalResults > 0
                                        ? `${state.totalResults.toLocaleString()} result${state.totalResults !== 1 ? 's' : ''}`
                                        : 'No results', state.query && ` for "${state.query}"`] }), state.searchPerformance && (_jsxs("span", { className: "text-ink-500", children: ["(", state.searchPerformance.query_time.toFixed(0), "ms)"] }))] }), _jsx("div", { className: "flex items-center gap-2", children: state.results.length > 0 && (_jsxs(_Fragment, { children: [_jsx(Button, { variant: "ghost", size: "sm", onClick: () => { }, className: "text-xs", children: "Export" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => { }, className: "text-xs", children: "Save Search" })] })) })] })), activeFilterCount > 0 && (_jsxs("div", { className: "flex flex-wrap gap-2", children: [state.filters.tags?.map(tag => (_jsxs(Badge, { variant: "secondary", className: "bg-sage-100 text-sage-700 hover:bg-sage-200 cursor-pointer", onClick: () => {
                            const newTags = state.filters.tags?.filter(t => t !== tag) || [];
                            handleFilterChange({ ...state.filters, tags: newTags.length > 0 ? newTags : undefined });
                        }, children: ["#", tag, _jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "currentColor", className: "ml-1", children: _jsx("path", { d: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" }) })] }, `tag-${tag}`))), state.filters.collections?.map(collectionId => (_jsxs(Badge, { variant: "secondary", className: "bg-blush-100 text-blush-700 hover:bg-blush-200 cursor-pointer", onClick: () => {
                            const newCollections = state.filters.collections?.filter(c => c !== collectionId) || [];
                            handleFilterChange({ ...state.filters, collections: newCollections.length > 0 ? newCollections : undefined });
                        }, children: ["\uD83D\uDCC1 Collection", _jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "currentColor", className: "ml-1", children: _jsx("path", { d: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" }) })] }, `collection-${collectionId}`))), (state.filters.date_from || state.filters.date_to) && (_jsxs(Badge, { variant: "secondary", className: "bg-gold-100 text-gold-700 hover:bg-gold-200 cursor-pointer", onClick: () => {
                            handleFilterChange({ ...state.filters, date_from: undefined, date_to: undefined });
                        }, children: ["\uD83D\uDCC5 Date Range", _jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "currentColor", className: "ml-1", children: _jsx("path", { d: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" }) })] }))] }))] }));
};
export default SearchInterface;
