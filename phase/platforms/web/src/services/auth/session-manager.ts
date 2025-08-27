/**
 * Enhanced Session Management for Supabase Auth
 * Handles session lifecycle, automatic refresh, and event management
 */

import { supabase, isDemoMode, refreshSession, authConfig } from '../../lib/supabase';
import type { Session, AuthError, AuthChangeEvent } from '@supabase/supabase-js';

// Session state interface
export interface SessionState {
  session: Session | null;
  isLoading: boolean;
  error: AuthError | null;
  lastRefresh: number;
  refreshAttempts: number;
}

// Auth event types
export type AuthEventType = 
  | 'SIGNED_IN'
  | 'SIGNED_OUT'
  | 'TOKEN_REFRESHED'
  | 'USER_UPDATED'
  | 'PASSWORD_RECOVERY'
  | 'SESSION_EXPIRED'
  | 'AUTH_ERROR';

// Auth event callback
export type AuthEventCallback = (event: AuthEventType, session: Session | null, error?: AuthError) => void;

// Session manager class
export class SessionManager {
  private static instance: SessionManager;
  private sessionState: SessionState = {
    session: null,
    isLoading: true,
    error: null,
    lastRefresh: 0,
    refreshAttempts: 0,
  };
  
  private eventCallbacks: Set<AuthEventCallback> = new Set();
  private refreshTimer: NodeJS.Timeout | null = null;
  private healthCheckTimer: NodeJS.Timeout | null = null;
  private unsubscribeAuth: (() => void) | null = null;
  
  // Singleton pattern
  public static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }
  
  private constructor() {
    this.initialize();
  }
  
  // Initialize session management
  private async initialize(): Promise<void> {
    if (isDemoMode) {
      this.sessionState = {
        session: null,
        isLoading: false,
        error: null,
        lastRefresh: Date.now(),
        refreshAttempts: 0,
      };
      this.emitEvent('SIGNED_IN', null);
      return;
    }
    
    try {
      // Get initial session
      const { data: { session }, error } = await supabase.auth.getSession();
      
      this.sessionState = {
        session,
        isLoading: false,
        error,
        lastRefresh: Date.now(),
        refreshAttempts: 0,
      };
      
      if (session) {
        this.emitEvent('SIGNED_IN', session);
        this.startRefreshTimer();
      } else if (error) {
        this.emitEvent('AUTH_ERROR', null, error);
      }
      
      // Set up auth state listener
      this.setupAuthListener();
      
      // Start health check
      this.startHealthCheck();
      
    } catch (error) {
      this.sessionState = {
        session: null,
        isLoading: false,
        error: error as AuthError,
        lastRefresh: Date.now(),
        refreshAttempts: 0,
      };
      this.emitEvent('AUTH_ERROR', null, error as AuthError);
    }
  }
  
  // Set up auth state change listener
  private setupAuthListener(): void {
    if (this.unsubscribeAuth) {
      this.unsubscribeAuth();
    }
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event: AuthChangeEvent, session: Session | null) => {
        this.handleAuthStateChange(event, session);
      }
    );
    
    this.unsubscribeAuth = () => subscription.unsubscribe();
  }
  
  // Handle auth state changes
  private async handleAuthStateChange(event: AuthChangeEvent, session: Session | null): Promise<void> {
    const previousSession = this.sessionState.session;
    
    this.sessionState = {
      ...this.sessionState,
      session,
      error: null,
      lastRefresh: Date.now(),
      refreshAttempts: 0,
    };
    
    switch (event) {
      case 'SIGNED_IN':
        this.emitEvent('SIGNED_IN', session);
        this.startRefreshTimer();
        break;
        
      case 'SIGNED_OUT':
        this.emitEvent('SIGNED_OUT', null);
        this.stopRefreshTimer();
        break;
        
      case 'TOKEN_REFRESHED':
        this.emitEvent('TOKEN_REFRESHED', session);
        break;
        
      case 'USER_UPDATED':
        this.emitEvent('USER_UPDATED', session);
        break;
        
      case 'PASSWORD_RECOVERY':
        this.emitEvent('PASSWORD_RECOVERY', session);
        break;
        
      default:
        // Handle unknown events
        console.log('Unknown auth event:', event);
    }
  }
  
  // Start automatic token refresh
  private startRefreshTimer(): void {
    this.stopRefreshTimer();
    
    if (!this.sessionState.session || isDemoMode) {
      return;
    }
    
    const session = this.sessionState.session;
    const expiresAt = session.expires_at ? session.expires_at * 1000 : Date.now() + authConfig.sessionTimeout;
    const refreshAt = expiresAt - (5 * 60 * 1000); // Refresh 5 minutes before expiry
    const delay = Math.max(refreshAt - Date.now(), 60000); // At least 1 minute delay
    
    this.refreshTimer = setTimeout(async () => {
      await this.refreshSessionInternal();
    }, delay);
  }
  
  // Stop refresh timer
  private stopRefreshTimer(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }
  
  // Internal session refresh with retry logic
  private async refreshSessionInternal(): Promise<void> {
    if (isDemoMode || !this.sessionState.session) {
      return;
    }
    
    try {
      this.sessionState.refreshAttempts++;
      
      const newSession = await refreshSession();
      
      if (newSession) {
        this.sessionState = {
          ...this.sessionState,
          session: newSession,
          lastRefresh: Date.now(),
          refreshAttempts: 0,
          error: null,
        };
        
        this.emitEvent('TOKEN_REFRESHED', newSession);
        this.startRefreshTimer(); // Schedule next refresh
      } else {
        throw new Error('Failed to refresh session');
      }
      
    } catch (error) {
      console.error('Session refresh failed:', error);
      
      this.sessionState = {
        ...this.sessionState,
        error: error as AuthError,
        lastRefresh: Date.now(),
      };
      
      // Retry logic with exponential backoff
      if (this.sessionState.refreshAttempts < 3) {
        const delay = Math.pow(2, this.sessionState.refreshAttempts) * 30000; // 30s, 60s, 120s
        this.refreshTimer = setTimeout(() => {
          this.refreshSessionInternal();
        }, delay);
      } else {
        // Max retries reached, session expired
        this.sessionState.session = null;
        this.emitEvent('SESSION_EXPIRED', null);
        await this.signOut();
      }
    }
  }
  
  // Start health check timer
  private startHealthCheck(): void {
    this.stopHealthCheck();
    
    // Health check every 10 minutes
    this.healthCheckTimer = setInterval(() => {
      this.performHealthCheck();
    }, 10 * 60 * 1000);
  }
  
  // Stop health check timer
  private stopHealthCheck(): void {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
      this.healthCheckTimer = null;
    }
  }
  
  // Perform session health check
  private async performHealthCheck(): Promise<void> {
    if (isDemoMode || !this.sessionState.session) {
      return;
    }
    
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error || !user) {
        console.warn('Health check failed: Invalid session');
        this.sessionState.session = null;
        this.emitEvent('SESSION_EXPIRED', null);
        await this.signOut();
      }
    } catch (error) {
      console.error('Health check error:', error);
    }
  }
  
  // Emit auth event to all listeners
  private emitEvent(event: AuthEventType, session: Session | null, error?: AuthError): void {
    this.eventCallbacks.forEach(callback => {
      try {
        callback(event, session, error);
      } catch (error) {
        console.error('Auth event callback error:', error);
      }
    });
  }
  
  // Public API methods
  
  // Get current session state
  public getSessionState(): SessionState {
    return { ...this.sessionState };
  }
  
  // Get current session
  public getSession(): Session | null {
    return this.sessionState.session;
  }
  
  // Check if user is authenticated
  public isAuthenticated(): boolean {
    return !!this.sessionState.session && !this.sessionState.error;
  }
  
  // Check if session is loading
  public isLoading(): boolean {
    return this.sessionState.isLoading;
  }
  
  // Get current user
  public getUser() {
    return this.sessionState.session?.user || null;
  }
  
  // Manual session refresh
  public async refreshSession(): Promise<Session | null> {
    if (isDemoMode) {
      return null;
    }
    
    await this.refreshSessionInternal();
    return this.sessionState.session;
  }
  
  // Sign out
  public async signOut(): Promise<void> {
    try {
      if (!isDemoMode) {
        await supabase.auth.signOut();
      }
      
      this.sessionState = {
        session: null,
        isLoading: false,
        error: null,
        lastRefresh: Date.now(),
        refreshAttempts: 0,
      };
      
      this.stopRefreshTimer();
      this.emitEvent('SIGNED_OUT', null);
      
    } catch (error) {
      console.error('Sign out error:', error);
      this.emitEvent('AUTH_ERROR', null, error as AuthError);
      throw error;
    }
  }
  
  // Add event listener
  public addEventListener(callback: AuthEventCallback): () => void {
    this.eventCallbacks.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.eventCallbacks.delete(callback);
    };
  }
  
  // Remove event listener
  public removeEventListener(callback: AuthEventCallback): void {
    this.eventCallbacks.delete(callback);
  }
  
  // Clear all event listeners
  public clearEventListeners(): void {
    this.eventCallbacks.clear();
  }
  
  // Session statistics for debugging
  public getSessionStats() {
    return {
      isAuthenticated: this.isAuthenticated(),
      sessionAge: this.sessionState.session ? 
        Date.now() - (this.sessionState.session.expires_at ? this.sessionState.session.expires_at * 1000 - authConfig.sessionTimeout : 0) : 0,
      lastRefresh: this.sessionState.lastRefresh,
      refreshAttempts: this.sessionState.refreshAttempts,
      hasError: !!this.sessionState.error,
      error: this.sessionState.error?.message,
    };
  }
  
  // Cleanup method
  public destroy(): void {
    this.stopRefreshTimer();
    this.stopHealthCheck();
    
    if (this.unsubscribeAuth) {
      this.unsubscribeAuth();
      this.unsubscribeAuth = null;
    }
    
    this.clearEventListeners();
  }
}

// Export singleton instance
export const sessionManager = SessionManager.getInstance();