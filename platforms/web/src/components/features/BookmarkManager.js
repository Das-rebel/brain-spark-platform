import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import Fuse from 'fuse.js';
import { useHotkeys } from 'react-hotkeys-hook';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { useCollections } from '../../contexts/CollectionContext';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Dropdown, Modal } from '../ui';
const BookmarkManager = ({ collectionId, viewMode = 'grid' }) => {
    const { state, updateBookmark, deleteBookmark, setSelectedBookmarks, toggleBookmarkSelection } = useBookmarks();
    const { state: collectionState, addBookmarkToCollection, removeBookmarkFromCollection, moveBookmarkBetweenCollections, handleDragEnd: handleCollectionDragEnd } = useCollections();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTags, setSelectedTags] = useState([]);
    const [sortBy, setSortBy] = useState('newest');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [bookmarkToDelete, setBookmarkToDelete] = useState(null);
    const [localViewMode, setLocalViewMode] = useState(viewMode);
    const [showCollectionSelector, setShowCollectionSelector] = useState(false);
    const [bookmarkToMove, setBookmarkToMove] = useState(null);
    const [selectedTargetCollection, setSelectedTargetCollection] = useState('');
    // Enhanced bookmark data with domain extraction
    const bookmarkItems = useMemo(() => {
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
        const tagSet = new Set();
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
            filtered = filtered.filter(bookmark => selectedTags.some(tag => bookmark.tags.includes(tag)));
        }
        // Apply collection filter
        if (collectionId) {
            const collection = state.collections.find(c => c.id === collectionId);
            if (collection) {
                filtered = filtered.filter(bookmark => collection.bookmark_ids.includes(bookmark.id));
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
    const handleDragEnd = async (result) => {
        if (!result.destination)
            return;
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
                    }
                    else if (source.droppableId.startsWith('collection-') && destination.droppableId === 'bookmarks') {
                        // Removing from collection
                        const sourceCollectionId = source.droppableId.replace('collection-', '');
                        await removeBookmarkFromCollection(sourceCollectionId, draggableId);
                    }
                    else if (source.droppableId.startsWith('collection-') && destination.droppableId.startsWith('collection-')) {
                        // Moving between collections
                        const sourceCollectionId = source.droppableId.replace('collection-', '');
                        const targetCollectionId = destination.droppableId.replace('collection-', '');
                        await moveBookmarkBetweenCollections(draggableId, sourceCollectionId, targetCollectionId);
                    }
                }
                else {
                    // Reordering within same area
                    const items = Array.from(filteredBookmarks);
                    const [reorderedItem] = items.splice(source.index, 1);
                    items.splice(destination.index, 0, reorderedItem);
                    // In a real implementation, you'd update the bookmark order in the database
                    console.log('Reordered bookmarks:', items.map(item => item.title));
                }
            }
            else {
                // Handle collection drag and drop
                const dragDropResult = {
                    draggableId,
                    type: type,
                    source,
                    destination,
                };
                await handleCollectionDragEnd(dragDropResult);
            }
        }
        catch (error) {
            console.error('Drag and drop operation failed:', error);
        }
    };
    const handleDeleteSelected = () => {
        if (state.selectedBookmarks.length === 1) {
            setBookmarkToDelete(state.selectedBookmarks[0]);
            setIsDeleteModalOpen(true);
        }
        else if (state.selectedBookmarks.length > 1) {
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
    const handleToggleFavorite = async (bookmarkId) => {
        const bookmark = state.bookmarks.find(b => b.id === bookmarkId);
        if (bookmark) {
            // Toggle favorite status (we'll add this field to the bookmark type later)
            await updateBookmark(bookmarkId, {
            // favorite: !bookmark.favorite
            });
        }
    };
    // Collection management functions
    const handleAddToCollection = (bookmarkId) => {
        setBookmarkToMove(bookmarkId);
        setShowCollectionSelector(true);
    };
    const handleMoveToCollection = async () => {
        if (!bookmarkToMove || !selectedTargetCollection)
            return;
        try {
            if (collectionId) {
                // Moving from current collection to target collection
                await moveBookmarkBetweenCollections(bookmarkToMove, collectionId, selectedTargetCollection);
            }
            else {
                // Adding to collection from unorganized bookmarks
                await addBookmarkToCollection(selectedTargetCollection, bookmarkToMove);
            }
            setShowCollectionSelector(false);
            setBookmarkToMove(null);
            setSelectedTargetCollection('');
        }
        catch (error) {
            console.error('Failed to move bookmark to collection:', error);
        }
    };
    const handleRemoveFromCurrentCollection = async (bookmarkId) => {
        if (!collectionId)
            return;
        try {
            await removeBookmarkFromCollection(collectionId, bookmarkId);
        }
        catch (error) {
            console.error('Failed to remove bookmark from collection:', error);
        }
    };
    const getBookmarkCollections = (bookmarkId) => {
        return collectionState.collections.filter(collection => collection.bookmark_ids.includes(bookmarkId));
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
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(Card, { children: _jsxs(CardContent, { className: "p-4", children: [_jsxs("div", { className: "flex flex-col md:flex-row gap-4", children: [_jsx("div", { className: "flex-1", children: _jsx(Input, { placeholder: "Search bookmarks... (Ctrl/Cmd + K)", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), className: "w-full" }) }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Dropdown, { options: tagOptions, placeholder: "Filter by tags", onSelect: (value) => {
                                                if (!selectedTags.includes(value)) {
                                                    setSelectedTags([...selectedTags, value]);
                                                }
                                            } }), _jsx(Dropdown, { options: sortOptions, value: sortBy, onSelect: (value) => setSortBy(value), placeholder: "Sort by" }), _jsx(Dropdown, { options: viewModeOptions, value: localViewMode, onSelect: (value) => setLocalViewMode(value), placeholder: "View mode" })] })] }), selectedTags.length > 0 && (_jsxs("div", { className: "flex flex-wrap gap-2 mt-3", children: [_jsx("span", { className: "text-sm text-ink-600", children: "Filters:" }), selectedTags.map(tag => (_jsxs(Badge, { variant: "secondary", className: "cursor-pointer", onClick: () => setSelectedTags(selectedTags.filter(t => t !== tag)), children: [tag, " \u00D7"] }, tag))), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setSelectedTags([]), className: "text-xs", children: "Clear all" })] }))] }) }), state.selectedBookmarks.length > 0 && (_jsx(Card, { className: "border-sage-300 bg-sage-50", children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("span", { className: "text-sm text-sage-700", children: [state.selectedBookmarks.length, " bookmark(s) selected"] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { variant: "outline", size: "sm", onClick: () => setSelectedBookmarks([]), children: "Clear Selection" }), _jsx(Button, { variant: "destructive", size: "sm", onClick: handleDeleteSelected, children: "Delete Selected" })] })] }) }) })), _jsx(DragDropContext, { onDragEnd: handleDragEnd, children: _jsx(Droppable, { droppableId: "bookmarks", children: (provided) => (_jsxs("div", { ...provided.droppableProps, ref: provided.innerRef, className: localViewMode === 'grid'
                            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                            : localViewMode === 'list'
                                ? 'space-y-4'
                                : 'space-y-2', children: [filteredBookmarks.map((bookmark, index) => (_jsx(Draggable, { draggableId: bookmark.id, index: index, children: (provided, snapshot) => (_jsx("div", { ref: provided.innerRef, ...provided.draggableProps, ...provided.dragHandleProps, className: `${snapshot.isDragging ? 'rotate-2 scale-105' : ''} transition-transform duration-200`, children: _jsx(BookmarkCard, { bookmark: bookmark, viewMode: localViewMode, isSelected: state.selectedBookmarks.includes(bookmark.id), onToggleSelect: () => toggleBookmarkSelection(bookmark.id), onToggleFavorite: () => handleToggleFavorite(bookmark.id), onAddToCollection: handleAddToCollection, onRemoveFromCollection: collectionId ? handleRemoveFromCurrentCollection : undefined, bookmarkCollections: getBookmarkCollections(bookmark.id).map(c => ({
                                            id: c.id,
                                            name: c.name,
                                            icon: c.icon,
                                            color: c.color,
                                        })), showCollectionInfo: true }) })) }, bookmark.id))), provided.placeholder] })) }) }), filteredBookmarks.length === 0 && (_jsx(Card, { children: _jsxs(CardContent, { className: "text-center py-12", children: [_jsx("div", { className: "text-ink-400 mb-4", children: _jsx("svg", { className: "w-16 h-16 mx-auto", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 1, d: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" }) }) }), _jsx("h3", { className: "text-lg font-medium text-ink-600 mb-2", children: "No bookmarks found" }), _jsx("p", { className: "text-sm text-ink-500 mb-4", children: searchQuery || selectedTags.length > 0
                                ? 'Try adjusting your search or filters'
                                : 'Start by adding your first bookmark' }), (searchQuery || selectedTags.length > 0) && (_jsx(Button, { variant: "outline", onClick: () => {
                                setSearchQuery('');
                                setSelectedTags([]);
                            }, children: "Clear Filters" }))] }) })), _jsx(Modal, { isOpen: isDeleteModalOpen, onClose: () => setIsDeleteModalOpen(false), title: "Delete Bookmark", description: "Are you sure you want to delete this bookmark? This action cannot be undone.", children: _jsxs("div", { className: "flex justify-end space-x-3", children: [_jsx(Button, { variant: "outline", onClick: () => setIsDeleteModalOpen(false), children: "Cancel" }), _jsx(Button, { variant: "destructive", onClick: confirmDelete, children: "Delete" })] }) }), _jsxs(Modal, { isOpen: showCollectionSelector, onClose: () => {
                    setShowCollectionSelector(false);
                    setBookmarkToMove(null);
                    setSelectedTargetCollection('');
                }, title: "Add to Collection", description: "Choose a collection for this bookmark", children: [_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "Select Collection" }), _jsx(Dropdown, { options: collectionState.collections
                                            .filter(c => c.id !== collectionId) // Don't show current collection
                                            .map(c => ({
                                            label: `${c.icon || '📁'} ${c.name}`,
                                            value: c.id,
                                        })), placeholder: "Choose collection...", value: selectedTargetCollection, onSelect: (value) => setSelectedTargetCollection(value) })] }), selectedTargetCollection && (_jsx("div", { className: "p-3 bg-[var(--color-muted-default)] bg-opacity-30 rounded-lg", children: _jsx("div", { className: "text-sm text-[var(--color-base-foreground)]", children: collectionId
                                        ? 'This bookmark will be moved to the selected collection'
                                        : 'This bookmark will be added to the selected collection' }) }))] }), _jsxs("div", { className: "flex justify-end space-x-3 mt-6", children: [_jsx(Button, { variant: "outline", onClick: () => {
                                    setShowCollectionSelector(false);
                                    setBookmarkToMove(null);
                                    setSelectedTargetCollection('');
                                }, children: "Cancel" }), _jsxs(Button, { onClick: handleMoveToCollection, disabled: !selectedTargetCollection, children: [collectionId ? 'Move' : 'Add', " to Collection"] })] })] })] }));
};
const BookmarkCard = ({ bookmark, viewMode, isSelected, onToggleSelect, onToggleFavorite, onAddToCollection, onRemoveFromCollection, bookmarkCollections, showCollectionInfo = true, }) => {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };
    if (viewMode === 'compact') {
        return (_jsx(Card, { className: `p-3 cursor-pointer transition-colors ${isSelected ? 'bg-sage-100 border-sage-400' : 'hover:bg-gray-50'}`, children: _jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("input", { type: "checkbox", checked: isSelected, onChange: onToggleSelect, className: "rounded border-sage-300" }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("h3", { className: "text-sm font-medium text-ink-900 truncate", children: bookmark.title }), bookmark.is_thread && (_jsx(Badge, { variant: "secondary", size: "sm", children: "Thread" }))] }), _jsx("p", { className: "text-xs text-ink-500 truncate", children: bookmark.domain })] }), _jsxs("div", { className: "flex items-center space-x-1", children: [bookmark.tags.slice(0, 2).map(tag => (_jsx(Badge, { variant: "outline", size: "sm", children: tag }, tag))), bookmark.tags.length > 2 && (_jsxs(Badge, { variant: "outline", size: "sm", children: ["+", bookmark.tags.length - 2] }))] })] }) }));
    }
    if (viewMode === 'list') {
        return (_jsx(Card, { className: `p-4 cursor-pointer transition-colors ${isSelected ? 'bg-sage-100 border-sage-400' : 'hover:bg-gray-50'}`, children: _jsxs("div", { className: "flex items-start space-x-4", children: [_jsx("input", { type: "checkbox", checked: isSelected, onChange: onToggleSelect, className: "mt-1 rounded border-sage-300" }), bookmark.thumbnail_url && (_jsx("img", { src: bookmark.thumbnail_url, alt: "", className: "w-16 h-16 object-cover rounded-md flex-shrink-0" })), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-medium text-ink-900 mb-1", children: bookmark.title }), bookmark.description && (_jsx("p", { className: "text-sm text-ink-600 mb-2 line-clamp-2", children: bookmark.description })), _jsxs("div", { className: "flex items-center space-x-4 text-xs text-ink-500", children: [_jsx("span", { children: bookmark.domain }), _jsx("span", { children: formatDate(bookmark.created_at) }), bookmark.is_thread && _jsx(Badge, { variant: "secondary", size: "sm", children: "Thread" })] })] }), _jsx("button", { onClick: onToggleFavorite, className: "text-ink-400 hover:text-yellow-500 transition-colors", children: _jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" }) }) })] }), bookmark.tags.length > 0 && (_jsx("div", { className: "flex flex-wrap gap-1 mt-3", children: bookmark.tags.map(tag => (_jsx(Badge, { variant: "outline", size: "sm", children: tag }, tag))) }))] })] }) }));
    }
    // Grid view (default)
    return (_jsxs(Card, { className: `cursor-pointer transition-all duration-200 ${isSelected ? 'bg-sage-100 border-sage-400 ring-2 ring-sage-200' : 'hover:shadow-lg'}`, children: [_jsxs(CardHeader, { className: "pb-3", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsx("input", { type: "checkbox", checked: isSelected, onChange: onToggleSelect, className: "rounded border-sage-300" }), _jsx("button", { onClick: onToggleFavorite, className: "text-ink-400 hover:text-yellow-500 transition-colors", children: _jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" }) }) })] }), bookmark.thumbnail_url && (_jsx("img", { src: bookmark.thumbnail_url, alt: "", className: "w-full h-32 object-cover rounded-md" })), _jsx(CardTitle, { className: "text-base line-clamp-2", children: bookmark.title })] }), _jsxs(CardContent, { children: [bookmark.description && (_jsx("p", { className: "text-sm text-ink-600 mb-3 line-clamp-3", children: bookmark.description })), _jsxs("div", { className: "flex items-center justify-between text-xs text-ink-500 mb-3", children: [_jsx("span", { children: bookmark.domain }), _jsx("span", { children: formatDate(bookmark.created_at) })] }), bookmark.is_thread && (_jsx(Badge, { variant: "secondary", size: "sm", className: "mb-3", children: "Thread" })), showCollectionInfo && bookmarkCollections.length > 0 && (_jsxs("div", { className: "mb-3", children: [_jsx("div", { className: "text-xs text-[var(--color-muted-foreground)] mb-1", children: "In collections:" }), _jsxs("div", { className: "flex flex-wrap gap-1", children: [bookmarkCollections.slice(0, 2).map(collection => (_jsxs(Badge, { variant: "outline", size: "sm", className: "text-xs", style: { borderColor: collection.color }, children: [collection.icon, " ", collection.name] }, collection.id))), bookmarkCollections.length > 2 && (_jsxs(Badge, { variant: "outline", size: "sm", className: "text-xs", children: ["+", bookmarkCollections.length - 2] }))] })] })), bookmark.tags.length > 0 && (_jsxs("div", { className: "flex flex-wrap gap-1 mb-3", children: [bookmark.tags.slice(0, 3).map(tag => (_jsx(Badge, { variant: "outline", size: "sm", children: tag }, tag))), bookmark.tags.length > 3 && (_jsxs(Badge, { variant: "outline", size: "sm", children: ["+", bookmark.tags.length - 3] }))] })), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs(Button, { variant: "ghost", size: "sm", onClick: (e) => {
                                    e.stopPropagation();
                                    onAddToCollection(bookmark.id);
                                }, className: "text-xs", children: [_jsx("svg", { className: "w-3 h-3 mr-1", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" }) }), "Add to Collection"] }), onRemoveFromCollection && (_jsx(Button, { variant: "ghost", size: "sm", onClick: (e) => {
                                    e.stopPropagation();
                                    onRemoveFromCollection(bookmark.id);
                                }, className: "text-xs text-red-600 hover:text-red-700", children: "Remove" }))] })] })] }));
};
export default BookmarkManager;
