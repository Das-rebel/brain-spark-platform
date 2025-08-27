/**
 * Comprehensive Notification System for Brain Spark Platform
 * Real-time notifications with toast integration, persistence, and advanced features
 */

import { realtimeService } from './realtime';
import { sessionManager } from './session';
import type {
  NotificationRealtimePayload,
  RealtimeSubscription,
  RealtimeEventListener,
} from '../types/realtime';

// Notification types and interfaces
export type NotificationType = 
  | 'bookmark_shared'
  | 'collection_invite'
  | 'collaboration_request'
  | 'system'
  | 'achievement'
  | 'reminder'
  | 'security'
  | 'update';

export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';

export type NotificationStatus = 'unread' | 'read' | 'dismissed' | 'archived';

// Enhanced notification interface
export interface Notification extends NotificationRealtimePayload {
  status: NotificationStatus;
  clicked: boolean;
  click_count: number;
  clicked_at?: string;
  dismissed_at?: string;
  archived_at?: string;
  actions?: NotificationAction[];
  metadata?: NotificationMetadata;
}

// Notification actions (buttons in toast/notification)
export interface NotificationAction {
  id: string;
  label: string;
  action: 'url' | 'callback' | 'dismiss' | 'archive';
  url?: string;
  callback?: () => void | Promise<void>;
  style?: 'primary' | 'secondary' | 'danger';
  icon?: string;
}

// Additional metadata for notifications
export interface NotificationMetadata {
  source: string;
  category: string;
  tags: string[];
  related_entities: Array<{
    type: string;
    id: string;
    name: string;
  }>;
  analytics: {
    campaign_id?: string;
    ab_test?: string;
    segment?: string;
  };
  display: {
    avatar_url?: string;
    image_url?: string;
    color?: string;
    icon?: string;
  };
}

// Notification configuration
export interface NotificationConfig {
  enableRealtime: boolean;
  enableToasts: boolean;
  enablePush: boolean;
  enableEmail: boolean;
  maxToastDuration: number;
  maxStoredNotifications: number;
  groupSimilar: boolean;
  enableSound: boolean;
  soundUrl?: string;
  persistenceKey: string;
  enableAnalytics: boolean;
}

// Toast configuration
export interface ToastConfig {
  duration: number;
  position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  theme: 'light' | 'dark' | 'auto';
  showProgress: boolean;
  closeOnClick: boolean;
  pauseOnHover: boolean;
  enableSwipeToClose: boolean;
}

// Notification filters and sorting
export interface NotificationFilter {
  types?: NotificationType[];
  priorities?: NotificationPriority[];
  statuses?: NotificationStatus[];
  dateRange?: {
    from: Date;
    to: Date;
  };
  search?: string;
  unreadOnly?: boolean;
}

export interface NotificationSort {
  field: 'created_at' | 'priority' | 'type' | 'status';
  direction: 'asc' | 'desc';
}

// Event listeners
export type NotificationEventListener = (
  notification: Notification,
  event: 'received' | 'read' | 'clicked' | 'dismissed' | 'archived'
) => void | Promise<void>;

// Notification statistics
export interface NotificationStats {
  total: number;
  unread: number;
  byType: Record<NotificationType, number>;
  byPriority: Record<NotificationPriority, number>;
  clickRate: number;
  dismissRate: number;
  averageResponseTime: number;
}

/**
 * Comprehensive Notification Service with real-time updates,
 * toast integration, persistence, and advanced notification management
 */
export class NotificationService {
  private notifications = new Map<string, Notification>();
  private config: NotificationConfig;
  private toastConfig: ToastConfig;
  private eventListeners = new Set<NotificationEventListener>();
  private realtimeSubscription?: RealtimeSubscription;
  private audioContext?: AudioContext;
  private soundBuffer?: AudioBuffer;
  private isInitialized = false;
  private currentUserId?: string;
  private notificationQueue: Notification[] = [];
  private processingQueue = false;

  constructor(
    config: Partial<NotificationConfig> = {},
    toastConfig: Partial<ToastConfig> = {}
  ) {
    this.config = {
      enableRealtime: true,
      enableToasts: true,
      enablePush: false,
      enableEmail: false,
      maxToastDuration: 5000,
      maxStoredNotifications: 1000,
      groupSimilar: true,
      enableSound: true,
      soundUrl: '/sounds/notification.mp3',
      persistenceKey: 'brain-spark-notifications',
      enableAnalytics: true,
      ...config,
    };

    this.toastConfig = {
      duration: 5000,
      position: 'top-right',
      theme: 'auto',
      showProgress: true,
      closeOnClick: true,
      pauseOnHover: true,
      enableSwipeToClose: true,
      ...toastConfig,
    };

    this.initialize();
  }

  /**
   * Initialize the notification service
   */
  private async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      this.log('Initializing NotificationService');

      // Load persisted notifications
      await this.loadPersistedNotifications();

      // Initialize audio context for sounds
      if (this.config.enableSound) {
        await this.initializeAudio();
      }

      // Set up session listener to track user changes
      sessionManager.addEventListener((event, data) => {
        if (event === 'session_created' && data?.session?.user?.id) {
          this.handleUserChange(data.session.user.id);
        } else if (event === 'session_destroyed') {
          this.handleUserChange(null);
        }
      });

      // Get current user
      const currentSession = sessionManager.getSession();
      if (currentSession?.user?.id) {
        this.handleUserChange(currentSession.user.id);
      }

      this.isInitialized = true;
      this.log('NotificationService initialized successfully');
    } catch (error) {
      this.logError('Failed to initialize NotificationService', error);
      throw error;
    }
  }

  /**
   * Get all notifications with optional filtering and sorting
   */
  public getNotifications(
    filter?: NotificationFilter,
    sort?: NotificationSort,
    limit?: number
  ): Notification[] {
    let notifications = Array.from(this.notifications.values());

    // Apply filters
    if (filter) {
      if (filter.types) {
        notifications = notifications.filter(n => filter.types!.includes(n.type));
      }
      if (filter.priorities) {
        notifications = notifications.filter(n => filter.priorities!.includes(n.priority));
      }
      if (filter.statuses) {
        notifications = notifications.filter(n => filter.statuses!.includes(n.status));
      }
      if (filter.unreadOnly) {
        notifications = notifications.filter(n => n.status === 'unread');
      }
      if (filter.dateRange) {
        const { from, to } = filter.dateRange;
        notifications = notifications.filter(n => {
          const createdAt = new Date(n.created_at);
          return createdAt >= from && createdAt <= to;
        });
      }
      if (filter.search) {
        const searchTerm = filter.search.toLowerCase();
        notifications = notifications.filter(n =>
          n.title.toLowerCase().includes(searchTerm) ||
          n.message.toLowerCase().includes(searchTerm)
        );
      }
    }

    // Apply sorting
    if (sort) {
      notifications.sort((a, b) => {
        let aValue: any;
        let bValue: any;

        switch (sort.field) {
          case 'created_at':
            aValue = new Date(a.created_at).getTime();
            bValue = new Date(b.created_at).getTime();
            break;
          case 'priority':
            const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
            aValue = priorityOrder[a.priority];
            bValue = priorityOrder[b.priority];
            break;
          case 'type':
            aValue = a.type;
            bValue = b.type;
            break;
          case 'status':
            aValue = a.status;
            bValue = b.status;
            break;
        }

        if (sort.direction === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    }

    // Apply limit
    if (limit && limit > 0) {
      notifications = notifications.slice(0, limit);
    }

    return notifications;
  }

  /**
   * Get unread notifications count
   */
  public getUnreadCount(): number {
    return Array.from(this.notifications.values()).filter(n => n.status === 'unread').length;
  }

  /**
   * Get notification statistics
   */
  public getStats(): NotificationStats {
    const notifications = Array.from(this.notifications.values());
    const total = notifications.length;
    const unread = notifications.filter(n => n.status === 'unread').length;

    const byType = notifications.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {} as Record<NotificationType, number>);

    const byPriority = notifications.reduce((acc, n) => {
      acc[n.priority] = (acc[n.priority] || 0) + 1;
      return acc;
    }, {} as Record<NotificationPriority, number>);

    const clicked = notifications.filter(n => n.clicked).length;
    const dismissed = notifications.filter(n => n.status === 'dismissed').length;
    
    const clickRate = total > 0 ? (clicked / total) * 100 : 0;
    const dismissRate = total > 0 ? (dismissed / total) * 100 : 0;

    // Calculate average response time (time from creation to first interaction)
    const responseTimes = notifications
      .filter(n => n.clicked_at)
      .map(n => new Date(n.clicked_at!).getTime() - new Date(n.created_at).getTime());
    
    const averageResponseTime = responseTimes.length > 0
      ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length
      : 0;

    return {
      total,
      unread,
      byType,
      byPriority,
      clickRate,
      dismissRate,
      averageResponseTime,
    };
  }

  /**
   * Mark notification as read
   */
  public async markAsRead(notificationId: string): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (!notification || notification.status === 'read') {
      return;
    }

    notification.status = 'read';
    notification.is_read = true;
    this.notifications.set(notificationId, notification);

    // Persist changes
    await this.persistNotifications();

    // Notify listeners
    this.notifyEventListeners(notification, 'read');

    // Analytics
    if (this.config.enableAnalytics) {
      this.trackNotificationEvent('read', notification);
    }

    this.log(`Marked notification ${notificationId} as read`);
  }

  /**
   * Mark all notifications as read
   */
  public async markAllAsRead(): Promise<void> {
    const unreadNotifications = Array.from(this.notifications.values())
      .filter(n => n.status === 'unread');

    for (const notification of unreadNotifications) {
      notification.status = 'read';
      notification.is_read = true;
      this.notifications.set(notification.id, notification);
    }

    await this.persistNotifications();

    this.log(`Marked ${unreadNotifications.length} notifications as read`);
  }

  /**
   * Dismiss notification
   */
  public async dismissNotification(notificationId: string): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (!notification) {
      return;
    }

    notification.status = 'dismissed';
    notification.dismissed_at = new Date().toISOString();
    this.notifications.set(notificationId, notification);

    await this.persistNotifications();

    this.notifyEventListeners(notification, 'dismissed');

    if (this.config.enableAnalytics) {
      this.trackNotificationEvent('dismissed', notification);
    }

    this.log(`Dismissed notification ${notificationId}`);
  }

  /**
   * Archive notification
   */
  public async archiveNotification(notificationId: string): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (!notification) {
      return;
    }

    notification.status = 'archived';
    notification.archived_at = new Date().toISOString();
    this.notifications.set(notificationId, notification);

    await this.persistNotifications();

    this.notifyEventListeners(notification, 'archived');

    if (this.config.enableAnalytics) {
      this.trackNotificationEvent('archived', notification);
    }

    this.log(`Archived notification ${notificationId}`);
  }

  /**
   * Handle notification click
   */
  public async clickNotification(notificationId: string, actionId?: string): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (!notification) {
      return;
    }

    notification.clicked = true;
    notification.click_count = (notification.click_count || 0) + 1;
    if (!notification.clicked_at) {
      notification.clicked_at = new Date().toISOString();
    }

    // Handle action if specified
    if (actionId && notification.actions) {
      const action = notification.actions.find(a => a.id === actionId);
      if (action) {
        await this.executeAction(action, notification);
      }
    }

    // Mark as read when clicked
    if (notification.status === 'unread') {
      notification.status = 'read';
      notification.is_read = true;
    }

    this.notifications.set(notificationId, notification);
    await this.persistNotifications();

    this.notifyEventListeners(notification, 'clicked');

    if (this.config.enableAnalytics) {
      this.trackNotificationEvent('clicked', notification, actionId);
    }

    this.log(`Clicked notification ${notificationId}`, { actionId });
  }

  /**
   * Add event listener for notification events
   */
  public addEventListener(listener: NotificationEventListener): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  /**
   * Clear all notifications
   */
  public async clearAll(): Promise<void> {
    this.notifications.clear();
    await this.persistNotifications();
    this.log('Cleared all notifications');
  }

  /**
   * Send a local notification (for testing or local events)
   */
  public async sendLocalNotification(
    notification: Omit<Notification, 'id' | 'user_id' | 'created_at' | 'status' | 'clicked' | 'click_count'>
  ): Promise<string> {
    const fullNotification: Notification = {
      id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: this.currentUserId || 'anonymous',
      created_at: new Date().toISOString(),
      status: 'unread',
      clicked: false,
      click_count: 0,
      ...notification,
    };

    await this.handleNewNotification(fullNotification);
    return fullNotification.id;
  }

  /**
   * Update notification configuration
   */
  public updateConfig(newConfig: Partial<NotificationConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.log('Updated notification configuration', newConfig);
  }

  /**
   * Update toast configuration
   */
  public updateToastConfig(newConfig: Partial<ToastConfig>): void {
    this.toastConfig = { ...this.toastConfig, ...newConfig };
    this.log('Updated toast configuration', newConfig);
  }

  // Private methods

  private async handleUserChange(userId: string | null): Promise<void> {
    this.currentUserId = userId;

    // Unsubscribe from previous user's notifications
    if (this.realtimeSubscription) {
      this.realtimeSubscription.unsubscribe();
      this.realtimeSubscription = undefined;
    }

    // Subscribe to new user's notifications
    if (userId && this.config.enableRealtime) {
      await this.setupRealtimeSubscription(userId);
    }

    // Clear notifications if user changed
    if (userId) {
      await this.loadUserNotifications(userId);
    } else {
      this.notifications.clear();
    }
  }

  private async setupRealtimeSubscription(userId: string): Promise<void> {
    try {
      this.realtimeSubscription = realtimeService.subscribe(
        'notifications',
        this.handleRealtimeNotification.bind(this),
        `user_id=eq.${userId}`
      );

      this.log(`Set up real-time notification subscription for user ${userId}`);
    } catch (error) {
      this.logError('Failed to set up real-time subscription', error);
    }
  }

  private handleRealtimeNotification: RealtimeEventListener = async (payload, eventType) => {
    if (eventType === 'INSERT') {
      const notification = this.transformPayloadToNotification(payload.new);
      await this.handleNewNotification(notification);
    } else if (eventType === 'UPDATE') {
      const notification = this.transformPayloadToNotification(payload.new);
      this.notifications.set(notification.id, notification);
      await this.persistNotifications();
    } else if (eventType === 'DELETE') {
      this.notifications.delete(payload.old.id);
      await this.persistNotifications();
    }
  };

  private transformPayloadToNotification(payload: NotificationRealtimePayload): Notification {
    return {
      ...payload,
      status: payload.is_read ? 'read' : 'unread',
      clicked: false,
      click_count: 0,
    };
  }

  private async handleNewNotification(notification: Notification): Promise<void> {
    // Add to notifications map
    this.notifications.set(notification.id, notification);

    // Add to processing queue
    this.notificationQueue.push(notification);

    // Process queue
    await this.processNotificationQueue();

    // Persist notifications
    await this.persistNotifications();

    // Notify listeners
    this.notifyEventListeners(notification, 'received');

    this.log('Received new notification', { id: notification.id, type: notification.type });
  }

  private async processNotificationQueue(): Promise<void> {
    if (this.processingQueue || this.notificationQueue.length === 0) {
      return;
    }

    this.processingQueue = true;

    try {
      while (this.notificationQueue.length > 0) {
        const notification = this.notificationQueue.shift()!;

        // Show toast if enabled
        if (this.config.enableToasts) {
          await this.showToast(notification);
        }

        // Play sound if enabled
        if (this.config.enableSound) {
          await this.playNotificationSound();
        }

        // Show browser notification if enabled
        if (this.config.enablePush) {
          await this.showBrowserNotification(notification);
        }

        // Small delay between notifications to prevent spam
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    } finally {
      this.processingQueue = false;
    }
  }

  private async showToast(notification: Notification): Promise<void> {
    // This would integrate with a toast library like react-hot-toast or sonner
    // For now, we'll just log what would be shown
    this.log('Showing toast notification', {
      id: notification.id,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      priority: notification.priority,
    });

    // In a real implementation, this would call something like:
    // toast.success(notification.message, { 
    //   duration: this.toastConfig.duration,
    //   position: this.toastConfig.position,
    //   // ... other config options
    // });
  }

  private async showBrowserNotification(notification: Notification): Promise<void> {
    if (!('Notification' in window)) {
      return;
    }

    if (Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: notification.metadata?.display?.avatar_url || '/favicon.ico',
        badge: '/notification-badge.png',
        tag: notification.id,
        requireInteraction: notification.priority === 'urgent',
        data: notification,
      });
    } else if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        await this.showBrowserNotification(notification);
      }
    }
  }

  private async playNotificationSound(): Promise<void> {
    if (!this.audioContext || !this.soundBuffer) {
      return;
    }

    try {
      const source = this.audioContext.createBufferSource();
      source.buffer = this.soundBuffer;
      source.connect(this.audioContext.destination);
      source.start(0);
    } catch (error) {
      this.logError('Failed to play notification sound', error);
    }
  }

  private async executeAction(action: NotificationAction, notification: Notification): Promise<void> {
    try {
      switch (action.action) {
        case 'url':
          if (action.url) {
            window.open(action.url, '_blank');
          }
          break;
        case 'callback':
          if (action.callback) {
            await action.callback();
          }
          break;
        case 'dismiss':
          await this.dismissNotification(notification.id);
          break;
        case 'archive':
          await this.archiveNotification(notification.id);
          break;
      }
    } catch (error) {
      this.logError(`Failed to execute action ${action.id}`, error);
    }
  }

  private async initializeAudio(): Promise<void> {
    if (!this.config.soundUrl || typeof window === 'undefined') {
      return;
    }

    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const response = await fetch(this.config.soundUrl);
      const arrayBuffer = await response.arrayBuffer();
      this.soundBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      
      this.log('Audio initialized successfully');
    } catch (error) {
      this.logError('Failed to initialize audio', error);
    }
  }

  private async loadPersistedNotifications(): Promise<void> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }

      const stored = localStorage.getItem(this.config.persistenceKey);
      if (!stored) {
        return;
      }

      const notifications: Notification[] = JSON.parse(stored);
      notifications.forEach(notification => {
        this.notifications.set(notification.id, notification);
      });

      this.log(`Loaded ${notifications.length} persisted notifications`);
    } catch (error) {
      this.logError('Failed to load persisted notifications', error);
    }
  }

  private async loadUserNotifications(userId: string): Promise<void> {
    // In a real implementation, this would load notifications from the server
    // For now, we'll just clear and rely on real-time updates
    this.notifications.clear();
    this.log(`Cleared notifications for user change to ${userId}`);
  }

  private async persistNotifications(): Promise<void> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }

      const notifications = Array.from(this.notifications.values());
      
      // Limit stored notifications
      const toStore = notifications
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, this.config.maxStoredNotifications);

      localStorage.setItem(this.config.persistenceKey, JSON.stringify(toStore));
    } catch (error) {
      this.logError('Failed to persist notifications', error);
    }
  }

  private notifyEventListeners(
    notification: Notification,
    event: 'received' | 'read' | 'clicked' | 'dismissed' | 'archived'
  ): void {
    this.eventListeners.forEach(listener => {
      try {
        const result = listener(notification, event);
        if (result instanceof Promise) {
          result.catch(error => {
            this.logError(`Notification event listener error for ${event}:`, error);
          });
        }
      } catch (error) {
        this.logError(`Notification event listener error for ${event}:`, error);
      }
    });
  }

  private trackNotificationEvent(
    event: string,
    notification: Notification,
    actionId?: string
  ): void {
    if (!this.config.enableAnalytics) {
      return;
    }

    // This would integrate with an analytics service
    this.log('Tracking notification event', {
      event,
      notificationId: notification.id,
      type: notification.type,
      priority: notification.priority,
      actionId,
      timestamp: new Date().toISOString(),
    });
  }

  private log(message: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[NotificationService] ${message}`, data);
    }
  }

  private logError(message: string, error?: any): void {
    console.error(`[NotificationService] ${message}`, error);
  }
}

// Export singleton instance
export const notificationService = new NotificationService();

// Export React hook for notifications
export function useNotifications() {
  return {
    service: notificationService,
    getNotifications: notificationService.getNotifications.bind(notificationService),
    getUnreadCount: notificationService.getUnreadCount.bind(notificationService),
    getStats: notificationService.getStats.bind(notificationService),
    markAsRead: notificationService.markAsRead.bind(notificationService),
    markAllAsRead: notificationService.markAllAsRead.bind(notificationService),
    dismissNotification: notificationService.dismissNotification.bind(notificationService),
    archiveNotification: notificationService.archiveNotification.bind(notificationService),
    clickNotification: notificationService.clickNotification.bind(notificationService),
    addEventListener: notificationService.addEventListener.bind(notificationService),
    clearAll: notificationService.clearAll.bind(notificationService),
    sendLocalNotification: notificationService.sendLocalNotification.bind(notificationService),
  };
}