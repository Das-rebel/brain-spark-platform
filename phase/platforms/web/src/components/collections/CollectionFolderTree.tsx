import React, { useState } from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { useCollections } from '../../contexts/CollectionContext';
import { Button, Badge } from '../ui';
import type { Collection } from '../../types';

interface CollectionFolderTreeProps {
  collections: Collection[];
  selectedCollections: string[];
  expandedFolders: string[];
  activeCollectionId: string | null;
  onCollectionSelect: (collectionId: string) => void;
  onCollectionToggleSelect: (collectionId: string) => void;
  onCollectionContextMenu: (collectionId: string, action: 'edit' | 'duplicate' | 'delete') => void;
  showBookmarkCount?: boolean;
  level?: number;
  parentId?: string | null;
}

const CollectionFolderTree: React.FC<CollectionFolderTreeProps> = ({
  collections,
  selectedCollections,
  expandedFolders,
  activeCollectionId,
  onCollectionSelect,
  onCollectionToggleSelect,
  onCollectionContextMenu,
  showBookmarkCount = true,
  level = 0,
  parentId = null,
}) => {
  const { getCollectionChildren, toggleFolderExpansion } = useCollections();
  const [contextMenuOpen, setContextMenuOpen] = useState<string | null>(null);

  // Filter collections for current level
  const currentLevelCollections = collections.filter(c => c.parent_id === parentId);

  if (currentLevelCollections.length === 0) {
    return null;
  }

  return (
    <Droppable droppableId={`folder-level-${parentId || 'root'}`} type="collection">
      {(provided, snapshot) => (
        <div
          {...provided.droppableProps}
          ref={provided.innerRef}
          className={`${snapshot.isDraggingOver ? 'bg-[var(--color-japanese-washi)] bg-opacity-50' : ''} ${
            level === 0 ? '' : 'ml-4'
          }`}
        >
          {currentLevelCollections.map((collection, index) => {
            const children = getCollectionChildren(collection.id);
            const hasChildren = children.length > 0;
            const isExpanded = expandedFolders.includes(collection.id);
            const isSelected = selectedCollections.includes(collection.id);
            const isActive = activeCollectionId === collection.id;

            return (
              <div key={collection.id} className="mb-1">
                <Draggable draggableId={collection.id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className={`${snapshot.isDragging ? 'rotate-1 scale-105 shadow-lg' : ''} transition-transform duration-200`}
                    >
                      <CollectionTreeItem
                        collection={collection}
                        level={level}
                        hasChildren={hasChildren}
                        isExpanded={isExpanded}
                        isSelected={isSelected}
                        isActive={isActive}
                        showBookmarkCount={showBookmarkCount}
                        dragHandleProps={provided.dragHandleProps}
                        onSelect={() => onCollectionSelect(collection.id)}
                        onToggleSelect={() => onCollectionToggleSelect(collection.id)}
                        onToggleExpansion={() => toggleFolderExpansion(collection.id)}
                        onContextMenu={(action) => onCollectionContextMenu(collection.id, action)}
                        contextMenuOpen={contextMenuOpen === collection.id}
                        onContextMenuToggle={(open) => setContextMenuOpen(open ? collection.id : null)}
                      />
                    </div>
                  )}
                </Draggable>

                {/* Recursive rendering of children */}
                {hasChildren && isExpanded && (
                  <CollectionFolderTree
                    collections={collections}
                    selectedCollections={selectedCollections}
                    expandedFolders={expandedFolders}
                    activeCollectionId={activeCollectionId}
                    onCollectionSelect={onCollectionSelect}
                    onCollectionToggleSelect={onCollectionToggleSelect}
                    onCollectionContextMenu={onCollectionContextMenu}
                    showBookmarkCount={showBookmarkCount}
                    level={level + 1}
                    parentId={collection.id}
                  />
                )}
              </div>
            );
          })}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
};

// Individual tree item component
interface CollectionTreeItemProps {
  collection: Collection;
  level: number;
  hasChildren: boolean;
  isExpanded: boolean;
  isSelected: boolean;
  isActive: boolean;
  showBookmarkCount: boolean;
  dragHandleProps: any;
  onSelect: () => void;
  onToggleSelect: () => void;
  onToggleExpansion: () => void;
  onContextMenu: (action: 'edit' | 'duplicate' | 'delete') => void;
  contextMenuOpen: boolean;
  onContextMenuToggle: (open: boolean) => void;
}

const CollectionTreeItem: React.FC<CollectionTreeItemProps> = ({
  collection,
  level,
  hasChildren,
  isExpanded,
  isSelected,
  isActive,
  showBookmarkCount,
  dragHandleProps,
  onSelect,
  onToggleSelect,
  onToggleExpansion,
  onContextMenu,
  contextMenuOpen,
  onContextMenuToggle,
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onContextMenuToggle(!contextMenuOpen);
  };

  const handleContextMenuAction = (action: 'edit' | 'duplicate' | 'delete') => {
    onContextMenu(action);
    onContextMenuToggle(false);
  };

  const itemStyle = {
    paddingLeft: `${(level * 16) + 8}px`,
  };

  return (
    <div
      className={`relative group select-none ${
        isActive
          ? 'bg-[var(--color-accent-default)] text-white'
          : isSelected
          ? 'bg-[var(--color-japanese-washi)] border-l-2 border-[var(--color-japanese-sakura)]'
          : 'hover:bg-[var(--color-muted-default)] hover:bg-opacity-50'
      } transition-colors duration-150 cursor-pointer`}
      style={itemStyle}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div className="flex items-center py-2 px-2 text-sm">
        {/* Drag Handle */}
        <div
          {...dragHandleProps}
          className="opacity-0 group-hover:opacity-100 transition-opacity mr-1 cursor-grab active:cursor-grabbing"
        >
          <svg className="w-3 h-3 text-[var(--color-muted-foreground)]" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
          </svg>
        </div>

        {/* Expansion Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpansion();
          }}
          className={`mr-1 p-0.5 rounded transition-transform duration-200 ${
            hasChildren ? 'hover:bg-[var(--color-muted-default)]' : 'invisible'
          } ${isExpanded ? 'rotate-90' : ''}`}
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Selection Checkbox */}
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          onClick={(e) => e.stopPropagation()}
          className="mr-2 rounded border-[var(--color-border)] text-[var(--color-accent-default)] focus:ring-[var(--color-ring)] focus:ring-offset-0 focus:ring-1"
        />

        {/* Collection Icon */}
        <div
          className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center mr-2 text-xs"
          style={{ backgroundColor: collection.color }}
        >
          {collection.icon}
        </div>

        {/* Collection Name and Info */}
        <div
          className="flex-1 min-w-0 flex items-center justify-between"
          onClick={onSelect}
        >
          <div className="flex items-center space-x-2 min-w-0">
            <span className="truncate font-medium">
              {collection.name}
            </span>
            
            {/* Collection Type Badges */}
            <div className="flex items-center space-x-1">
              {collection.is_smart && (
                <Badge 
                  variant="secondary" 
                  size="sm" 
                  className={`text-xs ${isActive ? 'bg-white bg-opacity-20' : ''}`}
                >
                  Smart
                </Badge>
              )}
              {collection.is_public && (
                <Badge 
                  variant="outline" 
                  size="sm" 
                  className={`text-xs ${isActive ? 'border-white text-white' : ''}`}
                >
                  Public
                </Badge>
              )}
            </div>
          </div>

          {/* Bookmark Count */}
          {showBookmarkCount && (
            <span className={`text-xs flex-shrink-0 ml-2 ${
              isActive 
                ? 'text-white text-opacity-80' 
                : 'text-[var(--color-muted-foreground)]'
            }`}>
              {collection.bookmark_ids.length}
            </span>
          )}
        </div>

        {/* Context Menu Button */}
        <button
          onClick={handleContextMenu}
          className={`ml-2 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity ${
            contextMenuOpen ? 'opacity-100' : ''
          } ${
            isActive 
              ? 'hover:bg-white hover:bg-opacity-20' 
              : 'hover:bg-[var(--color-muted-default)]'
          }`}
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
        </button>
      </div>

      {/* Context Menu */}
      {contextMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => onContextMenuToggle(false)}
          />
          
          {/* Menu */}
          <div className="absolute right-2 top-full mt-1 w-48 bg-[var(--color-base-card)] border border-[var(--color-border)] rounded-md shadow-lg z-50">
            <div className="py-1">
              <button
                onClick={() => handleContextMenuAction('edit')}
                className="w-full px-4 py-2 text-left text-sm text-[var(--color-base-foreground)] hover:bg-[var(--color-muted-default)] flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Edit Settings</span>
              </button>
              
              <button
                onClick={() => handleContextMenuAction('duplicate')}
                className="w-full px-4 py-2 text-left text-sm text-[var(--color-base-foreground)] hover:bg-[var(--color-muted-default)] flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Duplicate</span>
              </button>
              
              <hr className="my-1 border-[var(--color-border)]" />
              
              <button
                onClick={() => handleContextMenuAction('delete')}
                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>Delete</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Tooltip */}
      {showTooltip && collection.description && (
        <div className="absolute left-full ml-2 top-0 w-64 bg-[var(--color-base-card)] border border-[var(--color-border)] rounded-md shadow-lg p-3 z-30 pointer-events-none">
          <div className="text-sm">
            <div className="font-medium text-[var(--color-base-foreground)] mb-1">
              {collection.name}
            </div>
            <div className="text-[var(--color-muted-foreground)]">
              {collection.description}
            </div>
            <div className="mt-2 text-xs text-[var(--color-muted-foreground)]">
              {collection.bookmark_ids.length} bookmarks
              {collection.is_smart && (
                <span className="ml-2 px-1.5 py-0.5 bg-[var(--color-accent-default)] text-white rounded text-xs">
                  Smart
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollectionFolderTree;