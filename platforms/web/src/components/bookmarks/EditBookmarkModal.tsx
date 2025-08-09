import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal, Button, Input, Badge } from '../ui';
import { useBookmarks } from '../../contexts/BookmarkContext';
import LoadingSpinner from '../common/LoadingSpinner';
import type { Bookmark } from '../../types';

const editBookmarkSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  url: z.string().min(1, 'URL is required').url('Please enter a valid URL'),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional(),
  tags: z.array(z.string()).default([]),
  category: z.string().optional(),
});

type EditBookmarkFormData = z.infer<typeof editBookmarkSchema>;

interface EditBookmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookmark: Bookmark | null;
  onSuccess?: (updatedBookmark: Bookmark) => void;
}

const EditBookmarkModal: React.FC<EditBookmarkModalProps> = ({
  isOpen,
  onClose,
  bookmark,
  onSuccess,
}) => {
  const { updateBookmark, isLoading } = useBookmarks();
  const [tagInput, setTagInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isInlineEditing, setIsInlineEditing] = useState<string | null>(null);

  const form = useForm<EditBookmarkFormData>({
    resolver: zodResolver(editBookmarkSchema),
  });

  const { watch, setValue, reset, formState: { errors, isDirty } } = form;
  const watchedTags = watch('tags') || [];

  // Initialize form when bookmark changes
  useEffect(() => {
    if (bookmark) {
      reset({
        title: bookmark.title,
        url: bookmark.url,
        description: bookmark.description || '',
        tags: bookmark.tags || [],
        category: bookmark.category || '',
      });
      setHasUnsavedChanges(false);
    }
  }, [bookmark, reset]);

  // Track unsaved changes
  useEffect(() => {
    setHasUnsavedChanges(isDirty);
  }, [isDirty]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        form.handleSubmit(handleSubmit)();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, form]);

  const handleClose = () => {
    if (hasUnsavedChanges) {
      const confirmClose = window.confirm(
        'You have unsaved changes. Are you sure you want to close without saving?'
      );
      if (!confirmClose) return;
    }
    
    setError(null);
    setHasUnsavedChanges(false);
    setIsInlineEditing(null);
    onClose();
  };

  const handleTagInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newTag = tagInput.trim().toLowerCase();
      if (newTag && !watchedTags.includes(newTag)) {
        setValue('tags', [...watchedTags, newTag], { shouldDirty: true });
        setTagInput('');
      }
    }
  };

  const removeTag = (tagToRemove: string) => {
    setValue('tags', watchedTags.filter(tag => tag !== tagToRemove), { shouldDirty: true });
  };

  const handleInlineEdit = (field: string) => {
    setIsInlineEditing(field);
  };

  const handleInlineSubmit = (field: string) => {
    setIsInlineEditing(null);
  };

  const handleSubmit = async (data: EditBookmarkFormData) => {
    if (!bookmark) return;
    
    setError(null);
    
    try {
      const updatedBookmark = await updateBookmark(bookmark.id, {
        ...data,
        updated_at: new Date().toISOString(),
      });
      
      setHasUnsavedChanges(false);
      onSuccess?.(updatedBookmark);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update bookmark');
    }
  };

  if (!bookmark) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit Bookmark"
      description="Update your bookmark details"
      size="lg"
    >
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {/* Title Field */}
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-2">
            Title *
            {hasUnsavedChanges && (
              <span className="text-yellow-600 text-xs ml-2">(unsaved)</span>
            )}
          </label>
          <div className="relative">
            <Input
              {...form.register('title')}
              placeholder="Enter bookmark title"
              className={`${errors.title ? 'border-red-500' : ''} ${isInlineEditing === 'title' ? 'ring-2 ring-sage-500' : ''}`}
              onFocus={() => handleInlineEdit('title')}
              onBlur={() => handleInlineSubmit('title')}
            />
            {isInlineEditing === 'title' && (
              <div className="absolute right-2 top-2 text-xs text-sage-600">
                ⌘S to save
              </div>
            )}
          </div>
          {errors.title && (
            <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
          )}
        </div>

        {/* URL Field */}
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-2">
            URL *
          </label>
          <Input
            {...form.register('url')}
            type="url"
            placeholder="https://example.com"
            className={`${errors.url ? 'border-red-500' : ''} ${isInlineEditing === 'url' ? 'ring-2 ring-sage-500' : ''}`}
            onFocus={() => handleInlineEdit('url')}
            onBlur={() => handleInlineSubmit('url')}
          />
          {errors.url && (
            <p className="text-red-500 text-sm mt-1">{errors.url.message}</p>
          )}
        </div>

        {/* Description Field */}
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-2">
            Description
          </label>
          <textarea
            {...form.register('description')}
            rows={3}
            placeholder="Optional description or notes"
            className={`w-full px-3 py-2 border border-ink-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sage-500 resize-none ${isInlineEditing === 'description' ? 'ring-2 ring-sage-500' : ''}`}
            onFocus={() => handleInlineEdit('description')}
            onBlur={() => handleInlineSubmit('description')}
          />
          {errors.description && (
            <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
          )}
        </div>

        {/* Tags Field */}
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-2">
            Tags
          </label>
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagInput}
            placeholder="Type tags and press Enter or comma"
            className="mb-2"
            onFocus={() => handleInlineEdit('tags')}
            onBlur={() => handleInlineSubmit('tags')}
          />
          {watchedTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {watchedTags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="cursor-pointer hover:bg-sage-200 transition-colors"
                  onClick={() => removeTag(tag)}
                >
                  {tag} ×
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Category Field */}
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-2">
            Category
          </label>
          <Input
            {...form.register('category')}
            placeholder="Optional category"
            className={isInlineEditing === 'category' ? 'ring-2 ring-sage-500' : ''}
            onFocus={() => handleInlineEdit('category')}
            onBlur={() => handleInlineSubmit('category')}
          />
        </div>

        {/* Bookmark Metadata Display */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-ink-700 mb-2">Bookmark Info</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-ink-500">Created:</span>
              <span className="ml-2 text-ink-700">
                {new Date(bookmark.created_at).toLocaleDateString()}
              </span>
            </div>
            {bookmark.updated_at && (
              <div>
                <span className="text-ink-500">Updated:</span>
                <span className="ml-2 text-ink-700">
                  {new Date(bookmark.updated_at).toLocaleDateString()}
                </span>
              </div>
            )}
            <div className="col-span-2">
              <span className="text-ink-500">Domain:</span>
              <span className="ml-2 text-ink-700">
                {new URL(bookmark.url).hostname}
              </span>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {/* Unsaved Changes Warning */}
        {hasUnsavedChanges && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-md">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              You have unsaved changes. Press Ctrl/Cmd+S to save or Cancel to discard.
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between pt-4">
          <div className="text-sm text-ink-500">
            Press Escape to close • Ctrl/Cmd+S to save
          </div>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !hasUnsavedChanges}
              className="bg-sage-600 hover:bg-sage-700"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default EditBookmarkModal;