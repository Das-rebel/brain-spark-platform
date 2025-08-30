import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { Input } from '../ui/Input/Input';
import { Textarea } from '../ui/Textarea';
import { useAIFeatures } from '../ai/AIFeaturesProvider';
import { cn } from '../../lib/utils';

export interface SearchResult {
  id: string;
  title: string;
  content: string;
  type: 'bookmark' | 'collection' | 'note' | 'tag';
  relevance: number;
  tags: string[];
  url?: string;
  createdAt: Date;
  matchedTerms: string[];
  semanticScore: number;
}

interface EnhancedSearchInterfaceProps {
  className?: string;
  onResultSelect?: (result: SearchResult) => void;
  placeholder?: string;
}

export const EnhancedSearchInterface: React.FC<EnhancedSearchInterfaceProps> = ({
  className,
  onResultSelect,
  placeholder = "Search with AI-powered semantic understanding..."
}) => {
  const { aiStatus } = useAIFeatures();
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [searchMode, setSearchMode] = useState<'semantic' | 'exact' | 'fuzzy'>('semantic');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [filters, setFilters] = useState({
    types: [] as string[],
    tags: [] as string[],
    dateRange: '',
    minRelevance: 0.5
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Mock semantic search function
  const performSemanticSearch = async (searchQuery: string): Promise<SearchResult[]> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    const mockResults: SearchResult[] = [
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
      filteredResults = mockResults.filter(result =>
        result.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        result.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    } else if (searchMode === 'fuzzy') {
      const queryWords = searchQuery.toLowerCase().split(' ');
      filteredResults = mockResults.filter(result => {
        const titleWords = result.title.toLowerCase().split(' ');
        const contentWords = result.content.toLowerCase().split(' ');
        return queryWords.some(word =>
          titleWords.some(titleWord => titleWord.includes(word)) ||
          contentWords.some(contentWord => contentWord.includes(word))
        );
      });
    }

    // Apply filters
    if (filters.types.length > 0) {
      filteredResults = filteredResults.filter(result => filters.types.includes(result.type));
    }

    if (filters.tags.length > 0) {
      filteredResults = filteredResults.filter(result =>
        filters.tags.some(tag => result.tags.includes(tag))
      );
    }

    filteredResults = filteredResults.filter(result => result.relevance >= filters.minRelevance);

    return filteredResults.sort((a, b) => b.relevance - a.relevance);
  };

  // Handle search
  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    setSelectedIndex(-1);

    try {
      const searchResults = await performSemanticSearch(searchQuery);
      setResults(searchResults);
    } catch (error) {
      console.error('Search failed:', error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        handleSearch(query);
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, searchMode, filters]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (results.length === 0) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev =>
            prev < results.length - 1 ? prev + 1 : 0
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev =>
            prev > 0 ? prev - 1 : results.length - 1
          );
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

  const handleResultSelect = (result: SearchResult) => {
    onResultSelect?.(result);
    setQuery(result.title);
    setResults([]);
    inputRef.current?.blur();
  };

  const getTypeIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'bookmark': return '🔖';
      case 'collection': return '📁';
      case 'note': return '📝';
      case 'tag': return '🏷️';
      default: return '📄';
    }
  };

  const getRelevanceColor = (relevance: number) => {
    if (relevance >= 0.9) return 'text-green-600';
    if (relevance >= 0.7) return 'text-yellow-600';
    return 'text-red-600';
  };

  const highlightMatchedTerms = (text: string, matchedTerms: string[]) => {
    if (!matchedTerms.length) return text;

    const regex = new RegExp(`(${matchedTerms.join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) => {
      const isMatch = matchedTerms.some(term =>
        part.toLowerCase().includes(term.toLowerCase())
      );
      return isMatch ? (
        <mark key={index} className="bg-yellow-200 text-yellow-900 px-1 rounded">
          {part}
        </mark>
      ) : part;
    });
  };

  const searchModeOptions = [
    { value: 'semantic', label: 'Semantic', description: 'AI understands meaning and context', icon: '🧠' },
    { value: 'exact', label: 'Exact Match', description: 'Precise word matching', icon: '🎯' },
    { value: 'fuzzy', label: 'Fuzzy', description: 'Approximate matching', icon: '🔍' }
  ];

  return (
    <div className={cn("w-full space-y-6", className)}>
      {/* Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 opacity-10 blur-3xl"></div>
        <Card className="relative border-0 shadow-2xl bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg">
                🔍
              </div>
              <div>
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  AI-Powered Search
                </CardTitle>
                <p className="text-gray-600 mt-1 text-lg">
                  Semantic search with intelligent understanding and autocomplete
                </p>
              </div>
            </div>

            {/* AI Status */}
            <div className="flex items-center justify-center space-x-2">
              <div className={cn(
                "w-3 h-3 rounded-full animate-pulse",
                aiStatus === 'online' && "bg-green-500",
                aiStatus === 'processing' && "bg-blue-500",
                aiStatus === 'offline' && "bg-red-500"
              )}></div>
              <span className="text-sm text-gray-600 font-medium">
                AI Status: {aiStatus === 'online' ? 'Online' : aiStatus === 'processing' ? 'Processing...' : 'Offline'}
              </span>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Main Search Interface */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Search Input */}
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <Input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                className="pl-10 pr-10 py-3 text-lg border-2 focus:border-blue-500"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Search Mode Selector */}
            <div className="flex flex-wrap gap-2">
              {searchModeOptions.map((mode) => (
                <Button
                  key={mode.value}
                  onClick={() => setSearchMode(mode.value as any)}
                  variant={searchMode === mode.value ? "default" : "outline"}
                  size="sm"
                  className="flex items-center space-x-2"
                >
                  <span>{mode.icon}</span>
                  <span>{mode.label}</span>
                </Button>
              ))}
              <Button
                onClick={() => setShowAdvanced(!showAdvanced)}
                variant="outline"
                size="sm"
                className="flex items-center space-x-2"
              >
                <span>⚙️</span>
                <span>Advanced</span>
              </Button>
            </div>

            {/* Advanced Filters */}
            {showAdvanced && (
              <Card className="border-gray-200">
                <CardContent className="p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Content Types
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {['bookmark', 'collection', 'note', 'tag'].map(type => (
                          <Button
                            key={type}
                            size="sm"
                            variant={filters.types.includes(type) ? "default" : "outline"}
                            onClick={() => setFilters(prev => ({
                              ...prev,
                              types: prev.types.includes(type)
                                ? prev.types.filter(t => t !== type)
                                : [...prev.types, type]
                            }))}
                          >
                            {type}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Min Relevance
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={filters.minRelevance}
                        onChange={(e) => setFilters(prev => ({
                          ...prev,
                          minRelevance: parseFloat(e.target.value)
                        }))}
                        className="w-full"
                      />
                      <div className="text-xs text-gray-500 mt-1">
                        {Math.round(filters.minRelevance * 100)}% minimum
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date Range
                      </label>
                      <select
                        value={filters.dateRange}
                        onChange={(e) => setFilters(prev => ({
                          ...prev,
                          dateRange: e.target.value
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      >
                        <option value="">All time</option>
                        <option value="today">Today</option>
                        <option value="week">This week</option>
                        <option value="month">This month</option>
                        <option value="year">This year</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Search Status */}
            {isSearching && (
              <div className="flex items-center space-x-2 text-blue-600">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm">Searching with AI...</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Search Results ({results.length})</span>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span>Mode: {searchModeOptions.find(m => m.value === searchMode)?.label}</span>
                <Badge variant="secondary" className="text-xs">
                  AI Enhanced
                </Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div ref={resultsRef} className="space-y-3 max-h-96 overflow-y-auto">
              {results.map((result, index) => (
                <div
                  key={result.id}
                  onClick={() => handleResultSelect(result)}
                  className={cn(
                    "p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md",
                    selectedIndex === index && "ring-2 ring-blue-500 ring-opacity-50 bg-blue-50",
                    "hover:bg-gray-50"
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <div className="text-2xl mt-1">{getTypeIcon(result.type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-gray-900">
                            {highlightMatchedTerms(result.title, result.matchedTerms)}
                          </h3>
                          <Badge variant="outline" className="text-xs capitalize">
                            {result.type}
                          </Badge>
                          <Badge
                            variant="secondary"
                            className={cn("text-xs", getRelevanceColor(result.relevance))}
                          >
                            {Math.round(result.relevance * 100)}% relevant
                          </Badge>
                        </div>

                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {highlightMatchedTerms(result.content, result.matchedTerms)}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex flex-wrap gap-1">
                            {result.tags.slice(0, 3).map(tag => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>

                          <div className="text-xs text-gray-500">
                            {result.createdAt.toLocaleDateString()}
                          </div>
                        </div>

                        {result.url && (
                          <div className="mt-2 text-xs text-blue-600 truncate">
                            {result.url}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-right ml-4">
                      <div className="text-xs text-gray-500 mb-1">Semantic Score</div>
                      <div className={cn("font-medium", getRelevanceColor(result.semanticScore))}>
                        {Math.round(result.semanticScore * 100)}%
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {query && !isSearching && results.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Results Found
            </h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your search query or using different search modes.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                onClick={() => setSearchMode('semantic')}
                variant="outline"
                disabled={searchMode === 'semantic'}
              >
                Try Semantic Search
              </Button>
              <Button
                onClick={() => setShowAdvanced(true)}
                variant="outline"
              >
                Advanced Filters
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search Tips */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm">
              💡
            </div>
            <div>
              <div className="font-medium text-blue-800 mb-2">Search Tips</div>
              <div className="text-sm text-blue-700 space-y-1">
                <p>• Use natural language queries like "React performance tips" or "machine learning resources"</p>
                <p>• Try different search modes: Semantic (AI understanding), Exact Match, or Fuzzy search</p>
                <p>• Use advanced filters to narrow down results by content type, tags, or relevance</p>
                <p>• AI-powered search understands context and provides semantic matching</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedSearchInterface;
