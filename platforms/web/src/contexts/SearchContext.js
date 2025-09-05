import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useReducer, useCallback, useMemo } from 'react';
import Fuse from 'fuse.js';
import { useAuth } from './AuthContext';
import { useBookmarks } from './BookmarkContext';
// Search configuration
const DEFAULT_SEARCH_CONFIG = {
    enable_fuzzy_search: true,
    fuzzy_threshold: 0.3,
    max_results_per_page: 20,
    enable_search_history: true,
    max_history_items: 50,
    enable_suggestions: true,
    enable_typo_correction: true,
    debounce_delay: 300,
    enable_analytics: true,
};
// Fuse.js configuration for client-side search
const FUSE_OPTIONS = {
    keys: [
        { name: 'title', weight: 0.4 },
        { name: 'description', weight: 0.3 },
        { name: 'content', weight: 0.2 },
        { name: 'tags', weight: 0.1 },
    ],
    threshold: 0.3,
    includeScore: true,
    includeMatches: true,
    minMatchCharLength: 2,
    shouldSort: true,
    findAllMatches: false,
    location: 0,
    distance: 100,
};
const initialState = {
    query: '',
    filters: {},
    results: [],
    suggestions: [],
    history: [],
    savedSearches: [],
    isLoading: false,
    isSearching: false,
    totalResults: 0,
    currentPage: 1,
    hasMore: false,
    viewMode: 'list',
    error: null,
};
const searchReducer = (state, action) => {
    switch (action.type) {
        case 'SET_QUERY':
            return { ...state, query: action.payload };
        case 'SET_FILTERS':
            return { ...state, filters: action.payload };
        case 'SET_RESULTS':
            return { ...state, results: action.payload };
        case 'ADD_RESULTS':
            return { ...state, results: [...state.results, ...action.payload] };
        case 'SET_SUGGESTIONS':
            return { ...state, suggestions: action.payload };
        case 'ADD_TO_HISTORY':
            const newHistory = [action.payload, ...state.history.slice(0, DEFAULT_SEARCH_CONFIG.max_history_items - 1)];
            return { ...state, history: newHistory };
        case 'SET_HISTORY':
            return { ...state, history: action.payload };
        case 'CLEAR_HISTORY':
            return { ...state, history: [] };
        case 'SET_SAVED_SEARCHES':
            return { ...state, savedSearches: action.payload };
        case 'ADD_SAVED_SEARCH':
            return { ...state, savedSearches: [action.payload, ...state.savedSearches] };
        case 'UPDATE_SAVED_SEARCH':
            return {
                ...state,
                savedSearches: state.savedSearches.map(s => s.id === action.payload.id ? action.payload : s)
            };
        case 'DELETE_SAVED_SEARCH':
            return {
                ...state,
                savedSearches: state.savedSearches.filter(s => s.id !== action.payload)
            };
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        case 'SET_SEARCHING':
            return { ...state, isSearching: action.payload };
        case 'SET_TOTAL_RESULTS':
            return { ...state, totalResults: action.payload };
        case 'SET_CURRENT_PAGE':
            return { ...state, currentPage: action.payload };
        case 'SET_HAS_MORE':
            return { ...state, hasMore: action.payload };
        case 'SET_VIEW_MODE':
            return { ...state, viewMode: action.payload };
        case 'SET_ERROR':
            return { ...state, error: action.payload };
        case 'SET_PERFORMANCE':
            return { ...state, searchPerformance: action.payload };
        case 'CLEAR_RESULTS':
            return { ...state, results: [], totalResults: 0, currentPage: 1, hasMore: false };
        case 'RESET_SEARCH':
            return {
                ...initialState,
                history: state.history,
                savedSearches: state.savedSearches,
                viewMode: state.viewMode,
            };
        default:
            return state;
    }
};
const SearchContext = createContext(undefined);
export const SearchProvider = ({ children }) => {
    const [state, dispatch] = useReducer(searchReducer, initialState);
    const { user, isAuthenticated } = useAuth();
    const { state: bookmarkState } = useBookmarks();
    // Initialize Fuse.js instance for client-side search
    const fuseIndex = useMemo(() => {
        if (bookmarkState.bookmarks.length > 0) {
            return new Fuse(bookmarkState.bookmarks, FUSE_OPTIONS);
        }
        return null;
    }, [bookmarkState.bookmarks]);
    // Load search history and saved searches on authentication
    useEffect(() => {
        if (isAuthenticated && user) {
            loadSearchHistory();
            loadSavedSearches();
        }
    }, [isAuthenticated, user]);
    // Debounced search functionality
    const debouncedSearch = useCallback(debounce(async (query, filters, page) => {
        await performSearch(query, filters, page);
    }, DEFAULT_SEARCH_CONFIG.debounce_delay), [bookmarkState.bookmarks]);
    const loadSearchHistory = async () => {
        if (!user)
            return;
        try {
            const history = localStorage.getItem(`search-history-${user.id}`);
            if (history) {
                const parsedHistory = JSON.parse(history);
                dispatch({ type: 'SET_HISTORY', payload: parsedHistory });
            }
        }
        catch (error) {
            console.error('Failed to load search history:', error);
        }
    };
    const loadSavedSearches = async () => {
        if (!user)
            return;
        try {
            // In a real implementation, this would fetch from the database
            const savedSearches = localStorage.getItem(`saved-searches-${user.id}`);
            if (savedSearches) {
                const parsedSavedSearches = JSON.parse(savedSearches);
                dispatch({ type: 'SET_SAVED_SEARCHES', payload: parsedSavedSearches });
            }
        }
        catch (error) {
            console.error('Failed to load saved searches:', error);
        }
    };
    const performSearch = async (query, filters = {}, page = 1) => {
        const startTime = performance.now();
        dispatch({ type: 'SET_SEARCHING', payload: true });
        dispatch({ type: 'SET_ERROR', payload: null });
        try {
            let results = [];
            let searchMethod = 'fuse';
            // Use Fuse.js for client-side search when available
            if (fuseIndex && query.trim()) {
                const fuseResults = fuseIndex.search(query);
                results = fuseResults.map(result => ({
                    bookmark: result.item,
                    score: 1 - (result.score || 0), // Convert Fuse score to relevance score
                    highlights: extractHighlights(result),
                    snippet: generateSnippet(result.item, query),
                }));
                searchMethod = 'fuse';
            }
            // Apply additional filters
            results = applyFilters(results, filters);
            // Sort results
            results = sortResults(results, filters.sort_by || 'relevance', filters.sort_order || 'desc');
            // Pagination
            const startIndex = (page - 1) * DEFAULT_SEARCH_CONFIG.max_results_per_page;
            const endIndex = startIndex + DEFAULT_SEARCH_CONFIG.max_results_per_page;
            const paginatedResults = results.slice(startIndex, endIndex);
            const hasMore = endIndex < results.length;
            // Update state
            if (page === 1) {
                dispatch({ type: 'SET_RESULTS', payload: paginatedResults });
            }
            else {
                dispatch({ type: 'ADD_RESULTS', payload: paginatedResults });
            }
            dispatch({ type: 'SET_TOTAL_RESULTS', payload: results.length });
            dispatch({ type: 'SET_CURRENT_PAGE', payload: page });
            dispatch({ type: 'SET_HAS_MORE', payload: hasMore });
            // Record performance metrics
            const endTime = performance.now();
            const performanceMetrics = {
                query_time: endTime - startTime,
                result_count: results.length,
                search_method: searchMethod,
                cache_hit: false,
                timestamp: new Date().toISOString(),
            };
            dispatch({ type: 'SET_PERFORMANCE', payload: performanceMetrics });
            // Add to search history
            if (query.trim() && DEFAULT_SEARCH_CONFIG.enable_search_history) {
                const searchQuery = {
                    id: `search-${Date.now()}`,
                    query: query.trim(),
                    filters,
                    timestamp: new Date().toISOString(),
                    result_count: results.length,
                };
                addToHistory(searchQuery);
            }
        }
        catch (error) {
            console.error('Search error:', error);
            dispatch({ type: 'SET_ERROR', payload: error.message });
        }
        finally {
            dispatch({ type: 'SET_SEARCHING', payload: false });
        }
    };
    const search = async (query, filters = {}, page = 1) => {
        dispatch({ type: 'SET_QUERY', payload: query });
        dispatch({ type: 'SET_FILTERS', payload: filters });
        await debouncedSearch(query, filters, page);
    };
    const searchMore = async () => {
        if (state.hasMore && !state.isSearching) {
            await performSearch(state.query, state.filters, state.currentPage + 1);
        }
    };
    const clearSearch = () => {
        dispatch({ type: 'CLEAR_RESULTS' });
        dispatch({ type: 'SET_QUERY', payload: '' });
    };
    const resetSearch = () => {
        dispatch({ type: 'RESET_SEARCH' });
    };
    const setFilters = (filters) => {
        dispatch({ type: 'SET_FILTERS', payload: filters });
        if (state.query) {
            performSearch(state.query, filters, 1);
        }
    };
    const clearFilters = () => {
        dispatch({ type: 'SET_FILTERS', payload: {} });
        if (state.query) {
            performSearch(state.query, {}, 1);
        }
    };
    const setViewMode = (mode) => {
        dispatch({ type: 'SET_VIEW_MODE', payload: mode });
    };
    const addToHistory = (query) => {
        dispatch({ type: 'ADD_TO_HISTORY', payload: query });
        if (user) {
            try {
                const history = [query, ...state.history.slice(0, DEFAULT_SEARCH_CONFIG.max_history_items - 1)];
                localStorage.setItem(`search-history-${user.id}`, JSON.stringify(history));
            }
            catch (error) {
                console.error('Failed to save search history:', error);
            }
        }
    };
    const clearHistory = () => {
        dispatch({ type: 'CLEAR_HISTORY' });
        if (user) {
            localStorage.removeItem(`search-history-${user.id}`);
        }
    };
    const saveSearch = async (name, description) => {
        if (!user)
            return;
        const savedSearch = {
            id: `saved-${Date.now()}`,
            user_id: user.id,
            name,
            description,
            query: state.query,
            filters: state.filters,
            is_notification_enabled: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
        dispatch({ type: 'ADD_SAVED_SEARCH', payload: savedSearch });
        try {
            const savedSearches = [savedSearch, ...state.savedSearches];
            localStorage.setItem(`saved-searches-${user.id}`, JSON.stringify(savedSearches));
        }
        catch (error) {
            console.error('Failed to save search:', error);
        }
    };
    const updateSavedSearch = async (id, updates) => {
        const updatedSearch = state.savedSearches.find(s => s.id === id);
        if (!updatedSearch || !user)
            return;
        const updated = {
            ...updatedSearch,
            ...updates,
            updated_at: new Date().toISOString(),
        };
        dispatch({ type: 'UPDATE_SAVED_SEARCH', payload: updated });
        try {
            const savedSearches = state.savedSearches.map(s => s.id === id ? updated : s);
            localStorage.setItem(`saved-searches-${user.id}`, JSON.stringify(savedSearches));
        }
        catch (error) {
            console.error('Failed to update saved search:', error);
        }
    };
    const deleteSavedSearch = async (id) => {
        dispatch({ type: 'DELETE_SAVED_SEARCH', payload: id });
        if (user) {
            try {
                const savedSearches = state.savedSearches.filter(s => s.id !== id);
                localStorage.setItem(`saved-searches-${user.id}`, JSON.stringify(savedSearches));
            }
            catch (error) {
                console.error('Failed to delete saved search:', error);
            }
        }
    };
    const executeSavedSearch = async (savedSearch) => {
        await search(savedSearch.query, savedSearch.filters, 1);
    };
    const getSuggestions = async (input) => {
        if (!input.trim())
            return [];
        const suggestions = [];
        // Recent search suggestions
        const recentSuggestions = state.history
            .filter(h => h.query.toLowerCase().includes(input.toLowerCase()))
            .slice(0, 3)
            .map(h => ({
            id: `recent-${h.id}`,
            type: 'recent',
            text: h.query,
            icon: '🕒',
        }));
        // Tag suggestions
        const allTags = Array.from(new Set(bookmarkState.bookmarks.flatMap(b => b.tags)));
        const tagSuggestions = allTags
            .filter(tag => tag.toLowerCase().includes(input.toLowerCase()))
            .slice(0, 5)
            .map(tag => ({
            id: `tag-${tag}`,
            type: 'tag',
            text: tag,
            icon: '#',
        }));
        // Collection suggestions
        const collectionSuggestions = bookmarkState.collections
            .filter(c => c.name.toLowerCase().includes(input.toLowerCase()))
            .slice(0, 3)
            .map(c => ({
            id: `collection-${c.id}`,
            type: 'collection',
            text: c.name,
            icon: '📁',
        }));
        return [...recentSuggestions, ...tagSuggestions, ...collectionSuggestions];
    };
    const exportResults = (format) => {
        const data = state.results.map(result => ({
            title: result.bookmark.title,
            url: result.bookmark.url,
            description: result.bookmark.description,
            tags: result.bookmark.tags.join(', '),
            score: result.score,
            created_at: result.bookmark.created_at,
        }));
        if (format === 'json') {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            downloadBlob(blob, 'search-results.json');
        }
        else if (format === 'csv') {
            const csv = convertToCSV(data);
            const blob = new Blob([csv], { type: 'text/csv' });
            downloadBlob(blob, 'search-results.csv');
        }
    };
    const getSearchAnalytics = async () => {
        // Implementation would fetch analytics data
        return {
            total_searches: state.history.length,
            popular_queries: [],
            performance_stats: state.searchPerformance,
        };
    };
    const value = {
        state,
        config: DEFAULT_SEARCH_CONFIG,
        search,
        searchMore,
        clearSearch,
        resetSearch,
        setFilters,
        clearFilters,
        setViewMode,
        addToHistory,
        clearHistory,
        saveSearch,
        updateSavedSearch,
        deleteSavedSearch,
        executeSavedSearch,
        getSuggestions,
        exportResults,
        getSearchAnalytics,
    };
    return (_jsx(SearchContext.Provider, { value: value, children: children }));
};
export const useSearch = () => {
    const context = useContext(SearchContext);
    if (context === undefined) {
        throw new Error('useSearch must be used within a SearchProvider');
    }
    return context;
};
// Utility functions
function debounce(func, wait) {
    let timeout;
    return ((...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    });
}
function extractHighlights(fuseResult) {
    if (!fuseResult.matches)
        return [];
    return fuseResult.matches.map((match) => ({
        field: match.key,
        text: match.value,
        matched_indices: match.indices,
    }));
}
function generateSnippet(bookmark, query) {
    const content = bookmark.description || bookmark.content || '';
    if (!content)
        return '';
    const queryWords = query.toLowerCase().split(/\s+/);
    const words = content.split(/\s+/);
    // Find the first occurrence of any query word
    let startIndex = 0;
    for (let i = 0; i < words.length; i++) {
        if (queryWords.some(qw => words[i].toLowerCase().includes(qw))) {
            startIndex = Math.max(0, i - 10);
            break;
        }
    }
    // Extract snippet around the match
    const snippetWords = words.slice(startIndex, startIndex + 30);
    let snippet = snippetWords.join(' ');
    if (startIndex > 0)
        snippet = '...' + snippet;
    if (startIndex + 30 < words.length)
        snippet = snippet + '...';
    return snippet;
}
function applyFilters(results, filters) {
    let filtered = results;
    if (filters.tags && filters.tags.length > 0) {
        filtered = filtered.filter(result => filters.tags.some(tag => result.bookmark.tags.includes(tag)));
    }
    if (filters.date_from) {
        const fromDate = new Date(filters.date_from);
        filtered = filtered.filter(result => new Date(result.bookmark.created_at) >= fromDate);
    }
    if (filters.date_to) {
        const toDate = new Date(filters.date_to);
        filtered = filtered.filter(result => new Date(result.bookmark.created_at) <= toDate);
    }
    if (filters.is_thread !== undefined) {
        filtered = filtered.filter(result => result.bookmark.is_thread === filters.is_thread);
    }
    if (filters.has_content) {
        filtered = filtered.filter(result => result.bookmark.content && result.bookmark.content.length > 0);
    }
    if (filters.domains && filters.domains.length > 0) {
        filtered = filtered.filter(result => {
            try {
                const domain = new URL(result.bookmark.url).hostname;
                return filters.domains.includes(domain);
            }
            catch {
                return false;
            }
        });
    }
    return filtered;
}
function sortResults(results, sortBy, sortOrder) {
    const sorted = [...results];
    sorted.sort((a, b) => {
        let comparison = 0;
        switch (sortBy) {
            case 'relevance':
                comparison = b.score - a.score;
                break;
            case 'date':
                comparison = new Date(b.bookmark.created_at).getTime() - new Date(a.bookmark.created_at).getTime();
                break;
            case 'title':
                comparison = a.bookmark.title.localeCompare(b.bookmark.title);
                break;
            default:
                comparison = b.score - a.score;
        }
        return sortOrder === 'asc' ? comparison : -comparison;
    });
    return sorted;
}
function convertToCSV(data) {
    if (data.length === 0)
        return '';
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];
    for (const row of data) {
        const values = headers.map(header => {
            const value = row[header];
            return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
        });
        csvRows.push(values.join(','));
    }
    return csvRows.join('\n');
}
function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
