import React, { useState, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useHotkeys } from 'react-hotkeys-hook';
import { useCollections } from '../../contexts/CollectionContext';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Dropdown, Modal } from '../ui';
import CollectionFolderTree from './CollectionFolderTree';
import CollectionSettings from './CollectionSettings';
import type { Collection, CollectionView, CollectionSortOrder, DragDropResult } from '../../types';

interface CollectionManagerProps {
  viewMode?: CollectionView;
  showBookmarks?: boolean;
  onCollectionSelect?: (collectionId: string | null) => void;
}

const CollectionManager: React.FC<CollectionManagerProps> = ({ 
  viewMode = 'tree', 
  showBookmarks = true,
  onCollectionSelect 
}) => {
  const { 
    state: collectionState, 
    createCollection, 
    updateCollection, 
    deleteCollection, 
    duplicateCollection,
    setSelectedCollections, 
    toggleCollectionSelection,
    setActiveCollection,
    setSortOrder,
    handleDragEnd,
    getCollectionHierarchy,
    getCollectionChildren
  } = useCollections();

  const { state: bookmarkState } = useBookmarks();

  const [searchQuery, setSearchQuery] = useState('');
  const [localViewMode, setLocalViewMode] = useState(viewMode);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedCollectionForSettings, setSelectedCollectionForSettings] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [collectionToDelete, setCollectionToDelete] = useState<string | null>(null);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDescription, setNewCollectionDescription] = useState('');
  const [newCollectionParent, setNewCollectionParent] = useState<string | null>(null);
  const [newCollectionIcon, setNewCollectionIcon] = useState('📁');
  const [newCollectionColor, setNewCollectionColor] = useState('#2D3748');

  // Filter collections based on search
  const filteredCollections = useMemo(() => {
    let filtered = getCollectionHierarchy();

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(collection =>
        collection.name.toLowerCase().includes(query) ||
        collection.description?.toLowerCase().includes(query) ||
        collection.metadata?.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [getCollectionHierarchy, searchQuery]);

  // Keyboard shortcuts
  useHotkeys('ctrl+n, cmd+n', (e) => {
    e.preventDefault();
    setShowCreateModal(true);
  });

  useHotkeys('delete', () => {
    if (collectionState.selectedCollections.length > 0) {
      handleDeleteSelected();
    }
  });

  useHotkeys('escape', () => {
    setSelectedCollections([]);
    setSearchQuery('');
    setShowCreateModal(false);
    setShowSettingsModal(false);
    setShowDeleteModal(false);
  });

  // Collection operations
  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) return;

    try {
      const newCollection = await createCollection({
        user_id: '', // Will be set by context
        name: newCollectionName.trim(),
        description: newCollectionDescription.trim() || null,
        is_public: false,
        bookmark_ids: [],
        parent_id: newCollectionParent,
        is_smart: false,
        smart_rules: [],
        icon: newCollectionIcon,
        color: newCollectionColor,
        sort_order: Date.now(),
        sharing_permissions: {
          is_public: false,
          allow_public_discovery: false,
          shared_with_users: [],
          allow_comments: false,
          allow_suggestions: false,
        },
        template_id: null,
        metadata: {
          bookmark_count: 0,
          folder_count: 0,
          tags: [],
          is_archived: false,
        },
      });

      if (newCollection) {
        setShowCreateModal(false);
        resetCreateForm();
        if (onCollectionSelect) {
          onCollectionSelect(newCollection.id);
        }
      }
    } catch (error) {
      console.error('Failed to create collection:', error);
    }
  };

  const resetCreateForm = () => {
    setNewCollectionName('');
    setNewCollectionDescription('');
    setNewCollectionParent(null);
    setNewCollectionIcon('📁');
    setNewCollectionColor('#2D3748');
  };

  const handleDeleteSelected = () => {
    if (collectionState.selectedCollections.length === 1) {
      setCollectionToDelete(collectionState.selectedCollections[0]);
      setShowDeleteModal(true);
    } else if (collectionState.selectedCollections.length > 1) {
      // Handle multiple deletion
      collectionState.selectedCollections.forEach(id => deleteCollection(id));
      setSelectedCollections([]);
    }
  };

  const confirmDelete = async () => {
    if (collectionToDelete) {
      try {
        await deleteCollection(collectionToDelete);
        setCollectionToDelete(null);
        setShowDeleteModal(false);
        setSelectedCollections([]);
      } catch (error) {
        console.error('Failed to delete collection:', error);
      }
    }
  };

  const handleDuplicateCollection = async (collectionId: string) => {
    try {
      const collection = collectionState.collections.find(c => c.id === collectionId);
      if (collection) {
        await duplicateCollection(collectionId, `${collection.name} (Copy)`);
      }
    } catch (error) {
      console.error('Failed to duplicate collection:', error);
    }
  };

  const handleOpenSettings = (collectionId: string) => {
    setSelectedCollectionForSettings(collectionId);
    setShowSettingsModal(true);
  };

  const handleDragEndLocal = async (result: DragDropResult) => {
    try {
      await handleDragEnd(result);
    } catch (error) {
      console.error('Drag operation failed:', error);
    }
  };

  // UI helper functions
  const getCollectionStats = (collection: Collection) => {
    const children = getCollectionChildren(collection.id);
    return {
      bookmarkCount: collection.bookmark_ids.length,
      folderCount: children.length,
      isSmartCollection: collection.is_smart,
    };
  };

  const sortOptions = [
    { label: 'Manual Order', value: 'manual' },
    { label: 'Alphabetical', value: 'alphabetical' },
    { label: 'Newest First', value: 'newest' },
    { label: 'Oldest First', value: 'oldest' },
    { label: 'By Bookmark Count', value: 'bookmark_count' },
  ] as const;

  const viewModeOptions = [
    { label: 'Tree View', value: 'tree' },
    { label: 'Grid View', value: 'grid' },
    { label: 'List View', value: 'list' },
  ] as const;

  const availableIcons = ['📁', '📚', '🔖', '💼', '🎯', '🌟', '💡', '🚀', '🔧', '🎨', '📝', '🔍'];
  const availableColors = ['#2D3748', '#E2A3A3', '#D4AF37', '#568F56', '#B85450', '#8B5CF6', '#059669', '#DC2626'];

  return (
    <div className="flex h-full">
      {/* Sidebar - Collection Tree */}
      <div className="w-80 border-r border-[var(--color-border)] bg-[var(--color-base-card)] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-[var(--color-border)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--color-base-foreground)]">Collections</h2>
            <Button
              size="sm"
              onClick={() => setShowCreateModal(true)}
              className="brain-spark-hover"
              title="Create New Collection (Ctrl/Cmd + N)"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </Button>
          </div>

          {/* Search */}
          <Input
            placeholder="Search collections..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="mb-3"
          />

          {/* Controls */}
          <div className="flex gap-2">
            <Dropdown
              options={sortOptions}
              value={collectionState.sortOrder}
              onSelect={(value) => setSortOrder(value as CollectionSortOrder)}
              placeholder="Sort"
              size="sm"
            />
            <Dropdown
              options={viewModeOptions}
              value={localViewMode}
              onSelect={(value) => setLocalViewMode(value as CollectionView)}
              placeholder="View"
              size="sm"
            />
          </div>
        </div>

        {/* Selection Actions */}
        {collectionState.selectedCollections.length > 0 && (
          <div className="p-3 bg-[var(--color-japanese-washi)] border-b border-[var(--color-border)]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--color-japanese-ink)]">
                {collectionState.selectedCollections.length} selected
              </span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCollections([])}
                >
                  Clear
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteSelected}
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Collection List */}
        <div className="flex-1 overflow-auto">
          {collectionState.loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary-default)]"></div>
            </div>
          ) : localViewMode === 'tree' ? (
            <DragDropContext onDragEnd={handleDragEndLocal}>
              <CollectionFolderTree
                collections={filteredCollections}
                selectedCollections={collectionState.selectedCollections}
                expandedFolders={collectionState.expandedFolders}
                activeCollectionId={collectionState.activeCollectionId}
                onCollectionSelect={(id) => {
                  setActiveCollection(id);
                  if (onCollectionSelect) {
                    onCollectionSelect(id);
                  }
                }}
                onCollectionToggleSelect={toggleCollectionSelection}
                onCollectionContextMenu={(id, action) => {
                  switch (action) {
                    case 'edit':
                      handleOpenSettings(id);
                      break;
                    case 'duplicate':
                      handleDuplicateCollection(id);
                      break;
                    case 'delete':
                      setCollectionToDelete(id);
                      setShowDeleteModal(true);
                      break;
                  }
                }}
                showBookmarkCount={showBookmarks}
              />
            </DragDropContext>
          ) : (
            <div className={localViewMode === 'grid' ? 'p-4 grid grid-cols-1 gap-3' : 'p-2 space-y-2'}>
              {filteredCollections.map((collection) => (
                <CollectionCard
                  key={collection.id}
                  collection={collection}
                  viewMode={localViewMode}
                  isSelected={collectionState.selectedCollections.includes(collection.id)}
                  isActive={collectionState.activeCollectionId === collection.id}
                  stats={getCollectionStats(collection)}
                  onSelect={() => {
                    setActiveCollection(collection.id);
                    if (onCollectionSelect) {
                      onCollectionSelect(collection.id);
                    }
                  }}
                  onToggleSelect={() => toggleCollectionSelection(collection.id)}
                  onOpenSettings={() => handleOpenSettings(collection.id)}
                  onDuplicate={() => handleDuplicateCollection(collection.id)}
                  onDelete={() => {
                    setCollectionToDelete(collection.id);
                    setShowDeleteModal(true);
                  }}
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!collectionState.loading && filteredCollections.length === 0 && (
            <div className="text-center py-12 px-4">
              <div className="text-[var(--color-muted-foreground)] mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-[var(--color-base-foreground)] mb-2">
                {searchQuery ? 'No collections found' : 'No collections yet'}
              </h3>
              <p className="text-sm text-[var(--color-muted-foreground)] mb-4">
                {searchQuery 
                  ? 'Try adjusting your search terms'
                  : 'Create your first collection to organize your bookmarks'
                }
              </p>
              {!searchQuery && (
                <Button onClick={() => setShowCreateModal(true)}>
                  Create Collection
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-[var(--color-base-background)]">
        {collectionState.activeCollectionId ? (
          <div className="h-full">
            {/* Collection header with breadcrumbs, stats, etc would go here */}
            <div className="p-6 border-b border-[var(--color-border)] bg-[var(--color-base-card)]">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-semibold text-[var(--color-base-foreground)]">
                    {collectionState.collections.find(c => c.id === collectionState.activeCollectionId)?.name}
                  </h1>
                  <p className="text-[var(--color-muted-foreground)]">
                    {collectionState.collections.find(c => c.id === collectionState.activeCollectionId)?.description}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => handleOpenSettings(collectionState.activeCollectionId!)}
                >
                  Settings
                </Button>
              </div>
            </div>

            {/* Bookmark content would be rendered here */}
            {showBookmarks && (
              <div className="p-6">
                <p className="text-[var(--color-muted-foreground)]">
                  Bookmark management interface would be integrated here
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-[var(--color-muted-foreground)] mb-4">
                <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-[var(--color-base-foreground)] mb-2">Select a Collection</h3>
              <p className="text-[var(--color-muted-foreground)]">
                Choose a collection from the sidebar to view and manage its bookmarks
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Create Collection Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetCreateForm();
        }}
        title="Create New Collection"
        description="Create a new collection to organize your bookmarks"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
              Collection Name
            </label>
            <Input
              placeholder="Enter collection name..."
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
              Description (Optional)
            </label>
            <textarea
              placeholder="Describe what this collection is for..."
              value={newCollectionDescription}
              onChange={(e) => setNewCollectionDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[var(--color-border)] rounded-md bg-[var(--color-base-card)] text-[var(--color-base-foreground)] placeholder-[var(--color-muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:border-transparent resize-none"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                Icon
              </label>
              <div className="grid grid-cols-6 gap-2">
                {availableIcons.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setNewCollectionIcon(icon)}
                    className={`p-2 text-lg rounded-md border transition-colors ${
                      newCollectionIcon === icon
                        ? 'border-[var(--color-ring)] bg-[var(--color-accent-default)] text-white'
                        : 'border-[var(--color-border)] bg-[var(--color-base-card)] hover:bg-[var(--color-muted-default)]'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                Color
              </label>
              <div className="grid grid-cols-4 gap-2">
                {availableColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewCollectionColor(color)}
                    className={`w-8 h-8 rounded-md border-2 transition-transform ${
                      newCollectionColor === color
                        ? 'border-[var(--color-ring)] scale-110'
                        : 'border-[var(--color-border)] hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
              Parent Collection (Optional)
            </label>
            <Dropdown
              options={collectionState.collections.map(c => ({
                label: c.name,
                value: c.id,
              }))}
              placeholder="Select parent collection..."
              value={newCollectionParent}
              onSelect={(value) => setNewCollectionParent(value)}
            />
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <Button
            variant="outline"
            onClick={() => {
              setShowCreateModal(false);
              resetCreateForm();
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreateCollection}
            disabled={!newCollectionName.trim()}
          >
            Create Collection
          </Button>
        </div>
      </Modal>

      {/* Collection Settings Modal */}
      {selectedCollectionForSettings && (
        <CollectionSettings
          isOpen={showSettingsModal}
          onClose={() => {
            setShowSettingsModal(false);
            setSelectedCollectionForSettings(null);
          }}
          collectionId={selectedCollectionForSettings}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Collection"
        description="Are you sure you want to delete this collection? This action cannot be undone."
      >
        <div className="flex justify-end space-x-3">
          <Button
            variant="outline"
            onClick={() => setShowDeleteModal(false)}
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
    </div>
  );
};

// Individual Collection Card Component
interface CollectionCardProps {
  collection: Collection;
  viewMode: CollectionView;
  isSelected: boolean;
  isActive: boolean;
  stats: {
    bookmarkCount: number;
    folderCount: number;
    isSmartCollection: boolean;
  };
  onSelect: () => void;
  onToggleSelect: () => void;
  onOpenSettings: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

const CollectionCard: React.FC<CollectionCardProps> = ({
  collection,
  viewMode,
  isSelected,
  isActive,
  stats,
  onSelect,
  onToggleSelect,
  onOpenSettings,
  onDuplicate,
  onDelete,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (viewMode === 'list') {
    return (
      <Card className={`cursor-pointer transition-all duration-200 ${
        isActive 
          ? 'ring-2 ring-[var(--color-ring)] bg-[var(--color-accent-default)] bg-opacity-10' 
          : isSelected 
          ? 'bg-[var(--color-japanese-washi)] border-[var(--color-japanese-sakura)]' 
          : 'hover:shadow-md brain-spark-card-hover'
      }`}>
        <div className="p-3 flex items-center space-x-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
            onClick={(e) => e.stopPropagation()}
            className="rounded border-[var(--color-border)]"
          />
          
          <div 
            className="flex items-center space-x-3 flex-1 min-w-0"
            onClick={onSelect}
          >
            <div 
              className="flex-shrink-0 w-8 h-8 rounded-md flex items-center justify-center text-lg"
              style={{ backgroundColor: collection.color }}
            >
              {collection.icon}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-medium text-[var(--color-base-foreground)] truncate">
                  {collection.name}
                </h3>
                {stats.isSmartCollection && (
                  <Badge variant="secondary" size="sm">Smart</Badge>
                )}
              </div>
              {collection.description && (
                <p className="text-xs text-[var(--color-muted-foreground)] truncate">
                  {collection.description}
                </p>
              )}
            </div>
            
            <div className="flex items-center space-x-4 text-xs text-[var(--color-muted-foreground)]">
              <span>{stats.bookmarkCount} bookmarks</span>
              {stats.folderCount > 0 && <span>{stats.folderCount} folders</span>}
              <span>{formatDate(collection.created_at)}</span>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onOpenSettings();
              }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // Grid view (default)
  return (
    <Card className={`cursor-pointer transition-all duration-200 ${
      isActive 
        ? 'ring-2 ring-[var(--color-ring)] bg-[var(--color-accent-default)] bg-opacity-10' 
        : isSelected 
        ? 'bg-[var(--color-japanese-washi)] border-[var(--color-japanese-sakura)]' 
        : 'hover:shadow-lg brain-spark-card-hover'
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
            onClick={(e) => e.stopPropagation()}
            className="rounded border-[var(--color-border)]"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSettings();
            }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </Button>
        </div>
        
        <div 
          className="text-center py-4"
          onClick={onSelect}
        >
          <div 
            className="w-16 h-16 rounded-lg mx-auto mb-3 flex items-center justify-center text-2xl"
            style={{ backgroundColor: collection.color }}
          >
            {collection.icon}
          </div>
          <CardTitle className="text-base line-clamp-2">{collection.name}</CardTitle>
        </div>
      </CardHeader>
      
      <CardContent onClick={onSelect}>
        {collection.description && (
          <p className="text-sm text-[var(--color-muted-foreground)] mb-3 line-clamp-2">
            {collection.description}
          </p>
        )}
        
        <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)] mb-3">
          <span>{stats.bookmarkCount} bookmarks</span>
          <span>{formatDate(collection.created_at)}</span>
        </div>
        
        <div className="flex flex-wrap gap-1">
          {stats.isSmartCollection && (
            <Badge variant="secondary" size="sm">Smart</Badge>
          )}
          {stats.folderCount > 0 && (
            <Badge variant="outline" size="sm">{stats.folderCount} folders</Badge>
          )}
          {collection.is_public && (
            <Badge variant="outline" size="sm">Public</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CollectionManager;