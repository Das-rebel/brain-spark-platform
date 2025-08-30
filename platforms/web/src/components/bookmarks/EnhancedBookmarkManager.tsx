import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { Input } from '../ui/Input/Input';
import ImportExportManager from './ImportExportManager';
import BulkOperationsPanel from './BulkOperationsPanel';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { cn } from '../../lib/utils';

interface EnhancedBookmarkManagerProps {
  className?: string;
}

type ViewMode = 'grid' | 'list' | 'compact';
type SortBy = 'date' | 'title' | 'domain' | 'readTime';
type FilterBy = 'all' | 'unread' | 'favorite' | 'recent';

export const EnhancedBookmarkManager: React.FC<EnhancedBookmarkManagerProps> = ({
  className
}) => {
  const { state, deleteBookmark, updateBookmark } = useBookmarks();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortBy>('date');
  const [filterBy, setFilterBy] = useState<FilterBy>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookmarks, setSelectedBookmarks] = useState<string[]>([]);
  const [showImportExport, setShowImportExport] = useState(false);
  const [showBulkOperations, setShowBulkOperations] = useState(false);

  // Filtered and sorted bookmarks
  const processedBookmarks = useMemo(() => {
    let filtered = state.bookmarks;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(bookmark =>
        bookmark.title?.toLowerCase().includes(query) ||
        bookmark.description?.toLowerCase().includes(query) ||
        bookmark.url.toLowerCase().includes(query) ||
        bookmark.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Apply category filter
    switch (filterBy) {
      case 'unread':
        filtered = filtered.filter(b => !b.isRead);
        break;
      case 'favorite':
        filtered = filtered.filter(b => b.isFavorite);
        break;
      case 'recent':
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        filtered = filtered.filter(b => new Date(b.created_at) > sevenDaysAgo);
        break;
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return (a.title || '').localeCompare(b.title || '');
        case 'domain':
          try {
            const domainA = new URL(a.url).hostname;
            const domainB = new URL(b.url).hostname;
            return domainA.localeCompare(domainB);
          } catch {
            return 0;
          }
        case 'readTime':
          return (b.readingTime || 0) - (a.readingTime || 0);
        case 'date':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return filtered;
  }, [state.bookmarks, searchQuery, filterBy, sortBy]);

  // Statistics
  const stats = useMemo(() => {
    const total = state.bookmarks.length;
    const favorites = state.bookmarks.filter(b => b.isFavorite).length;
    const unread = state.bookmarks.filter(b => !b.isRead).length;
    const domains = new Set(state.bookmarks.map(b => {
      try {
        return new URL(b.url).hostname;
      } catch {
        return 'unknown';
      }
    })).size;

    return { total, favorites, unread, domains };
  }, [state.bookmarks]);

  const handleBookmarkSelect = (bookmarkId: string, selected: boolean) => {
    setSelectedBookmarks(prev =>
      selected
        ? [...prev, bookmarkId]
        : prev.filter(id => id !== bookmarkId)
    );
  };

  const handleSelectAll = () => {
    setSelectedBookmarks(
      selectedBookmarks.length === processedBookmarks.length
        ? []
        : processedBookmarks.map(b => b.id)
    );
  };

  const handleDeleteSelected = async () => {
    if (confirm(`Delete ${selectedBookmarks.length} bookmarks?`)) {
      for (const id of selectedBookmarks) {
        await deleteBookmark(id);
      }
      setSelectedBookmarks([]);
    }
  };

  const handleMarkAsRead = async () => {
    for (const id of selectedBookmarks) {
      await updateBookmark(id, { isRead: true });
    }
    setSelectedBookmarks([]);
  };

  const BookmarkCard = ({ bookmark, isSelected }: { bookmark: any, isSelected: boolean }) => (
    <Card className={cn(
      "transition-all duration-200 cursor-pointer hover:shadow-lg",
      isSelected && "ring-2 ring-blue-500 ring-opacity-50"
    )}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => handleBookmarkSelect(bookmark.id, e.target.checked)}
            className="mt-1"
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="font-medium text-gray-900 truncate">{bookmark.title}</h3>
              {bookmark.isFavorite && <span className="text-yellow-500">⭐</span>}
              {!bookmark.isRead && <Badge variant="secondary" className="text-xs">Unread</Badge>}
            </div>

            <p className="text-sm text-gray-600 truncate mb-2">{bookmark.url}</p>

            {bookmark.description && (
              <p className="text-sm text-gray-500 line-clamp-2 mb-2">
                {bookmark.description}
              </p>
            )}

            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-1">
                {bookmark.tags.slice(0, 3).map((tag: string) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {bookmark.tags.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{bookmark.tags.length - 3}
                  </Badge>
                )}
              </div>

              <span className="text-xs text-gray-400">
                {new Date(bookmark.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header with Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <p className="text-sm text-gray-600">Total Bookmarks</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-yellow-600">{stats.favorites}</div>
            <p className="text-sm text-gray-600">Favorites</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">{stats.unread}</div>
            <p className="text-sm text-gray-600">Unread</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-purple-600">{stats.domains}</div>
            <p className="text-sm text-gray-600">Domains</p>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="flex-1 min-w-[200px]">
              <Input
                type="text"
                placeholder="Search bookmarks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>

            {/* Filters */}
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value as FilterBy)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="all">All Bookmarks</option>
              <option value="unread">Unread</option>
              <option value="favorite">Favorites</option>
              <option value="recent">Recent (7 days)</option>
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="date">Sort by Date</option>
              <option value="title">Sort by Title</option>
              <option value="domain">Sort by Domain</option>
              <option value="readTime">Sort by Read Time</option>
            </select>

            {/* View Mode */}
            <div className="flex border border-gray-300 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  "px-3 py-2 text-sm border-r border-gray-300",
                  viewMode === 'grid' && "bg-blue-500 text-white"
                )}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  "px-3 py-2 text-sm",
                  viewMode === 'list' && "bg-blue-500 text-white"
                )}
              >
                List
              </button>
            </div>

            {/* Action Buttons */}
            <Button
              onClick={() => setShowImportExport(!showImportExport)}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <span>📤</span>
              <span>Import/Export</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Operations */}
      {selectedBookmarks.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="font-medium text-blue-900">
                  {selectedBookmarks.length} bookmarks selected
                </span>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline" onClick={handleSelectAll}>
                    {selectedBookmarks.length === processedBookmarks.length ? 'Deselect All' : 'Select All'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setSelectedBookmarks([])}>
                    Clear Selection
                  </Button>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button size="sm" onClick={handleMarkAsRead}>
                  Mark as Read
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={handleDeleteSelected}
                >
                  Delete Selected
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Import/Export Panel */}
      {showImportExport && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Import & Export</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowImportExport(false)}
              >
                ✕
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ImportExportManager />
          </CardContent>
        </Card>
      )}

      {/* Bookmarks Grid/List */}
      <div className={cn(
        viewMode === 'grid' && "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
        viewMode === 'list' && "space-y-2",
        viewMode === 'compact' && "grid grid-cols-1 md:grid-cols-2 gap-2"
      )}>
        {processedBookmarks.map((bookmark) => (
          <BookmarkCard
            key={bookmark.id}
            bookmark={bookmark}
            isSelected={selectedBookmarks.includes(bookmark.id)}
          />
        ))}
      </div>

      {/* Empty State */}
      {processedBookmarks.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchQuery ? 'No bookmarks found' : 'No bookmarks yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery
                ? `No bookmarks match "${searchQuery}". Try adjusting your search.`
                : 'Start building your knowledge collection by adding your first bookmark.'
              }
            </p>
            {!searchQuery && (
              <Button onClick={() => setShowImportExport(true)}>
                Import Bookmarks
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Results Summary */}
      <div className="text-center text-sm text-gray-600">
        Showing {processedBookmarks.length} of {state.bookmarks.length} bookmarks
        {searchQuery && ` for "${searchQuery}"`}
        {filterBy !== 'all' && ` (${filterBy})`}
      </div>
    </div>
  );
};

export default EnhancedBookmarkManager;
