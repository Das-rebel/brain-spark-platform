import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { Input } from '../ui/Input/Input';
import { useAIFeatures } from '../ai/AIFeaturesProvider';
import { cn } from '../../lib/utils';
export const EnhancedSearchInterface = ({ className, onResultSelect, placeholder = "Search with AI-powered semantic understanding..." }) => {
    const { aiStatus } = useAIFeatures();
    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [results, setResults] = useState([]);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [searchMode, setSearchMode] = useState('semantic');
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [filters, setFilters] = useState({
        types: [],
        tags: [],
        dateRange: '',
        minRelevance: 0.5
    });
    const inputRef = useRef(null);
    const resultsRef = useRef(null);
    // Mock semantic search function
    const performSemanticSearch = async (searchQuery) => {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 800));
        const mockResults = [
            {
                id: '1',
                title: 'React Performance Optimization Guide',
                content: 'Learn how to optimize React applications for better performance including memoization, lazy loading, and bundle splitting.',
                type: 'bookmark',
                relevance: 0.95,
                tags: ['react', 'performance', 'optimization'],
                url: 'https://example.com/react-performance',
                createdAt: new Date(Date.now() - 86400000),
                matchedTerms: ['react', 'performance', 'optimization'],
                semanticScore: 0.92
            },
            {
                id: '2',
                title: 'JavaScript Async/Await Patterns',
                content: 'Comprehensive guide to modern asynchronous JavaScript patterns including error handling and best practices.',
                type: 'bookmark',
                relevance: 0.88,
                tags: ['javascript', 'async', 'patterns'],
                url: 'https://example.com/js-async',
                createdAt: new Date(Date.now() - 172800000),
                matchedTerms: ['javascript', 'async', 'patterns'],
                semanticScore: 0.85
            },
            {
                id: '3',
                title: 'Machine Learning Study Collection',
                content: 'Curated collection of machine learning resources, tutorials, and research papers.',
                type: 'collection',
                relevance: 0.82,
                tags: ['machine-learning', 'ai', 'research'],
                createdAt: new Date(Date.now() - 259200000),
                matchedTerms: ['machine learning', 'ai'],
                semanticScore: 0.78
            },
            {
                id: '4',
                title: 'TypeScript Advanced Types',
                content: 'Deep dive into advanced TypeScript features including conditional types, mapped types, and utility types.',
                type: 'bookmark',
                relevance: 0.79,
                tags: ['typescript', 'types', 'advanced'],
                url: 'https://example.com/ts-advanced',
                createdAt: new Date(Date.now() - 345600000),
                matchedTerms: ['typescript', 'advanced', 'types'],
                semanticScore: 0.75
            },
            {
                id: '5',
                title: 'Personal Development Notes',
                content: 'Notes on productivity, learning strategies, and personal growth techniques.',
                type: 'note',
                relevance: 0.71,
                tags: ['productivity', 'learning', 'personal-growth'],
                createdAt: new Date(Date.now() - 432000000),
                matchedTerms: ['productivity', 'learning'],
                semanticScore: 0.68
            }
        ];
        // Filter results based on search mode
        let filteredResults = mockResults;
        if (searchMode === 'exact') {
            filteredResults = mockResults.filter(result => result.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                result.content.toLowerCase().includes(searchQuery.toLowerCase()));
        }
        else if (searchMode === 'fuzzy') {
            const queryWords = searchQuery.toLowerCase().split(' ');
            filteredResults = mockResults.filter(result => {
                const titleWords = result.title.toLowerCase().split(' ');
                const contentWords = result.content.toLowerCase().split(' ');
                return queryWords.some(word => titleWords.some(titleWord => titleWord.includes(word)) ||
                    contentWords.some(contentWord => contentWord.includes(word)));
            });
        }
        // Apply filters
        if (filters.types.length > 0) {
            filteredResults = filteredResults.filter(result => filters.types.includes(result.type));
        }
        if (filters.tags.length > 0) {
            filteredResults = filteredResults.filter(result => filters.tags.some(tag => result.tags.includes(tag)));
        }
        filteredResults = filteredResults.filter(result => result.relevance >= filters.minRelevance);
        return filteredResults.sort((a, b) => b.relevance - a.relevance);
    };
    // Handle search
    const handleSearch = async (searchQuery) => {
        if (!searchQuery.trim()) {
            setResults([]);
            return;
        }
        setIsSearching(true);
        setSelectedIndex(-1);
        try {
            const searchResults = await performSemanticSearch(searchQuery);
            setResults(searchResults);
        }
        catch (error) {
            console.error('Search failed:', error);
            setResults([]);
        }
        finally {
            setIsSearching(false);
        }
    };
    // Debounced search
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (query.trim()) {
                handleSearch(query);
            }
            else {
                setResults([]);
            }
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [query, searchMode, filters]);
    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (results.length === 0)
                return;
            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    setSelectedIndex(prev => prev < results.length - 1 ? prev + 1 : 0);
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setSelectedIndex(prev => prev > 0 ? prev - 1 : results.length - 1);
                    break;
                case 'Enter':
                    if (selectedIndex >= 0) {
                        e.preventDefault();
                        handleResultSelect(results[selectedIndex]);
                    }
                    break;
                case 'Escape':
                    setQuery('');
                    setResults([]);
                    inputRef.current?.blur();
                    break;
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [results, selectedIndex]);
    const handleResultSelect = (result) => {
        onResultSelect?.(result);
        setQuery(result.title);
        setResults([]);
        inputRef.current?.blur();
    };
    const getTypeIcon = (type) => {
        switch (type) {
            case 'bookmark': return '🔖';
            case 'collection': return '📁';
            case 'note': return '📝';
            case 'tag': return '🏷️';
            default: return '📄';
        }
    };
    const getRelevanceColor = (relevance) => {
        if (relevance >= 0.9)
            return 'text-green-600';
        if (relevance >= 0.7)
            return 'text-yellow-600';
        return 'text-red-600';
    };
    const highlightMatchedTerms = (text, matchedTerms) => {
        if (!matchedTerms.length)
            return text;
        const regex = new RegExp(`(${matchedTerms.join('|')})`, 'gi');
        const parts = text.split(regex);
        return parts.map((part, index) => {
            const isMatch = matchedTerms.some(term => part.toLowerCase().includes(term.toLowerCase()));
            return isMatch ? (_jsx("mark", { className: "bg-yellow-200 text-yellow-900 px-1 rounded", children: part }, index)) : part;
        });
    };
    const searchModeOptions = [
        { value: 'semantic', label: 'Semantic', description: 'AI understands meaning and context', icon: '🧠' },
        { value: 'exact', label: 'Exact Match', description: 'Precise word matching', icon: '🎯' },
        { value: 'fuzzy', label: 'Fuzzy', description: 'Approximate matching', icon: '🔍' }
    ];
    return (_jsxs("div", { className: cn("w-full space-y-6", className), children: [_jsxs("div", { className: "relative", children: [_jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 opacity-10 blur-3xl" }), _jsx(Card, { className: "relative border-0 shadow-2xl bg-white/80 backdrop-blur-sm", children: _jsxs(CardHeader, { className: "text-center pb-2", children: [_jsxs("div", { className: "flex items-center justify-center space-x-4 mb-4", children: [_jsx("div", { className: "w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg", children: "\uD83D\uDD0D" }), _jsxs("div", { children: [_jsx(CardTitle, { className: "text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent", children: "AI-Powered Search" }), _jsx("p", { className: "text-gray-600 mt-1 text-lg", children: "Semantic search with intelligent understanding and autocomplete" })] })] }), _jsxs("div", { className: "flex items-center justify-center space-x-2", children: [_jsx("div", { className: cn("w-3 h-3 rounded-full animate-pulse", aiStatus === 'online' && "bg-green-500", aiStatus === 'processing' && "bg-blue-500", aiStatus === 'offline' && "bg-red-500") }), _jsxs("span", { className: "text-sm text-gray-600 font-medium", children: ["AI Status: ", aiStatus === 'online' ? 'Online' : aiStatus === 'processing' ? 'Processing...' : 'Offline'] })] })] }) })] }), _jsx(Card, { children: _jsx(CardContent, { className: "p-6", children: _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "relative", children: [_jsx("div", { className: "absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400", children: _jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" }) }) }), _jsx(Input, { ref: inputRef, type: "text", value: query, onChange: (e) => setQuery(e.target.value), placeholder: placeholder, className: "pl-10 pr-10 py-3 text-lg border-2 focus:border-blue-500" }), query && (_jsx("button", { onClick: () => setQuery(''), className: "absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600", children: "\u2715" }))] }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [searchModeOptions.map((mode) => (_jsxs(Button, { onClick: () => setSearchMode(mode.value), variant: searchMode === mode.value ? "default" : "outline", size: "sm", className: "flex items-center space-x-2", children: [_jsx("span", { children: mode.icon }), _jsx("span", { children: mode.label })] }, mode.value))), _jsxs(Button, { onClick: () => setShowAdvanced(!showAdvanced), variant: "outline", size: "sm", className: "flex items-center space-x-2", children: [_jsx("span", { children: "\u2699\uFE0F" }), _jsx("span", { children: "Advanced" })] })] }), showAdvanced && (_jsx(Card, { className: "border-gray-200", children: _jsx(CardContent, { className: "p-4 space-y-4", children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Content Types" }), _jsx("div", { className: "flex flex-wrap gap-2", children: ['bookmark', 'collection', 'note', 'tag'].map(type => (_jsx(Button, { size: "sm", variant: filters.types.includes(type) ? "default" : "outline", onClick: () => setFilters(prev => ({
                                                                ...prev,
                                                                types: prev.types.includes(type)
                                                                    ? prev.types.filter(t => t !== type)
                                                                    : [...prev.types, type]
                                                            })), children: type }, type))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Min Relevance" }), _jsx("input", { type: "range", min: "0", max: "1", step: "0.1", value: filters.minRelevance, onChange: (e) => setFilters(prev => ({
                                                            ...prev,
                                                            minRelevance: parseFloat(e.target.value)
                                                        })), className: "w-full" }), _jsxs("div", { className: "text-xs text-gray-500 mt-1", children: [Math.round(filters.minRelevance * 100), "% minimum"] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Date Range" }), _jsxs("select", { value: filters.dateRange, onChange: (e) => setFilters(prev => ({
                                                            ...prev,
                                                            dateRange: e.target.value
                                                        })), className: "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm", children: [_jsx("option", { value: "", children: "All time" }), _jsx("option", { value: "today", children: "Today" }), _jsx("option", { value: "week", children: "This week" }), _jsx("option", { value: "month", children: "This month" }), _jsx("option", { value: "year", children: "This year" })] })] })] }) }) })), isSearching && (_jsxs("div", { className: "flex items-center space-x-2 text-blue-600", children: [_jsx("div", { className: "w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" }), _jsx("span", { className: "text-sm", children: "Searching with AI..." })] }))] }) }) }), results.length > 0 && (_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { className: "flex items-center justify-between", children: [_jsxs("span", { children: ["Search Results (", results.length, ")"] }), _jsxs("div", { className: "flex items-center space-x-2 text-sm text-gray-600", children: [_jsxs("span", { children: ["Mode: ", searchModeOptions.find(m => m.value === searchMode)?.label] }), _jsx(Badge, { variant: "secondary", className: "text-xs", children: "AI Enhanced" })] })] }) }), _jsx(CardContent, { children: _jsx("div", { ref: resultsRef, className: "space-y-3 max-h-96 overflow-y-auto", children: results.map((result, index) => (_jsx("div", { onClick: () => handleResultSelect(result), className: cn("p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md", selectedIndex === index && "ring-2 ring-blue-500 ring-opacity-50 bg-blue-50", "hover:bg-gray-50"), children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex items-start space-x-3 flex-1", children: [_jsx("div", { className: "text-2xl mt-1", children: getTypeIcon(result.type) }), _jsxs("div", { className: "flex-1", children: [_jsxs("div", { className: "flex items-center space-x-2 mb-2", children: [_jsx("h3", { className: "font-semibold text-gray-900", children: highlightMatchedTerms(result.title, result.matchedTerms) }), _jsx(Badge, { variant: "outline", className: "text-xs capitalize", children: result.type }), _jsxs(Badge, { variant: "secondary", className: cn("text-xs", getRelevanceColor(result.relevance)), children: [Math.round(result.relevance * 100), "% relevant"] })] }), _jsx("p", { className: "text-sm text-gray-600 mb-3 line-clamp-2", children: highlightMatchedTerms(result.content, result.matchedTerms) }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("div", { className: "flex flex-wrap gap-1", children: result.tags.slice(0, 3).map(tag => (_jsxs(Badge, { variant: "outline", className: "text-xs", children: ["#", tag] }, tag))) }), _jsx("div", { className: "text-xs text-gray-500", children: result.createdAt.toLocaleDateString() })] }), result.url && (_jsx("div", { className: "mt-2 text-xs text-blue-600 truncate", children: result.url }))] })] }), _jsxs("div", { className: "text-right ml-4", children: [_jsx("div", { className: "text-xs text-gray-500 mb-1", children: "Semantic Score" }), _jsxs("div", { className: cn("font-medium", getRelevanceColor(result.semanticScore)), children: [Math.round(result.semanticScore * 100), "%"] })] })] }) }, result.id))) }) })] })), query && !isSearching && results.length === 0 && (_jsx(Card, { className: "text-center py-12", children: _jsxs(CardContent, { children: [_jsx("div", { className: "text-6xl mb-4", children: "\uD83D\uDD0D" }), _jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: "No Results Found" }), _jsx("p", { className: "text-gray-600 mb-6", children: "Try adjusting your search query or using different search modes." }), _jsxs("div", { className: "flex flex-wrap justify-center gap-3", children: [_jsx(Button, { onClick: () => setSearchMode('semantic'), variant: "outline", disabled: searchMode === 'semantic', children: "Try Semantic Search" }), _jsx(Button, { onClick: () => setShowAdvanced(true), variant: "outline", children: "Advanced Filters" })] })] }) })), _jsx(Card, { className: "border-blue-200 bg-blue-50", children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-start space-x-3", children: [_jsx("div", { className: "w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm", children: "\uD83D\uDCA1" }), _jsxs("div", { children: [_jsx("div", { className: "font-medium text-blue-800 mb-2", children: "Search Tips" }), _jsxs("div", { className: "text-sm text-blue-700 space-y-1", children: [_jsx("p", { children: "\u2022 Use natural language queries like \"React performance tips\" or \"machine learning resources\"" }), _jsx("p", { children: "\u2022 Try different search modes: Semantic (AI understanding), Exact Match, or Fuzzy search" }), _jsx("p", { children: "\u2022 Use advanced filters to narrow down results by content type, tags, or relevance" }), _jsx("p", { children: "\u2022 AI-powered search understands context and provides semantic matching" })] })] })] }) }) })] }));
};
export default EnhancedSearchInterface;
