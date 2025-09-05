/**
 * Enhanced Session Management for Supabase Auth
 * Handles session lifecycle, automatic refresh, and event management
 */
import { supabase, isDemoMode, refreshSession, authConfig } from '../../lib/supabase';
// Session manager class
export class SessionManager {
    static instance;
    sessionState = {
        session: null,
        isLoading: true,
        error: null,
        lastRefresh: 0,
        refreshAttempts: 0,
    };
    eventCallbacks = new Set();
    refreshTimer = null;
    healthCheckTimer = null;
    unsubscribeAuth = null;
    // Singleton pattern
    static getInstance() {
        if (!SessionManager.instance) {
            SessionManager.instance = new SessionManager();
        }
        return SessionManager.instance;
    }
    constructor() {
        this.initialize();
    }
    // Initialize session management
    async initialize() {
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
            }
            else if (error) {
                this.emitEvent('AUTH_ERROR', null, error);
            }
            // Set up auth state listener
            this.setupAuthListener();
            // Start health check
            this.startHealthCheck();
        }
        catch (error) {
            this.sessionState = {
                session: null,
                isLoading: false,
                error: error,
                lastRefresh: Date.now(),
                refreshAttempts: 0,
            };
            this.emitEvent('AUTH_ERROR', null, error);
        }
    }
    // Set up auth state change listener
    setupAuthListener() {
        if (this.unsubscribeAuth) {
            this.unsubscribeAuth();
        }
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            this.handleAuthStateChange(event, session);
        });
        this.unsubscribeAuth = () => subscription.unsubscribe();
    }
    // Handle auth state changes
    async handleAuthStateChange(event, session) {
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
    startRefreshTimer() {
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
    stopRefreshTimer() {
        if (this.refreshTimer) {
            clearTimeout(this.refreshTimer);
            this.refreshTimer = null;
        }
    }
    // Internal session refresh with retry logic
    async refreshSessionInternal() {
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
            }
            else {
                throw new Error('Failed to refresh session');
            }
        }
        catch (error) {
            console.error('Session refresh failed:', error);
            this.sessionState = {
                ...this.sessionState,
                error: error,
                lastRefresh: Date.now(),
            };
            // Retry logic with exponential backoff
            if (this.sessionState.refreshAttempts < 3) {
                const delay = Math.pow(2, this.sessionState.refreshAttempts) * 30000; // 30s, 60s, 120s
                this.refreshTimer = setTimeout(() => {
                    this.refreshSessionInternal();
                }, delay);
            }
            else {
                // Max retries reached, session expired
                this.sessionState.session = null;
                this.emitEvent('SESSION_EXPIRED', null);
                await this.signOut();
            }
        }
    }
    // Start health check timer
    startHealthCheck() {
        this.stopHealthCheck();
        // Health check every 10 minutes
        this.healthCheckTimer = setInterval(() => {
            this.performHealthCheck();
        }, 10 * 60 * 1000);
    }
    // Stop health check timer
    stopHealthCheck() {
        if (this.healthCheckTimer) {
            clearInterval(this.healthCheckTimer);
            this.healthCheckTimer = null;
        }
    }
    // Perform session health check
    async performHealthCheck() {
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
        }
        catch (error) {
            console.error('Health check error:', error);
        }
    }
    // Emit auth event to all listeners
    emitEvent(event, session, error) {
        this.eventCallbacks.forEach(callback => {
            try {
                callback(event, session, error);
            }
            catch (error) {
                console.error('Auth event callback error:', error);
            }
        });
    }
    // Public API methods
    // Get current session state
    getSessionState() {
        return { ...this.sessionState };
    }
    // Get current session
    getSession() {
        return this.sessionState.session;
    }
    // Check if user is authenticated
    isAuthenticated() {
        return !!this.sessionState.session && !this.sessionState.error;
    }
    // Check if session is loading
    isLoading() {
        return this.sessionState.isLoading;
    }
    // Get current user
    getUser() {
        return this.sessionState.session?.user || null;
    }
    // Manual session refresh
    async refreshSession() {
        if (isDemoMode) {
            return null;
        }
        await this.refreshSessionInternal();
        return this.sessionState.session;
    }
    // Sign out
    async signOut() {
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
        }
        catch (error) {
            console.error('Sign out error:', error);
            this.emitEvent('AUTH_ERROR', null, error);
            throw error;
        }
    }
    // Add event listener
    addEventListener(callback) {
        this.eventCallbacks.add(callback);
        // Return unsubscribe function
        return () => {
            this.eventCallbacks.delete(callback);
        };
    }
    // Remove event listener
    removeEventListener(callback) {
        this.eventCallbacks.delete(callback);
    }
    // Clear all event listeners
    clearEventListeners() {
        this.eventCallbacks.clear();
    }
    // Session statistics for debugging
    getSessionStats() {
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
    destroy() {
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
