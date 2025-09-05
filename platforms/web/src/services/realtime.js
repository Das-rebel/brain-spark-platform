/**
 * Real-time Service for Brain Spark Platform
 * Comprehensive WebSocket and Supabase Realtime integration
 */
import { supabase } from '../lib/supabase';
import { RealtimeError, ConnectionError, DEFAULT_REALTIME_CONFIG, DEFAULT_THROTTLE_CONFIG, DEFAULT_DEBOUNCE_CONFIG, generateChannelName, generatePresenceChannelName, } from '../types/realtime';
/**
 * Enhanced Real-time Service with comprehensive WebSocket management,
 * optimistic updates, presence tracking, and performance monitoring
 */
export class RealtimeService {
    channels = new Map();
    subscriptionId = 0;
    presenceId = 0;
    connectionListeners = new Set();
    optimisticUpdates = new Map();
    metrics;
    config;
    throttleConfig;
    debounceConfig;
    eventQueue = [];
    isInitialized = false;
    reconnectTimers = new Map();
    heartbeatTimer;
    currentUser = null;
    constructor(config = {}) {
        this.config = { ...DEFAULT_REALTIME_CONFIG, ...config };
        this.throttleConfig = DEFAULT_THROTTLE_CONFIG;
        this.debounceConfig = DEFAULT_DEBOUNCE_CONFIG;
        this.metrics = this.initializeMetrics();
        this.initialize();
    }
    /**
     * Initialize the real-time service
     */
    async initialize() {
        if (this.isInitialized) {
            return;
        }
        try {
            this.log('Initializing RealtimeService');
            // Set up auth state listener
            supabase.auth.onAuthStateChange((event, session) => {
                this.currentUser = session?.user?.id || null;
                this.handleAuthStateChange(event, session);
            });
            // Start heartbeat if configured
            if (this.config.heartbeatInterval > 0) {
                this.startHeartbeat();
            }
            this.isInitialized = true;
            this.log('RealtimeService initialized successfully');
        }
        catch (error) {
            this.logError('Failed to initialize RealtimeService', error);
            throw new RealtimeError('Initialization failed', 'INIT_ERROR', undefined, error);
        }
    }
    /**
     * Subscribe to real-time events for a specific table
     */
    subscribe(table, listener, filter, eventTypes = ['INSERT', 'UPDATE', 'DELETE']) {
        const subscriptionId = `sub_${++this.subscriptionId}`;
        const channelName = generateChannelName(table, this.currentUser);
        const channel = this.getOrCreateChannel(channelName);
        this.log(`Creating subscription ${subscriptionId} for table ${table}`);
        // Create subscription
        const subscription = {
            id: subscriptionId,
            channel: channelName,
            table,
            listener,
            filter,
            unsubscribe: () => this.unsubscribe(subscriptionId),
        };
        // Set up channel listeners for each event type
        eventTypes.forEach(eventType => {
            const listenType = this.mapEventTypeToListenType(eventType);
            if (!listenType)
                return;
            const enhancedListener = this.createEnhancedListener(listener, eventType, channelName, subscriptionId);
            channel.channel
                .on(listenType, { event: '*', schema: 'public', table, filter }, enhancedListener)
                .subscribe((status, error) => {
                this.handleSubscriptionStatus(channelName, status, error);
            });
        });
        // Store subscription
        channel.subscriptions.set(subscriptionId, subscription);
        this.updateMetrics('subscription_added');
        return subscription;
    }
    /**
     * Subscribe to presence updates for collaborative features
     */
    subscribeToPresence(context, listener, initialPresence) {
        const subscriptionId = `presence_${++this.presenceId}`;
        const channelName = generatePresenceChannelName(context);
        const channel = this.getOrCreateChannel(channelName);
        this.log(`Creating presence subscription ${subscriptionId} for context ${context}`);
        // Create presence subscription
        const subscription = {
            id: subscriptionId,
            channel: channelName,
            listener,
            unsubscribe: () => this.unsubscribePresence(subscriptionId),
        };
        // Set up presence tracking
        if (initialPresence && this.currentUser) {
            channel.channel.track({
                user_id: this.currentUser,
                ...initialPresence,
                last_activity: new Date().toISOString(),
            });
        }
        // Listen for presence changes
        channel.channel
            .on('presence', { event: 'sync' }, () => {
            const presenceState = channel.channel.presenceState();
            this.safeCallListener(() => listener(presenceState), 'presence_sync', channelName);
        })
            .on('presence', { event: 'join' }, ({ key, newPresences }) => {
            const diff = { joins: { [key]: newPresences[0] }, leaves: {} };
            this.safeCallListener(() => listener(channel.channel.presenceState(), diff), 'presence_join', channelName);
        })
            .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
            const diff = { joins: {}, leaves: { [key]: leftPresences[0] } };
            this.safeCallListener(() => listener(channel.channel.presenceState(), diff), 'presence_leave', channelName);
        })
            .subscribe();
        // Store subscription
        channel.presenceSubscriptions.set(subscriptionId, subscription);
        this.updateMetrics('presence_subscription_added');
        return subscription;
    }
    /**
     * Perform optimistic update with server confirmation
     */
    async optimisticUpdate(table, operation, data, originalData) {
        const updateId = `opt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const optimisticUpdate = {
            id: updateId,
            table,
            operation,
            data,
            originalData,
            timestamp: Date.now(),
            confirmed: false,
            retryCount: 0,
        };
        // Store optimistic update
        this.optimisticUpdates.set(updateId, optimisticUpdate);
        this.log(`Created optimistic update ${updateId} for ${operation} on ${table}`);
        try {
            // Apply optimistic update immediately
            this.notifyOptimisticUpdate(optimisticUpdate);
            // Perform server operation
            await this.performServerOperation(table, operation, data, updateId);
            // Mark as confirmed
            optimisticUpdate.confirmed = true;
            this.log(`Confirmed optimistic update ${updateId}`);
        }
        catch (error) {
            this.logError(`Optimistic update ${updateId} failed`, error);
            // Revert optimistic update
            if (originalData) {
                this.notifyOptimisticRevert(optimisticUpdate);
            }
            // Remove from tracking
            this.optimisticUpdates.delete(updateId);
            throw error;
        }
        return optimisticUpdate;
    }
    /**
     * Update user presence
     */
    updatePresence(context, presence) {
        const channelName = generatePresenceChannelName(context);
        const channelManager = this.channels.get(channelName);
        if (!channelManager || !this.currentUser) {
            this.logError('Cannot update presence: channel not found or user not authenticated');
            return;
        }
        const updatedPresence = {
            user_id: this.currentUser,
            ...presence,
            last_activity: new Date().toISOString(),
        };
        channelManager.channel.track(updatedPresence);
        this.log(`Updated presence for context ${context}`, updatedPresence);
    }
    /**
     * Get current connection state for a channel
     */
    getConnectionState(channelName) {
        if (!channelName) {
            // Return overall connection state
            const states = Array.from(this.channels.values()).map(ch => ch.state);
            if (states.every(state => state === 'connected'))
                return 'connected';
            if (states.some(state => state === 'connecting'))
                return 'connecting';
            if (states.some(state => state === 'reconnecting'))
                return 'reconnecting';
            return 'disconnected';
        }
        const channel = this.channels.get(channelName);
        return channel?.state || 'disconnected';
    }
    /**
     * Get real-time metrics
     */
    getMetrics() {
        return {
            ...this.metrics,
            connectionUptime: this.calculateUptime(),
            channelCount: this.channels.size,
            subscriptionCount: Array.from(this.channels.values()).reduce((count, channel) => count + channel.subscriptions.size + channel.presenceSubscriptions.size, 0),
        };
    }
    /**
     * Get service health status
     */
    getServiceHealth() {
        const metrics = this.getMetrics();
        const issues = [];
        let status = 'healthy';
        // Check connection health
        if (metrics.errorCount > 10) {
            issues.push('High error rate detected');
            status = 'degraded';
        }
        if (metrics.reconnectCount > 5) {
            issues.push('Frequent reconnections detected');
            status = 'degraded';
        }
        if (metrics.channelCount === 0 && this.config.channels.length > 0) {
            issues.push('No active channels despite configuration');
            status = 'unhealthy';
        }
        if (metrics.connectionUptime < 60000 && Date.now() - this.metrics.messagesReceived > 300000) {
            issues.push('Poor connection stability');
            status = 'unhealthy';
        }
        return {
            status,
            connections: this.channels.size,
            channels: metrics.channelCount,
            subscriptions: metrics.subscriptionCount,
            errors: metrics.errorCount,
            uptime: metrics.connectionUptime,
            lastCheck: new Date(),
            issues,
        };
    }
    /**
     * Add connection state listener
     */
    addConnectionListener(listener) {
        this.connectionListeners.add(listener);
        return () => this.connectionListeners.delete(listener);
    }
    /**
     * Clean up and disconnect all channels
     */
    async disconnect() {
        this.log('Disconnecting all channels');
        // Clear timers
        if (this.heartbeatTimer) {
            clearInterval(this.heartbeatTimer);
        }
        this.reconnectTimers.forEach(timer => clearTimeout(timer));
        this.reconnectTimers.clear();
        // Disconnect all channels
        const disconnectPromises = Array.from(this.channels.entries()).map(async ([name, manager]) => {
            try {
                await manager.channel.unsubscribe();
                manager.state = 'disconnected';
                this.notifyConnectionListeners('disconnected');
            }
            catch (error) {
                this.logError(`Failed to disconnect channel ${name}`, error);
            }
        });
        await Promise.allSettled(disconnectPromises);
        this.channels.clear();
        this.optimisticUpdates.clear();
        this.isInitialized = false;
        this.log('All channels disconnected');
    }
    // Private methods
    getOrCreateChannel(channelName) {
        if (this.channels.has(channelName)) {
            return this.channels.get(channelName);
        }
        this.log(`Creating new channel: ${channelName}`);
        const channel = supabase.channel(channelName, {
            config: {
                presence: { key: this.currentUser || 'anonymous' },
            },
        });
        const manager = {
            channel,
            subscriptions: new Map(),
            presenceSubscriptions: new Map(),
            state: 'connecting',
            lastActivity: new Date(),
            reconnectAttempts: 0,
        };
        this.channels.set(channelName, manager);
        this.setupChannelEventHandlers(channelName, manager);
        return manager;
    }
    setupChannelEventHandlers(channelName, manager) {
        manager.channel
            .on('system', {}, (payload) => {
            this.log(`System event on channel ${channelName}:`, payload);
            manager.lastActivity = new Date();
        })
            .subscribe((status, error) => {
            this.handleChannelStatus(channelName, manager, status, error);
        });
    }
    handleChannelStatus(channelName, manager, status, error) {
        const previousState = manager.state;
        switch (status) {
            case 'SUBSCRIBED':
                manager.state = 'connected';
                manager.reconnectAttempts = 0;
                this.updateMetrics('connection_success');
                break;
            case 'CHANNEL_ERROR':
            case 'TIMED_OUT':
            case 'CLOSED':
                manager.state = 'disconnected';
                this.updateMetrics('connection_error');
                if (error) {
                    this.logError(`Channel ${channelName} error:`, error);
                }
                this.scheduleReconnect(channelName, manager);
                break;
            default:
                manager.state = 'connecting';
        }
        if (previousState !== manager.state) {
            this.log(`Channel ${channelName} state changed: ${previousState} -> ${manager.state}`);
            this.notifyConnectionListeners(manager.state, error);
        }
    }
    scheduleReconnect(channelName, manager) {
        if (manager.reconnectAttempts >= this.config.reconnectAttempts) {
            this.log(`Max reconnect attempts reached for channel ${channelName}`);
            manager.state = 'failed';
            this.notifyConnectionListeners('failed', new ConnectionError('Max reconnect attempts exceeded', manager.reconnectAttempts, this.config.reconnectAttempts));
            return;
        }
        const delay = this.config.reconnectDelay * Math.pow(2, manager.reconnectAttempts);
        manager.reconnectAttempts++;
        manager.state = 'reconnecting';
        this.log(`Scheduling reconnect for channel ${channelName} (attempt ${manager.reconnectAttempts}) in ${delay}ms`);
        const timer = setTimeout(() => {
            this.reconnectChannel(channelName, manager);
        }, delay);
        this.reconnectTimers.set(channelName, timer);
    }
    async reconnectChannel(channelName, manager) {
        this.log(`Attempting to reconnect channel ${channelName}`);
        try {
            // Unsubscribe existing channel
            await manager.channel.unsubscribe();
            // Create new channel
            const newChannel = supabase.channel(`${channelName}_${Date.now()}`);
            manager.channel = newChannel;
            // Re-setup subscriptions
            this.reestablishSubscriptions(channelName, manager);
            this.updateMetrics('reconnection_attempt');
        }
        catch (error) {
            this.logError(`Failed to reconnect channel ${channelName}:`, error);
            this.scheduleReconnect(channelName, manager);
        }
    }
    reestablishSubscriptions(channelName, manager) {
        // Re-establish regular subscriptions
        manager.subscriptions.forEach((subscription) => {
            // Implementation would re-setup the subscription
            // This is a simplified version
            this.log(`Re-establishing subscription ${subscription.id}`);
        });
        // Re-establish presence subscriptions
        manager.presenceSubscriptions.forEach((subscription) => {
            this.log(`Re-establishing presence subscription ${subscription.id}`);
        });
    }
    createEnhancedListener(originalListener, eventType, channelName, subscriptionId) {
        return (payload) => {
            const manager = this.channels.get(channelName);
            if (manager) {
                manager.lastActivity = new Date();
            }
            this.updateMetrics('message_received');
            // Check for optimistic update confirmation
            this.handleOptimisticUpdateConfirmation(payload);
            // Call original listener safely
            this.safeCallListener(() => originalListener(payload, eventType, channelName), eventType, channelName);
        };
    }
    handleOptimisticUpdateConfirmation(payload) {
        // Check if this payload confirms an optimistic update
        const matchingUpdate = Array.from(this.optimisticUpdates.values()).find(update => this.payloadMatchesUpdate(payload, update));
        if (matchingUpdate && !matchingUpdate.confirmed) {
            matchingUpdate.confirmed = true;
            this.log(`Confirmed optimistic update ${matchingUpdate.id}`);
            // Clean up after confirmation
            setTimeout(() => {
                this.optimisticUpdates.delete(matchingUpdate.id);
            }, 5000);
        }
    }
    payloadMatchesUpdate(payload, update) {
        // Simple matching based on ID or unique fields
        // In a real implementation, this would be more sophisticated
        return payload?.new?.id === update.data?.id;
    }
    async performServerOperation(table, operation, data, updateId) {
        // Implementation would perform the actual database operation
        // This is a simplified version
        this.log(`Performing ${operation} on ${table} for update ${updateId}`);
        // Simulate server operation
        await new Promise(resolve => setTimeout(resolve, 100));
        // Return the result (would be actual server response)
        return data;
    }
    notifyOptimisticUpdate(update) {
        // Notify subscribers of optimistic update
        this.log(`Notifying optimistic update ${update.id}`);
    }
    notifyOptimisticRevert(update) {
        // Notify subscribers to revert optimistic update
        this.log(`Reverting optimistic update ${update.id}`);
    }
    handleAuthStateChange(event, session) {
        this.log(`Auth state changed: ${event}`);
        if (event === 'SIGNED_OUT') {
            // Clean up user-specific subscriptions
            this.currentUser = null;
            this.disconnect();
        }
        else if (event === 'SIGNED_IN' && session?.user?.id) {
            this.currentUser = session.user.id;
            // Reinitialize channels if needed
            this.initializeConfiguredChannels();
        }
    }
    async initializeConfiguredChannels() {
        // Initialize channels based on configuration
        for (const channelConfig of this.config.channels) {
            const channelName = generateChannelName(channelConfig.table, this.currentUser);
            this.getOrCreateChannel(channelName);
        }
    }
    startHeartbeat() {
        this.heartbeatTimer = setInterval(() => {
            this.channels.forEach((manager, channelName) => {
                if (manager.state === 'connected') {
                    // Send heartbeat
                    manager.channel.send({
                        type: 'broadcast',
                        event: 'heartbeat',
                        payload: { timestamp: Date.now() },
                    });
                }
            });
        }, this.config.heartbeatInterval);
    }
    mapEventTypeToListenType(eventType) {
        switch (eventType) {
            case 'INSERT':
                return 'postgres_changes';
            case 'UPDATE':
                return 'postgres_changes';
            case 'DELETE':
                return 'postgres_changes';
            default:
                return null;
        }
    }
    handleSubscriptionStatus(channelName, status, error) {
        this.log(`Subscription status for ${channelName}: ${status}`, error);
        if (error) {
            this.updateMetrics('subscription_error');
            this.logError('Subscription error:', error);
        }
    }
    unsubscribe(subscriptionId) {
        // Find and remove subscription
        for (const [channelName, manager] of this.channels.entries()) {
            if (manager.subscriptions.has(subscriptionId)) {
                manager.subscriptions.delete(subscriptionId);
                this.log(`Unsubscribed ${subscriptionId} from channel ${channelName}`);
                // Clean up channel if no more subscriptions
                if (manager.subscriptions.size === 0 && manager.presenceSubscriptions.size === 0) {
                    this.cleanupChannel(channelName);
                }
                break;
            }
        }
    }
    unsubscribePresence(subscriptionId) {
        // Find and remove presence subscription
        for (const [channelName, manager] of this.channels.entries()) {
            if (manager.presenceSubscriptions.has(subscriptionId)) {
                manager.presenceSubscriptions.delete(subscriptionId);
                this.log(`Unsubscribed presence ${subscriptionId} from channel ${channelName}`);
                // Clean up channel if no more subscriptions
                if (manager.subscriptions.size === 0 && manager.presenceSubscriptions.size === 0) {
                    this.cleanupChannel(channelName);
                }
                break;
            }
        }
    }
    async cleanupChannel(channelName) {
        const manager = this.channels.get(channelName);
        if (!manager)
            return;
        try {
            await manager.channel.unsubscribe();
            this.channels.delete(channelName);
            this.log(`Cleaned up channel ${channelName}`);
        }
        catch (error) {
            this.logError(`Failed to cleanup channel ${channelName}:`, error);
        }
    }
    safeCallListener(listener, eventType, channelName) {
        try {
            const result = listener();
            if (result instanceof Promise) {
                result.catch(error => {
                    this.logError(`Async listener error for ${eventType} on ${channelName}:`, error);
                });
            }
        }
        catch (error) {
            this.logError(`Listener error for ${eventType} on ${channelName}:`, error);
        }
    }
    notifyConnectionListeners(state, error) {
        this.connectionListeners.forEach(listener => {
            this.safeCallListener(() => listener(state, error), 'connection_state', 'system');
        });
    }
    updateMetrics(event) {
        switch (event) {
            case 'message_received':
                this.metrics.messagesReceived++;
                break;
            case 'message_sent':
                this.metrics.messagesSent++;
                break;
            case 'connection_success':
                // Update connection metrics
                break;
            case 'connection_error':
                this.metrics.errorCount++;
                break;
            case 'reconnection_attempt':
                this.metrics.reconnectCount++;
                this.metrics.lastReconnect = new Date();
                break;
            case 'subscription_added':
            case 'presence_subscription_added':
            case 'subscription_error':
                // Update subscription metrics
                break;
        }
    }
    calculateUptime() {
        // Calculate connection uptime based on metrics
        return Date.now() - (this.metrics.lastReconnect?.getTime() || Date.now());
    }
    initializeMetrics() {
        return {
            connectionUptime: 0,
            messagesReceived: 0,
            messagesSent: 0,
            reconnectCount: 0,
            lastReconnect: undefined,
            averageLatency: 0,
            errorCount: 0,
            channelCount: 0,
            subscriptionCount: 0,
        };
    }
    log(message, data) {
        if (this.config.enableLogging) {
            console.log(`[RealtimeService] ${message}`, data);
        }
    }
    logError(message, error) {
        if (this.config.enableLogging) {
            console.error(`[RealtimeService] ${message}`, error);
        }
    }
}
// Export singleton instance
export const realtimeService = new RealtimeService();
