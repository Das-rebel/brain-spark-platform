import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { cn } from '../../lib/utils';

interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
  tags: string[];
  collection?: string;
  platform: string;
  createdAt: string;
  isSelected?: boolean;
}

interface BulkAction {
  id: string;
  label: string;
  icon: string;
  description: string;
  action: (bookmarks: Bookmark[]) => Promise<void>;
  variant: 'default' | 'destructive' | 'secondary';
  requiresConfirmation: boolean;
}

interface BulkActionsPanelProps {
  bookmarks: Bookmark[];
  selectedBookmarks: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  onBookmarksUpdate: (updatedBookmarks: Bookmark[]) => void;
  className?: string;
}

export const BulkActionsPanel: React.FC<BulkActionsPanelProps> = ({
  bookmarks,
  selectedBookmarks,
  onSelectionChange,
  onBookmarksUpdate,
  className
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState<string | null>(null);
  const [availableCollections, setAvailableCollections] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);

  const selectedBookmarkObjects = bookmarks.filter(bookmark => 
    selectedBookmarks.includes(bookmark.id)
  );

  useEffect(() => {
    // Extract unique collections and tags from all bookmarks
    const collections = [...new Set(bookmarks.map(b => b.collection).filter(Boolean))];
    const tags = [...new Set(bookmarks.flatMap(b => b.tags))];
    setAvailableCollections(collections as string[]);
    setAvailableTags(tags);
  }, [bookmarks]);

  const bulkActions: BulkAction[] = [
    {
      id: 'select-all',
      label: 'Select All',
      icon: '☑️',
      description: 'Select all visible bookmarks',
      action: async () => {
        const allIds = bookmarks.map(b => b.id);
        onSelectionChange(allIds);
      },
      variant: 'default',
      requiresConfirmation: false
    },
    {
      id: 'deselect-all',
      label: 'Deselect All',
      icon: '☐',
      description: 'Clear all selections',
      action: async () => {
        onSelectionChange([]);
      },
      variant: 'default',
      requiresConfirmation: false
    },
    {
      id: 'add-tags',
      label: 'Add Tags',
      icon: '🏷️',
      description: 'Add tags to selected bookmarks',
      action: async () => {
        const newTags = prompt('Enter tags (comma-separated):');
        if (newTags) {
          const tagsToAdd = newTags.split(',').map(tag => tag.trim()).filter(Boolean);
          const updatedBookmarks = bookmarks.map(bookmark => {
            if (selectedBookmarks.includes(bookmark.id)) {
              const existingTags = bookmark.tags || [];
              const uniqueTags = [...new Set([...existingTags, ...tagsToAdd])];
              return { ...bookmark, tags: uniqueTags };
            }
            return bookmark;
          });
          onBookmarksUpdate(updatedBookmarks);
        }
      },
      variant: 'default',
      requiresConfirmation: false
    },
    {
      id: 'move-to-collection',
      label: 'Move to Collection',
      icon: '📁',
      description: 'Move selected bookmarks to a collection',
      action: async () => {
        const collection = prompt('Enter collection name:');
        if (collection) {
          const updatedBookmarks = bookmarks.map(bookmark => {
            if (selectedBookmarks.includes(bookmark.id)) {
              return { ...bookmark, collection: collection.trim() };
            }
            return bookmark;
          });
          onBookmarksUpdate(updatedBookmarks);
        }
      },
      variant: 'default',
      requiresConfirmation: false
    },
    {
      id: 'export-selected',
      label: 'Export Selected',
      icon: '📤',
      description: 'Export selected bookmarks to JSON/CSV',
      action: async () => {
        const format = prompt('Export format (json/csv):', 'json');
        if (format === 'json') {
          const dataStr = JSON.stringify(selectedBookmarkObjects, null, 2);
          const dataBlob = new Blob([dataStr], { type: 'application/json' });
          const url = URL.createObjectURL(dataBlob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `bookmarks-${new Date().toISOString().split('T')[0]}.json`;
          link.click();
        } else if (format === 'csv') {
          const csvContent = [
            ['Title', 'URL', 'Description', 'Tags', 'Collection', 'Platform', 'Created'],
            ...selectedBookmarkObjects.map(bookmark => [
              bookmark.title,
              bookmark.url,
              bookmark.description || '',
              bookmark.tags.join(';'),
              bookmark.collection || '',
              bookmark.platform,
              bookmark.createdAt
            ])
          ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
          
          const dataBlob = new Blob([csvContent], { type: 'text/csv' });
          const url = URL.createObjectURL(dataBlob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `bookmarks-${new Date().toISOString().split('T')[0]}.csv`;
          link.click();
        }
      },
      variant: 'default',
      requiresConfirmation: false
    },
    {
      id: 'delete-selected',
      label: 'Delete Selected',
      icon: '🗑️',
      description: 'Permanently delete selected bookmarks',
      action: async () => {
        const updatedBookmarks = bookmarks.filter(bookmark => 
          !selectedBookmarks.includes(bookmark.id)
        );
        onBookmarksUpdate(updatedBookmarks);
        onSelectionChange([]);
      },
      variant: 'destructive',
      requiresConfirmation: true
    }
  ];

  const handleBulkAction = async (action: BulkAction) => {
    if (action.requiresConfirmation) {
      setShowConfirmation(action.id);
      return;
    }

    setIsProcessing(true);
    try {
      await action.action(selectedBookmarkObjects);
    } catch (error) {
      console.error('Error executing bulk action:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmAction = async (actionId: string) => {
    const action = bulkActions.find(a => a.id === actionId);
    if (action) {
      setIsProcessing(true);
      try {
        await action.action(selectedBookmarkObjects);
      } catch (error) {
        console.error('Error executing bulk action:', error);
      } finally {
        setIsProcessing(false);
        setShowConfirmation(null);
      }
    }
  };

  const getActionButtonVariant = (variant: string) => {
    switch (variant) {
      case 'destructive': return 'bg-red-500 hover:bg-red-600 text-white';
      case 'secondary': return 'bg-gray-500 hover:bg-gray-600 text-white';
      default: return 'bg-blue-500 hover:bg-blue-600 text-white';
    }
  };

  if (selectedBookmarks.length === 0 && !isExpanded) {
    return null;
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Selection Summary */}
      {selectedBookmarks.length > 0 && (
        <Card className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Badge className="bg-blue-100 text-blue-800">
                  {selectedBookmarks.length} selected
                </Badge>
                <span className="text-sm text-gray-600">
                  {selectedBookmarks.length === 1 ? 'bookmark' : 'bookmarks'}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onSelectionChange([])}
                className="text-gray-500 hover:text-gray-700"
              >
                Clear Selection
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bulk Actions Panel */}
      <Card className="bg-white/20 backdrop-blur-md border border-white/20 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span>⚡</span>
              <span>Bulk Actions</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-gray-500 hover:text-gray-700"
            >
              {isExpanded ? '▼' : '▶'}
            </Button>
          </CardTitle>
        </CardHeader>
        
        {isExpanded && (
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {bulkActions.map((action) => (
                <Button
                  key={action.id}
                  onClick={() => handleBulkAction(action)}
                  disabled={isProcessing || (selectedBookmarks.length === 0 && !['select-all', 'deselect-all'].includes(action.id))}
                  className={cn(
                    'flex flex-col items-center space-y-2 p-4 h-auto text-center transition-all duration-200',
                    getActionButtonVariant(action.variant),
                    isProcessing && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  <span className="text-2xl">{action.icon}</span>
                  <div className="space-y-1">
                    <div className="font-medium">{action.label}</div>
                    <div className="text-xs opacity-80">{action.description}</div>
                  </div>
                </Button>
              ))}
            </div>

            {/* Quick Stats */}
            {selectedBookmarks.length > 0 && (
              <div className="mt-6 p-4 bg-white/10 rounded-lg border border-white/20">
                <h4 className="font-semibold text-gray-700 mb-3">Selection Summary</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-gray-500">Platforms</div>
                    <div className="font-medium">
                      {[...new Set(selectedBookmarkObjects.map(b => b.platform))].length}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500">Collections</div>
                    <div className="font-medium">
                      {[...new Set(selectedBookmarkObjects.map(b => b.collection).filter(Boolean))].length}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500">Unique Tags</div>
                    <div className="font-medium">
                      {[...new Set(selectedBookmarkObjects.flatMap(b => b.tags))].length}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500">Total Tags</div>
                    <div className="font-medium">
                      {selectedBookmarkObjects.reduce((sum, b) => sum + b.tags.length, 0)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="bg-white/20 backdrop-blur-md border border-white/20 shadow-xl max-w-md mx-4">
            <CardHeader>
              <CardTitle className="text-red-600">⚠️ Confirm Action</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                Are you sure you want to delete {selectedBookmarks.length} bookmark{selectedBookmarks.length === 1 ? '' : 's'}? 
                This action cannot be undone.
              </p>
              <div className="flex space-x-3">
                <Button
                  onClick={() => confirmAction(showConfirmation)}
                  className="bg-red-500 hover:bg-red-600 text-white"
                >
                  Yes, Delete
                </Button>
                <Button
                  onClick={() => setShowConfirmation(null)}
                  variant="ghost"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default BulkActionsPanel;
