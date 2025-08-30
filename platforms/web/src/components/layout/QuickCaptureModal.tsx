/* Brain Spark Knowledge Management Platform - Quick Capture Modal */
/* Implementation based on Figma design specifications */

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/Button/Button';
import { Input } from '../ui/Input/Input';
import { Textarea } from '../ui/textarea';
import { Card } from '../ui/Card/Card';
import { Badge } from '../ui/Badge/Badge';
import { cn } from '../../lib/utils';

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (bookmark: BookmarkData) => void;
  initialUrl?: string;
  initialTitle?: string;
}

interface BookmarkData {
  url: string;
  title: string;
  description: string;
  tags: string[];
  platform: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
}

const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialUrl = '',
  initialTitle = ''
}) => {
  const [bookmark, setBookmark] = useState<BookmarkData>({
    url: initialUrl,
    title: initialTitle,
    description: '',
    tags: [],
    platform: 'web',
    category: 'general',
    priority: 'medium'
  });
  
  const [currentTag, setCurrentTag] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const urlInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Platform options
  const platforms = [
    { id: 'web', label: 'Web', icon: '🌐' },
    { id: 'article', label: 'Article', icon: '📄' },
    { id: 'video', label: 'Video', icon: '🎥' },
    { id: 'podcast', label: 'Podcast', icon: '🎧' },
    { id: 'book', label: 'Book', icon: '📚' },
    { id: 'tool', label: 'Tool', icon: '🛠️' }
  ];

  // Category options
  const categories = [
    { id: 'general', label: 'General', color: 'bg-gray-100 text-gray-800' },
    { id: 'learning', label: 'Learning', color: 'bg-blue-100 text-blue-800' },
    { id: 'work', label: 'Work', color: 'bg-green-100 text-green-800' },
    { id: 'personal', label: 'Personal', color: 'bg-purple-100 text-purple-800' },
    { id: 'research', label: 'Research', color: 'bg-orange-100 text-orange-800' }
  ];

  // Priority options
  const priorities = [
    { id: 'low', label: 'Low', color: 'bg-gray-100 text-gray-800' },
    { id: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'high', label: 'High', color: 'bg-red-100 text-red-800' }
  ];

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (event.key === 'Escape') {
        onClose();
      } else if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        handleSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Focus URL input when modal opens
  useEffect(() => {
    if (isOpen && urlInputRef.current) {
      setTimeout(() => urlInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Generate AI suggestions when title/description changes
  useEffect(() => {
    if (bookmark.title || bookmark.description) {
      generateAiSuggestions();
    }
  }, [bookmark.title, bookmark.description]);

  const generateAiSuggestions = async () => {
    if (!bookmark.title && !bookmark.description) return;
    
    setIsLoading(true);
    try {
      // Simulate AI suggestions based on content
      const suggestions = [];
      const content = `${bookmark.title} ${bookmark.description}`.toLowerCase();
      
      if (content.includes('react') || content.includes('javascript')) {
        suggestions.push('frontend', 'web-development', 'react');
      }
      if (content.includes('python') || content.includes('backend')) {
        suggestions.push('backend', 'python', 'api');
      }
      if (content.includes('design') || content.includes('ui')) {
        suggestions.push('design', 'ui-ux', 'frontend');
      }
      if (content.includes('ai') || content.includes('machine learning')) {
        suggestions.push('ai', 'machine-learning', 'data-science');
      }
      
      setAiSuggestions([...new Set(suggestions)].slice(0, 5));
    } catch (error) {
      console.error('Error generating AI suggestions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTag = () => {
    if (currentTag.trim() && !bookmark.tags.includes(currentTag.trim())) {
      setBookmark(prev => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim()]
      }));
      setCurrentTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setBookmark(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleAddSuggestion = (suggestion: string) => {
    if (!bookmark.tags.includes(suggestion)) {
      setBookmark(prev => ({
        ...prev,
        tags: [...prev.tags, suggestion]
      }));
    }
  };

  const handleSave = async () => {
    if (!bookmark.url.trim() || !bookmark.title.trim()) {
      return;
    }
    
    setIsLoading(true);
    try {
      await onSave(bookmark);
      onClose();
      setBookmark({
        url: '',
        title: '',
        description: '',
        tags: [],
        platform: 'web',
        category: 'general',
        priority: 'medium'
      });
    } catch (error) {
      console.error('Error saving bookmark:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div 
        ref={modalRef}
        className={cn(
          "relative w-full max-w-2xl max-h-[90vh] overflow-y-auto",
          "bg-white rounded-2xl shadow-2xl",
          "glassmorphism-strong border border-white/20"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-primary/10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-actionable rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Quick Capture</h2>
              <p className="text-sm text-muted-foreground">Save and organize your knowledge</p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="glassmorphism-light hover:glassmorphism"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* URL Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">URL</label>
            <Input
              ref={urlInputRef}
              type="url"
              placeholder="https://example.com"
              value={bookmark.url}
              onChange={(e) => setBookmark(prev => ({ ...prev, url: e.target.value }))}
              className="glassmorphism-light focus:glassmorphism"
            />
          </div>

          {/* Title Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Title</label>
            <Input
              placeholder="Enter a descriptive title"
              value={bookmark.title}
              onChange={(e) => setBookmark(prev => ({ ...prev, title: e.target.value }))}
              className="glassmorphism-light focus:glassmorphism"
            />
          </div>

          {/* Description Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Description</label>
            <Textarea
              placeholder="Add a brief description or notes"
              value={bookmark.description}
              onChange={(e) => setBookmark(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              className="glassmorphism-light focus:glassmorphism resize-none"
            />
          </div>

          {/* Platform Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Platform</label>
            <div className="flex flex-wrap gap-2">
              {platforms.map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => setBookmark(prev => ({ ...prev, platform: platform.id }))}
                  className={cn(
                    "flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200",
                    "glassmorphism-light hover:glassmorphism",
                    bookmark.platform === platform.id && "bg-primary/10 text-primary border-primary/20"
                  )}
                >
                  <span>{platform.icon}</span>
                  <span className="text-sm font-medium">{platform.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Category Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Category</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setBookmark(prev => ({ ...prev, category: category.id }))}
                  className={cn(
                    "px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium",
                    category.color,
                    bookmark.category === category.id && "ring-2 ring-primary/50"
                  )}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          {/* Priority Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Priority</label>
            <div className="flex flex-wrap gap-2">
              {priorities.map((priority) => (
                <button
                  key={priority.id}
                  onClick={() => setBookmark(prev => ({ ...prev, priority: priority.id as any }))}
                  className={cn(
                    "px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium",
                    priority.color,
                    bookmark.priority === priority.id && "ring-2 ring-primary/50"
                  )}
                >
                  {priority.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Tags</label>
            
            {/* AI Suggestions */}
            {aiSuggestions.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-muted-foreground">AI Suggestions:</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowSuggestions(!showSuggestions)}
                    className="text-xs"
                  >
                    {showSuggestions ? 'Hide' : 'Show'}
                  </Button>
                </div>
                
                {showSuggestions && (
                  <div className="flex flex-wrap gap-2">
                    {aiSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => handleAddSuggestion(suggestion)}
                        className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-md hover:bg-primary/20 transition-colors"
                      >
                        + {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {/* Current Tags */}
            {bookmark.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {bookmark.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="glassmorphism-light"
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            
            {/* Add Tag Input */}
            <div className="flex space-x-2">
              <Input
                placeholder="Add a tag"
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                className="flex-1 glassmorphism-light focus:glassmorphism"
              />
              <Button
                onClick={handleAddTag}
                disabled={!currentTag.trim()}
                className="glassmorphism-light hover:glassmorphism"
              >
                Add
              </Button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-primary/10">
          <div className="text-xs text-muted-foreground">
            Press <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Ctrl+Enter</kbd> to save
          </div>
          
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="glassmorphism-light hover:glassmorphism"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!bookmark.url.trim() || !bookmark.title.trim() || isLoading}
              className="bg-gradient-to-r from-primary to-actionable text-white hover:shadow-lg transition-all duration-200"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Saving...</span>
                </div>
              ) : (
                'Save Bookmark'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickCaptureModal;
