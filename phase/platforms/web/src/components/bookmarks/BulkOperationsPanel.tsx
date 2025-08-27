import React, { useState, useMemo } from 'react';
import { Card, CardContent, Button, Badge, Dropdown } from '../ui';
import { useBookmarks } from '../../contexts/BookmarkContext';
import LoadingSpinner from '../common/LoadingSpinner';
import type { Bookmark } from '../../types';

interface BulkOperationsPanelProps {
  selectedBookmarks: string[];
  onClearSelection: () => void;
  onOperationComplete?: () => void;
}

interface BulkOperationProgress {
  total: number;
  completed: number;
  failed: number;
  operation: string;
  isRunning: boolean;
  results: Array<{ id: string; success: boolean; error?: string }>;
}

const BulkOperationsPanel: React.FC<BulkOperationsPanelProps> = ({
  selectedBookmarks,
  onClearSelection,
  onOperationComplete,
}) => {
  const { state, deleteBookmark, updateBookmark, exportBookmarks } = useBookmarks();
  const [progress, setProgress] = useState<BulkOperationProgress | null>(null);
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
      } catch {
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
      }, null as Date | null),
      newestDate: selectedBookmarkObjects.reduce((newest, bookmark) => {
        const date = new Date(bookmark.created_at);
        return !newest || date > newest ? date : newest;
      }, null as Date | null),
    };
  }, [selectedBookmarkObjects, selectedBookmarks]);

  // Initialize progress tracking
  const initializeProgress = (operation: string, total: number): BulkOperationProgress => {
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
  const updateProgress = (result: { id: string; success: boolean; error?: string }) => {
    setProgress(prev => {
      if (!prev) return null;
      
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
    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedBookmarks.length} bookmarks? This action can be undone for a limited time.`
    );
    
    if (!confirmed) return;
    
    const progressTracker = initializeProgress('Deleting bookmarks', selectedBookmarks.length);
    
    // Process deletions with rate limiting
    const batchSize = 5;
    for (let i = 0; i < selectedBookmarks.length; i += batchSize) {
      const batch = selectedBookmarks.slice(i, i + batchSize);
      
      await Promise.allSettled(
        batch.map(async (bookmarkId) => {
          try {
            await deleteBookmark(bookmarkId, { soft: true });
            updateProgress({ id: bookmarkId, success: true });
          } catch (error: any) {
            updateProgress({ 
              id: bookmarkId, 
              success: false, 
              error: error.message || 'Failed to delete' 
            });
          }
        })
      );
      
      // Small delay between batches
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    onOperationComplete?.();
  };

  // Handle bulk categorize
  const handleBulkCategorize = async (category: string) => {
    const progressTracker = initializeProgress('Categorizing bookmarks', selectedBookmarks.length);
    
    const batchSize = 10;
    for (let i = 0; i < selectedBookmarks.length; i += batchSize) {
      const batch = selectedBookmarks.slice(i, i + batchSize);
      
      await Promise.allSettled(
        batch.map(async (bookmarkId) => {
          try {
            await updateBookmark(bookmarkId, { category });
            updateProgress({ id: bookmarkId, success: true });
          } catch (error: any) {
            updateProgress({ 
              id: bookmarkId, 
              success: false, 
              error: error.message || 'Failed to categorize' 
            });
          }
        })
      );
      
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    onOperationComplete?.();
  };

  // Handle bulk export
  const handleBulkExport = async (format: 'json' | 'csv') => {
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
    } catch (error: any) {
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

  if (selectedBookmarks.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* Selection Summary */}
      <Card className="border-sage-300 bg-sage-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-sage-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium text-sage-900">
                  {selectionStats.count} bookmark{selectionStats.count !== 1 ? 's' : ''} selected
                </span>
              </div>
              <Badge variant="secondary" className="bg-sage-200 text-sage-800">
                {selectionStats.domains} domain{selectionStats.domains !== 1 ? 's' : ''}
              </Badge>
              {selectionStats.tags > 0 && (
                <Badge variant="secondary" className="bg-sage-200 text-sage-800">
                  {selectionStats.tags} unique tag{selectionStats.tags !== 1 ? 's' : ''}
                </Badge>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClearSelection}
              className="text-sage-700 border-sage-300 hover:bg-sage-100"
            >
              Clear Selection
            </Button>
          </div>

          {/* Selection Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-sage-700 mb-4">
            <div>
              <span className="font-medium">Size:</span>
              <span className="ml-1">
                {(selectionStats.totalSize / 1024).toFixed(1)}KB
              </span>
            </div>
            {selectionStats.oldestDate && (
              <div>
                <span className="font-medium">Oldest:</span>
                <span className="ml-1">
                  {selectionStats.oldestDate.toLocaleDateString()}
                </span>
              </div>
            )}
            {selectionStats.newestDate && (
              <div>
                <span className="font-medium">Newest:</span>
                <span className="ml-1">
                  {selectionStats.newestDate.toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          {/* Bulk Operations */}
          <div className="flex flex-wrap gap-3">
            <Button
              size="sm"
              onClick={handleBulkDelete}
              disabled={progress?.isRunning}
              variant="outline"
              className="border-red-500 text-red-500 hover:bg-red-50"
            >
              Delete Selected
            </Button>
            
            <Dropdown
              options={categoryOptions}
              onSelect={(value) => handleBulkCategorize(value)}
              placeholder="Categorize"
              disabled={progress?.isRunning}
            />
            
            <Button
              size="sm"
              onClick={() => handleBulkExport('json')}
              disabled={progress?.isRunning}
              variant="outline"
            >
              Export JSON
            </Button>
            
            <Button
              size="sm"
              onClick={() => handleBulkExport('csv')}
              disabled={progress?.isRunning}
              variant="outline"
            >
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Progress Indicator */}
      {progress && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-ink-900">{progress.operation}</h3>
                {progress.isRunning && <LoadingSpinner size="sm" />}
              </div>
              
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-ink-600">
                  <span>Progress: {progress.completed + progress.failed} / {progress.total}</span>
                  <span>
                    {progress.completed} succeeded, {progress.failed} failed
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-sage-600 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${((progress.completed + progress.failed) / progress.total) * 100}%` 
                    }}
                  />
                </div>
              </div>

              {/* Results Summary */}
              {!progress.isRunning && (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-green-600">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm font-medium">{progress.completed} completed</span>
                  </div>
                  {progress.failed > 0 && (
                    <div className="flex items-center gap-2 text-red-600">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-medium">{progress.failed} failed</span>
                    </div>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowResults(!showResults)}
                  >
                    {showResults ? 'Hide' : 'Show'} Details
                  </Button>
                </div>
              )}

              {/* Detailed Results */}
              {showResults && progress.results.length > 0 && (
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {progress.results.map((result, index) => (
                    <div 
                      key={`${result.id}-${index}`}
                      className={`text-xs p-2 rounded ${
                        result.success 
                          ? 'bg-green-50 text-green-700' 
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <svg 
                          className={`w-3 h-3 ${result.success ? 'text-green-500' : 'text-red-500'}`} 
                          fill="currentColor" 
                          viewBox="0 0 20 20"
                        >
                          {result.success ? (
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          ) : (
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          )}
                        </svg>
                        <span>{result.id}</span>
                        {result.error && <span>- {result.error}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BulkOperationsPanel;