import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Advanced Bookmark Manager */
/* Implementation based on TreeQuest Agent 1 recommendations */
import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card/Card';
import { Button } from '../../ui/Button/Button';
import { Badge } from '../../ui/Badge/Badge';
import { BookmarkCard } from './BookmarkCard';
import { AdvancedFilters } from './AdvancedFilters';
import { SuggestedActions } from './SuggestedActions';
const defaultFilters = {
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
export const BookmarkManager = () => {
    const [bookmarks, setBookmarks] = useState([]);
    const [filteredBookmarks, setFilteredBookmarks] = useState([]);
    const [filters, setFilters] = useState(defaultFilters);
    const [viewMode, setViewMode] = useState('grid');
    const [sortBy, setSortBy] = useState('date');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedBookmarks, setSelectedBookmarks] = useState(new Set());
    const [showBulkActions, setShowBulkActions] = useState(false);
    // Mock data for demonstration
    useEffect(() => {
        const mockBookmarks = [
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
    const handleFilterChange = (newFilters) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
    };
    const handleBulkAction = (action) => {
        const selectedIds = Array.from(selectedBookmarks);
        switch (action) {
            case 'mark-read':
                setBookmarks(prev => prev.map(bookmark => selectedIds.includes(bookmark.id)
                    ? { ...bookmark, status: 'read' }
                    : bookmark));
                break;
            case 'mark-unread':
                setBookmarks(prev => prev.map(bookmark => selectedIds.includes(bookmark.id)
                    ? { ...bookmark, status: 'unread' }
                    : bookmark));
                break;
            case 'delete':
                setBookmarks(prev => prev.filter(bookmark => !selectedIds.includes(bookmark.id)));
                break;
        }
        setSelectedBookmarks(new Set());
        setShowBulkActions(false);
    };
    const handleBookmarkUpdate = (bookmarkId, updates) => {
        setBookmarks(prev => prev.map(bookmark => bookmark.id === bookmarkId ? { ...bookmark, ...updates } : bookmark));
    };
    const stats = useMemo(() => {
        const total = bookmarks.length;
        const unread = bookmarks.filter(b => b.status === 'unread').length;
        const reading = bookmarks.filter(b => b.status === 'reading').length;
        const read = bookmarks.filter(b => b.status === 'read').length;
        const platforms = [...new Set(bookmarks.map(b => b.platform))].length;
        return { total, unread, reading, read, platforms };
    }, [bookmarks]);
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs(Card, { variant: "glassmorphism", className: "brain-spark-hover", children: [_jsx(CardHeader, { children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsxs(CardTitle, { className: "flex items-center gap-2", children: ["\uD83D\uDD16 Bookmark Manager", _jsxs(Badge, { variant: "outline", size: "sm", children: [stats.total, " bookmarks"] })] }), _jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Manage your saved content across platforms" })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Button, { variant: "outline", size: "sm", children: "Import" }), _jsx(Button, { className: "bg-actionable hover:bg-actionable/90", size: "sm", children: "+ Add Bookmark" })] })] }) }), _jsx(CardContent, { children: _jsxs("div", { className: "grid grid-cols-2 md:grid-cols-5 gap-4", children: [_jsxs("div", { className: "text-center space-y-1", children: [_jsx("div", { className: "text-2xl font-bold text-primary", children: stats.total }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Total" })] }), _jsxs("div", { className: "text-center space-y-1", children: [_jsx("div", { className: "text-2xl font-bold text-yellow-600", children: stats.unread }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Unread" })] }), _jsxs("div", { className: "text-center space-y-1", children: [_jsx("div", { className: "text-2xl font-bold text-blue-600", children: stats.reading }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Reading" })] }), _jsxs("div", { className: "text-center space-y-1", children: [_jsx("div", { className: "text-2xl font-bold text-green-600", children: stats.read }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Read" })] }), _jsxs("div", { className: "text-center space-y-1", children: [_jsx("div", { className: "text-2xl font-bold text-actionable", children: stats.platforms }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Platforms" })] })] }) })] }), _jsx(AdvancedFilters, { filters: filters, onFiltersChange: handleFilterChange, bookmarks: bookmarks }), _jsx(Card, { variant: "glassmorphism", children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-sm text-muted-foreground", children: "View:" }), _jsx("div", { className: "flex border rounded-lg p-1", children: ['grid', 'list', 'compact'].map(mode => (_jsx(Button, { variant: viewMode === mode ? 'primary' : 'ghost', size: "sm", className: "h-8 px-3", onClick: () => setViewMode(mode), children: mode === 'grid' ? '⊞' : mode === 'list' ? '☰' : '▤' }, mode))) })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-sm text-muted-foreground", children: "Sort:" }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "text-sm border rounded px-2 py-1", children: [_jsx("option", { value: "date", children: "Date" }), _jsx("option", { value: "title", children: "Title" }), _jsx("option", { value: "platform", children: "Platform" }), _jsx("option", { value: "priority", children: "Priority" })] })] })] }), _jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [processedBookmarks.length, " of ", bookmarks.length, " bookmarks"] })] }) }) }), selectedBookmarks.size > 0 && (_jsx(Card, { className: "border-actionable bg-actionable/5", children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("span", { className: "text-sm font-medium", children: [selectedBookmarks.size, " bookmark", selectedBookmarks.size !== 1 ? 's' : '', " selected"] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Button, { size: "sm", onClick: () => handleBulkAction('mark-read'), children: "Mark Read" }), _jsx(Button, { size: "sm", onClick: () => handleBulkAction('mark-unread'), children: "Mark Unread" }), _jsx(Button, { size: "sm", variant: "outline", className: "border-red-500 text-red-500 hover:bg-red-50", onClick: () => handleBulkAction('delete'), children: "Delete" }), _jsx(Button, { size: "sm", variant: "outline", onClick: () => setSelectedBookmarks(new Set()), children: "Cancel" })] })] }) }) })), _jsx("div", { className: viewMode === 'grid'
                    ? 'grid gap-4 md:grid-cols-2 lg:grid-cols-3'
                    : viewMode === 'list'
                        ? 'space-y-4'
                        : 'space-y-2', children: processedBookmarks.map((bookmark) => (_jsx(BookmarkCard, { bookmark: bookmark, viewMode: viewMode, isSelected: selectedBookmarks.has(bookmark.id), onSelect: (selected) => {
                        const newSelection = new Set(selectedBookmarks);
                        if (selected) {
                            newSelection.add(bookmark.id);
                        }
                        else {
                            newSelection.delete(bookmark.id);
                        }
                        setSelectedBookmarks(newSelection);
                    }, onUpdate: (updates) => handleBookmarkUpdate(bookmark.id, updates), platformIcon: platformIcons[bookmark.platform], platformColor: platformColors[bookmark.platform] }, bookmark.id))) }), processedBookmarks.length === 0 && (_jsx(Card, { variant: "glassmorphism", children: _jsxs(CardContent, { className: "p-12 text-center", children: [_jsx("div", { className: "text-6xl mb-4", children: "\uD83D\uDCDA" }), _jsx("h3", { className: "text-lg font-semibold text-foreground mb-2", children: "No bookmarks found" }), _jsx("p", { className: "text-muted-foreground mb-4", children: bookmarks.length === 0
                                ? 'Start building your knowledge collection by adding your first bookmark.'
                                : 'Try adjusting your filters or search query.' }), _jsx(Button, { className: "bg-actionable hover:bg-actionable/90", children: "Add First Bookmark" })] }) })), processedBookmarks.length > 0 && (_jsx(SuggestedActions, { bookmarks: processedBookmarks }))] }));
};
