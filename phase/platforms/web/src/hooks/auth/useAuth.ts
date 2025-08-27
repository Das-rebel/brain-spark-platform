/**
 * Enhanced Auth Hook with Session Management
 * Provides comprehensive authentication state and actions
 */

import { useState, useEffect, useCallback } from 'react';
import { sessionManager, type AuthEventType } from '../../services/auth/session-manager';
import type { Session, AuthError } from '@supabase/supabase-js';
import type { AuthUser } from '../../services/auth';
import { AuthService } from '../../services/auth';
import { 
  checkAndEnforceRateLimit, 
  recordAuthAttempt, 
  isOAuthProviderEnabled,
  type OAuthProvider 
} from '../../utils/auth-config';

// Auth state interface
export interface UseAuthState {
  user: AuthUser | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: AuthError | null;
  sessionStats: {
    isAuthenticated: boolean;
    sessionAge: number;
    lastRefresh: number;
    refreshAttempts: number;
    hasError: boolean;
    error?: string;
  };
}

// Auth actions interface
export interface UseAuthActions {
  signIn: (provider: 'github' | 'google' | 'demo') => Promise<{ user: AuthUser | null; error: AuthError | null }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<Session | null>;
  clearError: () => void;
}

// Combined return type
export interface UseAuthReturn extends UseAuthState, UseAuthActions {}

// Main auth hook
export const useAuth = (): UseAuthReturn => {
  // State
  const [state, setState] = useState<UseAuthState>(() => {
    const sessionState = sessionManager.getSessionState();
    const sessionStats = sessionManager.getSessionStats();
    
    return {
      user: null,
      session: sessionState.session,
      isAuthenticated: sessionManager.isAuthenticated(),
      isLoading: sessionState.isLoading,
      error: sessionState.error,
      sessionStats,
    };
  });

  // Update user from session
  const updateUserFromSession = useCallback(async (session: Session | null) => {
    if (!session) {
      setState(prev => ({ ...prev, user: null }));
      return;
    }

    try {
      const user = await AuthService.getCurrentUser();
      setState(prev => ({ ...prev, user }));
    } catch (error) {
      console.error('Failed to get current user:', error);
      setState(prev => ({ ...prev, user: null }));
    }
  }, []);

  // Handle auth events
  const handleAuthEvent = useCallback(async (
    event: AuthEventType, 
    session: Session | null, 
    error?: AuthError
  ) => {
    const sessionStats = sessionManager.getSessionStats();
    
    setState(prev => ({
      ...prev,
      session,
      isAuthenticated: sessionManager.isAuthenticated(),
      isLoading: false,
      error: error || null,
      sessionStats,
    }));

    // Update user based on session
    await updateUserFromSession(session);

    // Log auth events for debugging
    if (process.env.NODE_ENV === 'development') {
      console.log('Auth event:', event, { session: !!session, error: error?.message });
    }
  }, [updateUserFromSession]);

  // Set up auth event listener
  useEffect(() => {
    const unsubscribe = sessionManager.addEventListener(handleAuthEvent);
    
    // Initial state sync
    const initialSession = sessionManager.getSession();
    updateUserFromSession(initialSession);
    
    return unsubscribe;
  }, [handleAuthEvent, updateUserFromSession]);

  // Sign in action with rate limiting
  const signIn = useCallback(async (provider: 'github' | 'google' | 'demo') => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      // Rate limiting check
      const identifier = `auth.${provider}.${window.location.hostname}`;
      checkAndEnforceRateLimit(identifier);
      
      // Validate provider
      if (provider !== 'demo' && !isOAuthProviderEnabled(provider as OAuthProvider)) {
        throw new Error(`${provider} authentication is not enabled`);
      }
      
      // Attempt sign in
      const result = await AuthService.signInWithProvider(provider);
      
      // Record attempt result
      recordAuthAttempt(identifier, !result.error);
      
      if (result.error) {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: result.error 
        }));
      }
      
      return result;
      
    } catch (error) {
      const authError = error as AuthError;
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: authError 
      }));
      
      // Record failed attempt
      const identifier = `auth.${provider}.${window.location.hostname}`;
      recordAuthAttempt(identifier, false);
      
      return { user: null, error: authError };
    }
  }, []);

  // Sign out action
  const signOut = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      await sessionManager.signOut();
      setState(prev => ({ 
        ...prev, 
        user: null,
        session: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        sessionStats: sessionManager.getSessionStats(),
      }));
    } catch (error) {
      const authError = error as AuthError;
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: authError 
      }));
      throw error;
    }
  }, []);

  // Manual session refresh
  const refreshSession = useCallback(async () => {
    try {
      const newSession = await sessionManager.refreshSession();
      setState(prev => ({ 
        ...prev, 
        session: newSession,
        sessionStats: sessionManager.getSessionStats(),
      }));
      return newSession;
    } catch (error) {
      console.error('Failed to refresh session:', error);
      setState(prev => ({ 
        ...prev, 
        error: error as AuthError,
        sessionStats: sessionManager.getSessionStats(),
      }));
      return null;
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    // State
    user: state.user,
    session: state.session,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    sessionStats: state.sessionStats,
    
    // Actions
    signIn,
    signOut,
    refreshSession,
    clearError,
  };
};

// Additional auth hooks

// Hook for checking authentication status only
export const useAuthStatus = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(sessionManager.isAuthenticated());
  const [isLoading, setIsLoading] = useState(sessionManager.isLoading());

  useEffect(() => {
    const unsubscribe = sessionManager.addEventListener((event, session) => {
      setIsAuthenticated(sessionManager.isAuthenticated());
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  return { isAuthenticated, isLoading };
};

// Hook for getting current user only
export const useCurrentUser = () => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await AuthService.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error('Failed to load current user:', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    const unsubscribe = sessionManager.addEventListener(async (event, session) => {
      if (session) {
        await loadUser();
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    // Initial load
    loadUser();

    return unsubscribe;
  }, []);

  return { user, isLoading };
};

// Hook for session statistics (debugging)
export const useSessionStats = () => {
  const [stats, setStats] = useState(sessionManager.getSessionStats());

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(sessionManager.getSessionStats());
    }, 1000); // Update every second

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