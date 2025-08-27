import React, { useState } from 'react';
import { Button, Card, CardHeader, CardTitle, Input, Modal } from '../ui';
import BookmarkManager from '../features/BookmarkManager';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { useAuth } from '../../contexts/AuthContext';

const BookmarksPage: React.FC = () => {
  const { user } = useAuth();
  const { createBookmark } = useBookmarks();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newBookmarkUrl, setNewBookmarkUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAddBookmark = async () => {
    if (!newBookmarkUrl.trim() || !user) return;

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
    } catch (error) {
      console.error('Error adding bookmark:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="heading-serif text-3xl text-ink-900">
                Bookmarks
              </CardTitle>
              <p className="text-ink-600 mt-2">
                Manage and organize your saved bookmarks with advanced search and filtering.
              </p>
            </div>
            <Button onClick={() => setIsAddModalOpen(true)} size="lg">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Bookmark
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Enhanced Bookmark Manager */}
      <BookmarkManager viewMode="grid" />

      {/* Add Bookmark Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Bookmark"
        description="Enter a URL to add to your bookmark collection"
      >
        <div className="space-y-4">
          <Input
            label="URL"
            placeholder="https://example.com"
            value={newBookmarkUrl}
            onChange={(e) => setNewBookmarkUrl(e.target.value)}
            disabled={isLoading}
          />
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setIsAddModalOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddBookmark}
              disabled={!newBookmarkUrl.trim() || isLoading}
              isLoading={isLoading}
            >
              Add Bookmark
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BookmarksPage;