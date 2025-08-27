/* Brain Spark Knowledge Management Platform - Multi-Platform Bookmark Manager */
import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';

interface Platform {
  id: string;
  name: string;
  icon: string;
  color: string;
  baseUrl: string;
  supported: boolean;
}

interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
  platform: string;
  author?: string;
  publishedAt?: string;
  tags: string[];
  summary?: string;
  metadata: {
    thumbnail?: string;
    readTime?: number;
    engagement?: {
      likes?: number;
      shares?: number;
      comments?: number;
    };
    extractedContent?: string;
  };
  createdAt: string;
  isRead: boolean;
  isFavorite: boolean;
}

interface BookmarkManagerProps {
  className?: string;
  onBookmarkAction?: (action: string, bookmark: Bookmark) => void;
}

const platforms: Platform[] = [
  { id: 'twitter', name: 'Twitter/X', icon: '𝕏', color: 'from-black to-gray-800', baseUrl: 'https://x.com', supported: true },
  { id: 'github', name: 'GitHub', icon: '🐙', color: 'from-gray-800 to-black', baseUrl: 'https://github.com', supported: true },
  { id: 'reddit', name: 'Reddit', icon: '🟠', color: 'from-orange-500 to-red-600', baseUrl: 'https://reddit.com', supported: true },
  { id: 'medium', name: 'Medium', icon: '📝', color: 'from-green-600 to-emerald-700', baseUrl: 'https://medium.com', supported: true },
  { id: 'linkedin', name: 'LinkedIn', icon: '💼', color: 'from-blue-600 to-blue-700', baseUrl: 'https://linkedin.com', supported: true },
  { id: 'notion', name: 'Notion', icon: '📋', color: 'from-gray-700 to-gray-900', baseUrl: 'https://notion.so', supported: true },
  { id: 'youtube', name: 'YouTube', icon: '🎥', color: 'from-red-500 to-red-600', baseUrl: 'https://youtube.com', supported: false },
  { id: 'dev', name: 'Dev.to', icon: '👩‍💻', color: 'from-black to-gray-800', baseUrl: 'https://dev.to', supported: false }
];

const mockBookmarks: Bookmark[] = [
  {
    id: '1',
    title: 'React Server Components: A Game Changer',
    url: 'https://medium.com/@developer/react-server-components',
    description: 'Deep dive into React Server Components and their impact on web development',
    platform: 'medium',
    author: '@developer',
    publishedAt: '2024-01-15',
    tags: ['react', 'server-components', 'web-dev'],
    summary: 'Comprehensive guide on React Server Components, explaining benefits, implementation, and use cases.',
    metadata: {
      thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400',
      readTime: 8,
      engagement: { likes: 245, shares: 67, comments: 23 },
      extractedContent: 'React Server Components represent a paradigm shift...'
    },
    createdAt: '2024-01-16T10:30:00Z',
    isRead: false,
    isFavorite: true
  },
  {
    id: '2',
    title: 'Advanced TypeScript Patterns Repository',
    url: 'https://github.com/typescript-patterns/advanced-patterns',
    description: 'Collection of advanced TypeScript patterns and best practices',
    platform: 'github',
    author: 'typescript-patterns',
    publishedAt: '2024-01-10',
    tags: ['typescript', 'patterns', 'best-practices'],
    summary: 'Repository showcasing advanced TypeScript patterns for complex applications.',
    metadata: {
      thumbnail: 'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?w=400',
      engagement: { likes: 1234, shares: 456 },
      extractedContent: 'This repository contains advanced TypeScript patterns...'
    },
    createdAt: '2024-01-16T09:15:00Z',
    isRead: true,
    isFavorite: false
  },
  {
    id: '3',
    title: 'The Future of Web Development - Discussion',
    url: 'https://reddit.com/r/webdev/comments/future-web-dev',
    description: 'Community discussion about emerging trends in web development',
    platform: 'reddit',
    author: 'u/webdev_guru',
    publishedAt: '2024-01-14',
    tags: ['web-dev', 'future', 'trends', 'discussion'],
    summary: 'Active discussion about AI, edge computing, and next-gen frameworks.',
    metadata: {
      engagement: { likes: 89, comments: 156 },
      extractedContent: 'The discussion covers AI integration, edge computing...'
    },
    createdAt: '2024-01-16T08:45:00Z',
    isRead: false,
    isFavorite: false
  }
];

export const MultiPlatformBookmarkManager: React.FC<BookmarkManagerProps> = ({
  className,
  onBookmarkAction
}) => {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(mockBookmarks);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['all']);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'platform'>('date');
  const [filterBy, setFilterBy] = useState<'all' | 'unread' | 'favorites'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const getPlatform = (platformId: string) => platforms.find(p => p.id === platformId);

  const filteredBookmarks = bookmarks.filter(bookmark => {
    const matchesPlatform = selectedPlatforms.includes('all') || selectedPlatforms.includes(bookmark.platform);
    const matchesSearch = searchQuery === '' || 
      bookmark.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bookmark.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bookmark.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesFilter = 
      filterBy === 'all' || 
      (filterBy === 'unread' && !bookmark.isRead) ||
      (filterBy === 'favorites' && bookmark.isFavorite);

    return matchesPlatform && matchesSearch && matchesFilter;
  });

  const sortedBookmarks = [...filteredBookmarks].sort((a, b) => {
    switch (sortBy) {
      case 'title':
        return a.title.localeCompare(b.title);
      case 'platform':
        return a.platform.localeCompare(b.platform);
      case 'date':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const togglePlatform = (platformId: string) => {
    if (platformId === 'all') {
      setSelectedPlatforms(['all']);
    } else {
      setSelectedPlatforms(prev => {
        const withoutAll = prev.filter(p => p !== 'all');
        const isSelected = withoutAll.includes(platformId);
        
        if (isSelected) {
          const newSelection = withoutAll.filter(p => p !== platformId);
          return newSelection.length === 0 ? ['all'] : newSelection;
        } else {
          return [...withoutAll, platformId];
        }
      });
    }
  };

  const toggleBookmarkRead = (bookmarkId: string) => {
    setBookmarks(prev => prev.map(b => 
      b.id === bookmarkId ? { ...b, isRead: !b.isRead } : b
    ));
  };

  const toggleBookmarkFavorite = (bookmarkId: string) => {
    setBookmarks(prev => prev.map(b => 
      b.id === bookmarkId ? { ...b, isFavorite: !b.isFavorite } : b
    ));
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={cn("glassmorphism p-6 rounded-xl", className)}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-primary mb-2">📚 Bookmark Manager</h2>
          <p className="text-gray-600">Manage bookmarks from multiple platforms</p>
        </div>
        
        {/* Quick Stats */}
        <div className="flex items-center space-x-4 text-sm">
          <div className="text-center">
            <div className="font-semibold text-actionable">{bookmarks.length}</div>
            <div className="text-gray-500">Total</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-blue-600">{bookmarks.filter(b => !b.isRead).length}</div>
            <div className="text-gray-500">Unread</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-red-500">{bookmarks.filter(b => b.isFavorite).length}</div>
            <div className="text-gray-500">Favorites</div>
          </div>
        </div>
      </div>

      {/* Platform Filters */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Platforms</h3>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => togglePlatform('all')}
            className={cn(
              "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all",
              selectedPlatforms.includes('all')
                ? "bg-primary text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            )}
          >
            <span>🌐</span>
            <span>All Platforms</span>
          </button>
          
          {platforms.filter(p => p.supported).map(platform => (
            <button
              key={platform.id}
              onClick={() => togglePlatform(platform.id)}
              className={cn(
                "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                selectedPlatforms.includes(platform.id)
                  ? `bg-gradient-to-r ${platform.color} text-white`
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              )}
            >
              <span>{platform.icon}</span>
              <span>{platform.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search bookmarks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-actionable focus:border-transparent"
          />
        </div>
        
        <div className="flex gap-2">
          <select
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-actionable"
          >
            <option value="all">All Items</option>
            <option value="unread">Unread</option>
            <option value="favorites">Favorites</option>
          </select>
          
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-actionable"
          >
            <option value="date">Date Added</option>
            <option value="title">Title</option>
            <option value="platform">Platform</option>
          </select>
          
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                "px-3 py-2 text-sm",
                viewMode === 'grid' ? "bg-actionable text-white" : "bg-white text-gray-700 hover:bg-gray-50"
              )}
            >
              ⊞
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                "px-3 py-2 text-sm",
                viewMode === 'list' ? "bg-actionable text-white" : "bg-white text-gray-700 hover:bg-gray-50"
              )}
            >
              ☰
            </button>
          </div>
        </div>
      </div>

      {/* Bookmarks Display */}
      <div className={cn(
        viewMode === 'grid' 
          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          : "space-y-3"
      )}>
        {sortedBookmarks.map(bookmark => {
          const platform = getPlatform(bookmark.platform);
          
          if (viewMode === 'grid') {
            return (
              <div key={bookmark.id} className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
                {/* Platform Badge */}
                <div className="flex items-center justify-between mb-3">
                  <div className={cn(
                    "flex items-center space-x-2 px-2 py-1 rounded-full text-xs font-medium text-white",
                    `bg-gradient-to-r ${platform?.color}`
                  )}>
                    <span>{platform?.icon}</span>
                    <span>{platform?.name}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => toggleBookmarkRead(bookmark.id)}
                      className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors",
                        bookmark.isRead ? "bg-green-500 text-white" : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                      )}
                    >
                      {bookmark.isRead ? '✓' : '●'}
                    </button>
                    <button
                      onClick={() => toggleBookmarkFavorite(bookmark.id)}
                      className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors",
                        bookmark.isFavorite ? "bg-red-500 text-white" : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                      )}
                    >
                      ♥
                    </button>
                  </div>
                </div>

                {/* Thumbnail */}
                {bookmark.metadata.thumbnail && (
                  <div className="w-full h-32 bg-gray-200 rounded-lg mb-3 overflow-hidden">
                    <img 
                      src={bookmark.metadata.thumbnail} 
                      alt={bookmark.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Content */}
                <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">{bookmark.title}</h3>
                {bookmark.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{bookmark.description}</p>
                )}

                {/* Metadata */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                  <span>{bookmark.author}</span>
                  <span>{formatTimeAgo(bookmark.createdAt)}</span>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {bookmark.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      #{tag}
                    </span>
                  ))}
                  {bookmark.tags.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      +{bookmark.tags.length - 3}
                    </span>
                  )}
                </div>

                {/* Engagement */}
                {bookmark.metadata.engagement && (
                  <div className="flex items-center space-x-3 text-xs text-gray-500">
                    {bookmark.metadata.engagement.likes && (
                      <span>👍 {bookmark.metadata.engagement.likes}</span>
                    )}
                    {bookmark.metadata.engagement.shares && (
                      <span>📤 {bookmark.metadata.engagement.shares}</span>
                    )}
                    {bookmark.metadata.engagement.comments && (
                      <span>💬 {bookmark.metadata.engagement.comments}</span>
                    )}
                  </div>
                )}
              </div>
            );
          } else {
            return (
              <div key={bookmark.id} className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start space-x-4">
                  {/* Platform Icon */}
                  <div className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-lg text-white text-lg",
                    `bg-gradient-to-r ${platform?.color}`
                  )}>
                    {platform?.icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-1">{bookmark.title}</h3>
                        {bookmark.description && (
                          <p className="text-sm text-gray-600 mb-2">{bookmark.description}</p>
                        )}
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>{bookmark.author}</span>
                          <span>{formatTimeAgo(bookmark.createdAt)}</span>
                          {bookmark.metadata.readTime && (
                            <span>{bookmark.metadata.readTime} min read</span>
                          )}
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex items-center space-x-2 ml-4">
                        <button
                          onClick={() => toggleBookmarkRead(bookmark.id)}
                          className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors",
                            bookmark.isRead ? "bg-green-500 text-white" : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                          )}
                        >
                          {bookmark.isRead ? '✓' : '●'}
                        </button>
                        <button
                          onClick={() => toggleBookmarkFavorite(bookmark.id)}
                          className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors",
                            bookmark.isFavorite ? "bg-red-500 text-white" : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                          )}
                        >
                          ♥
                        </button>
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 mt-3">
                      {bookmark.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          }
        })}
      </div>

      {/* Empty State */}
      {sortedBookmarks.length === 0 && (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">📌</div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">No bookmarks found</h3>
          <p className="text-gray-600">Try adjusting your filters or search query</p>
        </div>
      )}
    </div>
  );
};

export default MultiPlatformBookmarkManager;
