/**
 * Real-time Events and Types for Brain Spark Platform
 * Comprehensive type definitions for Supabase Realtime integration
 */
// Error types
export class RealtimeError extends Error {
    code;
    channel;
    details;
    constructor(message, code, channel, details) {
        super(message);
        this.code = code;
        this.channel = channel;
        this.details = details;
        this.name = 'RealtimeError';
    }
}
export class ConnectionError extends RealtimeError {
    attempt;
    maxAttempts;
    constructor(message, attempt, maxAttempts) {
        super(message, 'CONNECTION_FAILED');
        this.attempt = attempt;
        this.maxAttempts = maxAttempts;
        this.name = 'ConnectionError';
    }
}
export class SubscriptionError extends RealtimeError {
    subscriptionId;
    table;
    constructor(message, subscriptionId, table) {
        super(message, 'SUBSCRIPTION_FAILED');
        this.subscriptionId = subscriptionId;
        this.table = table;
        this.name = 'SubscriptionError';
    }
}
// Constants
export const DEFAULT_REALTIME_CONFIG = {
    channels: [],
    presenceEnabled: true,
    reconnectAttempts: 5,
    reconnectDelay: 1000,
    heartbeatInterval: 30000,
    enableLogging: process.env.NODE_ENV === 'development',
};
export const DEFAULT_THROTTLE_CONFIG = {
    maxEventsPerSecond: 10,
    burstCapacity: 50,
    windowSize: 1000,
};
export const DEFAULT_DEBOUNCE_CONFIG = {
    delay: 300,
    maxWait: 1000,
    immediate: false,
};
// Channel name generators
export const generateChannelName = (table, userId) => {
    const base = `realtime:${table}`;
    return userId ? `${base}:user:${userId}` : base;
};
export const generatePresenceChannelName = (context) => {
    return `presence:${context}`;
};
// Event type guards
export const isBookmarkEvent = (event) => {
    return event && typeof event.new === 'object' && 'url' in event.new;
};
export const isCollectionEvent = (event) => {
    return event && typeof event.new === 'object' && 'name' in event.new;
};
export const isNotificationEvent = (event) => {
    return event && typeof event.new === 'object' && 'message' in event.new;
};
export const isPresenceEvent = (payload) => {
    return payload && (payload.joins || payload.leaves);
};
