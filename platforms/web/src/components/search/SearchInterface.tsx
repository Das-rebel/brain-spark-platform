import React, { useState, useEffect, useRef } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
import { Input, Button, Badge, Dropdown } from '../ui';
import type { SearchFilters, SearchSortBy, SearchViewMode } from '../../types';
import SearchSuggestions from './SearchSuggestions';
import FilterPanel from './FilterPanel';

interface SearchInterfaceProps {
  className?: string;
  placeholder?: string;
  showAdvancedFilters?: boolean;
  autoFocus?: boolean;
  onSearchFocus?: () => void;
  onSearchBlur?: () => void;
}

const SearchInterface: React.FC<SearchInterfaceProps> = ({
  className,
  placeholder = "Search bookmarks, tags, and collections...",
  showAdvancedFilters = true,
  autoFocus = false,
  onSearchFocus,
  onSearchBlur,
}) => {
  const { state, search, setFilters, clearSearch, setViewMode } = useSearch();
  const [query, setQuery] = useState(state.query);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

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
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      search(query, state.filters);
      setShowSuggestions(false);
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      inputRef.current?.blur();
    }
  };

  const handleSuggestionSelect = (suggestion: string) => {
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

  const handleFilterChange = (newFilters: SearchFilters) => {
    setFilters(newFilters);
  };

  const handleSortChange = (sortBy: SearchSortBy) => {
    const newFilters = { ...state.filters, sort_by: sortBy };
    setFilters(newFilters);
  };

  const handleViewModeChange = (viewMode: SearchViewMode) => {
    setViewMode(viewMode);
  };

  const getActiveFilterCount = () => {
    const filters = state.filters;
    let count = 0;
    
    if (filters.tags?.length) count++;
    if (filters.collections?.length) count++;
    if (filters.domains?.length) count++;
    if (filters.content_type?.length) count++;
    if (filters.date_from || filters.date_to) count++;
    if (filters.is_thread !== undefined) count++;
    if (filters.has_content) count++;
    if (filters.favorite_only) count++;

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

  return (
    <div className={cn("w-full space-y-4", className)}>
      {/* Main Search Bar */}
      <div ref={searchContainerRef} className="relative">
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ink-500">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z"/>
            </svg>
          </div>
          
          <Input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={cn(
              "pl-12 pr-12 h-12 text-base",
              "bg-white border-2 border-sage-300 rounded-xl",
              "focus:border-sage-500 focus:ring-2 focus:ring-sage-500/20",
              "transition-all duration-200",
              isInputFocused && "shadow-floating",
              state.isSearching && "animate-pulse"
            )}
            disabled={state.isSearching}
          />

          {/* Clear Button */}
          {query && (
            <button
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-ink-400 hover:text-ink-600 transition-colors"
              aria-label="Clear search"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </button>
          )}

          {/* Loading Indicator */}
          {state.isSearching && (
            <div className="absolute right-10 top-1/2 transform -translate-y-1/2">
              <div className="animate-spin w-4 h-4 border-2 border-sage-500 border-t-transparent rounded-full"></div>
            </div>
          )}
        </div>

        {/* Search Suggestions */}
        {showSuggestions && (
          <SearchSuggestions
            query={query}
            onSelect={handleSuggestionSelect}
            className="absolute top-full left-0 right-0 z-50 mt-2"
          />
        )}
      </div>

      {/* Search Controls */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          {/* Advanced Filters Toggle */}
          {showAdvancedFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "relative",
                showFilters && "bg-sage-100 border-sage-400"
              )}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="mr-2">
                <path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z"/>
              </svg>
              Filters
              {activeFilterCount > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs bg-blush-500 text-white"
                >
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          )}

          {/* Keyboard Shortcut Hint */}
          <div className="hidden md:flex text-xs text-ink-500 bg-sage-100 px-2 py-1 rounded">
            <kbd className="font-mono">⌘K</kbd> to focus
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Sort Options */}
          <Dropdown
            options={sortOptions}
            value={state.filters.sort_by || 'relevance'}
            onChange={handleSortChange}
            placeholder="Sort by"
            className="min-w-[140px]"
          />

          {/* View Mode Toggle */}
          <div className="flex bg-sage-100 rounded-lg p-1">
            {viewModeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleViewModeChange(option.value as SearchViewMode)}
                className={cn(
                  "px-3 py-1.5 text-sm rounded-md transition-all duration-200",
                  "flex items-center gap-2",
                  state.viewMode === option.value
                    ? "bg-white text-ink-700 shadow-soft"
                    : "text-ink-500 hover:text-ink-700"
                )}
                title={option.label}
              >
                <span className="text-xs">{option.icon}</span>
                <span className="hidden sm:inline">{option.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Advanced Filter Panel */}
      {showFilters && (
        <FilterPanel
          filters={state.filters}
          onChange={handleFilterChange}
          onClose={() => setShowFilters(false)}
        />
      )}

      {/* Search Stats */}
      {(state.results.length > 0 || state.query) && (
        <div className="flex items-center justify-between text-sm text-ink-600 bg-sage-50 px-4 py-2 rounded-lg">
          <div className="flex items-center gap-4">
            <span>
              {state.totalResults > 0 
                ? `${state.totalResults.toLocaleString()} result${state.totalResults !== 1 ? 's' : ''}`
                : 'No results'
              }
              {state.query && ` for "${state.query}"`}
            </span>
            
            {state.searchPerformance && (
              <span className="text-ink-500">
                ({state.searchPerformance.query_time.toFixed(0)}ms)
              </span>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            {state.results.length > 0 && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {/* Export functionality */}}
                  className="text-xs"
                >
                  Export
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {/* Save search functionality */}}
                  className="text-xs"
                >
                  Save Search
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {state.filters.tags?.map(tag => (
            <Badge
              key={`tag-${tag}`}
              variant="secondary"
              className="bg-sage-100 text-sage-700 hover:bg-sage-200 cursor-pointer"
              onClick={() => {
                const newTags = state.filters.tags?.filter(t => t !== tag) || [];
                handleFilterChange({ ...state.filters, tags: newTags.length > 0 ? newTags : undefined });
              }}
            >
              #{tag}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="ml-1">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </Badge>
          ))}
          
          {state.filters.collections?.map(collectionId => (
            <Badge
              key={`collection-${collectionId}`}
              variant="secondary"
              className="bg-blush-100 text-blush-700 hover:bg-blush-200 cursor-pointer"
              onClick={() => {
                const newCollections = state.filters.collections?.filter(c => c !== collectionId) || [];
                handleFilterChange({ ...state.filters, collections: newCollections.length > 0 ? newCollections : undefined });
              }}
            >
              📁 Collection
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="ml-1">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </Badge>
          ))}

          {(state.filters.date_from || state.filters.date_to) && (
            <Badge
              variant="secondary"
              className="bg-gold-100 text-gold-700 hover:bg-gold-200 cursor-pointer"
              onClick={() => {
                handleFilterChange({ ...state.filters, date_from: undefined, date_to: undefined });
              }}
            >
              📅 Date Range
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="ml-1">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchInterface;