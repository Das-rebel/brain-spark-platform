import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo } from 'react';
import { Card, CardContent, Button, Badge, Dropdown } from '../ui';
import { useBookmarks } from '../../contexts/BookmarkContext';
import LoadingSpinner from '../common/LoadingSpinner';
const BulkOperationsPanel = ({ selectedBookmarks, onClearSelection, onOperationComplete, }) => {
    const { state, deleteBookmark, updateBookmark, exportBookmarks } = useBookmarks();
    const [progress, setProgress] = useState(null);
    const [showResults, setShowResults] = useState(false);
    // Get selected bookmark objects
    const selectedBookmarkObjects = useMemo(() => {
        return state.bookmarks.filter(bookmark => selectedBookmarks.includes(bookmark.id));
    }, [state.bookmarks, selectedBookmarks]);
    // Calculate selection statistics
    const selectionStats = useMemo(() => {
        const totalSize = selectedBookmarkObjects.reduce((acc, bookmark) => {
            return acc + (bookmark.title?.length || 0) + (bookmark.url?.length || 0) + (bookmark.description?.length || 0);
        }, 0);
        const domains = new Set(selectedBookmarkObjects.map(b => {
            try {
                return new URL(b.url).hostname;
            }
            catch {
                return 'unknown';
            }
        }));
        const allTags = selectedBookmarkObjects.flatMap(b => b.tags || []);
        const uniqueTags = new Set(allTags);
        return {
            count: selectedBookmarks.length,
            totalSize,
            domains: domains.size,
            tags: uniqueTags.size,
            oldestDate: selectedBookmarkObjects.reduce((oldest, bookmark) => {
                const date = new Date(bookmark.created_at);
                return !oldest || date < oldest ? date : oldest;
            }, null),
            newestDate: selectedBookmarkObjects.reduce((newest, bookmark) => {
                const date = new Date(bookmark.created_at);
                return !newest || date > newest ? date : newest;
            }, null),
        };
    }, [selectedBookmarkObjects, selectedBookmarks]);
    // Initialize progress tracking
    const initializeProgress = (operation, total) => {
        const newProgress = {
            total,
            completed: 0,
            failed: 0,
            operation,
            isRunning: true,
            results: [],
        };
        setProgress(newProgress);
        setShowResults(false);
        return newProgress;
    };
    // Update progress
    const updateProgress = (result) => {
        setProgress(prev => {
            if (!prev)
                return null;
            const newResults = [...prev.results, result];
            const completed = prev.completed + (result.success ? 1 : 0);
            const failed = prev.failed + (result.success ? 0 : 1);
            return {
                ...prev,
                completed,
                failed,
                results: newResults,
                isRunning: completed + failed < prev.total,
            };
        });
    };
    // Handle bulk delete
    const handleBulkDelete = async () => {
        const confirmed = window.confirm(`Are you sure you want to delete ${selectedBookmarks.length} bookmarks? This action can be undone for a limited time.`);
        if (!confirmed)
            return;
        const progressTracker = initializeProgress('Deleting bookmarks', selectedBookmarks.length);
        // Process deletions with rate limiting
        const batchSize = 5;
        for (let i = 0; i < selectedBookmarks.length; i += batchSize) {
            const batch = selectedBookmarks.slice(i, i + batchSize);
            await Promise.allSettled(batch.map(async (bookmarkId) => {
                try {
                    await deleteBookmark(bookmarkId, { soft: true });
                    updateProgress({ id: bookmarkId, success: true });
                }
                catch (error) {
                    updateProgress({
                        id: bookmarkId,
                        success: false,
                        error: error.message || 'Failed to delete'
                    });
                }
            }));
            // Small delay between batches
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        onOperationComplete?.();
    };
    // Handle bulk categorize
    const handleBulkCategorize = async (category) => {
        const progressTracker = initializeProgress('Categorizing bookmarks', selectedBookmarks.length);
        const batchSize = 10;
        for (let i = 0; i < selectedBookmarks.length; i += batchSize) {
            const batch = selectedBookmarks.slice(i, i + batchSize);
            await Promise.allSettled(batch.map(async (bookmarkId) => {
                try {
                    await updateBookmark(bookmarkId, { category });
                    updateProgress({ id: bookmarkId, success: true });
                }
                catch (error) {
                    updateProgress({
                        id: bookmarkId,
                        success: false,
                        error: error.message || 'Failed to categorize'
                    });
                }
            }));
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        onOperationComplete?.();
    };
    // Handle bulk export
    const handleBulkExport = async (format) => {
        const progressTracker = initializeProgress('Exporting bookmarks', 1);
        try {
            const exportData = await exportBookmarks(selectedBookmarks, format);
            // Create download
            const blob = new Blob([exportData], {
                type: format === 'json' ? 'application/json' : 'text/csv'
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `bookmarks-${new Date().toISOString().split('T')[0]}.${format}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            updateProgress({ id: 'export', success: true });
        }
        catch (error) {
            updateProgress({
                id: 'export',
                success: false,
                error: error.message || 'Failed to export'
            });
        }
    };
    // Category options for bulk categorize
    const categoryOptions = [
        { label: 'Work', value: 'work' },
        { label: 'Personal', value: 'personal' },
        { label: 'Research', value: 'research' },
        { label: 'Learning', value: 'learning' },
        { label: 'Reference', value: 'reference' },
        { label: 'Archive', value: 'archive' },
    ];
    if (selectedBookmarks.length === 0)
        return null;
    return (_jsxs("div", { className: "space-y-4", children: [_jsx(Card, { className: "border-sage-300 bg-sage-50", children: _jsxs(CardContent, { className: "p-4", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("svg", { className: "w-5 h-5 text-sage-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }) }), _jsxs("span", { className: "font-medium text-sage-900", children: [selectionStats.count, " bookmark", selectionStats.count !== 1 ? 's' : '', " selected"] })] }), _jsxs(Badge, { variant: "secondary", className: "bg-sage-200 text-sage-800", children: [selectionStats.domains, " domain", selectionStats.domains !== 1 ? 's' : ''] }), selectionStats.tags > 0 && (_jsxs(Badge, { variant: "secondary", className: "bg-sage-200 text-sage-800", children: [selectionStats.tags, " unique tag", selectionStats.tags !== 1 ? 's' : ''] }))] }), _jsx(Button, { variant: "outline", size: "sm", onClick: onClearSelection, className: "text-sage-700 border-sage-300 hover:bg-sage-100", children: "Clear Selection" })] }), _jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-sage-700 mb-4", children: [_jsxs("div", { children: [_jsx("span", { className: "font-medium", children: "Size:" }), _jsxs("span", { className: "ml-1", children: [(selectionStats.totalSize / 1024).toFixed(1), "KB"] })] }), selectionStats.oldestDate && (_jsxs("div", { children: [_jsx("span", { className: "font-medium", children: "Oldest:" }), _jsx("span", { className: "ml-1", children: selectionStats.oldestDate.toLocaleDateString() })] })), selectionStats.newestDate && (_jsxs("div", { children: [_jsx("span", { className: "font-medium", children: "Newest:" }), _jsx("span", { className: "ml-1", children: selectionStats.newestDate.toLocaleDateString() })] }))] }), _jsxs("div", { className: "flex flex-wrap gap-3", children: [_jsx(Button, { size: "sm", onClick: handleBulkDelete, disabled: progress?.isRunning, variant: "outline", className: "border-red-500 text-red-500 hover:bg-red-50", children: "Delete Selected" }), _jsx(Dropdown, { options: categoryOptions, onSelect: (value) => handleBulkCategorize(value), placeholder: "Categorize", disabled: progress?.isRunning }), _jsx(Button, { size: "sm", onClick: () => handleBulkExport('json'), disabled: progress?.isRunning, variant: "outline", children: "Export JSON" }), _jsx(Button, { size: "sm", onClick: () => handleBulkExport('csv'), disabled: progress?.isRunning, variant: "outline", children: "Export CSV" })] })] }) }), progress && (_jsx(Card, { children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h3", { className: "font-medium text-ink-900", children: progress.operation }), progress.isRunning && _jsx(LoadingSpinner, { size: "sm" })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex justify-between text-sm text-ink-600", children: [_jsxs("span", { children: ["Progress: ", progress.completed + progress.failed, " / ", progress.total] }), _jsxs("span", { children: [progress.completed, " succeeded, ", progress.failed, " failed"] })] }), _jsx("div", { className: "w-full bg-gray-200 rounded-full h-2", children: _jsx("div", { className: "bg-sage-600 h-2 rounded-full transition-all duration-300", style: {
                                                width: `${((progress.completed + progress.failed) / progress.total) * 100}%`
                                            } }) })] }), !progress.isRunning && (_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-green-600", children: [_jsx("svg", { className: "w-4 h-4", fill: "currentColor", viewBox: "0 0 20 20", children: _jsx("path", { fillRule: "evenodd", d: "M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z", clipRule: "evenodd" }) }), _jsxs("span", { className: "text-sm font-medium", children: [progress.completed, " completed"] })] }), progress.failed > 0 && (_jsxs("div", { className: "flex items-center gap-2 text-red-600", children: [_jsx("svg", { className: "w-4 h-4", fill: "currentColor", viewBox: "0 0 20 20", children: _jsx("path", { fillRule: "evenodd", d: "M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z", clipRule: "evenodd" }) }), _jsxs("span", { className: "text-sm font-medium", children: [progress.failed, " failed"] })] })), _jsxs(Button, { size: "sm", variant: "outline", onClick: () => setShowResults(!showResults), children: [showResults ? 'Hide' : 'Show', " Details"] })] })), showResults && progress.results.length > 0 && (_jsx("div", { className: "max-h-40 overflow-y-auto space-y-1", children: progress.results.map((result, index) => (_jsx("div", { className: `text-xs p-2 rounded ${result.success
                                        ? 'bg-green-50 text-green-700'
                                        : 'bg-red-50 text-red-700'}`, children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("svg", { className: `w-3 h-3 ${result.success ? 'text-green-500' : 'text-red-500'}`, fill: "currentColor", viewBox: "0 0 20 20", children: result.success ? (_jsx("path", { fillRule: "evenodd", d: "M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z", clipRule: "evenodd" })) : (_jsx("path", { fillRule: "evenodd", d: "M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z", clipRule: "evenodd" })) }), _jsx("span", { children: result.id }), result.error && _jsxs("span", { children: ["- ", result.error] })] }) }, `${result.id}-${index}`))) }))] }) }) }))] }));
};
export default BulkOperationsPanel;
