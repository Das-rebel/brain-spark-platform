/**
 * Real-time Bookmark Context for Brain Spark Platform
 * Comprehensive bookmark management with real-time synchronization
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { 
  useRealtimeBookmarks, 
  useOptimisticUpdates,
  useRealtimeHealth 
} from '../hooks/useRealtime';
import { notificationService, useNotifications } from '../services/notifications';
import type {
  BookmarkRealtimePayload,
  OptimisticUpdate,
  ConnectionState,
} from '../types/realtime';

// Enhanced bookmark interface with real-time features
export interface RealtimeBookmark extends BookmarkRealtimePayload {
  isOptimistic?: boolean;
  isSyncing?: boolean;
  lastSynced?: Date;
  conflictResolved?: boolean;
}

// Bookmark operations
export type BookmarkOperation = 'create' | 'update' | 'delete' | 'favorite' | 'unfavorite';

// Bookmark context interface
interface RealtimeBookmarkContextType {
  // State
  bookmarks: RealtimeBookmark[];
  isLoading: boolean;
  isConnected: boolean;
  connectionState: ConnectionState;
  error: Error | null;
  syncStatus: 'synced' | 'syncing' | 'pending' | 'error';
  
  // Bookmark operations with optimistic updates
  createBookmark: (bookmark: Omit<RealtimeBookmark, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<RealtimeBookmark>;
  updateBookmark: (id: string, updates: Partial<RealtimeBookmark>) => Promise<RealtimeBookmark>;
  deleteBookmark: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<RealtimeBookmark>;
  updateReadingStatus: (id: string, status: 'unread' | 'reading' | 'completed') => Promise<RealtimeBookmark>;
  
  // Bulk operations
  bulkDelete: (ids: string[]) => Promise<void>;
  bulkUpdateTags: (ids: string[], tags: string[]) => Promise<void>;
  bulkMoveToCollection: (ids: string[], collectionId: string) => Promise<void>;
  
  // Search and filtering
  searchBookmarks: (query: string) => RealtimeBookmark[];
  filterBookmarks: (filters: BookmarkFilter) => RealtimeBookmark[];
  
  // Real-time features
  pendingOperations: OptimisticUpdate<RealtimeBookmark>[];
  getBookmark: (id: string) => RealtimeBookmark | undefined;
  refreshBookmarks: () => void;
  
  // Collaboration features
  getRecentActivity: () => BookmarkActivity[];
  subscribeToBookmarkUpdates: (bookmarkId: string, callback: (bookmark: RealtimeBookmark) => void) => () => void;
  
  // Offline support
  isOffline: boolean;
  queuedOperations: number;
  syncPendingOperations: () => Promise<void>;
}

// Bookmark filter interface
export interface BookmarkFilter {
  tags?: string[];
  collections?: string[];
  readingStatus?: ('unread' | 'reading' | 'completed')[];
  favorites?: boolean;
  dateRange?: {
    from: Date;
    to: Date;
  };
  search?: string;
}

// Bookmark activity interface
export interface BookmarkActivity {
  id: string;
  type: BookmarkOperation;
  bookmarkId: string;
  bookmarkTitle: string;
  userId: string;
  userName: string;
  timestamp: Date;
  changes?: Partial<RealtimeBookmark>;
}

const RealtimeBookmarkContext = createContext<RealtimeBookmarkContextType | undefined>(undefined);

export const RealtimeBookmarkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const { notifications } = useNotifications();
  
  // Real-time hooks
  const {
    data: realtimeBookmarks,
    isConnected,
    connectionState,
    error: realtimeError,
    subscribe,
  } = useRealtimeBookmarks({
    enabled: isAuthenticated,
    filter: user?.id ? `user_id=eq.${user.id}` : undefined,
  });

  const {
    pendingUpdates,
    performUpdate,
  } = useOptimisticUpdates<RealtimeBookmark>('bookmarks', {
    enabled: isAuthenticated,
    onConfirmed: (update) => {
      // Handle confirmed optimistic update
      setBookmarks(prev => prev.map(bookmark => 
        bookmark.id === (update.data as RealtimeBookmark).id
          ? { ...bookmark, isOptimistic: false, isSyncing: false, lastSynced: new Date() }
          : bookmark
      ));
    },
    onFailed: (update, error) => {
      // Handle failed optimistic update
      console.error('Optimistic update failed:', error);
      setBookmarks(prev => prev.filter(bookmark => 
        bookmark.id !== (update.data as RealtimeBookmark).id || !bookmark.isOptimistic
      ));
    },
  });

  const { isHealthy: realtimeHealthy } = useRealtimeHealth();

  // Local state
  const [bookmarks, setBookmarks] = useState<RealtimeBookmark[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [recentActivity, setRecentActivity] = useState<BookmarkActivity[]>([]);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [queuedOperations, setQueuedOperations] = useState(0);

  // Refs for subscriptions and callbacks
  const subscriptionsRef = useRef<Map<string, () => void>>(new Map());
  const activityCallbacksRef = useRef<Map<string, (bookmark: RealtimeBookmark) => void>>(new Map());

  // Sync status calculation
  const syncStatus = React.useMemo(() => {
    if (pendingUpdates.length > 0) return 'syncing';
    if (!isConnected) return 'error';
    if (queuedOperations > 0) return 'pending';
    return 'synced';
  }, [pendingUpdates.length, isConnected, queuedOperations]);

  // Merge real-time bookmarks with local state
  useEffect(() => {
    if (realtimeBookmarks.length > 0) {
      setBookmarks(prev => {
        const optimisticBookmarks = prev.filter(b => b.isOptimistic);
        const serverBookmarks = realtimeBookmarks.map(bookmark => ({
          ...bookmark,
          isOptimistic: false,
          isSyncing: false,
          lastSynced: new Date(),
        }));
        
        return [...optimisticBookmarks, ...serverBookmarks];
      });
    }
  }, [realtimeBookmarks]);

  // Handle online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      syncPendingOperations();
    };
    
    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Set up real-time subscription for bookmark updates
  useEffect(() => {
    if (!isAuthenticated || !user) {
      return;
    }

    const subscription = subscribe((payload, eventType) => {
      // Handle real-time bookmark updates
      const bookmark = payload as RealtimeBookmark;
      
      // Add to recent activity
      const activity: BookmarkActivity = {
        id: `activity_${Date.now()}`,
        type: eventType === 'INSERT' ? 'create' : eventType === 'UPDATE' ? 'update' : 'delete',
        bookmarkId: bookmark.id,
        bookmarkTitle: bookmark.title,
        userId: bookmark.user_id,
        userName: user.email || 'Unknown User',
        timestamp: new Date(),
        changes: eventType === 'UPDATE' ? bookmark : undefined,
      };
      
      setRecentActivity(prev => [activity, ...prev.slice(0, 99)]); // Keep last 100 activities

      // Notify subscribers
      const callbacks = Array.from(activityCallbacksRef.current.values());
      callbacks.forEach(callback => {
        try {
          callback(bookmark);
        } catch (error) {
          console.error('Bookmark update callback error:', error);
        }
      });

      // Show notification for significant changes from other users
      if (bookmark.user_id !== user.id && eventType !== 'DELETE') {
        notificationService.sendLocalNotification({
          type: 'bookmark_shared',
          title: 'Bookmark Updated',
          message: `"${bookmark.title}" was ${eventType === 'INSERT' ? 'added' : 'updated'}`,
          priority: 'low',
          data: { bookmarkId: bookmark.id },
          actions: [
            {
              id: 'view',
              label: 'View',
              action: 'url',
              url: `/bookmarks/${bookmark.id}`,
              style: 'primary',
            }
          ],
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isAuthenticated, user, subscribe]);

  // Bookmark operations with optimistic updates
  const createBookmark = useCallback(async (
    bookmarkData: Omit<RealtimeBookmark, 'id' | 'user_id' | 'created_at' | 'updated_at'>
  ): Promise<RealtimeBookmark> => {
    if (!user) throw new Error('User not authenticated');

    const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const optimisticBookmark: RealtimeBookmark = {
      id: tempId,
      user_id: user.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      isOptimistic: true,
      isSyncing: true,
      ...bookmarkData,
    };

    // Add optimistic update immediately
    setBookmarks(prev => [optimisticBookmark, ...prev]);

    try {
      // Perform optimistic update
      const update = await performUpdate('insert', optimisticBookmark);
      
      return optimisticBookmark;
    } catch (error) {
      // Remove optimistic bookmark on failure
      setBookmarks(prev => prev.filter(b => b.id !== tempId));
      throw error;
    }
  }, [user, performUpdate]);

  const updateBookmark = useCallback(async (
    id: string,
    updates: Partial<RealtimeBookmark>
  ): Promise<RealtimeBookmark> => {
    const existingBookmark = bookmarks.find(b => b.id === id);
    if (!existingBookmark) {
      throw new Error('Bookmark not found');
    }

    const updatedBookmark: RealtimeBookmark = {
      ...existingBookmark,
      ...updates,
      updated_at: new Date().toISOString(),
      isSyncing: true,
    };

    // Apply optimistic update
    setBookmarks(prev => prev.map(b => b.id === id ? updatedBookmark : b));

    try {
      await performUpdate('update', updatedBookmark, existingBookmark);
      return updatedBookmark;
    } catch (error) {
      // Revert optimistic update on failure
      setBookmarks(prev => prev.map(b => b.id === id ? existingBookmark : b));
      throw error;
    }
  }, [bookmarks, performUpdate]);

  const deleteBookmark = useCallback(async (id: string): Promise<void> => {
    const existingBookmark = bookmarks.find(b => b.id === id);
    if (!existingBookmark) {
      throw new Error('Bookmark not found');
    }

    // Remove optimistically
    setBookmarks(prev => prev.filter(b => b.id !== id));

    try {
      await performUpdate('delete', existingBookmark);
    } catch (error) {
      // Restore bookmark on failure
      setBookmarks(prev => [existingBookmark, ...prev]);
      throw error;
    }
  }, [bookmarks, performUpdate]);

  const toggleFavorite = useCallback(async (id: string): Promise<RealtimeBookmark> => {
    const bookmark = bookmarks.find(b => b.id === id);
    if (!bookmark) {
      throw new Error('Bookmark not found');
    }

    return updateBookmark(id, { is_favorite: !bookmark.is_favorite });
  }, [bookmarks, updateBookmark]);

  const updateReadingStatus = useCallback(async (
    id: string,
    status: 'unread' | 'reading' | 'completed'
  ): Promise<RealtimeBookmark> => {
    return updateBookmark(id, { reading_status: status });
  }, [updateBookmark]);

  // Bulk operations
  const bulkDelete = useCallback(async (ids: string[]): Promise<void> => {
    const promises = ids.map(id => deleteBookmark(id));
    await Promise.allSettled(promises);
  }, [deleteBookmark]);

  const bulkUpdateTags = useCallback(async (ids: string[], tags: string[]): Promise<void> => {
    const promises = ids.map(id => updateBookmark(id, { tags }));
    await Promise.allSettled(promises);
  }, [updateBookmark]);

  const bulkMoveToCollection = useCallback(async (
    ids: string[],
    collectionId: string
  ): Promise<void> => {
    const promises = ids.map(id => updateBookmark(id, { collection_id: collectionId }));
    await Promise.allSettled(promises);
  }, [updateBookmark]);

  // Search and filtering
  const searchBookmarks = useCallback((query: string): RealtimeBookmark[] => {
    if (!query.trim()) return bookmarks;
    
    const searchTerm = query.toLowerCase();
    return bookmarks.filter(bookmark =>
      bookmark.title.toLowerCase().includes(searchTerm) ||
      bookmark.url.toLowerCase().includes(searchTerm) ||
      bookmark.description?.toLowerCase().includes(searchTerm) ||
      bookmark.tags.some(tag => tag.toLowerCase().includes(searchTerm))
    );
  }, [bookmarks]);

  const filterBookmarks = useCallback((filters: BookmarkFilter): RealtimeBookmark[] => {
    return bookmarks.filter(bookmark => {
      if (filters.tags && filters.tags.length > 0) {
        if (!filters.tags.some(tag => bookmark.tags.includes(tag))) {
          return false;
        }
      }

      if (filters.collections && filters.collections.length > 0) {
        if (!bookmark.collection_id || !filters.collections.includes(bookmark.collection_id)) {
          return false;
        }
      }

      if (filters.readingStatus && filters.readingStatus.length > 0) {
        if (!filters.readingStatus.includes(bookmark.reading_status)) {
          return false;
        }
      }

      if (filters.favorites !== undefined) {
        if (bookmark.is_favorite !== filters.favorites) {
          return false;
        }
      }

      if (filters.dateRange) {
        const bookmarkDate = new Date(bookmark.created_at);
        if (bookmarkDate < filters.dateRange.from || bookmarkDate > filters.dateRange.to) {
          return false;
        }
      }

      if (filters.search) {
        const searchResults = searchBookmarks(filters.search);
        if (!searchResults.find(b => b.id === bookmark.id)) {
          return false;
        }
      }

      return true;
    });
  }, [bookmarks, searchBookmarks]);

  // Utility functions
  const getBookmark = useCallback((id: string): RealtimeBookmark | undefined => {
    return bookmarks.find(b => b.id === id);
  }, [bookmarks]);

  const refreshBookmarks = useCallback(() => {
    // This would trigger a refresh from the real-time service
    // For now, we'll just clear the error state
    setError(null);
  }, []);

  const getRecentActivity = useCallback((): BookmarkActivity[] => {
    return recentActivity;
  }, [recentActivity]);

  const subscribeToBookmarkUpdates = useCallback((
    bookmarkId: string,
    callback: (bookmark: RealtimeBookmark) => void
  ): () => void => {
    const subscriptionId = `${bookmarkId}_${Date.now()}`;
    activityCallbacksRef.current.set(subscriptionId, callback);

    return () => {
      activityCallbacksRef.current.delete(subscriptionId);
    };
  }, []);

  const syncPendingOperations = useCallback(async (): Promise<void> => {
    if (isOffline || queuedOperations === 0) {
      return;
    }

    try {
      // This would sync any queued operations
      // For now, we'll just reset the counter
      setQueuedOperations(0);
    } catch (error) {
      console.error('Failed to sync pending operations:', error);
    }
  }, [isOffline, queuedOperations]);

  // Context value
  const value: RealtimeBookmarkContextType = {
    // State
    bookmarks,
    isLoading,
    isConnected,
    connectionState,
    error: error || realtimeError,
    syncStatus,
    
    // Operations
    createBookmark,
    updateBookmark,
    deleteBookmark,
    toggleFavorite,
    updateReadingStatus,
    
    // Bulk operations
    bulkDelete,
    bulkUpdateTags,
    bulkMoveToCollection,
    
    // Search and filtering
    searchBookmarks,
    filterBookmarks,
    
    // Real-time features
    pendingOperations: pendingUpdates,
    getBookmark,
    refreshBookmarks,
    
    // Collaboration
    getRecentActivity,
    subscribeToBookmarkUpdates,
    
    // Offline support
    isOffline,
    queuedOperations,
    syncPendingOperations,
  };

  return (
    <RealtimeBookmarkContext.Provider value={value}>
      {children}
    </RealtimeBookmarkContext.Provider>
  );
};

export const useRealtimeBookmarks = () => {
  const context = useContext(RealtimeBookmarkContext);
  if (context === undefined) {
    throw new Error('useRealtimeBookmarks must be used within a RealtimeBookmarkProvider');
  }
  return context;
};

// Export types for external use
export type {
  RealtimeBookmarkContextType,
  BookmarkFilter,
  BookmarkActivity,
  BookmarkOperation,
};