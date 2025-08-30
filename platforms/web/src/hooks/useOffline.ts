import { useState, useEffect, useCallback } from 'react';
import { offlineManager, SyncStatus } from '../services/pwa/OfflineManager';

interface UseOfflineReturn {
  isOnline: boolean;
  syncStatus: SyncStatus;
  queueOfflineAction: (action: {
    type: 'create' | 'update' | 'delete';
    table: string;
    data: any;
  }) => Promise<void>;
  forceSync: () => Promise<void>;
  clearCache: () => Promise<void>;
}

export const useOffline = (): UseOfflineReturn => {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(offlineManager.getSyncStatus());

  useEffect(() => {
    const unsubscribe = offlineManager.onSyncStatusChange((status) => {
      setSyncStatus(status);
    });

    return unsubscribe;
  }, []);

  const queueOfflineAction = useCallback(async (action: {
    type: 'create' | 'update' | 'delete';
    table: string;
    data: any;
  }) => {
    await offlineManager.queueOfflineAction(action);
  }, []);

  const forceSync = useCallback(async () => {
    await offlineManager.forceSync();
  }, []);

  const clearCache = useCallback(async () => {
    await offlineManager.clearCache();
  }, []);

  return {
    isOnline: syncStatus.isOnline,
    syncStatus,
    queueOfflineAction,
    forceSync,
    clearCache
  };
};

// Hook for offline-aware data fetching
export const useOfflineData = <T>(
  fetchFn: () => Promise<T>,
  cacheKey: string,
  options: {
    cacheTTL?: number;
    enableOffline?: boolean;
  } = {}
) => {
  const { cacheTTL = 3600000, enableOffline = true } = options;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isFromCache, setIsFromCache] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Try to get cached data first
      if (enableOffline) {
        const cachedData = await offlineManager.getCachedData(cacheKey);
        if (cachedData) {
          setData(cachedData);
          setIsFromCache(true);
          setLoading(false);
        }
      }

      // Fetch fresh data
      const freshData = await fetchFn();
      setData(freshData);
      setIsFromCache(false);

      // Cache the fresh data
      if (enableOffline) {
        await offlineManager.cacheData(cacheKey, freshData, cacheTTL);
      }
    } catch (err) {
      const error = err as Error;
      setError(error);

      // If we have cached data and network fails, keep using cache
      if (enableOffline && !data) {
        const cachedData = await offlineManager.getCachedData(cacheKey);
        if (cachedData) {
          setData(cachedData);
          setIsFromCache(true);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [fetchFn, cacheKey, cacheTTL, enableOffline, data]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    isFromCache,
    refetch: fetchData
  };
};

// Hook for offline bookmark management
export const useOfflineBookmarks = () => {
  const { queueOfflineAction, syncStatus } = useOffline();

  const createBookmark = useCallback(async (bookmarkData: any) => {
    try {
      // Try online first
      if (syncStatus.isOnline) {
        // This would normally call the API
        console.log('📝 Creating bookmark online:', bookmarkData);
      } else {
        // Queue for offline sync
        await queueOfflineAction({
          type: 'create',
          table: 'bookmarks',
          data: bookmarkData
        });
        console.log('📝 Bookmark queued for offline sync:', bookmarkData);
      }
    } catch (error) {
      // Fallback to offline queue
      await queueOfflineAction({
        type: 'create',
        table: 'bookmarks',
        data: bookmarkData
      });
    }
  }, [queueOfflineAction, syncStatus.isOnline]);

  const updateBookmark = useCallback(async (id: string, updates: any) => {
    try {
      if (syncStatus.isOnline) {
        console.log('📝 Updating bookmark online:', id, updates);
      } else {
        await queueOfflineAction({
          type: 'update',
          table: 'bookmarks',
          data: { id, ...updates }
        });
        console.log('📝 Bookmark update queued for offline sync:', id);
      }
    } catch (error) {
      await queueOfflineAction({
        type: 'update',
        table: 'bookmarks',
        data: { id, ...updates }
      });
    }
  }, [queueOfflineAction, syncStatus.isOnline]);

  const deleteBookmark = useCallback(async (id: string) => {
    try {
      if (syncStatus.isOnline) {
        console.log('🗑️ Deleting bookmark online:', id);
      } else {
        await queueOfflineAction({
          type: 'delete',
          table: 'bookmarks',
          data: { id }
        });
        console.log('🗑️ Bookmark deletion queued for offline sync:', id);
      }
    } catch (error) {
      await queueOfflineAction({
        type: 'delete',
        table: 'bookmarks',
        data: { id }
      });
    }
  }, [queueOfflineAction, syncStatus.isOnline]);

  return {
    createBookmark,
    updateBookmark,
    deleteBookmark,
    pendingActions: syncStatus.pendingActions,
    syncInProgress: syncStatus.syncInProgress,
    lastSyncTime: syncStatus.lastSyncTime
  };
};
