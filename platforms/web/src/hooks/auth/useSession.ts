/**
 * Session Management Hook
 * Provides comprehensive session state management and token handling
 */

import { useState, useEffect, useCallback } from 'react';
import { sessionManager, type AuthEventCallback, type SessionState } from '../../services/auth/session-manager';
import type { Session, AuthError } from '@supabase/supabase-js';
import type { SessionStats } from '../../types';

// Session hook state interface
export interface UseSessionState {
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: AuthError | null;
  sessionStats: SessionStats;
  isExpired: boolean;
  isRefreshing: boolean;
  timeUntilExpiry: number | null;
}

// Session hook actions interface  
export interface UseSessionActions {
  refreshSession: () => Promise<Session | null>;
  clearError: () => void;
  checkValidity: () => boolean;
  getTimeUntilExpiry: () => number | null;
  forceSignOut: () => Promise<void>;
}

// Combined return type
export interface UseSessionReturn extends UseSessionState, UseSessionActions {}

// Session validity check utility
const isSessionExpired = (session: Session | null): boolean => {
  if (!session || !session.expires_at) {
    return true;
  }
  
  const now = Math.floor(Date.now() / 1000);
  return session.expires_at <= now;
};

// Calculate time until expiry in seconds
const getTimeUntilExpiry = (session: Session | null): number | null => {
  if (!session || !session.expires_at) {
    return null;
  }
  
  const now = Math.floor(Date.now() / 1000);
  const timeLeft = session.expires_at - now;
  return Math.max(0, timeLeft);
};

// Main session hook
export const useSession = (): UseSessionReturn => {
  const [state, setState] = useState<UseSessionState>(() => {
    const sessionState = sessionManager.getSessionState();
    const session = sessionState.session;
    
    return {
      session,
      isAuthenticated: sessionManager.isAuthenticated(),
      isLoading: sessionState.isLoading,
      error: sessionState.error,
      sessionStats: sessionManager.getSessionStats(),
      isExpired: isSessionExpired(session),
      isRefreshing: false,
      timeUntilExpiry: getTimeUntilExpiry(session),
    };
  });

  // Handle auth events from session manager
  const handleAuthEvent: AuthEventCallback = useCallback((event, session, error) => {
    setState(prev => {
      const newStats = sessionManager.getSessionStats();
      
      return {
        ...prev,
        session,
        isAuthenticated: sessionManager.isAuthenticated(),
        isLoading: false,
        error: error || null,
        sessionStats: newStats,
        isExpired: isSessionExpired(session),
        isRefreshing: event === 'TOKEN_REFRESHED' ? false : prev.isRefreshing,
        timeUntilExpiry: getTimeUntilExpiry(session),
      };
    });

    // Log session events in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[useSession] Session event: ${event}`, {
        hasSession: !!session,
        hasError: !!error,
        isExpired: isSessionExpired(session),
        timeUntilExpiry: getTimeUntilExpiry(session),
      });
    }
  }, []);

  // Set up session manager listener
  useEffect(() => {
    const unsubscribe = sessionManager.addEventListener(handleAuthEvent);
    
    // Initial state sync
    const initialSessionState = sessionManager.getSessionState();
    const session = initialSessionState.session;
    
    setState(prev => ({
      ...prev,
      session,
      isAuthenticated: sessionManager.isAuthenticated(),
      isLoading: initialSessionState.isLoading,
      error: initialSessionState.error,
      sessionStats: sessionManager.getSessionStats(),
      isExpired: isSessionExpired(session),
      timeUntilExpiry: getTimeUntilExpiry(session),
    }));

    return unsubscribe;
  }, [handleAuthEvent]);

  // Update time until expiry every minute
  useEffect(() => {
    if (!state.session) {
      return;
    }

    const interval = setInterval(() => {
      setState(prev => ({
        ...prev,
        timeUntilExpiry: getTimeUntilExpiry(prev.session),
        isExpired: isSessionExpired(prev.session),
      }));
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [state.session]);

  // Manual session refresh
  const refreshSession = useCallback(async () => {
    setState(prev => ({ ...prev, isRefreshing: true, error: null }));
    
    try {
      const newSession = await sessionManager.refreshSession();
      
      setState(prev => ({
        ...prev,
        session: newSession,
        isRefreshing: false,
        sessionStats: sessionManager.getSessionStats(),
        isExpired: isSessionExpired(newSession),
        timeUntilExpiry: getTimeUntilExpiry(newSession),
      }));
      
      return newSession;
    } catch (error) {
      console.error('Failed to refresh session:', error);
      setState(prev => ({
        ...prev,
        error: error as AuthError,
        isRefreshing: false,
        sessionStats: sessionManager.getSessionStats(),
      }));
      return null;
    }
  }, []);

  // Clear error state
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Check session validity
  const checkValidity = useCallback(() => {
    if (!state.session) {
      return false;
    }
    
    return !isSessionExpired(state.session);
  }, [state.session]);

  // Get time until expiry (helper method)
  const getTimeUntilExpiryHelper = useCallback(() => {
    return getTimeUntilExpiry(state.session);
  }, [state.session]);

  // Force sign out (emergency)
  const forceSignOut = useCallback(async () => {
    try {
      await sessionManager.signOut();
    } catch (error) {
      console.error('Failed to force sign out:', error);
      throw error;
    }
  }, []);

  return {
    // State
    session: state.session,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    sessionStats: state.sessionStats,
    isExpired: state.isExpired,
    isRefreshing: state.isRefreshing,
    timeUntilExpiry: state.timeUntilExpiry,
    
    // Actions
    refreshSession,
    clearError,
    checkValidity,
    getTimeUntilExpiry: getTimeUntilExpiryHelper,
    forceSignOut,
  };
};

// Lightweight session status hook (for components that only need basic session info)
export const useSessionStatus = () => {
  const [sessionStatus, setSessionStatus] = useState(() => ({
    isAuthenticated: sessionManager.isAuthenticated(),
    isLoading: sessionManager.isLoading(),
    hasSession: !!sessionManager.getSession(),
  }));

  useEffect(() => {
    const unsubscribe = sessionManager.addEventListener((event, session) => {
      setSessionStatus({
        isAuthenticated: sessionManager.isAuthenticated(),
        isLoading: false,
        hasSession: !!session,
      });
    });

    return unsubscribe;
  }, []);

  return sessionStatus;
};

// Session expiry warning hook (for showing warnings before expiry)
export const useSessionExpiry = (warningThresholdMinutes: number = 10) => {
  const [expiryState, setExpiryState] = useState({
    timeUntilExpiry: null as number | null,
    isExpiringSoon: false,
    isExpired: false,
    showWarning: false,
  });

  useEffect(() => {
    const checkExpiry = () => {
      const session = sessionManager.getSession();
      const timeLeft = getTimeUntilExpiry(session);
      const thresholdSeconds = warningThresholdMinutes * 60;
      
      setExpiryState({
        timeUntilExpiry: timeLeft,
        isExpiringSoon: timeLeft !== null && timeLeft <= thresholdSeconds && timeLeft > 0,
        isExpired: timeLeft !== null && timeLeft <= 0,
        showWarning: timeLeft !== null && timeLeft <= thresholdSeconds,
      });
    };

    // Check immediately
    checkExpiry();

    // Set up intervals for checking
    const interval = setInterval(checkExpiry, 30000); // Check every 30 seconds

    // Listen to session changes
    const unsubscribe = sessionManager.addEventListener(() => {
      checkExpiry();
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [warningThresholdMinutes]);

  return expiryState;
};

// Session statistics hook (for debugging/monitoring)
export const useSessionStats = () => {
  const [stats, setStats] = useState(sessionManager.getSessionStats());

  useEffect(() => {
    // Update stats every second
    const interval = setInterval(() => {
      setStats(sessionManager.getSessionStats());
    }, 1000);

    // Also update on auth events
    const unsubscribe = sessionManager.addEventListener(() => {
      setStats(sessionManager.getSessionStats());
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, []);

  return stats;
};

// Token management hook (for accessing raw token data)
export const useSessionToken = () => {
  const [tokenState, setTokenState] = useState(() => {
    const session = sessionManager.getSession();
    return {
      accessToken: session?.access_token || null,
      refreshToken: session?.refresh_token || null,
      tokenType: session?.token_type || null,
      expiresAt: session?.expires_at || null,
      expiresIn: session?.expires_in || null,
    };
  });

  useEffect(() => {
    const unsubscribe = sessionManager.addEventListener((event, session) => {
      setTokenState({
        accessToken: session?.access_token || null,
        refreshToken: session?.refresh_token || null,
        tokenType: session?.token_type || null,
        expiresAt: session?.expires_at || null,
        expiresIn: session?.expires_in || null,
      });
    });

    return unsubscribe;
  }, []);

  return tokenState;
};