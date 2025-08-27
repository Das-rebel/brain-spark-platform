/* Brain Spark Knowledge Management Platform - Advanced Bookmark Manager */
/* Implementation based on TreeQuest Agent 1 recommendations */

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../../shared/components/ui/Card/Card';
import { Button } from '../../../../../shared/components/ui/Button/Button';
import { Badge } from '../../../../../shared/components/ui/Badge/Badge';
import { BookmarkCard } from './BookmarkCard';
import { AdvancedFilters } from './AdvancedFilters';
import { SuggestedActions } from './SuggestedActions';
import { AIContentSummarizer } from './AIContentSummarizer';
import { SmartTagging } from './SmartTagging';
import { ReadingStatusTracker } from './ReadingStatusTracker';

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
  platform: 'twitter' | 'github' | 'reddit' | 'medium' | 'linkedin' | 'notion' | 'other';
  tags: string[];
  status: 'unread' | 'reading' | 'read';
  createdAt: string;
  lastAccessed?: string;
  aiSummary?: string;
  suggestedTags?: string[];
  readingTime?: number;
  priority: 'low' | 'medium' | 'high';
  collection?: string;
  notes?: string;
}

export interface FilterOptions {
  platform: string[];
  tags: string[];
  status: string[];
  dateRange: [string, string] | null;
  priority: string[];
  searchQuery: string;
  collections: string[];
}

const defaultFilters: FilterOptions = {
  platform: [],
  tags: [],
  status: [],
  dateRange: null,
  priority: [],
  searchQuery: '',
  collections: []
};

const platformIcons = {
  twitter: '🐦',
  github: '⚡',
  reddit: '🔴',
  medium: '📝',
  linkedin: '💼',
  notion: '📋',
  other: '🔗'
};

const platformColors = {
  twitter: 'bg-blue-500',
  github: 'bg-gray-800',
  reddit: 'bg-orange-500',
  medium: 'bg-green-600',
  linkedin: 'bg-blue-700',
  notion: 'bg-gray-900',
  other: 'bg-gray-500'
};

export const BookmarkManager: React.FC = () => {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [filteredBookmarks, setFilteredBookmarks] = useState<Bookmark[]>([]);
  const [filters, setFilters] = useState<FilterOptions>(defaultFilters);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'compact'>('grid');
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'platform' | 'priority'>('date');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBookmarks, setSelectedBookmarks] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);

  // Mock data for demonstration
  useEffect(() => {
    const mockBookmarks: Bookmark[] = [
      {
        id: '1',
        title: 'Advanced React Patterns',
        url: 'https://github.com/advanced-react-patterns',
        description: 'Learn advanced React patterns for scalable applications',
        platform: 'github',
        tags: ['react', 'javascript', 'patterns'],
        status: 'unread',
        createdAt: '2024-01-15T10:00:00Z',
        priority: 'high',
        readingTime: 15,
        aiSummary: 'Comprehensive guide covering advanced React patterns including render props, compound components, and hooks patterns.',
        suggestedTags: ['frontend', 'development']
      },
      {
        id: '2',
        title: 'The Future of AI in Product Design',
        url: 'https://medium.com/ai-product-design',
        description: 'Exploring how AI is revolutionizing product design workflows',
        platform: 'medium',
        tags: ['ai', 'design', 'product'],
        status: 'reading',
        createdAt: '2024-01-14T14:30:00Z',
        lastAccessed: '2024-01-16T09:15:00Z',
        priority: 'medium',
        readingTime: 8,
        aiSummary: 'Article discusses AI tools transforming design workflows, from automated layouts to intelligent user testing.',
        collection: 'AI & Design'
      },
      {
        id: '3',
        title: 'Building Scalable TypeScript APIs',
        url: 'https://twitter.com/dev/typescript-apis',
        description: 'Thread about TypeScript API best practices',
        platform: 'twitter',
        tags: ['typescript', 'api', 'backend'],
        status: 'read',
        createdAt: '2024-01-13T16:45:00Z',
        lastAccessed: '2024-01-15T11:20:00Z',
        priority: 'low',
        readingTime: 3,
        notes: 'Great insights on error handling patterns'
      }
    ];
    
    setBookmarks(mockBookmarks);
    setFilteredBookmarks(mockBookmarks);
  }, []);

  // Filter and sort bookmarks
  const processedBookmarks = useMemo(() => {
    let filtered = bookmarks.filter(bookmark => {
      // Platform filter
      if (filters.platform.length > 0 && !filters.platform.includes(bookmark.platform)) {
        return false;
      }
      
      // Tags filter
      if (filters.tags.length > 0 && !filters.tags.some(tag => bookmark.tags.includes(tag))) {
        return false;
      }
      
      // Status filter
      if (filters.status.length > 0 && !filters.status.includes(bookmark.status)) {
        return false;
      }
      
      // Priority filter
      if (filters.priority.length > 0 && !filters.priority.includes(bookmark.priority)) {
        return false;
      }
      
      // Search query
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const searchableText = [
          bookmark.title,
          bookmark.description || '',
          bookmark.tags.join(' '),
          bookmark.aiSummary || ''
        ].join(' ').toLowerCase();
        
        if (!searchableText.includes(query)) {
          return false;
        }
      }
      
      // Date range filter
      if (filters.dateRange) {
        const bookmarkDate = new Date(bookmark.createdAt);
        const [startDate, endDate] = filters.dateRange;
        if (bookmarkDate < new Date(startDate) || bookmarkDate > new Date(endDate)) {
          return false;
        }
      }
      
      return true;
    });

    // Sort bookmarks
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'platform':
          return a.platform.localeCompare(b.platform);
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'date':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return filtered;
  }, [bookmarks, filters, sortBy]);

  const handleFilterChange = (newFilters: Partial<FilterOptions>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleBulkAction = (action: string) => {
    const selectedIds = Array.from(selectedBookmarks);
    
    switch (action) {
      case 'mark-read':
        setBookmarks(prev => 
          prev.map(bookmark => 
            selectedIds.includes(bookmark.id) 
              ? { ...bookmark, status: 'read' as const }
              : bookmark
          )
        );
        break;
      case 'mark-unread':
        setBookmarks(prev => 
          prev.map(bookmark => 
            selectedIds.includes(bookmark.id) 
              ? { ...bookmark, status: 'unread' as const }
              : bookmark
          )
        );
        break;
      case 'delete':
        setBookmarks(prev => 
          prev.filter(bookmark => !selectedIds.includes(bookmark.id))
        );
        break;
    }
    
    setSelectedBookmarks(new Set());
    setShowBulkActions(false);
  };

  const handleBookmarkUpdate = (bookmarkId: string, updates: Partial<Bookmark>) => {
    setBookmarks(prev =>
      prev.map(bookmark =>
        bookmark.id === bookmarkId ? { ...bookmark, ...updates } : bookmark
      )
    );
  };

  const stats = useMemo(() => {
    const total = bookmarks.length;
    const unread = bookmarks.filter(b => b.status === 'unread').length;
    const reading = bookmarks.filter(b => b.status === 'reading').length;
    const read = bookmarks.filter(b => b.status === 'read').length;
    const platforms = [...new Set(bookmarks.map(b => b.platform))].length;
    
    return { total, unread, reading, read, platforms };
  }, [bookmarks]);

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <Card variant="glassmorphism" className="brain-spark-hover">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                🔖 Bookmark Manager
                <Badge variant="outline" size="sm">
                  {stats.total} bookmarks
                </Badge>
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Manage your saved content across platforms
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                Import
              </Button>
              <Button className="bg-actionable hover:bg-actionable/90" size="sm">
                + Add Bookmark
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center space-y-1">
              <div className="text-2xl font-bold text-primary">{stats.total}</div>
              <div className="text-xs text-muted-foreground">Total</div>
            </div>
            <div className="text-center space-y-1">
              <div className="text-2xl font-bold text-yellow-600">{stats.unread}</div>
              <div className="text-xs text-muted-foreground">Unread</div>
            </div>
            <div className="text-center space-y-1">
              <div className="text-2xl font-bold text-blue-600">{stats.reading}</div>
              <div className="text-xs text-muted-foreground">Reading</div>
            </div>
            <div className="text-center space-y-1">
              <div className="text-2xl font-bold text-green-600">{stats.read}</div>
              <div className="text-xs text-muted-foreground">Read</div>
            </div>
            <div className="text-center space-y-1">
              <div className="text-2xl font-bold text-actionable">{stats.platforms}</div>
              <div className="text-xs text-muted-foreground">Platforms</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <AdvancedFilters
        filters={filters}
        onFiltersChange={handleFilterChange}
        bookmarks={bookmarks}
      />

      {/* View Controls */}
      <Card variant="glassmorphism">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">View:</span>
                <div className="flex border rounded-lg p-1">
                  {(['grid', 'list', 'compact'] as const).map(mode => (
                    <Button
                      key={mode}
                      variant={viewMode === mode ? 'primary' : 'ghost'}
                      size="sm"
                      className="h-8 px-3"
                      onClick={() => setViewMode(mode)}
                    >
                      {mode === 'grid' ? '⊞' : mode === 'list' ? '☰' : '▤'}
                    </Button>
                  ))}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="text-sm border rounded px-2 py-1"
                >
                  <option value="date">Date</option>
                  <option value="title">Title</option>
                  <option value="platform">Platform</option>
                  <option value="priority">Priority</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {processedBookmarks.length} of {bookmarks.length} bookmarks
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedBookmarks.size > 0 && (
        <Card className="border-actionable bg-actionable/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                {selectedBookmarks.size} bookmark{selectedBookmarks.size !== 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => handleBulkAction('mark-read')}>
                  Mark Read
                </Button>
                <Button size="sm" onClick={() => handleBulkAction('mark-unread')}>
                  Mark Unread
                </Button>
                <Button size="sm" variant="outline" className="border-red-500 text-red-500 hover:bg-red-50" onClick={() => handleBulkAction('delete')}>
                  Delete
                </Button>
                <Button size="sm" variant="outline" onClick={() => setSelectedBookmarks(new Set())}>
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bookmarks Grid/List */}
      <div className={
        viewMode === 'grid' 
          ? 'grid gap-4 md:grid-cols-2 lg:grid-cols-3'
          : viewMode === 'list'
            ? 'space-y-4'
            : 'space-y-2'
      }>
        {processedBookmarks.map((bookmark) => (
          <BookmarkCard
            key={bookmark.id}
            bookmark={bookmark}
            viewMode={viewMode}
            isSelected={selectedBookmarks.has(bookmark.id)}
            onSelect={(selected) => {
              const newSelection = new Set(selectedBookmarks);
              if (selected) {
                newSelection.add(bookmark.id);
              } else {
                newSelection.delete(bookmark.id);
              }
              setSelectedBookmarks(newSelection);
            }}
            onUpdate={(updates) => handleBookmarkUpdate(bookmark.id, updates)}
            platformIcon={platformIcons[bookmark.platform]}
            platformColor={platformColors[bookmark.platform]}
          />
        ))}
      </div>

      {processedBookmarks.length === 0 && (
        <Card variant="glassmorphism">
          <CardContent className="p-12 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No bookmarks found
            </h3>
            <p className="text-muted-foreground mb-4">
              {bookmarks.length === 0
                ? 'Start building your knowledge collection by adding your first bookmark.'
                : 'Try adjusting your filters or search query.'}
            </p>
            <Button className="bg-actionable hover:bg-actionable/90">
              Add First Bookmark
            </Button>
          </CardContent>
        </Card>
      )}

      {/* AI-Powered Suggestions */}
      {processedBookmarks.length > 0 && (
        <SuggestedActions bookmarks={processedBookmarks} />
      )}
    </div>
  );
};