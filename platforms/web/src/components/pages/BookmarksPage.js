import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Button, Card, CardHeader, CardTitle, Input, Modal } from '../ui';
import BookmarkManager from '../features/BookmarkManager';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { useAuth } from '../../contexts/AuthContext';
const BookmarksPage = () => {
    const { user } = useAuth();
    const { createBookmark } = useBookmarks();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newBookmarkUrl, setNewBookmarkUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const handleAddBookmark = async () => {
        if (!newBookmarkUrl.trim() || !user)
            return;
        setIsLoading(true);
        try {
            // Basic URL validation
            const url = new URL(newBookmarkUrl);
            await createBookmark({
                user_id: user.id,
                url: newBookmarkUrl,
                title: `Bookmark from ${url.hostname}`,
                description: null,
                tags: [],
                thumbnail_url: null,
                content: null,
                is_thread: false,
                thread_id: null,
            });
            setNewBookmarkUrl('');
            setIsAddModalOpen(false);
        }
        catch (error) {
            console.error('Error adding bookmark:', error);
        }
        finally {
            setIsLoading(false);
        }
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(Card, { children: _jsx(CardHeader, { children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx(CardTitle, { className: "heading-serif text-3xl text-ink-900", children: "Bookmarks" }), _jsx("p", { className: "text-ink-600 mt-2", children: "Manage and organize your saved bookmarks with advanced search and filtering." })] }), _jsxs(Button, { onClick: () => setIsAddModalOpen(true), size: "lg", children: [_jsx("svg", { className: "w-5 h-5 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 6v6m0 0v6m0-6h6m-6 0H6" }) }), "Add Bookmark"] })] }) }) }), _jsx(BookmarkManager, { viewMode: "grid" }), _jsx(Modal, { isOpen: isAddModalOpen, onClose: () => setIsAddModalOpen(false), title: "Add New Bookmark", description: "Enter a URL to add to your bookmark collection", children: _jsxs("div", { className: "space-y-4", children: [_jsx(Input, { label: "URL", placeholder: "https://example.com", value: newBookmarkUrl, onChange: (e) => setNewBookmarkUrl(e.target.value), disabled: isLoading }), _jsxs("div", { className: "flex justify-end space-x-3", children: [_jsx(Button, { variant: "outline", onClick: () => setIsAddModalOpen(false), disabled: isLoading, children: "Cancel" }), _jsx(Button, { onClick: handleAddBookmark, disabled: !newBookmarkUrl.trim() || isLoading, isLoading: isLoading, children: "Add Bookmark" })] })] }) })] }));
};
export default BookmarksPage;
