import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { Button, Input, Checkbox, Badge, Dropdown } from '../ui';
import type { SearchFilters, SearchContentType } from '../../types';

interface FilterPanelProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  onClose: () => void;
  className?: string;
}

const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onChange,
  onClose,
  className,
}) => {
  const { state: bookmarkState } = useBookmarks();
  const [tempFilters, setTempFilters] = useState<SearchFilters>(filters);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [availableDomains, setAvailableDomains] = useState<string[]>([]);

  // Extract available tags and domains from bookmarks
  useEffect(() => {
    const tags = Array.from(new Set(bookmarkState.bookmarks.flatMap(b => b.tags)));
    const domains = Array.from(new Set(
      bookmarkState.bookmarks.map(b => {
        try {
          return new URL(b.url).hostname;
        } catch {
          return '';
        }
      }).filter(d => d)
    ));

    setAvailableTags(tags.sort());
    setAvailableDomains(domains.sort());
  }, [bookmarkState.bookmarks]);

  // Sync temp filters with props
  useEffect(() => {
    setTempFilters(filters);
  }, [filters]);

  const handleTempFilterChange = (key: keyof SearchFilters, value: any) => {
    setTempFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleApplyFilters = () => {
    onChange(tempFilters);
  };

  const handleClearFilters = () => {
    const clearedFilters: SearchFilters = {};
    setTempFilters(clearedFilters);
    onChange(clearedFilters);
  };

  const handleTagToggle = (tag: string) => {
    const currentTags = tempFilters.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];
    
    handleTempFilterChange('tags', newTags.length > 0 ? newTags : undefined);
  };

  const handleDomainToggle = (domain: string) => {
    const currentDomains = tempFilters.domains || [];
    const newDomains = currentDomains.includes(domain)
      ? currentDomains.filter(d => d !== domain)
      : [...currentDomains, domain];
    
    handleTempFilterChange('domains', newDomains.length > 0 ? newDomains : undefined);
  };

  const handleCollectionToggle = (collectionId: string) => {
    const currentCollections = tempFilters.collections || [];
    const newCollections = currentCollections.includes(collectionId)
      ? currentCollections.filter(c => c !== collectionId)
      : [...currentCollections, collectionId];
    
    handleTempFilterChange('collections', newCollections.length > 0 ? newCollections : undefined);
  };

  const handleContentTypeToggle = (contentType: SearchContentType) => {
    const currentTypes = tempFilters.content_type || [];
    const newTypes = currentTypes.includes(contentType)
      ? currentTypes.filter(t => t !== contentType)
      : [...currentTypes, contentType];
    
    handleTempFilterChange('content_type', newTypes.length > 0 ? newTypes : undefined);
  };

  const contentTypes: Array<{ value: SearchContentType; label: string; icon: string }> = [
    { value: 'article', label: 'Articles', icon: '📰' },
    { value: 'video', label: 'Videos', icon: '🎥' },
    { value: 'image', label: 'Images', icon: '🖼️' },
    { value: 'document', label: 'Documents', icon: '📄' },
    { value: 'social', label: 'Social', icon: '💬' },
    { value: 'tool', label: 'Tools', icon: '🔧' },
    { value: 'other', label: 'Other', icon: '📎' },
  ];

  const getActiveFilterCount = () => {
    let count = 0;
    if (tempFilters.tags?.length) count++;
    if (tempFilters.collections?.length) count++;
    if (tempFilters.domains?.length) count++;
    if (tempFilters.content_type?.length) count++;
    if (tempFilters.date_from || tempFilters.date_to) count++;
    if (tempFilters.is_thread !== undefined) count++;
    if (tempFilters.has_content) count++;
    if (tempFilters.favorite_only) count++;
    return count;
  };

  return (
    <div className={cn(
      "bg-white border border-sage-300 rounded-xl shadow-floating p-6",
      "space-y-6",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-ink-700 flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z"/>
          </svg>
          Advanced Filters
        </h3>
        
        <div className="flex items-center gap-2">
          <span className="text-sm text-ink-500">
            {getActiveFilterCount()} active
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="p-1 h-8 w-8"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Date Range */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-ink-700 flex items-center gap-2">
            <span>📅</span>
            Date Range
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Input
                type="date"
                value={tempFilters.date_from || ''}
                onChange={(e) => handleTempFilterChange('date_from', e.target.value || undefined)}
                placeholder="From date"
                className="text-sm"
              />
              <span className="text-xs text-ink-500 mt-1 block">From</span>
            </div>
            <div>
              <Input
                type="date"
                value={tempFilters.date_to || ''}
                onChange={(e) => handleTempFilterChange('date_to', e.target.value || undefined)}
                placeholder="To date"
                className="text-sm"
              />
              <span className="text-xs text-ink-500 mt-1 block">To</span>
            </div>
          </div>
        </div>

        {/* Content Type */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-ink-700 flex items-center gap-2">
            <span>📋</span>
            Content Type
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {contentTypes.map(({ value, label, icon }) => (
              <label
                key={value}
                className={cn(
                  "flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all",
                  tempFilters.content_type?.includes(value)
                    ? "border-sage-400 bg-sage-50"
                    : "border-sage-200 hover:border-sage-300"
                )}
              >
                <Checkbox
                  checked={tempFilters.content_type?.includes(value) || false}
                  onChange={() => handleContentTypeToggle(value)}
                  className="sr-only"
                />
                <span className="text-lg">{icon}</span>
                <span className="text-sm text-ink-700">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Tags */}
        {availableTags.length > 0 && (
          <div className="space-y-3">
            <label className="text-sm font-medium text-ink-700 flex items-center gap-2">
              <span>#</span>
              Tags ({tempFilters.tags?.length || 0} selected)
            </label>
            <div className="max-h-32 overflow-y-auto border border-sage-200 rounded-lg p-3">
              <div className="flex flex-wrap gap-2">
                {availableTags.map(tag => (
                  <Badge
                    key={tag}
                    variant={tempFilters.tags?.includes(tag) ? "default" : "outline"}
                    className={cn(
                      "cursor-pointer transition-all hover:scale-105",
                      tempFilters.tags?.includes(tag)
                        ? "bg-sage-500 text-white"
                        : "hover:bg-sage-100"
                    )}
                    onClick={() => handleTagToggle(tag)}
                  >
                    #{tag}
                  </Badge>
                ))}
                {availableTags.length === 0 && (
                  <span className="text-sm text-ink-500">No tags available</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Collections */}
        {bookmarkState.collections.length > 0 && (
          <div className="space-y-3">
            <label className="text-sm font-medium text-ink-700 flex items-center gap-2">
              <span>📁</span>
              Collections ({tempFilters.collections?.length || 0} selected)
            </label>
            <div className="max-h-32 overflow-y-auto border border-sage-200 rounded-lg p-3">
              <div className="space-y-2">
                {bookmarkState.collections.map(collection => (
                  <label
                    key={collection.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-sage-50 cursor-pointer"
                  >
                    <Checkbox
                      checked={tempFilters.collections?.includes(collection.id) || false}
                      onChange={() => handleCollectionToggle(collection.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-ink-700 truncate">{collection.name}</div>
                      <div className="text-xs text-ink-500">
                        {collection.bookmark_ids.length} bookmarks
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Domains */}
        {availableDomains.length > 0 && (
          <div className="space-y-3">
            <label className="text-sm font-medium text-ink-700 flex items-center gap-2">
              <span>🌐</span>
              Domains ({tempFilters.domains?.length || 0} selected)
            </label>
            <div className="max-h-32 overflow-y-auto border border-sage-200 rounded-lg p-3">
              <div className="space-y-2">
                {availableDomains.slice(0, 20).map(domain => (
                  <label
                    key={domain}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-sage-50 cursor-pointer"
                  >
                    <Checkbox
                      checked={tempFilters.domains?.includes(domain) || false}
                      onChange={() => handleDomainToggle(domain)}
                    />
                    <span className="text-sm text-ink-700 flex-1 truncate">{domain}</span>
                  </label>
                ))}
                {availableDomains.length > 20 && (
                  <div className="text-xs text-ink-500 text-center py-2">
                    +{availableDomains.length - 20} more domains
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Boolean Filters */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-ink-700 flex items-center gap-2">
            <span>⚙️</span>
            Additional Filters
          </label>
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 rounded-lg border border-sage-200 hover:bg-sage-50 cursor-pointer">
              <Checkbox
                checked={tempFilters.is_thread || false}
                onChange={(checked) => handleTempFilterChange('is_thread', checked || undefined)}
              />
              <div className="flex-1">
                <div className="text-sm text-ink-700">Thread bookmarks only</div>
                <div className="text-xs text-ink-500">Show only bookmarks that are part of a thread</div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-lg border border-sage-200 hover:bg-sage-50 cursor-pointer">
              <Checkbox
                checked={tempFilters.has_content || false}
                onChange={(checked) => handleTempFilterChange('has_content', checked || undefined)}
              />
              <div className="flex-1">
                <div className="text-sm text-ink-700">Has content</div>
                <div className="text-xs text-ink-500">Show only bookmarks with extracted content</div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-lg border border-sage-200 hover:bg-sage-50 cursor-pointer">
              <Checkbox
                checked={tempFilters.favorite_only || false}
                onChange={(checked) => handleTempFilterChange('favorite_only', checked || undefined)}
              />
              <div className="flex-1">
                <div className="text-sm text-ink-700">Favorites only</div>
                <div className="text-xs text-ink-500">Show only bookmarks marked as favorites</div>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-sage-200">
        <Button
          variant="ghost"
          onClick={handleClearFilters}
          className="text-ink-500 hover:text-ink-700"
        >
          Clear All Filters
        </Button>
        
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            onClick={handleApplyFilters}
            className="bg-sage-500 hover:bg-sage-600"
          >
            Apply Filters
            {getActiveFilterCount() > 0 && (
              <Badge className="ml-2 bg-white text-sage-600 text-xs">
                {getActiveFilterCount()}
              </Badge>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;