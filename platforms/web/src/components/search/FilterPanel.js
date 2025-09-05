import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { Button, Input, Checkbox, Badge } from '../ui';
const FilterPanel = ({ filters, onChange, onClose, className, }) => {
    const { state: bookmarkState } = useBookmarks();
    const [tempFilters, setTempFilters] = useState(filters);
    const [availableTags, setAvailableTags] = useState([]);
    const [availableDomains, setAvailableDomains] = useState([]);
    // Extract available tags and domains from bookmarks
    useEffect(() => {
        const tags = Array.from(new Set(bookmarkState.bookmarks.flatMap(b => b.tags)));
        const domains = Array.from(new Set(bookmarkState.bookmarks.map(b => {
            try {
                return new URL(b.url).hostname;
            }
            catch {
                return '';
            }
        }).filter(d => d)));
        setAvailableTags(tags.sort());
        setAvailableDomains(domains.sort());
    }, [bookmarkState.bookmarks]);
    // Sync temp filters with props
    useEffect(() => {
        setTempFilters(filters);
    }, [filters]);
    const handleTempFilterChange = (key, value) => {
        setTempFilters(prev => ({
            ...prev,
            [key]: value,
        }));
    };
    const handleApplyFilters = () => {
        onChange(tempFilters);
    };
    const handleClearFilters = () => {
        const clearedFilters = {};
        setTempFilters(clearedFilters);
        onChange(clearedFilters);
    };
    const handleTagToggle = (tag) => {
        const currentTags = tempFilters.tags || [];
        const newTags = currentTags.includes(tag)
            ? currentTags.filter(t => t !== tag)
            : [...currentTags, tag];
        handleTempFilterChange('tags', newTags.length > 0 ? newTags : undefined);
    };
    const handleDomainToggle = (domain) => {
        const currentDomains = tempFilters.domains || [];
        const newDomains = currentDomains.includes(domain)
            ? currentDomains.filter(d => d !== domain)
            : [...currentDomains, domain];
        handleTempFilterChange('domains', newDomains.length > 0 ? newDomains : undefined);
    };
    const handleCollectionToggle = (collectionId) => {
        const currentCollections = tempFilters.collections || [];
        const newCollections = currentCollections.includes(collectionId)
            ? currentCollections.filter(c => c !== collectionId)
            : [...currentCollections, collectionId];
        handleTempFilterChange('collections', newCollections.length > 0 ? newCollections : undefined);
    };
    const handleContentTypeToggle = (contentType) => {
        const currentTypes = tempFilters.content_type || [];
        const newTypes = currentTypes.includes(contentType)
            ? currentTypes.filter(t => t !== contentType)
            : [...currentTypes, contentType];
        handleTempFilterChange('content_type', newTypes.length > 0 ? newTypes : undefined);
    };
    const contentTypes = [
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
        if (tempFilters.tags?.length)
            count++;
        if (tempFilters.collections?.length)
            count++;
        if (tempFilters.domains?.length)
            count++;
        if (tempFilters.content_type?.length)
            count++;
        if (tempFilters.date_from || tempFilters.date_to)
            count++;
        if (tempFilters.is_thread !== undefined)
            count++;
        if (tempFilters.has_content)
            count++;
        if (tempFilters.favorite_only)
            count++;
        return count;
    };
    return (_jsxs("div", { className: cn("bg-white border border-sage-300 rounded-xl shadow-floating p-6", "space-y-6", className), children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("h3", { className: "text-lg font-semibold text-ink-700 flex items-center gap-2", children: [_jsx("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z" }) }), "Advanced Filters"] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "text-sm text-ink-500", children: [getActiveFilterCount(), " active"] }), _jsx(Button, { variant: "ghost", size: "sm", onClick: onClose, className: "p-1 h-8 w-8", children: _jsx("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" }) }) })] })] }), _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "text-sm font-medium text-ink-700 flex items-center gap-2", children: [_jsx("span", { children: "\uD83D\uDCC5" }), "Date Range"] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx(Input, { type: "date", value: tempFilters.date_from || '', onChange: (e) => handleTempFilterChange('date_from', e.target.value || undefined), placeholder: "From date", className: "text-sm" }), _jsx("span", { className: "text-xs text-ink-500 mt-1 block", children: "From" })] }), _jsxs("div", { children: [_jsx(Input, { type: "date", value: tempFilters.date_to || '', onChange: (e) => handleTempFilterChange('date_to', e.target.value || undefined), placeholder: "To date", className: "text-sm" }), _jsx("span", { className: "text-xs text-ink-500 mt-1 block", children: "To" })] })] })] }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "text-sm font-medium text-ink-700 flex items-center gap-2", children: [_jsx("span", { children: "\uD83D\uDCCB" }), "Content Type"] }), _jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-2", children: contentTypes.map(({ value, label, icon }) => (_jsxs("label", { className: cn("flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all", tempFilters.content_type?.includes(value)
                                        ? "border-sage-400 bg-sage-50"
                                        : "border-sage-200 hover:border-sage-300"), children: [_jsx(Checkbox, { checked: tempFilters.content_type?.includes(value) || false, onChange: () => handleContentTypeToggle(value), className: "sr-only" }), _jsx("span", { className: "text-lg", children: icon }), _jsx("span", { className: "text-sm text-ink-700", children: label })] }, value))) })] }), availableTags.length > 0 && (_jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "text-sm font-medium text-ink-700 flex items-center gap-2", children: [_jsx("span", { children: "#" }), "Tags (", tempFilters.tags?.length || 0, " selected)"] }), _jsx("div", { className: "max-h-32 overflow-y-auto border border-sage-200 rounded-lg p-3", children: _jsxs("div", { className: "flex flex-wrap gap-2", children: [availableTags.map(tag => (_jsxs(Badge, { variant: tempFilters.tags?.includes(tag) ? "default" : "outline", className: cn("cursor-pointer transition-all hover:scale-105", tempFilters.tags?.includes(tag)
                                                ? "bg-sage-500 text-white"
                                                : "hover:bg-sage-100"), onClick: () => handleTagToggle(tag), children: ["#", tag] }, tag))), availableTags.length === 0 && (_jsx("span", { className: "text-sm text-ink-500", children: "No tags available" }))] }) })] })), bookmarkState.collections.length > 0 && (_jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "text-sm font-medium text-ink-700 flex items-center gap-2", children: [_jsx("span", { children: "\uD83D\uDCC1" }), "Collections (", tempFilters.collections?.length || 0, " selected)"] }), _jsx("div", { className: "max-h-32 overflow-y-auto border border-sage-200 rounded-lg p-3", children: _jsx("div", { className: "space-y-2", children: bookmarkState.collections.map(collection => (_jsxs("label", { className: "flex items-center gap-3 p-2 rounded-lg hover:bg-sage-50 cursor-pointer", children: [_jsx(Checkbox, { checked: tempFilters.collections?.includes(collection.id) || false, onChange: () => handleCollectionToggle(collection.id) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("div", { className: "text-sm text-ink-700 truncate", children: collection.name }), _jsxs("div", { className: "text-xs text-ink-500", children: [collection.bookmark_ids.length, " bookmarks"] })] })] }, collection.id))) }) })] })), availableDomains.length > 0 && (_jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "text-sm font-medium text-ink-700 flex items-center gap-2", children: [_jsx("span", { children: "\uD83C\uDF10" }), "Domains (", tempFilters.domains?.length || 0, " selected)"] }), _jsx("div", { className: "max-h-32 overflow-y-auto border border-sage-200 rounded-lg p-3", children: _jsxs("div", { className: "space-y-2", children: [availableDomains.slice(0, 20).map(domain => (_jsxs("label", { className: "flex items-center gap-3 p-2 rounded-lg hover:bg-sage-50 cursor-pointer", children: [_jsx(Checkbox, { checked: tempFilters.domains?.includes(domain) || false, onChange: () => handleDomainToggle(domain) }), _jsx("span", { className: "text-sm text-ink-700 flex-1 truncate", children: domain })] }, domain))), availableDomains.length > 20 && (_jsxs("div", { className: "text-xs text-ink-500 text-center py-2", children: ["+", availableDomains.length - 20, " more domains"] }))] }) })] })), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "text-sm font-medium text-ink-700 flex items-center gap-2", children: [_jsx("span", { children: "\u2699\uFE0F" }), "Additional Filters"] }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-lg border border-sage-200 hover:bg-sage-50 cursor-pointer", children: [_jsx(Checkbox, { checked: tempFilters.is_thread || false, onChange: (checked) => handleTempFilterChange('is_thread', checked || undefined) }), _jsxs("div", { className: "flex-1", children: [_jsx("div", { className: "text-sm text-ink-700", children: "Thread bookmarks only" }), _jsx("div", { className: "text-xs text-ink-500", children: "Show only bookmarks that are part of a thread" })] })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-lg border border-sage-200 hover:bg-sage-50 cursor-pointer", children: [_jsx(Checkbox, { checked: tempFilters.has_content || false, onChange: (checked) => handleTempFilterChange('has_content', checked || undefined) }), _jsxs("div", { className: "flex-1", children: [_jsx("div", { className: "text-sm text-ink-700", children: "Has content" }), _jsx("div", { className: "text-xs text-ink-500", children: "Show only bookmarks with extracted content" })] })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-lg border border-sage-200 hover:bg-sage-50 cursor-pointer", children: [_jsx(Checkbox, { checked: tempFilters.favorite_only || false, onChange: (checked) => handleTempFilterChange('favorite_only', checked || undefined) }), _jsxs("div", { className: "flex-1", children: [_jsx("div", { className: "text-sm text-ink-700", children: "Favorites only" }), _jsx("div", { className: "text-xs text-ink-500", children: "Show only bookmarks marked as favorites" })] })] })] })] })] }), _jsxs("div", { className: "flex items-center justify-between pt-4 border-t border-sage-200", children: [_jsx(Button, { variant: "ghost", onClick: handleClearFilters, className: "text-ink-500 hover:text-ink-700", children: "Clear All Filters" }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Button, { variant: "outline", onClick: onClose, children: "Cancel" }), _jsxs(Button, { onClick: handleApplyFilters, className: "bg-sage-500 hover:bg-sage-600", children: ["Apply Filters", getActiveFilterCount() > 0 && (_jsx(Badge, { className: "ml-2 bg-white text-sage-600 text-xs", children: getActiveFilterCount() }))] })] })] })] }));
};
export default FilterPanel;
