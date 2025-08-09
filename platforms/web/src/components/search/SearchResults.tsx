import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
import { Button, Badge, Card, CardContent, Spinner } from '../ui';
import type { SearchResult, Bookmark } from '../../types';

interface SearchResultsProps {
  className?: string;
  onBookmarkClick?: (bookmark: Bookmark) => void;
  onBookmarkSelect?: (bookmark: Bookmark, selected: boolean) => void;
  selectedBookmarks?: string[];
  showActions?: boolean;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  className,
  onBookmarkClick,
  onBookmarkSelect,
  selectedBookmarks = [],
  showActions = true,
}) => {
  const { state, searchMore, exportResults } = useSearch();
  const [loadingMore, setLoadingMore] = useState(false);

  const handleLoadMore = async () => {
    if (state.hasMore && !state.isSearching) {
      setLoadingMore(true);
      try {
        await searchMore();
      } finally {
        setLoadingMore(false);
      }
    }
  };

  const handleBookmarkClick = (bookmark: Bookmark) => {
    onBookmarkClick?.(bookmark);
  };

  const handleBookmarkSelect = (bookmark: Bookmark, event: React.ChangeEvent<HTMLInputElement>) => {
    onBookmarkSelect?.(bookmark, event.target.checked);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDomain = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  const renderHighlights = (result: SearchResult) => {
    if (!result.highlights || result.highlights.length === 0) return null;

    return (
      <div className="mt-2 space-y-1">
        {result.highlights.slice(0, 3).map((highlight, index) => (
          <div key={index} className="text-xs text-ink-600">
            <span className="font-medium capitalize">{highlight.field}:</span>{' '}
            <span 
              dangerouslySetInnerHTML={{ 
                __html: highlightText(highlight.text, highlight.matched_indices) 
              }} 
            />
          </div>
        ))}
      </div>
    );
  };

  const renderListView = () => (
    <div className="space-y-4">
      {state.results.map((result, index) => {
        const isSelected = selectedBookmarks.includes(result.bookmark.id);
        
        return (
          <Card
            key={`${result.bookmark.id}-${index}`}
            className={cn(
              "transition-all duration-200 hover:shadow-floating hover:-translate-y-0.5",
              isSelected && "ring-2 ring-sage-400 bg-sage-50"
            )}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                {/* Selection Checkbox */}
                {onBookmarkSelect && (
                  <div className="pt-1">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => handleBookmarkSelect(result.bookmark, e)}
                      className="w-4 h-4 text-sage-600 bg-white border-sage-300 rounded focus:ring-sage-500"
                    />
                  </div>
                )}

                {/* Thumbnail */}
                <div className="flex-shrink-0">
                  {result.bookmark.thumbnail_url ? (
                    <img
                      src={result.bookmark.thumbnail_url}
                      alt=""
                      className="w-16 h-16 object-cover rounded-lg border border-sage-200"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-16 h-16 bg-sage-100 rounded-lg border border-sage-200 flex items-center justify-center">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-sage-400">
                        <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                      </svg>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      {/* Title */}
                      <h3
                        className="text-lg font-semibold text-ink-800 hover:text-sage-600 cursor-pointer truncate"
                        onClick={() => handleBookmarkClick(result.bookmark)}
                      >
                        {result.bookmark.title}
                      </h3>

                      {/* URL/Domain */}
                      <p className="text-sm text-ink-500 truncate mt-1">
                        {formatDomain(result.bookmark.url)}
                      </p>

                      {/* Description or Snippet */}
                      {(result.snippet || result.bookmark.description) && (
                        <p className="text-sm text-ink-600 mt-2 line-clamp-2">
                          {result.snippet || result.bookmark.description}
                        </p>
                      )}

                      {/* Highlights */}
                      {renderHighlights(result)}

                      {/* Tags */}
                      {result.bookmark.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {result.bookmark.tags.slice(0, 5).map(tag => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="text-xs bg-sage-100 text-sage-700"
                            >
                              #{tag}
                            </Badge>
                          ))}
                          {result.bookmark.tags.length > 5 && (
                            <Badge variant="outline" className="text-xs">
                              +{result.bookmark.tags.length - 5} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="flex-shrink-0 text-right space-y-2">
                      {/* Relevance Score */}
                      <div className="text-xs text-ink-500">
                        {Math.round(result.score * 100)}% match
                      </div>

                      {/* Date */}
                      <div className="text-xs text-ink-500">
                        {formatDate(result.bookmark.created_at)}
                      </div>

                      {/* Thread Badge */}
                      {result.bookmark.is_thread && (
                        <Badge variant="outline" className="text-xs">
                          🧵 Thread
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  const renderGridView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {state.results.map((result, index) => {
        const isSelected = selectedBookmarks.includes(result.bookmark.id);
        
        return (
          <Card
            key={`${result.bookmark.id}-${index}`}
            className={cn(
              "transition-all duration-200 hover:shadow-floating hover:-translate-y-1",
              "cursor-pointer",
              isSelected && "ring-2 ring-sage-400 bg-sage-50"
            )}
            onClick={() => handleBookmarkClick(result.bookmark)}
          >
            <CardContent className="p-4">
              {/* Selection Checkbox */}
              {onBookmarkSelect && (
                <div className="absolute top-2 right-2">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleBookmarkSelect(result.bookmark, e);
                    }}
                    className="w-4 h-4 text-sage-600 bg-white border-sage-300 rounded focus:ring-sage-500"
                  />
                </div>
              )}

              {/* Thumbnail */}
              {result.bookmark.thumbnail_url ? (
                <img
                  src={result.bookmark.thumbnail_url}
                  alt=""
                  className="w-full h-32 object-cover rounded-lg border border-sage-200 mb-3"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-32 bg-sage-100 rounded-lg border border-sage-200 flex items-center justify-center mb-3">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" className="text-sage-400">
                    <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                  </svg>
                </div>
              )}

              {/* Content */}
              <div className="space-y-2">
                {/* Title */}
                <h3 className="font-semibold text-ink-800 line-clamp-2 text-sm">
                  {result.bookmark.title}
                </h3>

                {/* Domain */}
                <p className="text-xs text-ink-500 truncate">
                  {formatDomain(result.bookmark.url)}
                </p>

                {/* Description */}
                {result.bookmark.description && (
                  <p className="text-xs text-ink-600 line-clamp-3">
                    {result.bookmark.description}
                  </p>
                )}

                {/* Tags */}
                {result.bookmark.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {result.bookmark.tags.slice(0, 3).map(tag => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="text-xs bg-sage-100 text-sage-700"
                      >
                        #{tag}
                      </Badge>
                    ))}
                    {result.bookmark.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{result.bookmark.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                {/* Metadata */}
                <div className="flex items-center justify-between pt-2 border-t border-sage-100">
                  <div className="text-xs text-ink-500">
                    {Math.round(result.score * 100)}% match
                  </div>
                  <div className="text-xs text-ink-500">
                    {formatDate(result.bookmark.created_at)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  const renderCompactView = () => (
    <div className="space-y-2">
      {state.results.map((result, index) => {
        const isSelected = selectedBookmarks.includes(result.bookmark.id);
        
        return (
          <div
            key={`${result.bookmark.id}-${index}`}
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border border-sage-200",
              "hover:bg-sage-50 hover:border-sage-300 transition-all duration-200",
              "cursor-pointer",
              isSelected && "bg-sage-50 border-sage-400"
            )}
            onClick={() => handleBookmarkClick(result.bookmark)}
          >
            {/* Selection Checkbox */}
            {onBookmarkSelect && (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={(e) => {
                  e.stopPropagation();
                  handleBookmarkSelect(result.bookmark, e);
                }}
                className="w-4 h-4 text-sage-600 bg-white border-sage-300 rounded focus:ring-sage-500"
              />
            )}

            {/* Favicon */}
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-sage-100 rounded border border-sage-200 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-sage-400">
                  <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                </svg>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-ink-800 truncate">
                  {result.bookmark.title}
                </h3>
                {result.bookmark.is_thread && (
                  <Badge variant="outline" className="text-xs">
                    🧵
                  </Badge>
                )}
              </div>
              <p className="text-xs text-ink-500 truncate">
                {formatDomain(result.bookmark.url)}
              </p>
            </div>

            {/* Tags */}
            {result.bookmark.tags.length > 0 && (
              <div className="flex-shrink-0 flex gap-1">
                {result.bookmark.tags.slice(0, 2).map(tag => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="text-xs bg-sage-100 text-sage-700"
                  >
                    #{tag}
                  </Badge>
                ))}
                {result.bookmark.tags.length > 2 && (
                  <Badge variant="outline" className="text-xs">
                    +{result.bookmark.tags.length - 2}
                  </Badge>
                )}
              </div>
            )}

            {/* Metadata */}
            <div className="flex-shrink-0 text-right space-y-1">
              <div className="text-xs text-ink-500">
                {Math.round(result.score * 100)}%
              </div>
              <div className="text-xs text-ink-500">
                {formatDate(result.bookmark.created_at)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (state.isSearching && state.results.length === 0) {
    return (
      <div className={cn("flex items-center justify-center py-12", className)}>
        <div className="text-center space-y-4">
          <Spinner size="lg" />
          <div className="text-ink-600">Searching...</div>
        </div>
      </div>
    );
  }

  if (!state.isSearching && state.results.length === 0 && state.query) {
    return (
      <div className={cn("text-center py-12", className)}>
        <div className="space-y-4">
          <div className="text-6xl">🔍</div>
          <div className="text-xl font-semibold text-ink-700">No results found</div>
          <div className="text-ink-500 max-w-md mx-auto">
            Try adjusting your search terms or filters to find what you're looking for.
          </div>
          {showActions && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button variant="outline">Clear Filters</Button>
              <Button variant="outline">Browse All Bookmarks</Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (state.results.length === 0) {
    return null;
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Results */}
      <div>
        {state.viewMode === 'list' && renderListView()}
        {state.viewMode === 'grid' && renderGridView()}
        {state.viewMode === 'compact' && renderCompactView()}
      </div>

      {/* Load More */}
      {state.hasMore && (
        <div className="flex justify-center pt-6">
          <Button
            onClick={handleLoadMore}
            disabled={loadingMore || state.isSearching}
            variant="outline"
            className="min-w-[160px]"
          >
            {loadingMore ? (
              <>
                <Spinner size="sm" className="mr-2" />
                Loading...
              </>
            ) : (
              'Load More Results'
            )}
          </Button>
        </div>
      )}

      {/* Export Actions */}
      {showActions && state.results.length > 0 && (
        <div className="flex justify-center border-t border-sage-200 pt-6">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportResults('json')}
            >
              Export JSON
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportResults('csv')}
            >
              Export CSV
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to highlight matched text
const highlightText = (text: string, matchedIndices: [number, number][]): string => {
  if (!matchedIndices || matchedIndices.length === 0) return text;

  let highlightedText = '';
  let lastIndex = 0;

  matchedIndices.forEach(([start, end]) => {
    highlightedText += text.slice(lastIndex, start);
    highlightedText += `<mark class="bg-yellow-200 text-ink-800 px-0.5 rounded">${text.slice(start, end + 1)}</mark>`;
    lastIndex = end + 1;
  });

  highlightedText += text.slice(lastIndex);
  return highlightedText;
};

export default SearchResults;