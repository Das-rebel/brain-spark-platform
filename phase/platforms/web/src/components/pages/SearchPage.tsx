import React, { useState, useEffect } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
import { Button, Card, CardContent, CardHeader, CardTitle } from '../ui';
import { SearchInterface, SearchResults, SearchHistory } from '../search';
import AISearchEnhancement from '../ai/AISearchEnhancement';

const SearchPage: React.FC = () => {
  const { state } = useSearch();
  const [showHistory, setShowHistory] = useState(false);
  const [selectedBookmarks, setSelectedBookmarks] = useState<string[]>([]);

  // Show search history when there's no active search
  useEffect(() => {
    setShowHistory(!state.query && state.results.length === 0);
  }, [state.query, state.results.length]);

  // Keyboard shortcuts
  useHotkeys('ctrl+h, cmd+h', (event) => {
    event.preventDefault();
    setShowHistory(!showHistory);
  });

  const handleBookmarkClick = (bookmark: any) => {
    // Open bookmark in new tab
    window.open(bookmark.url, '_blank', 'noopener,noreferrer');
  };

  const handleBookmarkSelect = (bookmark: any, selected: boolean) => {
    setSelectedBookmarks(prev => 
      selected 
        ? [...prev, bookmark.id]
        : prev.filter(id => id !== bookmark.id)
    );
  };

  const handleBulkAction = (action: 'add-to-collection' | 'export' | 'delete') => {
    console.log(`Bulk action: ${action} on bookmarks:`, selectedBookmarks);
    // Implement bulk actions here
  };

  const handleAISuggestionSelect = (suggestion: string) => {
    // Update search query with AI suggestion
    // This would need to be implemented in the search context
    console.log('AI suggestion selected:', suggestion);
  };

  const handleRelatedBookmarksFound = (bookmarks: any[]) => {
    console.log('Related bookmarks found:', bookmarks);
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-white to-sage-50 rounded-xl border border-sage-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-ink-800 mb-2">
              🔍 Advanced Search & Discovery
            </h1>
            <p className="text-ink-600 max-w-2xl">
              Search through your bookmarks, collections, and content with intelligent filtering, 
              fuzzy matching, and saved searches for quick access to your knowledge base.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => setShowHistory(!showHistory)}
              className={cn(
                "flex items-center gap-2",
                showHistory && "bg-sage-100 border-sage-400"
              )}
            >
              <span>🕒</span>
              <span className="hidden sm:inline">
                {showHistory ? 'Hide History' : 'Show History'}
              </span>
            </Button>
            
            <div className="hidden md:flex text-xs text-ink-500 bg-sage-100 px-3 py-2 rounded-lg">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <kbd className="font-mono bg-white px-1.5 py-0.5 rounded border border-sage-300">⌘K</kbd>
                  Search
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="font-mono bg-white px-1.5 py-0.5 rounded border border-sage-300">⌘H</kbd>
                  History
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Search Enhancement */}
      <AISearchEnhancement
        onSuggestionSelect={handleAISuggestionSelect}
        onRelatedBookmarksFound={handleRelatedBookmarksFound}
      />

      {/* Search Interface */}
      <Card className="bg-white border-sage-200">
        <CardContent className="p-6">
          <SearchInterface
            placeholder="Search across all your bookmarks, tags, collections, and content..."
            showAdvancedFilters={true}
            autoFocus={false}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Search Results or History */}
          {showHistory ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span>🕒</span>
                  Search History & Saved Searches
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SearchHistory
                  maxItems={15}
                  showSavedSearches={true}
                />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Search Results */}
              <SearchResults
                onBookmarkClick={handleBookmarkClick}
                onBookmarkSelect={handleBookmarkSelect}
                selectedBookmarks={selectedBookmarks}
                showActions={true}
              />

              {/* Bulk Actions */}
              {selectedBookmarks.length > 0 && (
                <Card className="bg-amber-50 border-amber-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-amber-800 font-medium">
                          {selectedBookmarks.length} bookmark(s) selected
                        </span>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleBulkAction('add-to-collection')}
                        >
                          Add to Collection
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleBulkAction('export')}
                        >
                          Export
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleBulkAction('delete')}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setShowHistory(!showHistory)}
              >
                <span className="mr-2">🕒</span>
                Search History
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => {
                  // Implement saved searches
                  console.log('Saved searches');
                }}
              >
                <span className="mr-2">💾</span>
                Saved Searches
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => {
                  // Implement search analytics
                  console.log('Search analytics');
                }}
              >
                <span className="mr-2">📊</span>
                Search Analytics
              </Button>
            </CardContent>
          </Card>

          {/* Search Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Search Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <div>
                <strong>Use quotes</strong> for exact phrases: "machine learning"
              </div>
              <div>
                <strong>Filter by tag:</strong> tag:react tag:typescript
              </div>
              <div>
                <strong>Search by domain:</strong> site:github.com
              </div>
              <div>
                <strong>Date ranges:</strong> after:2024-01-01 before:2024-12-31
              </div>
            </CardContent>
          </Card>

          {/* Recent Searches */}
          {state.history.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Searches</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {state.history.slice(0, 5).map((search) => (
                  <div
                    key={search.id}
                    className="text-sm text-gray-600 hover:text-gray-900 cursor-pointer p-2 rounded hover:bg-gray-50"
                    onClick={() => {
                      // Re-execute search
                      console.log('Re-executing search:', search.query);
                    }}
                  >
                    <div className="font-medium truncate">{search.query}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(search.timestamp).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;