import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
import { Button, Badge, Card, CardContent, CardHeader, CardTitle, Modal, Input } from '../ui';
const SearchHistory = ({ className, maxItems = 20, showSavedSearches = true, }) => {
    const { state, search, clearHistory, saveSearch, updateSavedSearch, deleteSavedSearch, executeSavedSearch } = useSearch();
    const [activeTab, setActiveTab] = useState('history');
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [selectedHistoryItem, setSelectedHistoryItem] = useState(null);
    const [saveSearchName, setSaveSearchName] = useState('');
    const [saveSearchDescription, setSaveSearchDescription] = useState('');
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        if (diffMins < 1)
            return 'Just now';
        if (diffMins < 60)
            return `${diffMins}m ago`;
        if (diffHours < 24)
            return `${diffHours}h ago`;
        if (diffDays < 7)
            return `${diffDays}d ago`;
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
        });
    };
    const formatFilters = (filters) => {
        const activeFilters = [];
        if (filters.tags?.length) {
            activeFilters.push(`Tags: ${filters.tags.slice(0, 2).join(', ')}${filters.tags.length > 2 ? '...' : ''}`);
        }
        if (filters.date_from || filters.date_to) {
            const from = filters.date_from ? new Date(filters.date_from).toLocaleDateString() : 'any';
            const to = filters.date_to ? new Date(filters.date_to).toLocaleDateString() : 'any';
            activeFilters.push(`Date: ${from} - ${to}`);
        }
        if (filters.collections?.length) {
            activeFilters.push(`Collections: ${filters.collections.length}`);
        }
        if (filters.domains?.length) {
            activeFilters.push(`Domains: ${filters.domains.length}`);
        }
        if (filters.is_thread)
            activeFilters.push('Threads only');
        if (filters.has_content)
            activeFilters.push('Has content');
        return activeFilters;
    };
    const handleHistoryClick = (historyItem) => {
        search(historyItem.query, historyItem.filters);
    };
    const handleSaveFromHistory = (historyItem) => {
        setSelectedHistoryItem(historyItem);
        setSaveSearchName(historyItem.query);
        setSaveSearchDescription('');
        setShowSaveModal(true);
    };
    const handleSaveSearch = async () => {
        if (!selectedHistoryItem || !saveSearchName.trim())
            return;
        try {
            await saveSearch(saveSearchName.trim(), saveSearchDescription.trim() || undefined);
            setShowSaveModal(false);
            setSaveSearchName('');
            setSaveSearchDescription('');
            setSelectedHistoryItem(null);
        }
        catch (error) {
            console.error('Failed to save search:', error);
        }
    };
    const handleDeleteSavedSearch = async (savedSearch) => {
        if (confirm('Are you sure you want to delete this saved search?')) {
            try {
                await deleteSavedSearch(savedSearch.id);
            }
            catch (error) {
                console.error('Failed to delete saved search:', error);
            }
        }
    };
    const handleExecuteSavedSearch = (savedSearch) => {
        executeSavedSearch(savedSearch);
    };
    const displayedHistory = state.history.slice(0, maxItems);
    if (!showSavedSearches && state.history.length === 0) {
        return (_jsx("div", { className: cn("text-center py-8", className), children: _jsxs("div", { className: "space-y-3", children: [_jsx("div", { className: "text-4xl", children: "\uD83D\uDD52" }), _jsx("div", { className: "text-ink-600", children: "No search history yet" }), _jsx("div", { className: "text-sm text-ink-500", children: "Your recent searches will appear here" })] }) }));
    }
    return (_jsxs("div", { className: cn("space-y-4", className), children: [showSavedSearches && (_jsxs("div", { className: "flex bg-sage-100 rounded-lg p-1", children: [_jsxs("button", { onClick: () => setActiveTab('history'), className: cn("flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all duration-200", "flex items-center justify-center gap-2", activeTab === 'history'
                            ? "bg-white text-ink-700 shadow-soft"
                            : "text-ink-500 hover:text-ink-700"), children: [_jsx("span", { children: "\uD83D\uDD52" }), "Recent Searches", state.history.length > 0 && (_jsx(Badge, { variant: "secondary", className: "ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs", children: state.history.length }))] }), _jsxs("button", { onClick: () => setActiveTab('saved'), className: cn("flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all duration-200", "flex items-center justify-center gap-2", activeTab === 'saved'
                            ? "bg-white text-ink-700 shadow-soft"
                            : "text-ink-500 hover:text-ink-700"), children: [_jsx("span", { children: "\u2B50" }), "Saved Searches", state.savedSearches.length > 0 && (_jsx(Badge, { variant: "secondary", className: "ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs", children: state.savedSearches.length }))] })] })), (!showSavedSearches || activeTab === 'history') && (_jsxs(Card, { children: [_jsx(CardHeader, { className: "pb-3", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs(CardTitle, { className: "text-lg flex items-center gap-2", children: [_jsx("span", { children: "\uD83D\uDD52" }), "Recent Searches"] }), state.history.length > 0 && (_jsx(Button, { variant: "ghost", size: "sm", onClick: clearHistory, className: "text-ink-500 hover:text-ink-700", children: "Clear All" }))] }) }), _jsxs(CardContent, { className: "space-y-3", children: [displayedHistory.length === 0 ? (_jsxs("div", { className: "text-center py-6 text-ink-500", children: [_jsx("div", { className: "text-3xl mb-2", children: "\uD83D\uDD0D" }), _jsx("div", { className: "text-sm", children: "No recent searches" })] })) : (displayedHistory.map((historyItem, index) => {
                                const activeFilters = formatFilters(historyItem.filters);
                                return (_jsxs("div", { className: "group flex items-center gap-3 p-3 rounded-lg border border-sage-200 hover:border-sage-300 hover:bg-sage-50 transition-all duration-200", children: [_jsx("div", { className: "flex-shrink-0 text-ink-400", children: "\uD83D\uDD0D" }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center gap-2 mb-1", children: [_jsxs("button", { onClick: () => handleHistoryClick(historyItem), className: "font-medium text-ink-700 hover:text-sage-600 transition-colors truncate", children: ["\"", historyItem.query, "\""] }), historyItem.result_count !== undefined && (_jsxs(Badge, { variant: "outline", className: "text-xs", children: [historyItem.result_count, " results"] }))] }), activeFilters.length > 0 && (_jsxs("div", { className: "flex flex-wrap gap-1 mb-1", children: [activeFilters.slice(0, 3).map((filter, filterIndex) => (_jsx(Badge, { variant: "secondary", className: "text-xs bg-sage-100 text-sage-700", children: filter }, filterIndex))), activeFilters.length > 3 && (_jsxs(Badge, { variant: "outline", className: "text-xs", children: ["+", activeFilters.length - 3, " more"] }))] })), _jsx("div", { className: "text-xs text-ink-500", children: formatDate(historyItem.timestamp) })] }), _jsxs("div", { className: "flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity", children: [_jsx(Button, { variant: "ghost", size: "sm", onClick: () => handleSaveFromHistory(historyItem), className: "h-8 w-8 p-0", title: "Save this search", children: "\u2B50" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => handleHistoryClick(historyItem), className: "h-8 w-8 p-0", title: "Run this search", children: "\u25B6\uFE0F" })] })] }, historyItem.id));
                            })), state.history.length > maxItems && (_jsx("div", { className: "text-center pt-2", children: _jsxs(Button, { variant: "ghost", size: "sm", className: "text-ink-500", children: ["View all ", state.history.length, " searches"] }) }))] })] })), showSavedSearches && activeTab === 'saved' && (_jsxs(Card, { children: [_jsx(CardHeader, { className: "pb-3", children: _jsxs(CardTitle, { className: "text-lg flex items-center gap-2", children: [_jsx("span", { children: "\u2B50" }), "Saved Searches"] }) }), _jsx(CardContent, { className: "space-y-3", children: state.savedSearches.length === 0 ? (_jsxs("div", { className: "text-center py-6 text-ink-500", children: [_jsx("div", { className: "text-3xl mb-2", children: "\u2B50" }), _jsx("div", { className: "text-sm", children: "No saved searches" }), _jsx("div", { className: "text-xs text-ink-400 mt-1", children: "Save your frequent searches for quick access" })] })) : (state.savedSearches.map((savedSearch) => {
                            const activeFilters = formatFilters(savedSearch.filters);
                            return (_jsxs("div", { className: "group flex items-start gap-3 p-4 rounded-lg border border-sage-200 hover:border-sage-300 hover:bg-sage-50 transition-all duration-200", children: [_jsx("div", { className: "flex-shrink-0 text-yellow-500 pt-1", children: "\u2B50" }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center gap-2 mb-1", children: [_jsx("button", { onClick: () => handleExecuteSavedSearch(savedSearch), className: "font-medium text-ink-700 hover:text-sage-600 transition-colors", children: savedSearch.name }), savedSearch.is_notification_enabled && (_jsx(Badge, { variant: "outline", className: "text-xs", children: "\uD83D\uDD14 Notifications" }))] }), savedSearch.description && (_jsx("div", { className: "text-sm text-ink-600 mb-2", children: savedSearch.description })), _jsxs("div", { className: "text-sm text-ink-500 mb-2", children: ["Query: \"", savedSearch.query, "\""] }), activeFilters.length > 0 && (_jsxs("div", { className: "flex flex-wrap gap-1 mb-2", children: [activeFilters.slice(0, 3).map((filter, filterIndex) => (_jsx(Badge, { variant: "secondary", className: "text-xs bg-sage-100 text-sage-700", children: filter }, filterIndex))), activeFilters.length > 3 && (_jsxs(Badge, { variant: "outline", className: "text-xs", children: ["+", activeFilters.length - 3, " more"] }))] })), _jsxs("div", { className: "text-xs text-ink-400", children: ["Created ", formatDate(savedSearch.created_at), savedSearch.last_run && (_jsxs(_Fragment, { children: [" \u2022 Last run ", formatDate(savedSearch.last_run)] }))] })] }), _jsxs("div", { className: "flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity", children: [_jsx(Button, { variant: "ghost", size: "sm", onClick: () => handleExecuteSavedSearch(savedSearch), className: "h-8 w-8 p-0", title: "Run this search", children: "\u25B6\uFE0F" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => { }, className: "h-8 w-8 p-0", title: "Edit search", children: "\u270F\uFE0F" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => handleDeleteSavedSearch(savedSearch), className: "h-8 w-8 p-0 text-red-500 hover:text-red-700", title: "Delete search", children: "\uD83D\uDDD1\uFE0F" })] })] }, savedSearch.id));
                        })) })] })), _jsx(Modal, { isOpen: showSaveModal, onClose: () => setShowSaveModal(false), title: "Save Search", children: _jsxs("div", { className: "space-y-4", children: [_jsx("div", { children: _jsx(Input, { label: "Search Name", value: saveSearchName, onChange: (e) => setSaveSearchName(e.target.value), placeholder: "Enter a name for this search", className: "w-full" }) }), _jsx("div", { children: _jsx(Input, { label: "Description (optional)", value: saveSearchDescription, onChange: (e) => setSaveSearchDescription(e.target.value), placeholder: "Describe what this search is for", className: "w-full" }) }), selectedHistoryItem && (_jsxs("div", { className: "bg-sage-50 p-3 rounded-lg", children: [_jsxs("div", { className: "text-sm font-medium text-ink-700 mb-1", children: ["Search Query: \"", selectedHistoryItem.query, "\""] }), formatFilters(selectedHistoryItem.filters).length > 0 && (_jsxs("div", { className: "text-xs text-ink-500", children: ["Filters: ", formatFilters(selectedHistoryItem.filters).join(', ')] }))] })), _jsxs("div", { className: "flex justify-end gap-3 pt-4", children: [_jsx(Button, { variant: "outline", onClick: () => setShowSaveModal(false), children: "Cancel" }), _jsx(Button, { onClick: handleSaveSearch, disabled: !saveSearchName.trim(), children: "Save Search" })] })] }) })] }));
};
export default SearchHistory;
