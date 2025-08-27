import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
import { Button, Badge, Card, CardContent, CardHeader, CardTitle, Modal, Input } from '../ui';
import type { SearchQuery, SavedSearch } from '../../types';

interface SearchHistoryProps {
  className?: string;
  maxItems?: number;
  showSavedSearches?: boolean;
}

const SearchHistory: React.FC<SearchHistoryProps> = ({
  className,
  maxItems = 20,
  showSavedSearches = true,
}) => {
  const { 
    state, 
    search, 
    clearHistory, 
    saveSearch, 
    updateSavedSearch, 
    deleteSavedSearch, 
    executeSavedSearch 
  } = useSearch();
  
  const [activeTab, setActiveTab] = useState<'history' | 'saved'>('history');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<SearchQuery | null>(null);
  const [saveSearchName, setSaveSearchName] = useState('');
  const [saveSearchDescription, setSaveSearchDescription] = useState('');

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  const formatFilters = (filters: any) => {
    const activeFilters = [];
    
    if (filters.tags?.length) {
      activeFilters.push(`Tags: ${filters.tags.slice(0, 2).join(', ')}${filters.tags.length > 2 ? '...' : ''}`);
    }
    if (filters.date_from || filters.date_to) {
      const from = filters.date_from ? new Date(filters.date_from).toLocaleDateString() : 'any';
      const to = filters.date_to ? new Date(filters.date_to).toLocaleDateString() : 'any';
      activeFilters.push(`Date: ${from} - ${to}`);
    }
    if (filters.collections?.length) {
      activeFilters.push(`Collections: ${filters.collections.length}`);
    }
    if (filters.domains?.length) {
      activeFilters.push(`Domains: ${filters.domains.length}`);
    }
    if (filters.is_thread) activeFilters.push('Threads only');
    if (filters.has_content) activeFilters.push('Has content');

    return activeFilters;
  };

  const handleHistoryClick = (historyItem: SearchQuery) => {
    search(historyItem.query, historyItem.filters);
  };

  const handleSaveFromHistory = (historyItem: SearchQuery) => {
    setSelectedHistoryItem(historyItem);
    setSaveSearchName(historyItem.query);
    setSaveSearchDescription('');
    setShowSaveModal(true);
  };

  const handleSaveSearch = async () => {
    if (!selectedHistoryItem || !saveSearchName.trim()) return;

    try {
      await saveSearch(saveSearchName.trim(), saveSearchDescription.trim() || undefined);
      setShowSaveModal(false);
      setSaveSearchName('');
      setSaveSearchDescription('');
      setSelectedHistoryItem(null);
    } catch (error) {
      console.error('Failed to save search:', error);
    }
  };

  const handleDeleteSavedSearch = async (savedSearch: SavedSearch) => {
    if (confirm('Are you sure you want to delete this saved search?')) {
      try {
        await deleteSavedSearch(savedSearch.id);
      } catch (error) {
        console.error('Failed to delete saved search:', error);
      }
    }
  };

  const handleExecuteSavedSearch = (savedSearch: SavedSearch) => {
    executeSavedSearch(savedSearch);
  };

  const displayedHistory = state.history.slice(0, maxItems);

  if (!showSavedSearches && state.history.length === 0) {
    return (
      <div className={cn("text-center py-8", className)}>
        <div className="space-y-3">
          <div className="text-4xl">🕒</div>
          <div className="text-ink-600">No search history yet</div>
          <div className="text-sm text-ink-500">
            Your recent searches will appear here
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Tab Navigation */}
      {showSavedSearches && (
        <div className="flex bg-sage-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('history')}
            className={cn(
              "flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all duration-200",
              "flex items-center justify-center gap-2",
              activeTab === 'history'
                ? "bg-white text-ink-700 shadow-soft"
                : "text-ink-500 hover:text-ink-700"
            )}
          >
            <span>🕒</span>
            Recent Searches
            {state.history.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {state.history.length}
              </Badge>
            )}
          </button>
          
          <button
            onClick={() => setActiveTab('saved')}
            className={cn(
              "flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all duration-200",
              "flex items-center justify-center gap-2",
              activeTab === 'saved'
                ? "bg-white text-ink-700 shadow-soft"
                : "text-ink-500 hover:text-ink-700"
            )}
          >
            <span>⭐</span>
            Saved Searches
            {state.savedSearches.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {state.savedSearches.length}
              </Badge>
            )}
          </button>
        </div>
      )}

      {/* Recent Searches */}
      {(!showSavedSearches || activeTab === 'history') && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <span>🕒</span>
                Recent Searches
              </CardTitle>
              {state.history.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearHistory}
                  className="text-ink-500 hover:text-ink-700"
                >
                  Clear All
                </Button>
              )}
            </div>
          </CardHeader>
          
          <CardContent className="space-y-3">
            {displayedHistory.length === 0 ? (
              <div className="text-center py-6 text-ink-500">
                <div className="text-3xl mb-2">🔍</div>
                <div className="text-sm">No recent searches</div>
              </div>
            ) : (
              displayedHistory.map((historyItem, index) => {
                const activeFilters = formatFilters(historyItem.filters);
                
                return (
                  <div
                    key={historyItem.id}
                    className="group flex items-center gap-3 p-3 rounded-lg border border-sage-200 hover:border-sage-300 hover:bg-sage-50 transition-all duration-200"
                  >
                    {/* Search Icon */}
                    <div className="flex-shrink-0 text-ink-400">
                      🔍
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <button
                          onClick={() => handleHistoryClick(historyItem)}
                          className="font-medium text-ink-700 hover:text-sage-600 transition-colors truncate"
                        >
                          "{historyItem.query}"
                        </button>
                        
                        {historyItem.result_count !== undefined && (
                          <Badge variant="outline" className="text-xs">
                            {historyItem.result_count} results
                          </Badge>
                        )}
                      </div>

                      {/* Filters */}
                      {activeFilters.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-1">
                          {activeFilters.slice(0, 3).map((filter, filterIndex) => (
                            <Badge
                              key={filterIndex}
                              variant="secondary"
                              className="text-xs bg-sage-100 text-sage-700"
                            >
                              {filter}
                            </Badge>
                          ))}
                          {activeFilters.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{activeFilters.length - 3} more
                            </Badge>
                          )}
                        </div>
                      )}

                      <div className="text-xs text-ink-500">
                        {formatDate(historyItem.timestamp)}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSaveFromHistory(historyItem)}
                        className="h-8 w-8 p-0"
                        title="Save this search"
                      >
                        ⭐
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleHistoryClick(historyItem)}
                        className="h-8 w-8 p-0"
                        title="Run this search"
                      >
                        ▶️
                      </Button>
                    </div>
                  </div>
                );
              })
            )}

            {state.history.length > maxItems && (
              <div className="text-center pt-2">
                <Button variant="ghost" size="sm" className="text-ink-500">
                  View all {state.history.length} searches
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Saved Searches */}
      {showSavedSearches && activeTab === 'saved' && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <span>⭐</span>
              Saved Searches
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-3">
            {state.savedSearches.length === 0 ? (
              <div className="text-center py-6 text-ink-500">
                <div className="text-3xl mb-2">⭐</div>
                <div className="text-sm">No saved searches</div>
                <div className="text-xs text-ink-400 mt-1">
                  Save your frequent searches for quick access
                </div>
              </div>
            ) : (
              state.savedSearches.map((savedSearch) => {
                const activeFilters = formatFilters(savedSearch.filters);
                
                return (
                  <div
                    key={savedSearch.id}
                    className="group flex items-start gap-3 p-4 rounded-lg border border-sage-200 hover:border-sage-300 hover:bg-sage-50 transition-all duration-200"
                  >
                    {/* Star Icon */}
                    <div className="flex-shrink-0 text-yellow-500 pt-1">
                      ⭐
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <button
                          onClick={() => handleExecuteSavedSearch(savedSearch)}
                          className="font-medium text-ink-700 hover:text-sage-600 transition-colors"
                        >
                          {savedSearch.name}
                        </button>
                        
                        {savedSearch.is_notification_enabled && (
                          <Badge variant="outline" className="text-xs">
                            🔔 Notifications
                          </Badge>
                        )}
                      </div>

                      {savedSearch.description && (
                        <div className="text-sm text-ink-600 mb-2">
                          {savedSearch.description}
                        </div>
                      )}

                      <div className="text-sm text-ink-500 mb-2">
                        Query: "{savedSearch.query}"
                      </div>

                      {/* Filters */}
                      {activeFilters.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {activeFilters.slice(0, 3).map((filter, filterIndex) => (
                            <Badge
                              key={filterIndex}
                              variant="secondary"
                              className="text-xs bg-sage-100 text-sage-700"
                            >
                              {filter}
                            </Badge>
                          ))}
                          {activeFilters.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{activeFilters.length - 3} more
                            </Badge>
                          )}
                        </div>
                      )}

                      <div className="text-xs text-ink-400">
                        Created {formatDate(savedSearch.created_at)}
                        {savedSearch.last_run && (
                          <> • Last run {formatDate(savedSearch.last_run)}</>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleExecuteSavedSearch(savedSearch)}
                        className="h-8 w-8 p-0"
                        title="Run this search"
                      >
                        ▶️
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {/* Edit saved search */}}
                        className="h-8 w-8 p-0"
                        title="Edit search"
                      >
                        ✏️
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSavedSearch(savedSearch)}
                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                        title="Delete search"
                      >
                        🗑️
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      )}

      {/* Save Search Modal */}
      <Modal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        title="Save Search"
      >
        <div className="space-y-4">
          <div>
            <Input
              label="Search Name"
              value={saveSearchName}
              onChange={(e) => setSaveSearchName(e.target.value)}
              placeholder="Enter a name for this search"
              className="w-full"
            />
          </div>

          <div>
            <Input
              label="Description (optional)"
              value={saveSearchDescription}
              onChange={(e) => setSaveSearchDescription(e.target.value)}
              placeholder="Describe what this search is for"
              className="w-full"
            />
          </div>

          {selectedHistoryItem && (
            <div className="bg-sage-50 p-3 rounded-lg">
              <div className="text-sm font-medium text-ink-700 mb-1">
                Search Query: "{selectedHistoryItem.query}"
              </div>
              {formatFilters(selectedHistoryItem.filters).length > 0 && (
                <div className="text-xs text-ink-500">
                  Filters: {formatFilters(selectedHistoryItem.filters).join(', ')}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setShowSaveModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveSearch}
              disabled={!saveSearchName.trim()}
            >
              Save Search
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SearchHistory;