/**
 * Real-time Hooks for Brain Spark Platform
 * Comprehensive React hooks for real-time functionality with Supabase integration
 */
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { realtimeService } from '../services/realtime';
/**
 * Main real-time hook for subscribing to table changes
 */
export function useRealtime(table, options = {}) {
    const { enabled = true, filter, eventTypes = ['INSERT', 'UPDATE', 'DELETE'], debounceMs = 0, retryAttempts = 3, } = options;
    const [data, setData] = useState([]);
    const [connectionState, setConnectionState] = useState('disconnected');
    const [error, setError] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const subscriptionsRef = useRef(new Set());
    const debounceTimerRef = useRef(undefined);
    const retryCountRef = useRef(0);
    // Debounced data update function
    const updateData = useCallback((newData) => {
        if (debounceMs > 0) {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
            debounceTimerRef.current = setTimeout(() => {
                setData(newData);
            }, debounceMs);
        }
        else {
            setData(newData);
        }
    }, [debounceMs]);
    // Connection state handler
    const handleConnectionState = useCallback((state, connectionError) => {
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
        }
        else if (state === 'connected') {
            setError(null);
            retryCountRef.current = 0;
        }
    }, [retryAttempts]);
    // Subscribe to connection state changes
    useEffect(() => {
        if (!enabled)
            return;
        const unsubscribe = realtimeService.addConnectionListener(handleConnectionState);
        return unsubscribe;
    }, [enabled, handleConnectionState]);
    // Main subscription function
    const subscribe = useCallback((listener) => {
        if (!enabled) {
            throw new Error('Realtime hook is disabled');
        }
        const subscription = realtimeService.subscribe(table, (payload, eventType, channel) => {
            // Type-safe payload handling
            const typedPayload = payload;
            listener(typedPayload, eventType, channel);
            // Update local data state
            const currentData = data;
            let newData = [...currentData];
            switch (eventType) {
                case 'INSERT':
                    if (!newData.find(item => item.id === typedPayload.id)) {
                        newData.push(typedPayload);
                    }
                    break;
                case 'UPDATE':
                    const updateIndex = newData.findIndex(item => item.id === typedPayload.id);
                    if (updateIndex !== -1) {
                        newData[updateIndex] = typedPayload;
                    }
                    break;
                case 'DELETE':
                    newData = newData.filter(item => item.id !== typedPayload.id);
                    break;
            }
            updateData(newData);
        }, filter, eventTypes);
        subscriptionsRef.current.add(subscription);
        return subscription;
    }, [enabled, table, filter, eventTypes, data, updateData]);
    // Unsubscribe function
    const unsubscribe = useCallback((subscription) => {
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
export function usePresence(context, options = {}) {
    const { enabled = true, initialPresence, updateInterval = 30000, // 30 seconds
     } = options;
    const [presenceState, setPresenceState] = useState({});
    const [isOnline, setIsOnline] = useState(false);
    const subscriptionRef = useRef(null);
    const updateTimerRef = useRef(undefined);
    // Calculate online users from presence state
    const onlineUsers = useMemo(() => {
        return Object.values(presenceState).filter(user => user.status === 'online' || user.status === 'busy');
    }, [presenceState]);
    // Presence event handler
    const handlePresenceChange = useCallback((newPresenceState, diff) => {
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
        if (!enabled)
            return;
        subscriptionRef.current = realtimeService.subscribeToPresence(context, handlePresenceChange, initialPresence);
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
    const updatePresence = useCallback((presence) => {
        if (!enabled)
            return;
        realtimeService.updatePresence(context, presence);
    }, [enabled, context]);
    // Subscribe function for additional listeners
    const subscribe = useCallback((listener) => {
        if (!enabled) {
            throw new Error('Presence hook is disabled');
        }
        return realtimeService.subscribeToPresence(context, listener);
    }, [enabled, context]);
    // Unsubscribe function
    const unsubscribe = useCallback((subscription) => {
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
export function useOptimisticUpdates(table, options = {}) {
    const { enabled = true, onConfirmed, onFailed, } = options;
    const [pendingUpdates, setPendingUpdates] = useState([]);
    // Perform optimistic update
    const performUpdate = useCallback(async (operation, data, originalData) => {
        if (!enabled) {
            throw new Error('Optimistic updates are disabled');
        }
        try {
            const update = await realtimeService.optimisticUpdate(table, operation, data, originalData);
            setPendingUpdates(prev => [...prev, update]);
            // Set up confirmation timeout
            setTimeout(() => {
                if (update.confirmed) {
                    onConfirmed?.(update);
                    setPendingUpdates(prev => prev.filter(u => u.id !== update.id));
                }
                else {
                    onFailed?.(update, new Error('Update confirmation timeout'));
                    setPendingUpdates(prev => prev.filter(u => u.id !== update.id));
                }
            }, 10000); // 10 second timeout
            return update;
        }
        catch (error) {
            const errorObj = error;
            console.error('Optimistic update failed:', errorObj);
            throw errorObj;
        }
    }, [enabled, table, onConfirmed, onFailed]);
    // Confirm update manually
    const confirmUpdate = useCallback((updateId) => {
        setPendingUpdates(prev => prev.map(update => update.id === updateId
            ? { ...update, confirmed: true }
            : update));
    }, []);
    // Revert update manually
    const revertUpdate = useCallback((updateId) => {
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
export function useRealtimeBookmarks(options = {}) {
    return useRealtime('bookmarks', options);
}
/**
 * Hook for real-time collection updates
 */
export function useRealtimeCollections(options = {}) {
    return useRealtime('collections', options);
}
/**
 * Hook for real-time notification updates
 */
export function useRealtimeNotifications(options = {}) {
    return useRealtime('notifications', options);
}
/**
 * Hook for monitoring real-time service health
 */
export function useRealtimeHealth() {
    const [metrics, setMetrics] = useState(null);
    const [health, setHealth] = useState(null);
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
export function useCollaboration(documentId, options = {}) {
    const presenceHook = usePresence(`document:${documentId}`, options);
    const [cursors, setCursors] = useState(new Map());
    const [activeEditors, setActiveEditors] = useState([]);
    // Filter for users actively editing
    useEffect(() => {
        const editors = presenceHook.onlineUsers.filter(user => user.current_page === `document:${documentId}` && user.status === 'online');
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
    const updateCursor = useCallback((x, y) => {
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
export function useThrottledRealtime(table, throttleMs = 1000, options = {}) {
    const realtimeHook = useRealtime(table, options);
    const [throttledData, setThrottledData] = useState(realtimeHook.data);
    const throttleTimerRef = useRef(undefined);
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
export function useBatchedRealtime(table, batchSize = 10, batchTimeoutMs = 2000, options = {}) {
    const realtimeHook = useRealtime(table, options);
    const [batchedData, setBatchedData] = useState(realtimeHook.data);
    const batchRef = useRef([]);
    const batchTimerRef = useRef(undefined);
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
        }
        else if (batchRef.current.length > 0) {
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
