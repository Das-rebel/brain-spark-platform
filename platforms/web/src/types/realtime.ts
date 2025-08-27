/**
 * Real-time Events and Types for Brain Spark Platform
 * Comprehensive type definitions for Supabase Realtime integration
 */

import type { RealtimeChannel, RealtimeChannelSendResponse } from '@supabase/supabase-js';

// Connection states for WebSocket management
export type ConnectionState = 
  | 'connecting'
  | 'connected'
  | 'disconnecting'
  | 'disconnected'
  | 'reconnecting'
  | 'failed';

// Real-time event types for different data models
export type RealtimeEventType = 
  | 'INSERT'
  | 'UPDATE'
  | 'DELETE'
  | 'SYNC'
  | 'PRESENCE_DIFF'
  | 'PRESENCE_STATE';

// Database table names for type safety
export type DatabaseTable = 
  | 'bookmarks'
  | 'collections'
  | 'collection_bookmarks'
  | 'users'
  | 'user_sessions'
  | 'notifications'
  | 'collaboration_sessions';

// Bookmark real-time events
export interface BookmarkRealtimePayload {
  id: string;
  user_id: string;
  title: string;
  url: string;
  description?: string;
  tags: string[];
  collection_id?: string;
  metadata?: Record<string, any>;
  reading_status: 'unread' | 'reading' | 'completed';
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface BookmarkRealtimeEvent {
  eventType: RealtimeEventType;
  new: BookmarkRealtimePayload;
  old: BookmarkRealtimePayload;
  errors: string[] | null;
}

// Collection real-time events
export interface CollectionRealtimePayload {
  id: string;
  name: string;
  description?: string;
  user_id: string;
  is_public: boolean;
  parent_id?: string;
  metadata?: Record<string, any>;
  bookmark_count: number;
  created_at: string;
  updated_at: string;
}

export interface CollectionRealtimeEvent {
  eventType: RealtimeEventType;
  new: CollectionRealtimePayload;
  old: CollectionRealtimePayload;
  errors: string[] | null;
}

// User presence for collaboration
export interface UserPresence {
  user_id: string;
  username: string;
  avatar_url?: string;
  current_page: string;
  last_activity: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  cursor_position?: { x: number; y: number };
}

export interface PresenceState {
  [userId: string]: UserPresence;
}

export interface PresenceDiff {
  joins: PresenceState;
  leaves: PresenceState;
}

// Notification real-time events
export interface NotificationRealtimePayload {
  id: string;
  user_id: string;
  type: 'bookmark_shared' | 'collection_invite' | 'collaboration_request' | 'system';
  title: string;
  message: string;
  data?: Record<string, any>;
  is_read: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  expires_at?: string;
  created_at: string;
}

export interface NotificationRealtimeEvent {
  eventType: RealtimeEventType;
  new: NotificationRealtimePayload;
  old: NotificationRealtimePayload;
  errors: string[] | null;
}

// Channel configuration
export interface ChannelConfig {
  table: DatabaseTable;
  filter?: string;
  schema?: string;
  event?: RealtimeEventType;
}

// Real-time service configuration
export interface RealtimeServiceConfig {
  channels: ChannelConfig[];
  presenceEnabled: boolean;
  reconnectAttempts: number;
  reconnectDelay: number;
  heartbeatInterval: number;
  enableLogging: boolean;
}

// Event listeners
export type RealtimeEventListener<T = any> = (
  payload: T,
  event: RealtimeEventType,
  channel: string
) => void | Promise<void>;

export type PresenceEventListener = (
  state: PresenceState,
  diff?: PresenceDiff
) => void | Promise<void>;

export type ConnectionEventListener = (
  state: ConnectionState,
  error?: Error
) => void | Promise<void>;

// Service interfaces
export interface RealtimeSubscription {
  id: string;
  channel: string;
  table: DatabaseTable;
  listener: RealtimeEventListener;
  filter?: string;
  unsubscribe: () => void;
}

export interface PresenceSubscription {
  id: string;
  channel: string;
  listener: PresenceEventListener;
  unsubscribe: () => void;
}

// Channel management
export interface ChannelManager {
  channel: RealtimeChannel;
  subscriptions: Map<string, RealtimeSubscription>;
  presenceSubscriptions: Map<string, PresenceSubscription>;
  state: ConnectionState;
  lastActivity: Date;
  reconnectAttempts: number;
}

// Optimistic update types
export interface OptimisticUpdate<T = any> {
  id: string;
  table: DatabaseTable;
  operation: 'insert' | 'update' | 'delete';
  data: T;
  originalData?: T;
  timestamp: number;
  confirmed: boolean;
  retryCount: number;
}

// Real-time metrics
export interface RealtimeMetrics {
  connectionUptime: number;
  messagesReceived: number;
  messagesSent: number;
  reconnectCount: number;
  lastReconnect?: Date;
  averageLatency: number;
  errorCount: number;
  channelCount: number;
  subscriptionCount: number;
}

// Error types
export class RealtimeError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly channel?: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'RealtimeError';
  }
}

export class ConnectionError extends RealtimeError {
  constructor(
    message: string,
    public readonly attempt: number,
    public readonly maxAttempts: number
  ) {
    super(message, 'CONNECTION_FAILED');
    this.name = 'ConnectionError';
  }
}

export class SubscriptionError extends RealtimeError {
  constructor(
    message: string,
    public readonly subscriptionId: string,
    public readonly table: DatabaseTable
  ) {
    super(message, 'SUBSCRIPTION_FAILED');
    this.name = 'SubscriptionError';
  }
}

// Event aggregation for batching
export interface EventBatch {
  events: Array<{
    table: DatabaseTable;
    eventType: RealtimeEventType;
    payload: any;
    timestamp: number;
  }>;
  batchSize: number;
  startTime: number;
  endTime: number;
}

// Throttling configuration
export interface ThrottleConfig {
  maxEventsPerSecond: number;
  burstCapacity: number;
  windowSize: number;
}

// Debouncing configuration
export interface DebounceConfig {
  delay: number;
  maxWait?: number;
  immediate?: boolean;
}

// Performance monitoring
export interface PerformanceMetrics {
  eventProcessingTime: number;
  subscriptionLatency: number;
  channelLatency: number;
  memoryUsage: number;
  cpuUsage?: number;
}

// Service health status
export interface ServiceHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  connections: number;
  channels: number;
  subscriptions: number;
  errors: number;
  uptime: number;
  lastCheck: Date;
  issues: string[];
}

// Configuration validation
export interface ConfigValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  recommendations: string[];
}

// Export utility types
export type RealtimePayload<T extends DatabaseTable> = 
  T extends 'bookmarks' ? BookmarkRealtimePayload :
  T extends 'collections' ? CollectionRealtimePayload :
  T extends 'notifications' ? NotificationRealtimePayload :
  Record<string, any>;

export type RealtimeEvent<T extends DatabaseTable> = 
  T extends 'bookmarks' ? BookmarkRealtimeEvent :
  T extends 'collections' ? CollectionRealtimeEvent :
  T extends 'notifications' ? NotificationRealtimeEvent :
  {
    eventType: RealtimeEventType;
    new: RealtimePayload<T>;
    old: RealtimePayload<T>;
    errors: string[] | null;
  };

// Constants
export const DEFAULT_REALTIME_CONFIG: RealtimeServiceConfig = {
  channels: [],
  presenceEnabled: true,
  reconnectAttempts: 5,
  reconnectDelay: 1000,
  heartbeatInterval: 30000,
  enableLogging: process.env.NODE_ENV === 'development',
};

export const DEFAULT_THROTTLE_CONFIG: ThrottleConfig = {
  maxEventsPerSecond: 10,
  burstCapacity: 50,
  windowSize: 1000,
};

export const DEFAULT_DEBOUNCE_CONFIG: DebounceConfig = {
  delay: 300,
  maxWait: 1000,
  immediate: false,
};

// Channel name generators
export const generateChannelName = (table: DatabaseTable, userId?: string): string => {
  const base = `realtime:${table}`;
  return userId ? `${base}:user:${userId}` : base;
};

export const generatePresenceChannelName = (context: string): string => {
  return `presence:${context}`;
};

// Event type guards
export const isBookmarkEvent = (event: any): event is BookmarkRealtimeEvent => {
  return event && typeof event.new === 'object' && 'url' in event.new;
};

export const isCollectionEvent = (event: any): event is CollectionRealtimeEvent => {
  return event && typeof event.new === 'object' && 'name' in event.new;
};

export const isNotificationEvent = (event: any): event is NotificationRealtimeEvent => {
  return event && typeof event.new === 'object' && 'message' in event.new;
};

export const isPresenceEvent = (payload: any): payload is PresenceDiff => {
  return payload && (payload.joins || payload.leaves);
};