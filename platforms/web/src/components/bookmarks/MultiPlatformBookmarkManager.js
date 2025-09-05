import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Multi-Platform Bookmark Manager */
import { useState } from 'react';
import { cn } from '../../lib/utils';
const platforms = [
    { id: 'twitter', name: 'Twitter/X', icon: '𝕏', color: 'from-black to-gray-800', baseUrl: 'https://x.com', supported: true },
    { id: 'github', name: 'GitHub', icon: '🐙', color: 'from-gray-800 to-black', baseUrl: 'https://github.com', supported: true },
    { id: 'reddit', name: 'Reddit', icon: '🟠', color: 'from-orange-500 to-red-600', baseUrl: 'https://reddit.com', supported: true },
    { id: 'medium', name: 'Medium', icon: '📝', color: 'from-green-600 to-emerald-700', baseUrl: 'https://medium.com', supported: true },
    { id: 'linkedin', name: 'LinkedIn', icon: '💼', color: 'from-blue-600 to-blue-700', baseUrl: 'https://linkedin.com', supported: true },
    { id: 'notion', name: 'Notion', icon: '📋', color: 'from-gray-700 to-gray-900', baseUrl: 'https://notion.so', supported: true },
    { id: 'youtube', name: 'YouTube', icon: '🎥', color: 'from-red-500 to-red-600', baseUrl: 'https://youtube.com', supported: false },
    { id: 'dev', name: 'Dev.to', icon: '👩‍💻', color: 'from-black to-gray-800', baseUrl: 'https://dev.to', supported: false }
];
const mockBookmarks = [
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
export const MultiPlatformBookmarkManager = ({ className, onBookmarkAction }) => {
    const [bookmarks, setBookmarks] = useState(mockBookmarks);
    const [selectedPlatforms, setSelectedPlatforms] = useState(['all']);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('date');
    const [filterBy, setFilterBy] = useState('all');
    const [viewMode, setViewMode] = useState('grid');
    const getPlatform = (platformId) => platforms.find(p => p.id === platformId);
    const filteredBookmarks = bookmarks.filter(bookmark => {
        const matchesPlatform = selectedPlatforms.includes('all') || selectedPlatforms.includes(bookmark.platform);
        const matchesSearch = searchQuery === '' ||
            bookmark.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            bookmark.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            bookmark.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesFilter = filterBy === 'all' ||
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
    const togglePlatform = (platformId) => {
        if (platformId === 'all') {
            setSelectedPlatforms(['all']);
        }
        else {
            setSelectedPlatforms(prev => {
                const withoutAll = prev.filter(p => p !== 'all');
                const isSelected = withoutAll.includes(platformId);
                if (isSelected) {
                    const newSelection = withoutAll.filter(p => p !== platformId);
                    return newSelection.length === 0 ? ['all'] : newSelection;
                }
                else {
                    return [...withoutAll, platformId];
                }
            });
        }
    };
    const toggleBookmarkRead = (bookmarkId) => {
        setBookmarks(prev => prev.map(b => b.id === bookmarkId ? { ...b, isRead: !b.isRead } : b));
    };
    const toggleBookmarkFavorite = (bookmarkId) => {
        setBookmarks(prev => prev.map(b => b.id === bookmarkId ? { ...b, isFavorite: !b.isFavorite } : b));
    };
    const formatTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
        if (diffInHours < 1)
            return 'Just now';
        if (diffInHours < 24)
            return `${diffInHours}h ago`;
        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 7)
            return `${diffInDays}d ago`;
        return date.toLocaleDateString();
    };
    return (_jsxs("div", { className: cn("glassmorphism p-6 rounded-xl", className), children: [_jsxs("div", { className: "flex flex-col lg:flex-row lg:items-center justify-between mb-6 space-y-4 lg:space-y-0", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-primary mb-2", children: "\uD83D\uDCDA Bookmark Manager" }), _jsx("p", { className: "text-gray-600", children: "Manage bookmarks from multiple platforms" })] }), _jsxs("div", { className: "flex items-center space-x-4 text-sm", children: [_jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-semibold text-actionable", children: bookmarks.length }), _jsx("div", { className: "text-gray-500", children: "Total" })] }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-semibold text-blue-600", children: bookmarks.filter(b => !b.isRead).length }), _jsx("div", { className: "text-gray-500", children: "Unread" })] }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-semibold text-red-500", children: bookmarks.filter(b => b.isFavorite).length }), _jsx("div", { className: "text-gray-500", children: "Favorites" })] })] })] }), _jsxs("div", { className: "mb-6", children: [_jsx("h3", { className: "text-sm font-medium text-gray-700 mb-3", children: "Platforms" }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsxs("button", { onClick: () => togglePlatform('all'), className: cn("flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all", selectedPlatforms.includes('all')
                                    ? "bg-primary text-white"
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"), children: [_jsx("span", { children: "\uD83C\uDF10" }), _jsx("span", { children: "All Platforms" })] }), platforms.filter(p => p.supported).map(platform => (_jsxs("button", { onClick: () => togglePlatform(platform.id), className: cn("flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all", selectedPlatforms.includes(platform.id)
                                    ? `bg-gradient-to-r ${platform.color} text-white`
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"), children: [_jsx("span", { children: platform.icon }), _jsx("span", { children: platform.name })] }, platform.id)))] })] }), _jsxs("div", { className: "flex flex-col lg:flex-row gap-4 mb-6", children: [_jsx("div", { className: "flex-1", children: _jsx("input", { type: "text", placeholder: "Search bookmarks...", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-actionable focus:border-transparent" }) }), _jsxs("div", { className: "flex gap-2", children: [_jsxs("select", { value: filterBy, onChange: (e) => setFilterBy(e.target.value), className: "px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-actionable", children: [_jsx("option", { value: "all", children: "All Items" }), _jsx("option", { value: "unread", children: "Unread" }), _jsx("option", { value: "favorites", children: "Favorites" })] }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-actionable", children: [_jsx("option", { value: "date", children: "Date Added" }), _jsx("option", { value: "title", children: "Title" }), _jsx("option", { value: "platform", children: "Platform" })] }), _jsxs("div", { className: "flex border border-gray-300 rounded-lg overflow-hidden", children: [_jsx("button", { onClick: () => setViewMode('grid'), className: cn("px-3 py-2 text-sm", viewMode === 'grid' ? "bg-actionable text-white" : "bg-white text-gray-700 hover:bg-gray-50"), children: "\u229E" }), _jsx("button", { onClick: () => setViewMode('list'), className: cn("px-3 py-2 text-sm", viewMode === 'list' ? "bg-actionable text-white" : "bg-white text-gray-700 hover:bg-gray-50"), children: "\u2630" })] })] })] }), _jsx("div", { className: cn(viewMode === 'grid'
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                    : "space-y-3"), children: sortedBookmarks.map(bookmark => {
                    const platform = getPlatform(bookmark.platform);
                    if (viewMode === 'grid') {
                        return (_jsxs("div", { className: "bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsxs("div", { className: cn("flex items-center space-x-2 px-2 py-1 rounded-full text-xs font-medium text-white", `bg-gradient-to-r ${platform?.color}`), children: [_jsx("span", { children: platform?.icon }), _jsx("span", { children: platform?.name })] }), _jsxs("div", { className: "flex items-center space-x-1", children: [_jsx("button", { onClick: () => toggleBookmarkRead(bookmark.id), className: cn("w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors", bookmark.isRead ? "bg-green-500 text-white" : "bg-gray-200 text-gray-600 hover:bg-gray-300"), children: bookmark.isRead ? '✓' : '●' }), _jsx("button", { onClick: () => toggleBookmarkFavorite(bookmark.id), className: cn("w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors", bookmark.isFavorite ? "bg-red-500 text-white" : "bg-gray-200 text-gray-600 hover:bg-gray-300"), children: "\u2665" })] })] }), bookmark.metadata.thumbnail && (_jsx("div", { className: "w-full h-32 bg-gray-200 rounded-lg mb-3 overflow-hidden", children: _jsx("img", { src: bookmark.metadata.thumbnail, alt: bookmark.title, className: "w-full h-full object-cover" }) })), _jsx("h3", { className: "font-semibold text-gray-800 mb-2 line-clamp-2", children: bookmark.title }), bookmark.description && (_jsx("p", { className: "text-sm text-gray-600 mb-3 line-clamp-2", children: bookmark.description })), _jsxs("div", { className: "flex items-center justify-between text-xs text-gray-500 mb-3", children: [_jsx("span", { children: bookmark.author }), _jsx("span", { children: formatTimeAgo(bookmark.createdAt) })] }), _jsxs("div", { className: "flex flex-wrap gap-1 mb-3", children: [bookmark.tags.slice(0, 3).map(tag => (_jsxs("span", { className: "px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded", children: ["#", tag] }, tag))), bookmark.tags.length > 3 && (_jsxs("span", { className: "px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded", children: ["+", bookmark.tags.length - 3] }))] }), bookmark.metadata.engagement && (_jsxs("div", { className: "flex items-center space-x-3 text-xs text-gray-500", children: [bookmark.metadata.engagement.likes && (_jsxs("span", { children: ["\uD83D\uDC4D ", bookmark.metadata.engagement.likes] })), bookmark.metadata.engagement.shares && (_jsxs("span", { children: ["\uD83D\uDCE4 ", bookmark.metadata.engagement.shares] })), bookmark.metadata.engagement.comments && (_jsxs("span", { children: ["\uD83D\uDCAC ", bookmark.metadata.engagement.comments] }))] }))] }, bookmark.id));
                    }
                    else {
                        return (_jsx("div", { className: "bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow", children: _jsxs("div", { className: "flex items-start space-x-4", children: [_jsx("div", { className: cn("flex items-center justify-center w-10 h-10 rounded-lg text-white text-lg", `bg-gradient-to-r ${platform?.color}`), children: platform?.icon }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex-1", children: [_jsx("h3", { className: "font-semibold text-gray-800 mb-1", children: bookmark.title }), bookmark.description && (_jsx("p", { className: "text-sm text-gray-600 mb-2", children: bookmark.description })), _jsxs("div", { className: "flex items-center space-x-4 text-xs text-gray-500", children: [_jsx("span", { children: bookmark.author }), _jsx("span", { children: formatTimeAgo(bookmark.createdAt) }), bookmark.metadata.readTime && (_jsxs("span", { children: [bookmark.metadata.readTime, " min read"] }))] })] }), _jsxs("div", { className: "flex items-center space-x-2 ml-4", children: [_jsx("button", { onClick: () => toggleBookmarkRead(bookmark.id), className: cn("w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors", bookmark.isRead ? "bg-green-500 text-white" : "bg-gray-200 text-gray-600 hover:bg-gray-300"), children: bookmark.isRead ? '✓' : '●' }), _jsx("button", { onClick: () => toggleBookmarkFavorite(bookmark.id), className: cn("w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors", bookmark.isFavorite ? "bg-red-500 text-white" : "bg-gray-200 text-gray-600 hover:bg-gray-300"), children: "\u2665" })] })] }), _jsx("div", { className: "flex flex-wrap gap-1 mt-3", children: bookmark.tags.map(tag => (_jsxs("span", { className: "px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded", children: ["#", tag] }, tag))) })] })] }) }, bookmark.id));
                    }
                }) }), sortedBookmarks.length === 0 && (_jsxs("div", { className: "text-center py-12", children: [_jsx("div", { className: "text-4xl mb-4", children: "\uD83D\uDCCC" }), _jsx("h3", { className: "text-lg font-medium text-gray-800 mb-2", children: "No bookmarks found" }), _jsx("p", { className: "text-gray-600", children: "Try adjusting your filters or search query" })] }))] }));
};
export default MultiPlatformBookmarkManager;
