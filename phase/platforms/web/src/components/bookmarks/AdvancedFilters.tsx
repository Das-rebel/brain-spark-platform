/* Brain Spark Knowledge Management Platform - Advanced Bookmark Filters */
/* Multi-dimensional filtering system for bookmarks */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../../shared/components/ui/Card/Card';
import { Button } from '../../../../../shared/components/ui/Button/Button';
import { Badge } from '../../../../../shared/components/ui/Badge/Badge';
import type { Bookmark, FilterOptions } from './BookmarkManager';

export interface AdvancedFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: Partial<FilterOptions>) => void;
  bookmarks: Bookmark[];
}

const platformOptions = [
  { key: 'twitter', label: 'Twitter', icon: '🐦', color: 'bg-blue-500' },
  { key: 'github', label: 'GitHub', icon: '⚡', color: 'bg-gray-800' },
  { key: 'reddit', label: 'Reddit', icon: '🔴', color: 'bg-orange-500' },
  { key: 'medium', label: 'Medium', icon: '📝', color: 'bg-green-600' },
  { key: 'linkedin', label: 'LinkedIn', icon: '💼', color: 'bg-blue-700' },
  { key: 'notion', label: 'Notion', icon: '📋', color: 'bg-gray-900' },
  { key: 'other', label: 'Other', icon: '🔗', color: 'bg-gray-500' }
];

const statusOptions = [
  { key: 'unread', label: 'Unread', icon: '📌', color: 'bg-yellow-500' },
  { key: 'reading', label: 'Reading', icon: '👁️', color: 'bg-blue-500' },
  { key: 'read', label: 'Read', icon: '✅', color: 'bg-green-500' }
];

const priorityOptions = [
  { key: 'high', label: 'High', icon: '🔴', color: 'bg-red-500' },
  { key: 'medium', label: 'Medium', icon: '🟡', color: 'bg-yellow-500' },
  { key: 'low', label: 'Low', icon: '🟢', color: 'bg-green-500' }
];

export const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({
  filters,
  onFiltersChange,
  bookmarks
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchInput, setSearchInput] = useState(filters.searchQuery);

  // Get available tags from bookmarks
  const availableTags = React.useMemo(() => {
    const tagCounts = new Map<string, number>();
    bookmarks.forEach(bookmark => {
      bookmark.tags.forEach(tag => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      });
    });
    
    return Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag, count]) => ({ tag, count }));
  }, [bookmarks]);

  // Get available collections
  const availableCollections = React.useMemo(() => {
    const collections = new Set<string>();
    bookmarks.forEach(bookmark => {
      if (bookmark.collection) {
        collections.add(bookmark.collection);
      }
    });
    return Array.from(collections).sort();
  }, [bookmarks]);

  const handleArrayFilterChange = (
    filterKey: keyof FilterOptions,
    value: string,
    isSelected: boolean
  ) => {
    const currentArray = filters[filterKey] as string[];
    const newArray = isSelected
      ? [...currentArray, value]
      : currentArray.filter(item => item !== value);
    
    onFiltersChange({ [filterKey]: newArray });
  };

  const handleSearchChange = (query: string) => {
    setSearchInput(query);
    onFiltersChange({ searchQuery: query });
  };

  const clearAllFilters = () => {
    setSearchInput('');
    onFiltersChange({
      platform: [],
      tags: [],
      status: [],
      priority: [],
      collections: [],
      searchQuery: '',
      dateRange: null
    });
  };

  const hasActiveFilters = 
    filters.platform.length > 0 ||
    filters.tags.length > 0 ||
    filters.status.length > 0 ||
    filters.priority.length > 0 ||
    filters.collections.length > 0 ||
    filters.searchQuery.length > 0 ||
    filters.dateRange !== null;

  const activeFilterCount = 
    filters.platform.length +
    filters.tags.length +
    filters.status.length +
    filters.priority.length +
    filters.collections.length +
    (filters.searchQuery ? 1 : 0) +
    (filters.dateRange ? 1 : 0);

  return (
    <Card variant="glassmorphism" className="brain-spark-hover">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            🔍 Filters & Search
            {hasActiveFilters && (
              <Badge variant="actionable" size="sm">
                {activeFilterCount} active
              </Badge>
            )}
          </CardTitle>
          
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearAllFilters}>
                Clear All
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? '▲' : '▼'}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Search Bar */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Search</label>
          <div className="relative">
            <input
              type="text"
              placeholder="Search titles, descriptions, tags, or AI summaries..."
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full px-3 py-2 pl-10 border rounded-lg focus:ring-2 focus:ring-actionable focus:border-actionable"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              🔍
            </div>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Platform Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Platforms</label>
            <div className="flex flex-wrap gap-1">
              {platformOptions.map(platform => {
                const isSelected = filters.platform.includes(platform.key);
                const count = bookmarks.filter(b => b.platform === platform.key).length;
                
                return (
                  <Button
                    key={platform.key}
                    variant={isSelected ? 'primary' : 'outline'}
                    size="sm"
                    className={`h-8 px-2 text-xs ${
                      isSelected ? `${platform.color} text-white` : ''
                    }`}
                    onClick={() => handleArrayFilterChange('platform', platform.key, !isSelected)}
                    disabled={count === 0}
                  >
                    <span className="mr-1">{platform.icon}</span>
                    {platform.label}
                    <Badge variant="outline" size="sm" className="ml-1 text-xs">
                      {count}
                    </Badge>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Status Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Status</label>
            <div className="flex flex-wrap gap-1">
              {statusOptions.map(status => {
                const isSelected = filters.status.includes(status.key);
                const count = bookmarks.filter(b => b.status === status.key).length;
                
                return (
                  <Button
                    key={status.key}
                    variant={isSelected ? 'primary' : 'outline'}
                    size="sm"
                    className="h-8 px-2 text-xs"
                    onClick={() => handleArrayFilterChange('status', status.key, !isSelected)}
                    disabled={count === 0}
                  >
                    <span className="mr-1">{status.icon}</span>
                    {status.label}
                    <Badge variant="outline" size="sm" className="ml-1 text-xs">
                      {count}
                    </Badge>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Priority Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Priority</label>
            <div className="flex flex-wrap gap-1">
              {priorityOptions.map(priority => {
                const isSelected = filters.priority.includes(priority.key);
                const count = bookmarks.filter(b => b.priority === priority.key).length;
                
                return (
                  <Button
                    key={priority.key}
                    variant={isSelected ? 'primary' : 'outline'}
                    size="sm"
                    className="h-8 px-2 text-xs"
                    onClick={() => handleArrayFilterChange('priority', priority.key, !isSelected)}
                    disabled={count === 0}
                  >
                    <span className="mr-1">{priority.icon}</span>
                    {priority.label}
                    <Badge variant="outline" size="sm" className="ml-1 text-xs">
                      {count}
                    </Badge>
                  </Button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Expanded Filters */}
        {isExpanded && (
          <div className="space-y-4 pt-4 border-t">
            {/* Tags Filter */}
            {availableTags.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Tags</label>
                <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto">
                  {availableTags.slice(0, 20).map(({ tag, count }) => {
                    const isSelected = filters.tags.includes(tag);
                    
                    return (
                      <Button
                        key={tag}
                        variant={isSelected ? 'primary' : 'outline'}
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => handleArrayFilterChange('tags', tag, !isSelected)}
                      >
                        {tag}
                        <Badge variant="outline" size="sm" className="ml-1 text-xs">
                          {count}
                        </Badge>
                      </Button>
                    );
                  })}
                  {availableTags.length > 20 && (
                    <Badge variant="outline" size="sm">
                      +{availableTags.length - 20} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Collections Filter */}
            {availableCollections.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Collections</label>
                <div className="flex flex-wrap gap-1">
                  {availableCollections.map(collection => {
                    const isSelected = filters.collections.includes(collection);
                    const count = bookmarks.filter(b => b.collection === collection).length;
                    
                    return (
                      <Button
                        key={collection}
                        variant={isSelected ? 'primary' : 'outline'}
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => handleArrayFilterChange('collections', collection, !isSelected)}
                      >
                        📁 {collection}
                        <Badge variant="outline" size="sm" className="ml-1 text-xs">
                          {count}
                        </Badge>
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Date Range Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Date Range</label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-muted-foreground">From</label>
                  <input
                    type="date"
                    value={filters.dateRange?.[0] || ''}
                    onChange={(e) => onFiltersChange({
                      dateRange: e.target.value 
                        ? [e.target.value, filters.dateRange?.[1] || '']
                        : null
                    })}
                    className="w-full px-2 py-1 text-sm border rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">To</label>
                  <input
                    type="date"
                    value={filters.dateRange?.[1] || ''}
                    onChange={(e) => onFiltersChange({
                      dateRange: e.target.value
                        ? [filters.dateRange?.[0] || '', e.target.value]
                        : null
                    })}
                    className="w-full px-2 py-1 text-sm border rounded"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <div className="pt-4 border-t">
            <div className="flex flex-wrap gap-2">
              {filters.platform.map(platform => (
                <Badge
                  key={platform}
                  variant="actionable"
                  className="cursor-pointer"
                  onClick={() => handleArrayFilterChange('platform', platform, false)}
                >
                  {platformOptions.find(p => p.key === platform)?.icon} {platform} ✕
                </Badge>
              ))}
              {filters.status.map(status => (
                <Badge
                  key={status}
                  variant="actionable"
                  className="cursor-pointer"
                  onClick={() => handleArrayFilterChange('status', status, false)}
                >
                  {statusOptions.find(s => s.key === status)?.icon} {status} ✕
                </Badge>
              ))}
              {filters.priority.map(priority => (
                <Badge
                  key={priority}
                  variant="actionable"
                  className="cursor-pointer"
                  onClick={() => handleArrayFilterChange('priority', priority, false)}
                >
                  {priorityOptions.find(p => p.key === priority)?.icon} {priority} ✕
                </Badge>
              ))}
              {filters.tags.map(tag => (
                <Badge
                  key={tag}
                  variant="actionable"
                  className="cursor-pointer"
                  onClick={() => handleArrayFilterChange('tags', tag, false)}
                >
                  #{tag} ✕
                </Badge>
              ))}
              {filters.collections.map(collection => (
                <Badge
                  key={collection}
                  variant="actionable"
                  className="cursor-pointer"
                  onClick={() => handleArrayFilterChange('collections', collection, false)}
                >
                  📁 {collection} ✕
                </Badge>
              ))}
              {filters.searchQuery && (
                <Badge
                  variant="actionable"
                  className="cursor-pointer"
                  onClick={() => handleSearchChange('')}
                >
                  Search: "{filters.searchQuery}" ✕
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};