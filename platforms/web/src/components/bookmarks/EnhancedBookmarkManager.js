import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { Input } from '../ui/Input/Input';
import ImportExportManager from './ImportExportManager';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { cn } from '../../lib/utils';
export const EnhancedBookmarkManager = ({ className }) => {
    const { state, deleteBookmark, updateBookmark } = useBookmarks();
    const [viewMode, setViewMode] = useState('grid');
    const [sortBy, setSortBy] = useState('date');
    const [filterBy, setFilterBy] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedBookmarks, setSelectedBookmarks] = useState([]);
    const [showImportExport, setShowImportExport] = useState(false);
    const [showBulkOperations, setShowBulkOperations] = useState(false);
    // Filtered and sorted bookmarks
    const processedBookmarks = useMemo(() => {
        let filtered = state.bookmarks;
        // Apply search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(bookmark => bookmark.title?.toLowerCase().includes(query) ||
                bookmark.description?.toLowerCase().includes(query) ||
                bookmark.url.toLowerCase().includes(query) ||
                bookmark.tags.some(tag => tag.toLowerCase().includes(query)));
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
                    }
                    catch {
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
            }
            catch {
                return 'unknown';
            }
        })).size;
        return { total, favorites, unread, domains };
    }, [state.bookmarks]);
    const handleBookmarkSelect = (bookmarkId, selected) => {
        setSelectedBookmarks(prev => selected
            ? [...prev, bookmarkId]
            : prev.filter(id => id !== bookmarkId));
    };
    const handleSelectAll = () => {
        setSelectedBookmarks(selectedBookmarks.length === processedBookmarks.length
            ? []
            : processedBookmarks.map(b => b.id));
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
    const BookmarkCard = ({ bookmark, isSelected }) => (_jsx(Card, { className: cn("transition-all duration-200 cursor-pointer hover:shadow-lg", isSelected && "ring-2 ring-blue-500 ring-opacity-50"), children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-start space-x-3", children: [_jsx("input", { type: "checkbox", checked: isSelected, onChange: (e) => handleBookmarkSelect(bookmark.id, e.target.checked), className: "mt-1" }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center space-x-2 mb-2", children: [_jsx("h3", { className: "font-medium text-gray-900 truncate", children: bookmark.title }), bookmark.isFavorite && _jsx("span", { className: "text-yellow-500", children: "\u2B50" }), !bookmark.isRead && _jsx(Badge, { variant: "secondary", className: "text-xs", children: "Unread" })] }), _jsx("p", { className: "text-sm text-gray-600 truncate mb-2", children: bookmark.url }), bookmark.description && (_jsx("p", { className: "text-sm text-gray-500 line-clamp-2 mb-2", children: bookmark.description })), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex flex-wrap gap-1", children: [bookmark.tags.slice(0, 3).map((tag) => (_jsx(Badge, { variant: "outline", className: "text-xs", children: tag }, tag))), bookmark.tags.length > 3 && (_jsxs(Badge, { variant: "outline", className: "text-xs", children: ["+", bookmark.tags.length - 3] }))] }), _jsx("span", { className: "text-xs text-gray-400", children: new Date(bookmark.created_at).toLocaleDateString() })] })] })] }) }) }));
    return (_jsxs("div", { className: cn("space-y-6", className), children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4", children: [_jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsx("div", { className: "text-2xl font-bold text-blue-600", children: stats.total }), _jsx("p", { className: "text-sm text-gray-600", children: "Total Bookmarks" })] }) }), _jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsx("div", { className: "text-2xl font-bold text-yellow-600", children: stats.favorites }), _jsx("p", { className: "text-sm text-gray-600", children: "Favorites" })] }) }), _jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsx("div", { className: "text-2xl font-bold text-green-600", children: stats.unread }), _jsx("p", { className: "text-sm text-gray-600", children: "Unread" })] }) }), _jsx(Card, { className: "text-center", children: _jsxs(CardContent, { className: "pt-6", children: [_jsx("div", { className: "text-2xl font-bold text-purple-600", children: stats.domains }), _jsx("p", { className: "text-sm text-gray-600", children: "Domains" })] }) })] }), _jsx(Card, { children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex flex-wrap items-center gap-4", children: [_jsx("div", { className: "flex-1 min-w-[200px]", children: _jsx(Input, { type: "text", placeholder: "Search bookmarks...", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), className: "w-full" }) }), _jsxs("select", { value: filterBy, onChange: (e) => setFilterBy(e.target.value), className: "px-3 py-2 border border-gray-300 rounded-lg text-sm", children: [_jsx("option", { value: "all", children: "All Bookmarks" }), _jsx("option", { value: "unread", children: "Unread" }), _jsx("option", { value: "favorite", children: "Favorites" }), _jsx("option", { value: "recent", children: "Recent (7 days)" })] }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "px-3 py-2 border border-gray-300 rounded-lg text-sm", children: [_jsx("option", { value: "date", children: "Sort by Date" }), _jsx("option", { value: "title", children: "Sort by Title" }), _jsx("option", { value: "domain", children: "Sort by Domain" }), _jsx("option", { value: "readTime", children: "Sort by Read Time" })] }), _jsxs("div", { className: "flex border border-gray-300 rounded-lg", children: [_jsx("button", { onClick: () => setViewMode('grid'), className: cn("px-3 py-2 text-sm border-r border-gray-300", viewMode === 'grid' && "bg-blue-500 text-white"), children: "Grid" }), _jsx("button", { onClick: () => setViewMode('list'), className: cn("px-3 py-2 text-sm", viewMode === 'list' && "bg-blue-500 text-white"), children: "List" })] }), _jsxs(Button, { onClick: () => setShowImportExport(!showImportExport), variant: "outline", className: "flex items-center space-x-2", children: [_jsx("span", { children: "\uD83D\uDCE4" }), _jsx("span", { children: "Import/Export" })] })] }) }) }), selectedBookmarks.length > 0 && (_jsx(Card, { className: "border-blue-200 bg-blue-50", children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center space-x-4", children: [_jsxs("span", { className: "font-medium text-blue-900", children: [selectedBookmarks.length, " bookmarks selected"] }), _jsxs("div", { className: "flex space-x-2", children: [_jsx(Button, { size: "sm", variant: "outline", onClick: handleSelectAll, children: selectedBookmarks.length === processedBookmarks.length ? 'Deselect All' : 'Select All' }), _jsx(Button, { size: "sm", variant: "outline", onClick: () => setSelectedBookmarks([]), children: "Clear Selection" })] })] }), _jsxs("div", { className: "flex space-x-2", children: [_jsx(Button, { size: "sm", onClick: handleMarkAsRead, children: "Mark as Read" }), _jsx(Button, { size: "sm", variant: "destructive", onClick: handleDeleteSelected, children: "Delete Selected" })] })] }) }) })), showImportExport && (_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsx(CardTitle, { children: "Import & Export" }), _jsx(Button, { size: "sm", variant: "outline", onClick: () => setShowImportExport(false), children: "\u2715" })] }) }), _jsx(CardContent, { children: _jsx(ImportExportManager, {}) })] })), _jsx("div", { className: cn(viewMode === 'grid' && "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", viewMode === 'list' && "space-y-2", viewMode === 'compact' && "grid grid-cols-1 md:grid-cols-2 gap-2"), children: processedBookmarks.map((bookmark) => (_jsx(BookmarkCard, { bookmark: bookmark, isSelected: selectedBookmarks.includes(bookmark.id) }, bookmark.id))) }), processedBookmarks.length === 0 && (_jsx(Card, { className: "text-center py-12", children: _jsxs(CardContent, { children: [_jsx("div", { className: "text-6xl mb-4", children: "\uD83D\uDCDA" }), _jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: searchQuery ? 'No bookmarks found' : 'No bookmarks yet' }), _jsx("p", { className: "text-gray-600 mb-6", children: searchQuery
                                ? `No bookmarks match "${searchQuery}". Try adjusting your search.`
                                : 'Start building your knowledge collection by adding your first bookmark.' }), !searchQuery && (_jsx(Button, { onClick: () => setShowImportExport(true), children: "Import Bookmarks" }))] }) })), _jsxs("div", { className: "text-center text-sm text-gray-600", children: ["Showing ", processedBookmarks.length, " of ", state.bookmarks.length, " bookmarks", searchQuery && ` for "${searchQuery}"`, filterBy !== 'all' && ` (${filterBy})`] })] }));
};
export default EnhancedBookmarkManager;
