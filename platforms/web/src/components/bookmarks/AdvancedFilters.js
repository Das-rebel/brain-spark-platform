import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Advanced Bookmark Filters */
/* Multi-dimensional filtering system for bookmarks */
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card/Card';
import { Button } from '../../ui/Button/Button';
import { Badge } from '../../ui/Badge/Badge';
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
export const AdvancedFilters = ({ filters, onFiltersChange, bookmarks }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [searchInput, setSearchInput] = useState(filters.searchQuery);
    // Get available tags from bookmarks
    const availableTags = React.useMemo(() => {
        const tagCounts = new Map();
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
        const collections = new Set();
        bookmarks.forEach(bookmark => {
            if (bookmark.collection) {
                collections.add(bookmark.collection);
            }
        });
        return Array.from(collections).sort();
    }, [bookmarks]);
    const handleArrayFilterChange = (filterKey, value, isSelected) => {
        const currentArray = filters[filterKey];
        const newArray = isSelected
            ? [...currentArray, value]
            : currentArray.filter(item => item !== value);
        onFiltersChange({ [filterKey]: newArray });
    };
    const handleSearchChange = (query) => {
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
    const hasActiveFilters = filters.platform.length > 0 ||
        filters.tags.length > 0 ||
        filters.status.length > 0 ||
        filters.priority.length > 0 ||
        filters.collections.length > 0 ||
        filters.searchQuery.length > 0 ||
        filters.dateRange !== null;
    const activeFilterCount = filters.platform.length +
        filters.tags.length +
        filters.status.length +
        filters.priority.length +
        filters.collections.length +
        (filters.searchQuery ? 1 : 0) +
        (filters.dateRange ? 1 : 0);
    return (_jsxs(Card, { variant: "glassmorphism", className: "brain-spark-hover", children: [_jsx(CardHeader, { children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs(CardTitle, { className: "flex items-center gap-2", children: ["\uD83D\uDD0D Filters & Search", hasActiveFilters && (_jsxs(Badge, { variant: "actionable", size: "sm", children: [activeFilterCount, " active"] }))] }), _jsxs("div", { className: "flex items-center gap-2", children: [hasActiveFilters && (_jsx(Button, { variant: "outline", size: "sm", onClick: clearAllFilters, children: "Clear All" })), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setIsExpanded(!isExpanded), children: isExpanded ? '▲' : '▼' })] })] }) }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Search" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: "text", placeholder: "Search titles, descriptions, tags, or AI summaries...", value: searchInput, onChange: (e) => handleSearchChange(e.target.value), className: "w-full px-3 py-2 pl-10 border rounded-lg focus:ring-2 focus:ring-actionable focus:border-actionable" }), _jsx("div", { className: "absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground", children: "\uD83D\uDD0D" })] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Platforms" }), _jsx("div", { className: "flex flex-wrap gap-1", children: platformOptions.map(platform => {
                                            const isSelected = filters.platform.includes(platform.key);
                                            const count = bookmarks.filter(b => b.platform === platform.key).length;
                                            return (_jsxs(Button, { variant: isSelected ? 'primary' : 'outline', size: "sm", className: `h-8 px-2 text-xs ${isSelected ? `${platform.color} text-white` : ''}`, onClick: () => handleArrayFilterChange('platform', platform.key, !isSelected), disabled: count === 0, children: [_jsx("span", { className: "mr-1", children: platform.icon }), platform.label, _jsx(Badge, { variant: "outline", size: "sm", className: "ml-1 text-xs", children: count })] }, platform.key));
                                        }) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Status" }), _jsx("div", { className: "flex flex-wrap gap-1", children: statusOptions.map(status => {
                                            const isSelected = filters.status.includes(status.key);
                                            const count = bookmarks.filter(b => b.status === status.key).length;
                                            return (_jsxs(Button, { variant: isSelected ? 'primary' : 'outline', size: "sm", className: "h-8 px-2 text-xs", onClick: () => handleArrayFilterChange('status', status.key, !isSelected), disabled: count === 0, children: [_jsx("span", { className: "mr-1", children: status.icon }), status.label, _jsx(Badge, { variant: "outline", size: "sm", className: "ml-1 text-xs", children: count })] }, status.key));
                                        }) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Priority" }), _jsx("div", { className: "flex flex-wrap gap-1", children: priorityOptions.map(priority => {
                                            const isSelected = filters.priority.includes(priority.key);
                                            const count = bookmarks.filter(b => b.priority === priority.key).length;
                                            return (_jsxs(Button, { variant: isSelected ? 'primary' : 'outline', size: "sm", className: "h-8 px-2 text-xs", onClick: () => handleArrayFilterChange('priority', priority.key, !isSelected), disabled: count === 0, children: [_jsx("span", { className: "mr-1", children: priority.icon }), priority.label, _jsx(Badge, { variant: "outline", size: "sm", className: "ml-1 text-xs", children: count })] }, priority.key));
                                        }) })] })] }), isExpanded && (_jsxs("div", { className: "space-y-4 pt-4 border-t", children: [availableTags.length > 0 && (_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Tags" }), _jsxs("div", { className: "flex flex-wrap gap-1 max-h-32 overflow-y-auto", children: [availableTags.slice(0, 20).map(({ tag, count }) => {
                                                const isSelected = filters.tags.includes(tag);
                                                return (_jsxs(Button, { variant: isSelected ? 'primary' : 'outline', size: "sm", className: "h-7 px-2 text-xs", onClick: () => handleArrayFilterChange('tags', tag, !isSelected), children: [tag, _jsx(Badge, { variant: "outline", size: "sm", className: "ml-1 text-xs", children: count })] }, tag));
                                            }), availableTags.length > 20 && (_jsxs(Badge, { variant: "outline", size: "sm", children: ["+", availableTags.length - 20, " more"] }))] })] })), availableCollections.length > 0 && (_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Collections" }), _jsx("div", { className: "flex flex-wrap gap-1", children: availableCollections.map(collection => {
                                            const isSelected = filters.collections.includes(collection);
                                            const count = bookmarks.filter(b => b.collection === collection).length;
                                            return (_jsxs(Button, { variant: isSelected ? 'primary' : 'outline', size: "sm", className: "h-7 px-2 text-xs", onClick: () => handleArrayFilterChange('collections', collection, !isSelected), children: ["\uD83D\uDCC1 ", collection, _jsx(Badge, { variant: "outline", size: "sm", className: "ml-1 text-xs", children: count })] }, collection));
                                        }) })] })), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Date Range" }), _jsxs("div", { className: "grid grid-cols-2 gap-2", children: [_jsxs("div", { children: [_jsx("label", { className: "text-xs text-muted-foreground", children: "From" }), _jsx("input", { type: "date", value: filters.dateRange?.[0] || '', onChange: (e) => onFiltersChange({
                                                            dateRange: e.target.value
                                                                ? [e.target.value, filters.dateRange?.[1] || '']
                                                                : null
                                                        }), className: "w-full px-2 py-1 text-sm border rounded" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-xs text-muted-foreground", children: "To" }), _jsx("input", { type: "date", value: filters.dateRange?.[1] || '', onChange: (e) => onFiltersChange({
                                                            dateRange: e.target.value
                                                                ? [filters.dateRange?.[0] || '', e.target.value]
                                                                : null
                                                        }), className: "w-full px-2 py-1 text-sm border rounded" })] })] })] })] })), hasActiveFilters && (_jsx("div", { className: "pt-4 border-t", children: _jsxs("div", { className: "flex flex-wrap gap-2", children: [filters.platform.map(platform => (_jsxs(Badge, { variant: "actionable", className: "cursor-pointer", onClick: () => handleArrayFilterChange('platform', platform, false), children: [platformOptions.find(p => p.key === platform)?.icon, " ", platform, " \u2715"] }, platform))), filters.status.map(status => (_jsxs(Badge, { variant: "actionable", className: "cursor-pointer", onClick: () => handleArrayFilterChange('status', status, false), children: [statusOptions.find(s => s.key === status)?.icon, " ", status, " \u2715"] }, status))), filters.priority.map(priority => (_jsxs(Badge, { variant: "actionable", className: "cursor-pointer", onClick: () => handleArrayFilterChange('priority', priority, false), children: [priorityOptions.find(p => p.key === priority)?.icon, " ", priority, " \u2715"] }, priority))), filters.tags.map(tag => (_jsxs(Badge, { variant: "actionable", className: "cursor-pointer", onClick: () => handleArrayFilterChange('tags', tag, false), children: ["#", tag, " \u2715"] }, tag))), filters.collections.map(collection => (_jsxs(Badge, { variant: "actionable", className: "cursor-pointer", onClick: () => handleArrayFilterChange('collections', collection, false), children: ["\uD83D\uDCC1 ", collection, " \u2715"] }, collection))), filters.searchQuery && (_jsxs(Badge, { variant: "actionable", className: "cursor-pointer", onClick: () => handleSearchChange(''), children: ["Search: \"", filters.searchQuery, "\" \u2715"] }))] }) }))] })] }));
};
