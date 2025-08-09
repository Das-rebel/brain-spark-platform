import React, { useState, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import Fuse from 'fuse.js';
import { useHotkeys } from 'react-hotkeys-hook';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { useCollections } from '../../contexts/CollectionContext';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Dropdown, Modal } from '../ui';
import type { Bookmark, DragDropResult } from '../../types';

interface BookmarkManagerProps {
  collectionId?: string;
  viewMode?: 'grid' | 'list' | 'compact';
}

interface BookmarkItem extends Bookmark {
  domain: string;
}

const BookmarkManager: React.FC<BookmarkManagerProps> = ({ 
  collectionId, 
  viewMode = 'grid' 
}) => {
  const { state, updateBookmark, deleteBookmark, setSelectedBookmarks, toggleBookmarkSelection } = useBookmarks();
  const { 
    state: collectionState, 
    addBookmarkToCollection, 
    removeBookmarkFromCollection,
    moveBookmarkBetweenCollections,
    handleDragEnd: handleCollectionDragEnd 
  } = useCollections();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'alphabetical' | 'domain'>('newest');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [bookmarkToDelete, setBookmarkToDelete] = useState<string | null>(null);
  const [localViewMode, setLocalViewMode] = useState(viewMode);
  const [showCollectionSelector, setShowCollectionSelector] = useState(false);
  const [bookmarkToMove, setBookmarkToMove] = useState<string | null>(null);
  const [selectedTargetCollection, setSelectedTargetCollection] = useState<string>('');

  // Enhanced bookmark data with domain extraction
  const bookmarkItems: BookmarkItem[] = useMemo(() => {
    return state.bookmarks.map(bookmark => ({
      ...bookmark,
      domain: new URL(bookmark.url).hostname
    }));
  }, [state.bookmarks]);

  // Setup fuzzy search
  const fuse = useMemo(() => {
    return new Fuse(bookmarkItems, {
      keys: ['title', 'description', 'tags', 'domain'],
      threshold: 0.3,
      includeScore: true,
    });
  }, [bookmarkItems]);

  // Get all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    bookmarkItems.forEach(bookmark => {
      bookmark.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [bookmarkItems]);

  // Filter and sort bookmarks
  const filteredBookmarks = useMemo(() => {
    let filtered = bookmarkItems;

    // Apply search filter
    if (searchQuery.trim()) {
      const results = fuse.search(searchQuery);
      filtered = results.map(result => result.item);
    }

    // Apply tag filter
    if (selectedTags.length > 0) {
      filtered = filtered.filter(bookmark =>
        selectedTags.some(tag => bookmark.tags.includes(tag))
      );
    }

    // Apply collection filter
    if (collectionId) {
      const collection = state.collections.find(c => c.id === collectionId);
      if (collection) {
        filtered = filtered.filter(bookmark => 
          collection.bookmark_ids.includes(bookmark.id)
        );
      }
    }

    // Sort bookmarks
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        case 'domain':
          return a.domain.localeCompare(b.domain);
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'newest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return filtered;
  }, [bookmarkItems, searchQuery, selectedTags, sortBy, collectionId, state.collections, fuse]);

  // Keyboard shortcuts
  useHotkeys('ctrl+a, cmd+a', (e) => {
    e.preventDefault();
    setSelectedBookmarks(filteredBookmarks.map(b => b.id));
  });

  useHotkeys('escape', () => {
    setSelectedBookmarks([]);
    setSearchQuery('');
  });

  useHotkeys('delete', () => {
    if (state.selectedBookmarks.length > 0) {
      handleDeleteSelected();
    }
  });

  // Enhanced drag and drop handler for collections integration
  const handleDragEnd = async (result: any) => {
    if (!result.destination) return;

    const { draggableId, source, destination, type } = result;

    try {
      if (type === 'bookmark') {
        // Handle bookmark drag and drop
        if (source.droppableId !== destination.droppableId) {
          // Moving between collections
          if (source.droppableId === 'bookmarks' && destination.droppableId.startsWith('collection-')) {
            // Adding to collection
            const targetCollectionId = destination.droppableId.replace('collection-', '');
            await addBookmarkToCollection(targetCollectionId, draggableId);
          } else if (source.droppableId.startsWith('collection-') && destination.droppableId === 'bookmarks') {
            // Removing from collection
            const sourceCollectionId = source.droppableId.replace('collection-', '');
            await removeBookmarkFromCollection(sourceCollectionId, draggableId);
          } else if (source.droppableId.startsWith('collection-') && destination.droppableId.startsWith('collection-')) {
            // Moving between collections
            const sourceCollectionId = source.droppableId.replace('collection-', '');
            const targetCollectionId = destination.droppableId.replace('collection-', '');
            await moveBookmarkBetweenCollections(draggableId, sourceCollectionId, targetCollectionId);
          }
        } else {
          // Reordering within same area
          const items = Array.from(filteredBookmarks);
          const [reorderedItem] = items.splice(source.index, 1);
          items.splice(destination.index, 0, reorderedItem);
          
          // In a real implementation, you'd update the bookmark order in the database
          console.log('Reordered bookmarks:', items.map(item => item.title));
        }
      } else {
        // Handle collection drag and drop
        const dragDropResult: DragDropResult = {
          draggableId,
          type: type as 'collection',
          source,
          destination,
        };
        await handleCollectionDragEnd(dragDropResult);
      }
    } catch (error) {
      console.error('Drag and drop operation failed:', error);
    }
  };

  const handleDeleteSelected = () => {
    if (state.selectedBookmarks.length === 1) {
      setBookmarkToDelete(state.selectedBookmarks[0]);
      setIsDeleteModalOpen(true);
    } else if (state.selectedBookmarks.length > 1) {
      // Handle multiple deletion
      state.selectedBookmarks.forEach(id => deleteBookmark(id));
      setSelectedBookmarks([]);
    }
  };

  const confirmDelete = () => {
    if (bookmarkToDelete) {
      deleteBookmark(bookmarkToDelete);
      setBookmarkToDelete(null);
      setIsDeleteModalOpen(false);
      setSelectedBookmarks([]);
    }
  };

  const handleToggleFavorite = async (bookmarkId: string) => {
    const bookmark = state.bookmarks.find(b => b.id === bookmarkId);
    if (bookmark) {
      // Toggle favorite status (we'll add this field to the bookmark type later)
      await updateBookmark(bookmarkId, {
        // favorite: !bookmark.favorite
      });
    }
  };

  // Collection management functions
  const handleAddToCollection = (bookmarkId: string) => {
    setBookmarkToMove(bookmarkId);
    setShowCollectionSelector(true);
  };

  const handleMoveToCollection = async () => {
    if (!bookmarkToMove || !selectedTargetCollection) return;

    try {
      if (collectionId) {
        // Moving from current collection to target collection
        await moveBookmarkBetweenCollections(bookmarkToMove, collectionId, selectedTargetCollection);
      } else {
        // Adding to collection from unorganized bookmarks
        await addBookmarkToCollection(selectedTargetCollection, bookmarkToMove);
      }
      
      setShowCollectionSelector(false);
      setBookmarkToMove(null);
      setSelectedTargetCollection('');
    } catch (error) {
      console.error('Failed to move bookmark to collection:', error);
    }
  };

  const handleRemoveFromCurrentCollection = async (bookmarkId: string) => {
    if (!collectionId) return;
    
    try {
      await removeBookmarkFromCollection(collectionId, bookmarkId);
    } catch (error) {
      console.error('Failed to remove bookmark from collection:', error);
    }
  };

  const getBookmarkCollections = (bookmarkId: string) => {
    return collectionState.collections.filter(collection => 
      collection.bookmark_ids.includes(bookmarkId)
    );
  };

  const tagOptions = allTags.map(tag => ({
    label: tag,
    value: tag,
  }));

  const sortOptions = [
    { label: 'Newest First', value: 'newest' },
    { label: 'Oldest First', value: 'oldest' },
    { label: 'Alphabetical', value: 'alphabetical' },
    { label: 'By Domain', value: 'domain' },
  ];

  const viewModeOptions = [
    { label: 'Grid View', value: 'grid' },
    { label: 'List View', value: 'list' },
    { label: 'Compact View', value: 'compact' },
  ];

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search bookmarks... (Ctrl/Cmd + K)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex gap-2">
              <Dropdown
                options={tagOptions}
                placeholder="Filter by tags"
                onSelect={(value) => {
                  if (!selectedTags.includes(value)) {
                    setSelectedTags([...selectedTags, value]);
                  }
                }}
              />
              <Dropdown
                options={sortOptions}
                value={sortBy}
                onSelect={(value) => setSortBy(value as any)}
                placeholder="Sort by"
              />
              <Dropdown
                options={viewModeOptions}
                value={localViewMode}
                onSelect={(value) => setLocalViewMode(value as any)}
                placeholder="View mode"
              />
            </div>
          </div>

          {/* Active filters */}
          {selectedTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="text-sm text-ink-600">Filters:</span>
              {selectedTags.map(tag => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => setSelectedTags(selectedTags.filter(t => t !== tag))}
                >
                  {tag} ×
                </Badge>
              ))}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedTags([])}
                className="text-xs"
              >
                Clear all
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selection Actions */}
      {state.selectedBookmarks.length > 0 && (
        <Card className="border-sage-300 bg-sage-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-sage-700">
                {state.selectedBookmarks.length} bookmark(s) selected
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedBookmarks([])}
                >
                  Clear Selection
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteSelected}
                >
                  Delete Selected
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bookmark Grid/List */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="bookmarks">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className={
                localViewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                  : localViewMode === 'list'
                  ? 'space-y-4'
                  : 'space-y-2'
              }
            >
              {filteredBookmarks.map((bookmark, index) => (
                <Draggable key={bookmark.id} draggableId={bookmark.id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className={`${snapshot.isDragging ? 'rotate-2 scale-105' : ''} transition-transform duration-200`}
                    >
                      <BookmarkCard
                        bookmark={bookmark}
                        viewMode={localViewMode}
                        isSelected={state.selectedBookmarks.includes(bookmark.id)}
                        onToggleSelect={() => toggleBookmarkSelection(bookmark.id)}
                        onToggleFavorite={() => handleToggleFavorite(bookmark.id)}
                        onAddToCollection={handleAddToCollection}
                        onRemoveFromCollection={collectionId ? handleRemoveFromCurrentCollection : undefined}
                        bookmarkCollections={getBookmarkCollections(bookmark.id).map(c => ({
                          id: c.id,
                          name: c.name,
                          icon: c.icon,
                          color: c.color,
                        }))}
                        showCollectionInfo={true}
                      />
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Empty State */}
      {filteredBookmarks.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-ink-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-ink-600 mb-2">No bookmarks found</h3>
            <p className="text-sm text-ink-500 mb-4">
              {searchQuery || selectedTags.length > 0
                ? 'Try adjusting your search or filters'
                : 'Start by adding your first bookmark'}
            </p>
            {(searchQuery || selectedTags.length > 0) && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTags([]);
                }}
              >
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Bookmark"
        description="Are you sure you want to delete this bookmark? This action cannot be undone."
      >
        <div className="flex justify-end space-x-3">
          <Button
            variant="outline"
            onClick={() => setIsDeleteModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={confirmDelete}
          >
            Delete
          </Button>
        </div>
      </Modal>

      {/* Collection Selector Modal */}
      <Modal
        isOpen={showCollectionSelector}
        onClose={() => {
          setShowCollectionSelector(false);
          setBookmarkToMove(null);
          setSelectedTargetCollection('');
        }}
        title="Add to Collection"
        description="Choose a collection for this bookmark"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
              Select Collection
            </label>
            <Dropdown
              options={collectionState.collections
                .filter(c => c.id !== collectionId) // Don't show current collection
                .map(c => ({
                  label: `${c.icon || '📁'} ${c.name}`,
                  value: c.id,
                }))}
              placeholder="Choose collection..."
              value={selectedTargetCollection}
              onSelect={(value) => setSelectedTargetCollection(value)}
            />
          </div>
          
          {selectedTargetCollection && (
            <div className="p-3 bg-[var(--color-muted-default)] bg-opacity-30 rounded-lg">
              <div className="text-sm text-[var(--color-base-foreground)]">
                {collectionId 
                  ? 'This bookmark will be moved to the selected collection'
                  : 'This bookmark will be added to the selected collection'
                }
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <Button
            variant="outline"
            onClick={() => {
              setShowCollectionSelector(false);
              setBookmarkToMove(null);
              setSelectedTargetCollection('');
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleMoveToCollection}
            disabled={!selectedTargetCollection}
          >
            {collectionId ? 'Move' : 'Add'} to Collection
          </Button>
        </div>
      </Modal>
    </div>
  );
};

// Individual Bookmark Card Component
interface BookmarkCardProps {
  bookmark: BookmarkItem;
  viewMode: 'grid' | 'list' | 'compact';
  isSelected: boolean;
  onToggleSelect: () => void;
  onToggleFavorite: () => void;
  onAddToCollection: (bookmarkId: string) => void;
  onRemoveFromCollection?: (bookmarkId: string) => void;
  bookmarkCollections: { id: string; name: string; icon?: string; color?: string }[];
  showCollectionInfo?: boolean;
}

const BookmarkCard: React.FC<BookmarkCardProps> = ({
  bookmark,
  viewMode,
  isSelected,
  onToggleSelect,
  onToggleFavorite,
  onAddToCollection,
  onRemoveFromCollection,
  bookmarkCollections,
  showCollectionInfo = true,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (viewMode === 'compact') {
    return (
      <Card className={`p-3 cursor-pointer transition-colors ${isSelected ? 'bg-sage-100 border-sage-400' : 'hover:bg-gray-50'}`}>
        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
            className="rounded border-sage-300"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-medium text-ink-900 truncate">{bookmark.title}</h3>
              {bookmark.is_thread && (
                <Badge variant="secondary" size="sm">Thread</Badge>
              )}
            </div>
            <p className="text-xs text-ink-500 truncate">{bookmark.domain}</p>
          </div>
          <div className="flex items-center space-x-1">
            {bookmark.tags.slice(0, 2).map(tag => (
              <Badge key={tag} variant="outline" size="sm">{tag}</Badge>
            ))}
            {bookmark.tags.length > 2 && (
              <Badge variant="outline" size="sm">+{bookmark.tags.length - 2}</Badge>
            )}
          </div>
        </div>
      </Card>
    );
  }

  if (viewMode === 'list') {
    return (
      <Card className={`p-4 cursor-pointer transition-colors ${isSelected ? 'bg-sage-100 border-sage-400' : 'hover:bg-gray-50'}`}>
        <div className="flex items-start space-x-4">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
            className="mt-1 rounded border-sage-300"
          />
          {bookmark.thumbnail_url && (
            <img
              src={bookmark.thumbnail_url}
              alt=""
              className="w-16 h-16 object-cover rounded-md flex-shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-medium text-ink-900 mb-1">{bookmark.title}</h3>
                {bookmark.description && (
                  <p className="text-sm text-ink-600 mb-2 line-clamp-2">{bookmark.description}</p>
                )}
                <div className="flex items-center space-x-4 text-xs text-ink-500">
                  <span>{bookmark.domain}</span>
                  <span>{formatDate(bookmark.created_at)}</span>
                  {bookmark.is_thread && <Badge variant="secondary" size="sm">Thread</Badge>}
                </div>
              </div>
              <button
                onClick={onToggleFavorite}
                className="text-ink-400 hover:text-yellow-500 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </button>
            </div>
            {bookmark.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-3">
                {bookmark.tags.map(tag => (
                  <Badge key={tag} variant="outline" size="sm">{tag}</Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
    );
  }

  // Grid view (default)
  return (
    <Card className={`cursor-pointer transition-all duration-200 ${isSelected ? 'bg-sage-100 border-sage-400 ring-2 ring-sage-200' : 'hover:shadow-lg'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
            className="rounded border-sage-300"
          />
          <button
            onClick={onToggleFavorite}
            className="text-ink-400 hover:text-yellow-500 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </button>
        </div>
        {bookmark.thumbnail_url && (
          <img
            src={bookmark.thumbnail_url}
            alt=""
            className="w-full h-32 object-cover rounded-md"
          />
        )}
        <CardTitle className="text-base line-clamp-2">{bookmark.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {bookmark.description && (
          <p className="text-sm text-ink-600 mb-3 line-clamp-3">{bookmark.description}</p>
        )}
        <div className="flex items-center justify-between text-xs text-ink-500 mb-3">
          <span>{bookmark.domain}</span>
          <span>{formatDate(bookmark.created_at)}</span>
        </div>
        {bookmark.is_thread && (
          <Badge variant="secondary" size="sm" className="mb-3">Thread</Badge>
        )}
        
        {/* Collection Information */}
        {showCollectionInfo && bookmarkCollections.length > 0 && (
          <div className="mb-3">
            <div className="text-xs text-[var(--color-muted-foreground)] mb-1">In collections:</div>
            <div className="flex flex-wrap gap-1">
              {bookmarkCollections.slice(0, 2).map(collection => (
                <Badge
                  key={collection.id}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  style={{ borderColor: collection.color }}
                >
                  {collection.icon} {collection.name}
                </Badge>
              ))}
              {bookmarkCollections.length > 2 && (
                <Badge variant="outline" size="sm" className="text-xs">
                  +{bookmarkCollections.length - 2}
                </Badge>
              )}
            </div>
          </div>
        )}
        
        {bookmark.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {bookmark.tags.slice(0, 3).map(tag => (
              <Badge key={tag} variant="outline" size="sm">{tag}</Badge>
            ))}
            {bookmark.tags.length > 3 && (
              <Badge variant="outline" size="sm">+{bookmark.tags.length - 3}</Badge>
            )}
          </div>
        )}

        {/* Collection Actions */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCollection(bookmark.id);
            }}
            className="text-xs"
          >
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Add to Collection
          </Button>
          
          {onRemoveFromCollection && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveFromCollection(bookmark.id);
              }}
              className="text-xs text-red-600 hover:text-red-700"
            >
              Remove
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default BookmarkManager;