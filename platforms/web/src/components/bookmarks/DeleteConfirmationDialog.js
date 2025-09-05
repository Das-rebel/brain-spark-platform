import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Modal, Button } from '../ui';
import { useBookmarks } from '../../contexts/BookmarkContext';
import LoadingSpinner from '../common/LoadingSpinner';
const DeleteConfirmationDialog = ({ isOpen, onClose, bookmark, onSuccess, }) => {
    const { deleteBookmark, restoreBookmark, isLoading } = useBookmarks();
    const [error, setError] = useState(null);
    const [undoAction, setUndoAction] = useState(null);
    const [showUndoNotification, setShowUndoNotification] = useState(false);
    const [undoTimeLeft, setUndoTimeLeft] = useState(10);
    // Clear error when dialog opens
    useEffect(() => {
        if (isOpen) {
            setError(null);
        }
    }, [isOpen]);
    // Handle undo timer
    useEffect(() => {
        let interval;
        if (showUndoNotification && undoTimeLeft > 0) {
            interval = setInterval(() => {
                setUndoTimeLeft(prev => {
                    if (prev <= 1) {
                        setShowUndoNotification(false);
                        setUndoAction(null);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => {
            if (interval)
                clearInterval(interval);
        };
    }, [showUndoNotification, undoTimeLeft]);
    const handleSoftDelete = async () => {
        if (!bookmark)
            return;
        setError(null);
        try {
            // Perform soft delete (mark as deleted but don't remove from DB)
            await deleteBookmark(bookmark.id, { soft: true });
            // Set up undo functionality
            const timeout = setTimeout(() => {
                // Perform permanent delete after timeout
                handlePermanentDelete(bookmark.id, false);
                setUndoAction(null);
                setShowUndoNotification(false);
            }, 10000);
            setUndoAction({
                type: 'delete',
                bookmark,
                timeout,
            });
            setShowUndoNotification(true);
            setUndoTimeLeft(10);
            onClose();
            onSuccess?.();
        }
        catch (err) {
            setError(err.message || 'Failed to delete bookmark');
        }
    };
    const handlePermanentDelete = async (bookmarkId, showConfirm = true) => {
        if (showConfirm) {
            const confirmed = window.confirm('Are you sure you want to permanently delete this bookmark? This action cannot be undone.');
            if (!confirmed)
                return;
        }
        setError(null);
        try {
            await deleteBookmark(bookmarkId, { permanent: true });
            onClose();
            onSuccess?.();
        }
        catch (err) {
            setError(err.message || 'Failed to permanently delete bookmark');
        }
    };
    const handleUndo = async () => {
        if (!undoAction)
            return;
        try {
            // Clear the timeout
            clearTimeout(undoAction.timeout);
            // Restore the bookmark
            await restoreBookmark(undoAction.bookmark.id);
            // Clear undo state
            setUndoAction(null);
            setShowUndoNotification(false);
        }
        catch (err) {
            console.error('Failed to undo deletion:', err);
        }
    };
    const handleClose = () => {
        setError(null);
        onClose();
    };
    if (!bookmark)
        return null;
    return (_jsxs(_Fragment, { children: [_jsx(Modal, { isOpen: isOpen, onClose: handleClose, title: "Delete Bookmark", description: "Choose how you want to delete this bookmark", children: _jsxs("div", { className: "space-y-6", children: [_jsx("div", { className: "bg-gray-50 rounded-lg p-4", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: "flex-shrink-0", children: _jsx("svg", { className: "w-8 h-8 text-ink-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" }) }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("h4", { className: "font-medium text-ink-900 truncate", children: bookmark.title }), _jsx("p", { className: "text-sm text-ink-600 truncate", children: bookmark.url }), bookmark.description && (_jsx("p", { className: "text-sm text-ink-500 mt-1 line-clamp-2", children: bookmark.description })), bookmark.tags && bookmark.tags.length > 0 && (_jsxs("div", { className: "flex flex-wrap gap-1 mt-2", children: [bookmark.tags.slice(0, 3).map(tag => (_jsx("span", { className: "inline-block px-2 py-1 text-xs bg-sage-100 text-sage-700 rounded", children: tag }, tag))), bookmark.tags.length > 3 && (_jsxs("span", { className: "inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded", children: ["+", bookmark.tags.length - 3, " more"] }))] }))] })] }) }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "border rounded-lg p-4", children: [_jsx("h3", { className: "font-medium text-ink-900 mb-2", children: "Recommended: Soft Delete" }), _jsx("p", { className: "text-sm text-ink-600 mb-3", children: "Move to trash with option to undo within 10 seconds. You can restore it later if needed." }), _jsx(Button, { onClick: handleSoftDelete, disabled: isLoading, className: "bg-orange-600 hover:bg-orange-700 text-white", children: isLoading ? (_jsxs(_Fragment, { children: [_jsx(LoadingSpinner, { size: "sm", className: "mr-2" }), "Deleting..."] })) : ('Move to Trash') })] }), _jsxs("div", { className: "border border-red-200 rounded-lg p-4", children: [_jsx("h3", { className: "font-medium text-red-900 mb-2", children: "Permanent Delete" }), _jsx("p", { className: "text-sm text-red-600 mb-3", children: "Permanently remove this bookmark. This action cannot be undone." }), _jsx(Button, { onClick: () => handlePermanentDelete(bookmark.id), disabled: isLoading, variant: "destructive", children: isLoading ? (_jsxs(_Fragment, { children: [_jsx(LoadingSpinner, { size: "sm", className: "mr-2" }), "Deleting..."] })) : ('Delete Permanently') })] })] }), error && (_jsx("div", { className: "bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md", children: error })), _jsx("div", { className: "flex justify-end gap-3 pt-4 border-t", children: _jsx(Button, { type: "button", variant: "outline", onClick: handleClose, disabled: isLoading, children: "Cancel" }) })] }) }), showUndoNotification && (_jsx("div", { className: "fixed bottom-4 right-4 z-50", children: _jsxs("div", { className: "bg-ink-900 text-white rounded-lg shadow-lg p-4 max-w-sm", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("svg", { className: "w-5 h-5 text-green-400", fill: "currentColor", viewBox: "0 0 20 20", children: _jsx("path", { fillRule: "evenodd", d: "M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z", clipRule: "evenodd" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium", children: "Bookmark deleted" }), _jsxs("p", { className: "text-xs text-gray-300", children: ["Auto-delete in ", undoTimeLeft, "s"] })] })] }), _jsx(Button, { size: "sm", variant: "outline", onClick: handleUndo, className: "ml-3 border-gray-600 text-white hover:bg-gray-800", children: "Undo" })] }), _jsx("div", { className: "mt-2 bg-gray-700 rounded-full h-1", children: _jsx("div", { className: "bg-orange-400 h-1 rounded-full transition-all duration-1000", style: { width: `${(undoTimeLeft / 10) * 100}%` } }) })] }) }))] }));
};
export default DeleteConfirmationDialog;
