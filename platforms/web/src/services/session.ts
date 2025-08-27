/**
 * Enhanced Session Management Service for Brain Spark Platform
 * Comprehensive session tracking, persistence, and recovery with real-time integration
 */

import type { Session, AuthError, AuthChangeEvent } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type {
  SessionStats,
  AuthEventType,
  RealtimeEventListener,
  ConnectionState
} from '../types';
import { realtimeService } from './realtime';

// Session storage interface
interface SessionStorage {
  session: Session | null;
  user: any;
  lastActivity: number;
  loginTime: number;
  expiresAt: number;
  refreshAttempts: number;
  deviceInfo: DeviceInfo;
  persistenceEnabled: boolean;
}

// Device information for session tracking
interface DeviceInfo {
  userAgent: string;
  platform: string;
  language: string;
  screenResolution: string;
  timezone: string;
  cookiesEnabled: boolean;
}

// Session configuration
interface SessionConfig {
  autoRefresh: boolean;
  refreshThreshold: number; // Minutes before expiry to refresh
  maxInactivity: number; // Minutes of inactivity before auto-logout
  enableDeviceTracking: boolean;
  enableActivityTracking: boolean;
  storageKey: string;
  fallbackStorage: boolean;
  encryptStorage: boolean;
}

// Session event types
type SessionEventType =
  | 'session_created'
  | 'session_updated'
  | 'session_expired'
  | 'session_refreshed'
  | 'session_destroyed'
  | 'activity_detected'
  | 'inactivity_warning'
  | 'device_changed';

// Session event listener
type SessionEventListener = (
  event: SessionEventType,
  data?: any
) => void | Promise<void>;

// Session metrics for analytics
interface SessionMetrics {
  totalSessions: number;
  averageSessionDuration: number;
  failedRefreshAttempts: number;
  deviceSwitches: number;
  activityEvents: number;
  lastSessionStart: Date | null;
  longestSession: number;
}

/**
 * Enhanced Session Manager with comprehensive session lifecycle management,
 * real-time synchronization, and advanced persistence features
 */
export class SessionManager {
  private session: Session | null = null;
  private config: SessionConfig;
  private sessionStats: SessionStats;
  private eventListeners = new Set<SessionEventListener>();
  private activityTimer?: NodeJS.Timeout;
  private refreshTimer?: NodeJS.Timeout;
  private inactivityTimer?: NodeJS.Timeout;
  private storageAvailable = false;
  private encryptionKey?: CryptoKey;
  private metrics: SessionMetrics;
  private isInitialized = false;
  private lastActivity = Date.now();
  private deviceInfo: DeviceInfo;
  private authEventHandlers = new Map<string, (event: AuthChangeEvent, session: Session | null) => void>();

  constructor(config: Partial<SessionConfig> = {}) {
    this.config = {
      autoRefresh: true,
      refreshThreshold: 5, // 5 minutes
      maxInactivity: 60, // 60 minutes
      enableDeviceTracking: true,
      enableActivityTracking: true,
      storageKey: 'brain-spark-session',
      fallbackStorage: true,
      encryptStorage: false,
      ...config,
    };

    this.sessionStats = this.initializeSessionStats();
    this.metrics = this.initializeMetrics();
    this.deviceInfo = this.collectDeviceInfo();
    this.initializeStorage();
    this.initialize();
  }

  /**
   * Initialize the session manager
   */
  private async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      this.log('Initializing SessionManager');

      // Initialize encryption if enabled
      if (this.config.encryptStorage && this.storageAvailable) {
        await this.initializeEncryption();
      }

      // Restore session from storage
      await this.restoreSession();

      // Set up auth state change listener
      this.setupAuthListener();

      // Set up activity tracking
      if (this.config.enableActivityTracking) {
        this.setupActivityTracking();
      }

      // Set up real-time session synchronization
      this.setupRealtimeSync();

      this.isInitialized = true;
      this.log('SessionManager initialized successfully');
    } catch (error) {
      this.logError('Failed to initialize SessionManager', error);
      throw error;
    }
  }

  /**
   * Get current session
   */
  public getSession(): Session | null {
    return this.session;
  }

  /**
   * Get session statistics
   */
  public getSessionStats(): SessionStats {
    return {
      ...this.sessionStats,
      currentSessionDuration: this.getCurrentSessionDuration(),
      lastActivity: new Date(this.lastActivity),
    };
  }

  /**
   * Check if user is authenticated
   */
  public isAuthenticated(): boolean {
    return !!this.session && !this.isSessionExpired();
  }

  /**
   * Check if session is loading
   */
  public isLoading(): boolean {
    return this.sessionStats.isLoading;
  }

  /**
   * Refresh the current session
   */
  public async refreshSession(): Promise<Session | null> {
    if (!this.session) {
      throw new Error('No active session to refresh');
    }

    this.log('Refreshing session');
    this.sessionStats.isLoading = true;

    try {
      const { data, error } = await supabase.auth.refreshSession({
        refresh_token: this.session.refresh_token,
      });

      if (error) {
        this.metrics.failedRefreshAttempts++;
        this.handleSessionError('refresh_failed', error);
        throw error;
      }

      if (data.session) {
        await this.updateSession(data.session, 'session_refreshed');
        this.log('Session refreshed successfully');
        return data.session;
      }

      return null;
    } catch (error) {
      this.logError('Failed to refresh session', error);
      throw error;
    } finally {
      this.sessionStats.isLoading = false;
    }
  }

  /**
   * Sign out and destroy session
   */
  public async signOut(): Promise<void> {
    this.log('Signing out and destroying session');
    this.sessionStats.isLoading = true;

    try {
      // Clear timers
      this.clearTimers();

      // Sign out from Supabase
      await supabase.auth.signOut();

      // Update session state
      await this.updateSession(null, 'session_destroyed');

      // Clear storage
      await this.clearSessionStorage();

      this.log('Session destroyed successfully');
    } catch (error) {
      this.logError('Failed to sign out', error);
      throw error;
    } finally {
      this.sessionStats.isLoading = false;
    }
  }

  /**
   * Add session event listener
   */
  public addEventListener(listener: SessionEventListener): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  /**
   * Get session metrics
   */
  public getMetrics(): SessionMetrics {
    return {
      ...this.metrics,
      averageSessionDuration: this.calculateAverageSessionDuration(),
    };
  }

  /**
   * Update user activity timestamp
   */
  public updateActivity(): void {
    this.lastActivity = Date.now();
    this.sessionStats.lastActivity = new Date();
    this.metrics.activityEvents++;

    // Reset inactivity timer
    if (this.config.enableActivityTracking) {
      this.resetInactivityTimer();
    }

    this.notifyEventListeners('activity_detected', {
      timestamp: this.lastActivity,
    });
  }

  /**
   * Force session persistence to storage
   */
  public async persistSession(): Promise<void> {
    if (this.session && this.storageAvailable) {
      await this.saveSessionToStorage(this.session);
      this.log('Session persisted to storage');
    }
  }

  /**
   * Check session health and connectivity
   */
  public async checkSessionHealth(): Promise<{
    isHealthy: boolean;
    issues: string[];
    recommendations: string[];
  }> {
    const issues: string[] = [];
    const recommendations: string[] = [];

    // Check session validity
    if (!this.session) {
      issues.push('No active session');
    } else if (this.isSessionExpired()) {
      issues.push('Session expired');
      recommendations.push('Refresh session or re-authenticate');
    } else if (this.isSessionNearExpiry()) {
      issues.push('Session near expiry');
      recommendations.push('Session will be auto-refreshed');
    }

    // Check storage availability
    if (!this.storageAvailable && this.config.fallbackStorage) {
      issues.push('Session storage unavailable');
      recommendations.push('Session will not persist across browser sessions');
    }

    // Check activity tracking
    const inactivityPeriod = Date.now() - this.lastActivity;
    const maxInactivity = this.config.maxInactivity * 60 * 1000;
    if (inactivityPeriod > maxInactivity * 0.8) {
      issues.push('User inactive for extended period');
      recommendations.push('Consider showing inactivity warning');
    }

    // Check refresh attempts
    if (this.metrics.failedRefreshAttempts > 3) {
      issues.push('Multiple failed refresh attempts');
      recommendations.push('User may need to re-authenticate');
    }

    return {
      isHealthy: issues.length === 0,
      issues,
      recommendations,
    };
  }

  // Private methods

  private async restoreSession(): Promise<void> {
    try {
      this.log('Attempting to restore session from storage');

      // Try to restore from Supabase first
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        this.logError('Failed to get session from Supabase', error);
      }

      if (session) {
        await this.updateSession(session, 'session_created');
        this.log('Session restored from Supabase');
        return;
      }

      // Fall back to local storage if available
      if (this.storageAvailable) {
        const storedSession = await this.loadSessionFromStorage();
        if (storedSession && !this.isStoredSessionExpired(storedSession)) {
          // Validate stored session with server
          const isValid = await this.validateStoredSession(storedSession);
          if (isValid) {
            await this.updateSession(storedSession.session, 'session_created');
            this.log('Session restored from storage');
            return;
          }
        }
      }

      this.log('No valid session found to restore');
    } catch (error) {
      this.logError('Failed to restore session', error);
      await this.clearSessionStorage();
    }
  }

  private async updateSession(
    newSession: Session | null,
    eventType: SessionEventType
  ): Promise<void> {
    const previousSession = this.session;
    this.session = newSession;

    // Update session stats
    if (newSession) {
      if (!previousSession) {
        // New session created
        this.sessionStats.loginTime = new Date();
        this.sessionStats.sessionCount++;
        this.metrics.totalSessions++;
        this.metrics.lastSessionStart = new Date();
      }
      
      this.sessionStats.isAuthenticated = true;
      this.sessionStats.lastActivity = new Date();
      this.sessionStats.expiresAt = new Date(newSession.expires_at! * 1000);
      
      // Persist to storage
      if (this.storageAvailable) {
        await this.saveSessionToStorage(newSession);
      }
      
      // Set up auto-refresh
      if (this.config.autoRefresh) {
        this.scheduleSessionRefresh();
      }
    } else {
      // Session cleared/destroyed
      this.sessionStats.isAuthenticated = false;
      this.sessionStats.loginTime = null;
      this.sessionStats.expiresAt = null;
      this.clearTimers();
    }

    // Notify listeners
    this.notifyEventListeners(eventType, {
      session: newSession,
      previousSession,
      stats: this.sessionStats,
    });

    this.log(`Session updated: ${eventType}`, {
      hasSession: !!newSession,
      expiresAt: newSession?.expires_at,
    });
  }

  private setupAuthListener(): void {
    const handleAuthChange = async (event: AuthChangeEvent, session: Session | null) => {
      this.log(`Auth state changed: ${event}`);

      switch (event) {
        case 'SIGNED_IN':
          await this.updateSession(session, 'session_created');
          break;
          
        case 'TOKEN_REFRESHED':
          await this.updateSession(session, 'session_refreshed');
          break;
          
        case 'SIGNED_OUT':
          await this.updateSession(null, 'session_destroyed');
          break;
          
        case 'USER_UPDATED':
          if (session) {
            await this.updateSession(session, 'session_updated');
          }
          break;
      }
    };

    supabase.auth.onAuthStateChange(handleAuthChange);
    this.authEventHandlers.set('main', handleAuthChange);
  }

  private setupActivityTracking(): void {
    if (typeof window === 'undefined') return;

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    const handleActivity = () => {
      this.updateActivity();
    };

    events.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    // Set initial inactivity timer
    this.resetInactivityTimer();
  }

  private setupRealtimeSync(): void {
    if (!this.session?.user?.id) return;

    // Subscribe to user session updates
    realtimeService.subscribe(
      'user_sessions',
      (payload, eventType) => {
        this.handleRealtimeSessionUpdate(payload, eventType);
      },
      `user_id=eq.${this.session.user.id}`
    );
  }

  private handleRealtimeSessionUpdate(payload: any, eventType: string): void {
    this.log('Received real-time session update', { payload, eventType });

    // Handle session updates from other devices
    if (eventType === 'UPDATE' || eventType === 'INSERT') {
      const sessionData = payload.new;
      
      // Check if this is from another device
      if (sessionData.device_id !== this.getDeviceId()) {
        this.metrics.deviceSwitches++;
        this.notifyEventListeners('device_changed', sessionData);
      }
    }
  }

  private scheduleSessionRefresh(): void {
    if (!this.session?.expires_at) return;

    const expiresAt = this.session.expires_at * 1000;
    const refreshTime = expiresAt - (this.config.refreshThreshold * 60 * 1000);
    const delay = refreshTime - Date.now();

    if (delay > 0) {
      this.refreshTimer = setTimeout(async () => {
        try {
          await this.refreshSession();
        } catch (error) {
          this.logError('Auto-refresh failed', error);
          this.handleSessionError('auto_refresh_failed', error as AuthError);
        }
      }, delay);

      this.log(`Scheduled session refresh in ${Math.round(delay / 1000)}s`);
    } else {
      this.log('Session already expired or near expiry, refreshing now');
      this.refreshSession().catch(error => {
        this.logError('Immediate refresh failed', error);
      });
    }
  }

  private resetInactivityTimer(): void {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
    }

    const inactivityTimeout = this.config.maxInactivity * 60 * 1000;
    const warningTimeout = inactivityTimeout * 0.8; // Warn at 80% of timeout

    // Set warning timer
    setTimeout(() => {
      if (this.isAuthenticated()) {
        this.notifyEventListeners('inactivity_warning', {
          timeRemaining: inactivityTimeout * 0.2,
        });
      }
    }, warningTimeout);

    // Set logout timer
    this.inactivityTimer = setTimeout(async () => {
      if (this.isAuthenticated()) {
        this.log('Auto-logout due to inactivity');
        await this.signOut();
      }
    }, inactivityTimeout);
  }

  private async saveSessionToStorage(session: Session): Promise<void> {
    if (!this.storageAvailable) return;

    try {
      const sessionData: SessionStorage = {
        session,
        user: session.user,
        lastActivity: this.lastActivity,
        loginTime: this.sessionStats.loginTime?.getTime() || Date.now(),
        expiresAt: session.expires_at! * 1000,
        refreshAttempts: 0,
        deviceInfo: this.deviceInfo,
        persistenceEnabled: true,
      };

      const dataToStore = this.config.encryptStorage
        ? await this.encryptData(JSON.stringify(sessionData))
        : JSON.stringify(sessionData);

      localStorage.setItem(this.config.storageKey, dataToStore);
    } catch (error) {
      this.logError('Failed to save session to storage', error);
    }
  }

  private async loadSessionFromStorage(): Promise<SessionStorage | null> {
    if (!this.storageAvailable) return null;

    try {
      const storedData = localStorage.getItem(this.config.storageKey);
      if (!storedData) return null;

      const decryptedData = this.config.encryptStorage
        ? await this.decryptData(storedData)
        : storedData;

      return JSON.parse(decryptedData);
    } catch (error) {
      this.logError('Failed to load session from storage', error);
      return null;
    }
  }

  private async clearSessionStorage(): Promise<void> {
    if (!this.storageAvailable) return;

    try {
      localStorage.removeItem(this.config.storageKey);
      this.log('Session storage cleared');
    } catch (error) {
      this.logError('Failed to clear session storage', error);
    }
  }

  private async validateStoredSession(storedData: SessionStorage): Promise<boolean> {
    try {
      // Basic validation
      if (!storedData.session || !storedData.session.access_token) {
        return false;
      }

      // Check expiry
      if (Date.now() >= storedData.expiresAt) {
        return false;
      }

      // Validate with server (simplified)
      const { data, error } = await supabase.auth.getUser(storedData.session.access_token);
      return !error && !!data.user;
    } catch (error) {
      this.logError('Session validation failed', error);
      return false;
    }
  }

  private isSessionExpired(): boolean {
    if (!this.session?.expires_at) return true;
    return Date.now() >= (this.session.expires_at * 1000);
  }

  private isSessionNearExpiry(): boolean {
    if (!this.session?.expires_at) return false;
    const expiresAt = this.session.expires_at * 1000;
    const refreshThreshold = this.config.refreshThreshold * 60 * 1000;
    return Date.now() >= (expiresAt - refreshThreshold);
  }

  private isStoredSessionExpired(storedData: SessionStorage): boolean {
    return Date.now() >= storedData.expiresAt;
  }

  private getCurrentSessionDuration(): number {
    if (!this.sessionStats.loginTime) return 0;
    return Date.now() - this.sessionStats.loginTime.getTime();
  }

  private calculateAverageSessionDuration(): number {
    // Simplified calculation - would use more sophisticated tracking in production
    return this.getCurrentSessionDuration();
  }

  private handleSessionError(type: string, error: AuthError): void {
    this.logError(`Session error: ${type}`, error);
    
    // Handle different error types
    switch (error.status) {
      case 401:
        // Unauthorized - session invalid
        this.updateSession(null, 'session_expired');
        break;
      case 403:
        // Forbidden - user access revoked
        this.signOut();
        break;
      default:
        // Other errors - log but don't automatically sign out
        break;
    }
  }

  private clearTimers(): void {
    if (this.activityTimer) {
      clearTimeout(this.activityTimer);
      this.activityTimer = undefined;
    }
    
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = undefined;
    }
    
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
      this.inactivityTimer = undefined;
    }
  }

  private async initializeEncryption(): Promise<void> {
    if (typeof window === 'undefined' || !window.crypto?.subtle) {
      this.log('Crypto API not available, disabling encryption');
      this.config.encryptStorage = false;
      return;
    }

    try {
      this.encryptionKey = await window.crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );
      this.log('Encryption initialized');
    } catch (error) {
      this.logError('Failed to initialize encryption', error);
      this.config.encryptStorage = false;
    }
  }

  private async encryptData(data: string): Promise<string> {
    if (!this.encryptionKey) throw new Error('Encryption key not available');

    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    
    const encrypted = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      this.encryptionKey,
      dataBuffer
    );

    return JSON.stringify({
      encrypted: Array.from(new Uint8Array(encrypted)),
      iv: Array.from(iv),
    });
  }

  private async decryptData(encryptedData: string): Promise<string> {
    if (!this.encryptionKey) throw new Error('Encryption key not available');

    const { encrypted, iv } = JSON.parse(encryptedData);
    const encryptedBuffer = new Uint8Array(encrypted);
    const ivBuffer = new Uint8Array(iv);

    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBuffer },
      this.encryptionKey,
      encryptedBuffer
    );

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  }

  private initializeStorage(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        // Test storage availability
        const testKey = '__test__';
        window.localStorage.setItem(testKey, 'test');
        window.localStorage.removeItem(testKey);
        this.storageAvailable = true;
        this.log('Storage available');
      }
    } catch (error) {
      this.logError('Storage not available', error);
      this.storageAvailable = false;
    }
  }

  private collectDeviceInfo(): DeviceInfo {
    if (typeof window === 'undefined') {
      return {
        userAgent: 'Server',
        platform: 'Server',
        language: 'en',
        screenResolution: 'unknown',
        timezone: 'UTC',
        cookiesEnabled: false,
      };
    }

    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      cookiesEnabled: navigator.cookieEnabled,
    };
  }

  private getDeviceId(): string {
    // Generate a simple device identifier
    const { userAgent, platform, screenResolution } = this.deviceInfo;
    return btoa(`${userAgent}-${platform}-${screenResolution}`).slice(0, 16);
  }

  private notifyEventListeners(event: SessionEventType, data?: any): void {
    this.eventListeners.forEach(listener => {
      try {
        const result = listener(event, data);
        if (result instanceof Promise) {
          result.catch(error => {
            this.logError(`Session event listener error for ${event}:`, error);
          });
        }
      } catch (error) {
        this.logError(`Session event listener error for ${event}:`, error);
      }
    });
  }

  private initializeSessionStats(): SessionStats {
    return {
      isAuthenticated: false,
      isLoading: true,
      sessionCount: 0,
      lastActivity: new Date(),
      loginTime: null,
      expiresAt: null,
      currentSessionDuration: 0,
    };
  }

  private initializeMetrics(): SessionMetrics {
    return {
      totalSessions: 0,
      averageSessionDuration: 0,
      failedRefreshAttempts: 0,
      deviceSwitches: 0,
      activityEvents: 0,
      lastSessionStart: null,
      longestSession: 0,
    };
  }

  private log(message: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[SessionManager] ${message}`, data);
    }
  }

  private logError(message: string, error?: any): void {
    console.error(`[SessionManager] ${message}`, error);
  }
}

// Export singleton instance
export const sessionManager = new SessionManager();

// Export types for external use
export type {
  SessionConfig,
  SessionEventType,
  SessionEventListener,
  SessionMetrics,
  SessionStorage,
  DeviceInfo,
};