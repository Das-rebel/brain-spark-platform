import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { cn } from '../../lib/utils';

interface SearchFilter {
  id: string;
  label: string;
  type: 'text' | 'select' | 'multiselect' | 'date' | 'range';
  options?: string[];
  value: any;
  placeholder?: string;
}

interface SavedSearch {
  id: string;
  name: string;
  filters: SearchFilter[];
  createdAt: string;
  lastUsed?: string;
}

interface AdvancedSearchPanelProps {
  onSearch: (filters: SearchFilter[]) => void;
  onResults: (results: any[]) => void;
  className?: string;
}

export const AdvancedSearchPanel: React.FC<AdvancedSearchPanelProps> = ({
  onSearch,
  onResults,
  className
}) => {
  const [filters, setFilters] = useState<SearchFilter[]>([
    {
      id: 'search-text',
      label: 'Search Text',
      type: 'text',
      value: '',
      placeholder: 'Search bookmarks, titles, descriptions...'
    },
    {
      id: 'platform',
      label: 'Platform',
      type: 'multiselect',
      value: [],
      options: ['GitHub', 'Medium', 'YouTube', 'Twitter', 'Reddit', 'LinkedIn', 'Stack Overflow']
    },
    {
      id: 'tags',
      label: 'Tags',
      type: 'multiselect',
      value: [],
      options: ['javascript', 'react', 'ai', 'web-development', 'tutorial', 'article', 'video']
    },
    {
      id: 'collection',
      label: 'Collection',
      type: 'select',
      value: '',
      options: ['All Collections', 'Web Development', 'AI/ML', 'Design', 'Tutorials', 'Articles']
    },
    {
      id: 'date-range',
      label: 'Date Range',
      type: 'range',
      value: { start: '', end: '' }
    },
    {
      id: 'content-type',
      label: 'Content Type',
      type: 'multiselect',
      value: [],
      options: ['Article', 'Video', 'Tutorial', 'Documentation', 'Code Repository', 'Tool']
    }
  ]);

  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Mock search results for demonstration
  const mockResults = useMemo(() => [
    {
      id: '1',
      title: 'React Hooks Best Practices',
      url: 'https://example.com/react-hooks',
      description: 'Learn the best practices for using React hooks effectively',
      platform: 'Medium',
      tags: ['react', 'javascript', 'hooks'],
      collection: 'Web Development',
      contentType: 'Article',
      createdAt: '2024-01-15'
    },
    {
      id: '2',
      title: 'AI-Powered Web Development',
      url: 'https://example.com/ai-web-dev',
      description: 'Building intelligent web applications with AI',
      platform: 'GitHub',
      tags: ['ai', 'web-development', 'javascript'],
      collection: 'AI/ML',
      contentType: 'Code Repository',
      createdAt: '2024-01-10'
    }
  ], []);

  useEffect(() => {
    // Load saved searches from localStorage
    const saved = localStorage.getItem('saved-searches');
    if (saved) {
      setSavedSearches(JSON.parse(saved));
    }

    // Load search history
    const history = localStorage.getItem('search-history');
    if (history) {
      setSearchHistory(JSON.parse(history));
    }
  }, []);

  const updateFilter = (filterId: string, value: any) => {
    setFilters(prev => prev.map(filter => 
      filter.id === filterId ? { ...filter, value } : filter
    ));
  };

  const executeSearch = async () => {
    setIsSearching(true);
    
    // Add to search history
    const searchText = filters.find(f => f.id === 'search-text')?.value || '';
    if (searchText) {
      const newHistory = [searchText, ...searchHistory.filter(h => h !== searchText)].slice(0, 10);
      setSearchHistory(newHistory);
      localStorage.setItem('search-history', JSON.stringify(newHistory));
    }

    try {
      // Simulate search delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Filter mock results based on current filters
      const filteredResults = mockResults.filter(result => {
        const searchTextFilter = filters.find(f => f.id === 'search-text');
        const platformFilter = filters.find(f => f.id === 'platform');
        const tagsFilter = filters.find(f => f.id === 'tags');
        const collectionFilter = filters.find(f => f.id === 'collection');
        const contentTypeFilter = filters.find(f => f.id === 'content-type');

        // Text search
        if (searchTextFilter?.value) {
          const searchText = searchTextFilter.value.toLowerCase();
          if (!result.title.toLowerCase().includes(searchText) && 
              !result.description.toLowerCase().includes(searchText)) {
            return false;
          }
        }

        // Platform filter
        if (platformFilter?.value?.length > 0) {
          if (!platformFilter.value.includes(result.platform)) {
            return false;
          }
        }

        // Tags filter
        if (tagsFilter?.value?.length > 0) {
          if (!tagsFilter.value.some((tag: string) => result.tags.includes(tag))) {
            return false;
          }
        }

        // Collection filter
        if (collectionFilter?.value && collectionFilter.value !== 'All Collections') {
          if (result.collection !== collectionFilter.value) {
            return false;
          }
        }

        // Content type filter
        if (contentTypeFilter?.value?.length > 0) {
          if (!contentTypeFilter.value.includes(result.contentType)) {
            return false;
          }
        }

        return true;
      });

      onResults(filteredResults);
      onSearch(filters);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const saveSearch = () => {
    const searchName = prompt('Enter a name for this search:');
    if (searchName) {
      const newSavedSearch: SavedSearch = {
        id: Date.now().toString(),
        name: searchName,
        filters: filters.map(f => ({ ...f })),
        createdAt: new Date().toISOString()
      };
      
      const updatedSearches = [...savedSearches, newSavedSearch];
      setSavedSearches(updatedSearches);
      localStorage.setItem('saved-searches', JSON.stringify(updatedSearches));
    }
  };

  const loadSavedSearch = (savedSearch: SavedSearch) => {
    setFilters(savedSearch.filters.map(f => ({ ...f })));
    
    // Update last used
    const updatedSearches = savedSearches.map(search => 
      search.id === savedSearch.id 
        ? { ...search, lastUsed: new Date().toISOString() }
        : search
    );
    setSavedSearches(updatedSearches);
    localStorage.setItem('saved-searches', JSON.stringify(updatedSearches));
  };

  const deleteSavedSearch = (searchId: string) => {
    const updatedSearches = savedSearches.filter(search => search.id !== searchId);
    setSavedSearches(updatedSearches);
    localStorage.setItem('saved-searches', JSON.stringify(updatedSearches));
  };

  const clearFilters = () => {
    setFilters(prev => prev.map(filter => ({
      ...filter,
      value: filter.type === 'multiselect' ? [] : filter.type === 'range' ? { start: '', end: '' } : ''
    })));
  };

  const renderFilterInput = (filter: SearchFilter) => {
    switch (filter.type) {
      case 'text':
        return (
          <input
            type="text"
            value={filter.value}
            onChange={(e) => updateFilter(filter.id, e.target.value)}
            placeholder={filter.placeholder}
            className="w-full px-3 py-2 border border-white/20 bg-white/10 backdrop-blur-sm rounded-md text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        );
      
      case 'select':
        return (
          <select
            value={filter.value}
            onChange={(e) => updateFilter(filter.id, e.target.value)}
            className="w-full px-3 py-2 border border-white/20 bg-white/10 backdrop-blur-sm rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {filter.options?.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
      
      case 'multiselect':
        return (
          <div className="space-y-2">
            {filter.options?.map(option => (
              <label key={option} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={filter.value.includes(option)}
                  onChange={(e) => {
                    const newValue = e.target.checked
                      ? [...filter.value, option]
                      : filter.value.filter((v: string) => v !== option);
                    updateFilter(filter.id, newValue);
                  }}
                  className="rounded border-white/20 bg-white/10 backdrop-blur-sm"
                />
                <span className="text-sm text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        );
      
      case 'range':
        return (
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={filter.value.start}
              onChange={(e) => updateFilter(filter.id, { ...filter.value, start: e.target.value })}
              className="px-3 py-2 border border-white/20 bg-white/10 backdrop-blur-sm rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="date"
              value={filter.value.end}
              onChange={(e) => updateFilter(filter.id, { ...filter.value, end: e.target.value })}
              className="px-3 py-2 border border-white/20 bg-white/10 backdrop-blur-sm rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search Header */}
      <Card className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span>🔍</span>
              <span>Advanced Search & Filters</span>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-gray-500 hover:text-gray-700"
              >
                {isExpanded ? '▼' : '▶'}
              </Button>
              <Button
                onClick={saveSearch}
                size="sm"
                className="bg-green-500 hover:bg-green-600 text-white"
              >
                💾 Save Search
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        
        {isExpanded && (
          <CardContent>
            <div className="space-y-6">
              {/* Filters Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filters.map((filter) => (
                  <div key={filter.id} className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      {filter.label}
                    </label>
                    {renderFilterInput(filter)}
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-white/20">
                <div className="flex items-center space-x-3">
                  <Button
                    onClick={executeSearch}
                    disabled={isSearching}
                    className="bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    {isSearching ? '🔍 Searching...' : '🔍 Search'}
                  </Button>
                  <Button
                    onClick={clearFilters}
                    variant="ghost"
                    className="text-gray-500 hover:text-gray-700"
                  >
                    🗑️ Clear Filters
                  </Button>
                </div>
                
                <div className="text-sm text-gray-500">
                  {filters.filter(f => f.value && (Array.isArray(f.value) ? f.value.length > 0 : true)).length} filters active
                </div>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Saved Searches */}
      {savedSearches.length > 0 && (
        <Card className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>💾</span>
              <span>Saved Searches</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {savedSearches.map((search) => (
                <div key={search.id} className="flex items-center justify-between p-3 bg-white/10 rounded-lg border border-white/20">
                  <div className="space-y-1">
                    <div className="font-medium text-gray-800">{search.name}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(search.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => loadSavedSearch(search)}
                      size="sm"
                      className="bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      Load
                    </Button>
                    <Button
                      onClick={() => deleteSavedSearch(search.id)}
                      size="sm"
                      variant="ghost"
                      className="text-red-500 hover:text-red-700"
                    >
                      🗑️
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search History */}
      {searchHistory.length > 0 && (
        <Card className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>🕒</span>
              <span>Recent Searches</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {searchHistory.map((term, index) => (
                <Badge
                  key={index}
                  className="bg-gray-100 text-gray-700 cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={() => updateFilter('search-text', term)}
                >
                  {term}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdvancedSearchPanel;
