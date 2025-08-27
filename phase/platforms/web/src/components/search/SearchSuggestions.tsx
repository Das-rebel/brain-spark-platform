import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
import type { SearchSuggestion } from '../../types';

interface SearchSuggestionsProps {
  query: string;
  onSelect: (suggestion: string) => void;
  className?: string;
  maxSuggestions?: number;
}

const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  query,
  onSelect,
  className,
  maxSuggestions = 8,
}) => {
  const { getSuggestions, state } = useSearch();
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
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
      } catch (error) {
        console.error('Failed to fetch suggestions:', error);
        setSuggestions([]);
      } finally {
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
    const handleKeyDown = (e: KeyboardEvent) => {
      if (suggestions.length === 0) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => 
            prev < suggestions.length - 1 ? prev + 1 : prev
          );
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

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    onSelect(suggestion.text);
  };

  const getSuggestionIcon = (type: SearchSuggestion['type']) => {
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

  const getSuggestionTypeLabel = (type: SearchSuggestion['type']) => {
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
  }, {} as Record<string, SearchSuggestion[]>);

  // Define the order of suggestion groups
  const groupOrder: SearchSuggestion['type'][] = [
    'recent',
    'popular',
    'tag',
    'collection',
    'domain',
    'autocomplete'
  ];

  return (
    <div 
      className={cn(
        "bg-white border border-sage-300 rounded-lg shadow-floating",
        "max-h-96 overflow-y-auto",
        "py-2",
        className
      )}
    >
      {isLoading ? (
        <div className="px-4 py-3 text-center text-ink-500">
          <div className="inline-flex items-center gap-2">
            <div className="animate-spin w-4 h-4 border-2 border-sage-500 border-t-transparent rounded-full"></div>
            Loading suggestions...
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          {groupOrder.map(groupType => {
            const groupSuggestions = groupedSuggestions[groupType];
            if (!groupSuggestions || groupSuggestions.length === 0) return null;

            return (
              <div key={groupType}>
                {/* Group Header */}
                <div className="px-4 py-1 text-xs font-medium text-ink-500 uppercase tracking-wide bg-sage-50">
                  <div className="flex items-center gap-2">
                    <span>{getSuggestionIcon(groupType)}</span>
                    <span>{getSuggestionTypeLabel(groupType)}s</span>
                  </div>
                </div>

                {/* Group Items */}
                {groupSuggestions.map((suggestion, index) => {
                  const globalIndex = suggestions.findIndex(s => s.id === suggestion.id);
                  const isSelected = globalIndex === selectedIndex;

                  return (
                    <button
                      key={suggestion.id}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-2 text-left",
                        "hover:bg-sage-50 transition-colors duration-150",
                        "focus:outline-none focus:bg-sage-50",
                        isSelected && "bg-sage-100"
                      )}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                    >
                      {/* Icon */}
                      <div className="flex-shrink-0 w-6 text-center">
                        {suggestion.icon || getSuggestionIcon(suggestion.type)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-ink-700 truncate">
                            {highlightQuery(suggestion.text, query)}
                          </span>
                          
                          {suggestion.count && (
                            <span className="text-xs text-ink-400 ml-2">
                              {suggestion.count}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Keyboard hint */}
                      {isSelected && (
                        <div className="flex-shrink-0 text-xs text-ink-400">
                          <kbd className="px-1.5 py-0.5 bg-sage-200 rounded text-xs">Enter</kbd>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}

          {/* No suggestions message */}
          {Object.keys(groupedSuggestions).length === 0 && (
            <div className="px-4 py-6 text-center text-ink-500">
              <div className="mb-2">🔍</div>
              <div className="text-sm">No suggestions found</div>
              <div className="text-xs text-ink-400 mt-1">
                Try a different search term
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer with tips */}
      {suggestions.length > 0 && (
        <div className="border-t border-sage-200 mt-2 pt-2 px-4 py-2">
          <div className="flex items-center justify-between text-xs text-ink-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-sage-100 rounded">↑↓</kbd>
                navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-sage-100 rounded">Enter</kbd>
                select
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-sage-100 rounded">Esc</kbd>
                close
              </span>
            </div>
            
            <div className="text-ink-300">
              {suggestions.length} suggestion{suggestions.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to highlight matching text
const highlightQuery = (text: string, query: string): React.ReactNode => {
  if (!query.trim()) return text;

  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, index) => 
    regex.test(part) ? (
      <mark
        key={index}
        className="bg-yellow-200 text-ink-800 px-0.5 rounded"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
};

export default SearchSuggestions;