/**
 * Real-time Hooks for Brain Spark Platform
 * Comprehensive React hooks for real-time functionality with Supabase integration
 */

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { realtimeService } from '../services/realtime';
import type {
  ConnectionState,
  DatabaseTable,
  RealtimeEventType,
  RealtimeEventListener,
  PresenceEventListener,
  RealtimeSubscription,
  PresenceSubscription,
  UserPresence,
  PresenceState,
  PresenceDiff,
  RealtimeMetrics,
  ServiceHealth,
  OptimisticUpdate,
  BookmarkRealtimePayload,
  CollectionRealtimePayload,
  NotificationRealtimePayload,
  RealtimePayload,
} from '../types/realtime';

// Hook options interfaces
interface UseRealtimeOptions {
  enabled?: boolean;
  filter?: string;
  eventTypes?: RealtimeEventType[];
  debounceMs?: number;
  retryAttempts?: number;
}

interface UsePresenceOptions {
  enabled?: boolean;
  initialPresence?: UserPresence;
  updateInterval?: number;
}

interface UseOptimisticUpdatesOptions<T> {
  enabled?: boolean;
  onConfirmed?: (update: OptimisticUpdate<T>) => void;
  onFailed?: (update: OptimisticUpdate<T>, error: Error) => void;
}

// Hook return types
interface RealtimeHookReturn<T> {
  data: T[];
  isConnected: boolean;
  connectionState: ConnectionState;
  error: Error | null;
  subscribe: (listener: RealtimeEventListener<T>) => RealtimeSubscription;
  unsubscribe: (subscription: RealtimeSubscription) => void;
  refresh: () => void;
}

interface PresenceHookReturn {
  presenceState: PresenceState;
  isOnline: boolean;
  onlineUsers: UserPresence[];
  updatePresence: (presence: Partial<UserPresence>) => void;
  subscribe: (listener: PresenceEventListener) => PresenceSubscription;
  unsubscribe: (subscription: PresenceSubscription) => void;
}

interface OptimisticUpdatesHookReturn<T> {
  pendingUpdates: OptimisticUpdate<T>[];
  performUpdate: (
    operation: 'insert' | 'update' | 'delete',
    data: T,
    originalData?: T
  ) => Promise<OptimisticUpdate<T>>;
  confirmUpdate: (updateId: string) => void;
  revertUpdate: (updateId: string) => void;
  clearPendingUpdates: () => void;
}

/**
 * Main real-time hook for subscribing to table changes
 */
export function useRealtime<T extends DatabaseTable>(
  table: T,
  options: UseRealtimeOptions = {}
): RealtimeHookReturn<RealtimePayload<T>> {
  const {
    enabled = true,
    filter,
    eventTypes = ['INSERT', 'UPDATE', 'DELETE'],
    debounceMs = 0,
    retryAttempts = 3,
  } = options;

  const [data, setData] = useState<RealtimePayload<T>[]>([]);
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const [error, setError] = useState<Error | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const subscriptionsRef = useRef<Set<RealtimeSubscription>>(new Set());
  const debounceTimerRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const retryCountRef = useRef<number>(0);

  // Debounced data update function
  const updateData = useCallback((newData: RealtimePayload<T>[]) => {
    if (debounceMs > 0) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        setData(newData);
      }, debounceMs);
    } else {
      setData(newData);
    }
  }, [debounceMs]);

  // Connection state handler
  const handleConnectionState = useCallback((state: ConnectionState, connectionError?: Error) => {
    setConnectionState(state);
    setIsConnected(state === 'connected');
    
    if (connectionError) {
      setError(connectionError);
      
      // Implement retry logic
      if (retryCountRef.current < retryAttempts && state === 'failed') {
        retryCountRef.current++;
        setTimeout(() => {
          // Trigger reconnection (implementation depends on service)
        }, Math.pow(2, retryCountRef.current) * 1000);
      }
    } else if (state === 'connected') {
      setError(null);
      retryCountRef.current = 0;
    }
  }, [retryAttempts]);

  // Subscribe to connection state changes
  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = realtimeService.addConnectionListener(handleConnectionState);
    return unsubscribe;
  }, [enabled, handleConnectionState]);

  // Main subscription function
  const subscribe = useCallback((listener: RealtimeEventListener<RealtimePayload<T>>) => {
    if (!enabled) {
      throw new Error('Realtime hook is disabled');
    }

    const subscription = realtimeService.subscribe(
      table,
      (payload, eventType, channel) => {
        // Type-safe payload handling
        const typedPayload = payload as RealtimePayload<T>;
        listener(typedPayload, eventType, channel);

        // Update local data state
        const currentData = data;
        let newData = [...currentData];

        switch (eventType) {
          case 'INSERT':
            if (!newData.find(item => (item as any).id === (typedPayload as any).id)) {
              newData.push(typedPayload);
            }
            break;
          case 'UPDATE':
            const updateIndex = newData.findIndex(item => (item as any).id === (typedPayload as any).id);
            if (updateIndex !== -1) {
              newData[updateIndex] = typedPayload;
            }
            break;
          case 'DELETE':
            newData = newData.filter(item => (item as any).id !== (typedPayload as any).id);
            break;
        }

        updateData(newData);
      },
      filter,
      eventTypes
    );

    subscriptionsRef.current.add(subscription);
    return subscription;
  }, [enabled, table, filter, eventTypes, data, updateData]);

  // Unsubscribe function
  const unsubscribe = useCallback((subscription: RealtimeSubscription) => {
    subscription.unsubscribe();
    subscriptionsRef.current.delete(subscription);
  }, []);

  // Refresh function to force reconnection
  const refresh = useCallback(() => {
    // Clear current subscriptions
    subscriptionsRef.current.forEach(sub => sub.unsubscribe());
    subscriptionsRef.current.clear();
    
    // Reset state
    setError(null);
    retryCountRef.current = 0;
    
    // Reconnect would be handled by the service
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      subscriptionsRef.current.forEach(sub => sub.unsubscribe());
      subscriptionsRef.current.clear();
    };
  }, []);

  return {
    data,
    isConnected,
    connectionState,
    error,
    subscribe,
    unsubscribe,
    refresh,
  };
}

/**
 * Hook for presence functionality (user online status, collaboration)
 */
export function usePresence(
  context: string,
  options: UsePresenceOptions = {}
): PresenceHookReturn {
  const {
    enabled = true,
    initialPresence,
    updateInterval = 30000, // 30 seconds
  } = options;

  const [presenceState, setPresenceState] = useState<PresenceState>({});
  const [isOnline, setIsOnline] = useState(false);

  const subscriptionRef = useRef<PresenceSubscription | null>(null);
  const updateTimerRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Calculate online users from presence state
  const onlineUsers = useMemo(() => {
    return Object.values(presenceState).filter(user => 
      user.status === 'online' || user.status === 'busy'
    );
  }, [presenceState]);

  // Presence event handler
  const handlePresenceChange = useCallback((
    newPresenceState: PresenceState,
    diff?: PresenceDiff
  ) => {
    setPresenceState(newPresenceState);
    
    // Log presence changes in development
    if (process.env.NODE_ENV === 'development' && diff) {
      if (Object.keys(diff.joins).length > 0) {
        console.log('Users joined:', diff.joins);
      }
      if (Object.keys(diff.leaves).length > 0) {
        console.log('Users left:', diff.leaves);
      }
    }
  }, []);

  // Subscribe to presence changes
  useEffect(() => {
    if (!enabled) return;

    subscriptionRef.current = realtimeService.subscribeToPresence(
      context,
      handlePresenceChange,
      initialPresence
    );

    setIsOnline(true);

    // Set up periodic presence updates
    if (updateInterval > 0) {
      updateTimerRef.current = setInterval(() => {
        if (initialPresence) {
          realtimeService.updatePresence(context, {
            ...initialPresence,
            last_activity: new Date().toISOString(),
          });
        }
      }, updateInterval);
    }

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
      }
      if (updateTimerRef.current) {
        clearInterval(updateTimerRef.current);
      }
      setIsOnline(false);
    };
  }, [enabled, context, initialPresence, updateInterval, handlePresenceChange]);

  // Update presence function
  const updatePresence = useCallback((presence: Partial<UserPresence>) => {
    if (!enabled) return;
    realtimeService.updatePresence(context, presence);
  }, [enabled, context]);

  // Subscribe function for additional listeners
  const subscribe = useCallback((listener: PresenceEventListener) => {
    if (!enabled) {
      throw new Error('Presence hook is disabled');
    }

    return realtimeService.subscribeToPresence(context, listener);
  }, [enabled, context]);

  // Unsubscribe function
  const unsubscribe = useCallback((subscription: PresenceSubscription) => {
    subscription.unsubscribe();
  }, []);

  return {
    presenceState,
    isOnline,
    onlineUsers,
    updatePresence,
    subscribe,
    unsubscribe,
  };
}

/**
 * Hook for optimistic updates with real-time confirmation
 */
export function useOptimisticUpdates<T>(
  table: DatabaseTable,
  options: UseOptimisticUpdatesOptions<T> = {}
): OptimisticUpdatesHookReturn<T> {
  const {
    enabled = true,
    onConfirmed,
    onFailed,
  } = options;

  const [pendingUpdates, setPendingUpdates] = useState<OptimisticUpdate<T>[]>([]);

  // Perform optimistic update
  const performUpdate = useCallback(async (
    operation: 'insert' | 'update' | 'delete',
    data: T,
    originalData?: T
  ): Promise<OptimisticUpdate<T>> => {
    if (!enabled) {
      throw new Error('Optimistic updates are disabled');
    }

    try {
      const update = await realtimeService.optimisticUpdate(
        table,
        operation,
        data,
        originalData
      );

      setPendingUpdates(prev => [...prev, update]);

      // Set up confirmation timeout
      setTimeout(() => {
        if (update.confirmed) {
          onConfirmed?.(update);
          setPendingUpdates(prev => prev.filter(u => u.id !== update.id));
        } else {
          onFailed?.(update, new Error('Update confirmation timeout'));
          setPendingUpdates(prev => prev.filter(u => u.id !== update.id));
        }
      }, 10000); // 10 second timeout

      return update;
    } catch (error) {
      const errorObj = error as Error;
      console.error('Optimistic update failed:', errorObj);
      throw errorObj;
    }
  }, [enabled, table, onConfirmed, onFailed]);

  // Confirm update manually
  const confirmUpdate = useCallback((updateId: string) => {
    setPendingUpdates(prev => 
      prev.map(update => 
        update.id === updateId 
          ? { ...update, confirmed: true }
          : update
      )
    );
  }, []);

  // Revert update manually
  const revertUpdate = useCallback((updateId: string) => {
    const update = pendingUpdates.find(u => u.id === updateId);
    if (update) {
      onFailed?.(update, new Error('Update reverted manually'));
      setPendingUpdates(prev => prev.filter(u => u.id !== updateId));
    }
  }, [pendingUpdates, onFailed]);

  // Clear all pending updates
  const clearPendingUpdates = useCallback(() => {
    setPendingUpdates([]);
  }, []);

  return {
    pendingUpdates,
    performUpdate,
    confirmUpdate,
    revertUpdate,
    clearPendingUpdates,
  };
}

/**
 * Hook for real-time bookmark updates
 */
export function useRealtimeBookmarks(options: UseRealtimeOptions = {}) {
  return useRealtime<'bookmarks'>('bookmarks', options);
}

/**
 * Hook for real-time collection updates
 */
export function useRealtimeCollections(options: UseRealtimeOptions = {}) {
  return useRealtime<'collections'>('collections', options);
}

/**
 * Hook for real-time notification updates
 */
export function useRealtimeNotifications(options: UseRealtimeOptions = {}) {
  return useRealtime<'notifications'>('notifications', options);
}

/**
 * Hook for monitoring real-time service health
 */
export function useRealtimeHealth() {
  const [metrics, setMetrics] = useState<RealtimeMetrics | null>(null);
  const [health, setHealth] = useState<ServiceHealth | null>(null);
  const [isHealthy, setIsHealthy] = useState(true);

  useEffect(() => {
    const updateMetrics = () => {
      const currentMetrics = realtimeService.getMetrics();
      const currentHealth = realtimeService.getServiceHealth();
      
      setMetrics(currentMetrics);
      setHealth(currentHealth);
      setIsHealthy(currentHealth.status === 'healthy');
    };

    // Initial update
    updateMetrics();

    // Set up periodic updates
    const interval = setInterval(updateMetrics, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return {
    metrics,
    health,
    isHealthy,
    refresh: () => {
      const currentMetrics = realtimeService.getMetrics();
      const currentHealth = realtimeService.getServiceHealth();
      setMetrics(currentMetrics);
      setHealth(currentHealth);
      setIsHealthy(currentHealth.status === 'healthy');
    },
  };
}

/**
 * Hook for collaborative editing features
 */
export function useCollaboration(documentId: string, options: UsePresenceOptions = {}) {
  const presenceHook = usePresence(`document:${documentId}`, options);
  const [cursors, setCursors] = useState<Map<string, { x: number; y: number }>>(new Map());
  const [activeEditors, setActiveEditors] = useState<UserPresence[]>([]);

  // Filter for users actively editing
  useEffect(() => {
    const editors = presenceHook.onlineUsers.filter(user => 
      user.current_page === `document:${documentId}` && user.status === 'online'
    );
    setActiveEditors(editors);

    // Update cursor positions
    const newCursors = new Map();
    editors.forEach(editor => {
      if (editor.cursor_position) {
        newCursors.set(editor.user_id, editor.cursor_position);
      }
    });
    setCursors(newCursors);
  }, [presenceHook.onlineUsers, documentId]);

  // Update cursor position
  const updateCursor = useCallback((x: number, y: number) => {
    presenceHook.updatePresence({
      cursor_position: { x, y },
      current_page: `document:${documentId}`,
      status: 'online',
    });
  }, [presenceHook.updatePresence, documentId]);

  return {
    ...presenceHook,
    activeEditors,
    cursors,
    updateCursor,
  };
}

/**
 * Custom hook for throttled real-time updates
 */
export function useThrottledRealtime<T extends DatabaseTable>(
  table: T,
  throttleMs: number = 1000,
  options: UseRealtimeOptions = {}
) {
  const realtimeHook = useRealtime(table, options);
  const [throttledData, setThrottledData] = useState(realtimeHook.data);
  const throttleTimerRef = useRef<NodeJS.Timeout | undefined>(undefined);

  useEffect(() => {
    if (throttleTimerRef.current) {
      clearTimeout(throttleTimerRef.current);
    }

    throttleTimerRef.current = setTimeout(() => {
      setThrottledData(realtimeHook.data);
    }, throttleMs);

    return () => {
      if (throttleTimerRef.current) {
        clearTimeout(throttleTimerRef.current);
      }
    };
  }, [realtimeHook.data, throttleMs]);

  return {
    ...realtimeHook,
    data: throttledData,
  };
}

/**
 * Hook for batched real-time updates
 */
export function useBatchedRealtime<T extends DatabaseTable>(
  table: T,
  batchSize: number = 10,
  batchTimeoutMs: number = 2000,
  options: UseRealtimeOptions = {}
) {
  const realtimeHook = useRealtime(table, options);
  const [batchedData, setBatchedData] = useState(realtimeHook.data);
  const batchRef = useRef<RealtimePayload<T>[]>([]);
  const batchTimerRef = useRef<NodeJS.Timeout | undefined>(undefined);

  useEffect(() => {
    const newItems = realtimeHook.data.slice(batchedData.length);
    batchRef.current.push(...newItems);

    const processBatch = () => {
      if (batchRef.current.length > 0) {
        setBatchedData(prev => [...prev, ...batchRef.current]);
        batchRef.current = [];
      }
    };

    if (batchRef.current.length >= batchSize) {
      processBatch();
    } else if (batchRef.current.length > 0) {
      if (batchTimerRef.current) {
        clearTimeout(batchTimerRef.current);
      }
      batchTimerRef.current = setTimeout(processBatch, batchTimeoutMs);
    }

    return () => {
      if (batchTimerRef.current) {
        clearTimeout(batchTimerRef.current);
      }
    };
  }, [realtimeHook.data, batchedData.length, batchSize, batchTimeoutMs]);

  return {
    ...realtimeHook,
    data: batchedData,
    batchSize: batchRef.current.length,
    flushBatch: () => {
      if (batchRef.current.length > 0) {
        setBatchedData(prev => [...prev, ...batchRef.current]);
        batchRef.current = [];
      }
    },
  };
}