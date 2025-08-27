import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { AuthState, SessionStats, AuthEventType } from '../types';
import type { Session, AuthError } from '@supabase/supabase-js';
import { AuthService, type AuthUser } from '../services/auth';
import { sessionManager } from '../services/session';
import { realtimeService } from '../services/realtime';
import { notificationService } from '../services/notifications';
import { 
  checkAndEnforceRateLimit, 
  recordAuthAttempt, 
  isOAuthProviderEnabled,
  validateAuthEnvironment,
  type OAuthProvider 
} from '../utils/auth-config';

// Enhanced AuthContext interface with comprehensive state management
interface AuthContextType extends AuthState {
  // User and session state
  user: AuthUser | null;
  session: Session | null;
  sessionStats: SessionStats;
  
  // Auth methods
  signIn: (provider: 'github' | 'google' | 'demo') => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<Session | null>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  signInWithOAuth: (provider: 'github' | 'google') => Promise<void>;
  
  // Error handling
  error: AuthError | null;
  clearError: () => void;
  
  // Configuration and validation
  authConfig: {
    isConfigured: boolean;
    enabledMethods: string[];
    demoMode: boolean;
    validationErrors: string[];
    validationWarnings: string[];
  };
  
  // Utilities
  checkAuthReady: () => Promise<boolean>;
  validateEnvironment: () => ReturnType<typeof validateAuthEnvironment>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Core auth state
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<AuthError | null>(null);
  const [sessionStats, setSessionStats] = useState<SessionStats>(() => 
    sessionManager.getSessionStats()
  );

  // Auth configuration state
  const [authConfig, setAuthConfig] = useState(() => {
    const validation = validateAuthEnvironment();
    return {
      isConfigured: validation.isValid,
      enabledMethods: [],
      demoMode: false,
      validationErrors: validation.errors,
      validationWarnings: validation.warnings || [],
    };
  });

  // Update user from current session
  const updateUserFromSession = useCallback(async (currentSession: Session | null) => {
    if (!currentSession) {
      setUser(null);
      return;
    }

    try {
      const currentUser = await AuthService.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to get current user:', error);
      setUser(null);
      setError(error as AuthError);
    }
  }, []);

  // Handle auth events from session manager
  const handleAuthEvent = useCallback(async (
    event: AuthEventType,
    newSession: Session | null,
    authError?: AuthError
  ) => {
    // Update session state
    setSession(newSession);
    setIsLoading(false);
    setError(authError || null);
    setSessionStats(sessionManager.getSessionStats());

    // Update user based on session
    await updateUserFromSession(newSession);

    // Debug logging in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[AuthProvider] Auth event: ${event}`, {
        hasSession: !!newSession,
        hasError: !!authError,
        errorMessage: authError?.message,
      });
    }
  }, [updateUserFromSession]);

  // Initialize auth configuration
  const initializeAuthConfig = useCallback(async () => {
    try {
      const validation = validateAuthEnvironment();
      const { getEnabledAuthMethods, isDemoMode } = await import('../utils/auth-config');
      
      setAuthConfig({
        isConfigured: validation.isValid,
        enabledMethods: getEnabledAuthMethods(),
        demoMode: isDemoMode,
        validationErrors: validation.errors,
        validationWarnings: validation.warnings || [],
      });
    } catch (error) {
      console.error('Failed to initialize auth config:', error);
    }
  }, []);

  // Set up session manager listener
  useEffect(() => {
    const unsubscribe = sessionManager.addEventListener(handleAuthEvent);
    
    // Initial state sync
    const initialSession = sessionManager.getSession();
    setSession(initialSession);
    setIsLoading(sessionManager.isLoading());
    setSessionStats(sessionManager.getSessionStats());
    
    // Initialize user from session
    updateUserFromSession(initialSession);
    
    // Initialize auth configuration
    initializeAuthConfig();

    return unsubscribe;
  }, [handleAuthEvent, updateUserFromSession, initializeAuthConfig]);

  // Enhanced sign in with comprehensive error handling and rate limiting
  const signIn = useCallback(async (provider: 'github' | 'google' | 'demo') => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Rate limiting check
      const identifier = `auth.${provider}.${window.location.hostname}`;
      checkAndEnforceRateLimit(identifier);
      
      // Validate provider availability
      if (provider !== 'demo' && !isOAuthProviderEnabled(provider as OAuthProvider)) {
        throw new Error(`${provider} authentication is not available`);
      }
      
      // Attempt sign in
      const result = await AuthService.signInWithProvider(provider);
      
      // Record attempt result
      recordAuthAttempt(identifier, !result.error);
      
      if (result.error) {
        setError(result.error);
        throw result.error;
      }

      // For OAuth providers, the redirect will handle the rest
      // For demo mode, the user is set immediately
      if (result.user) {
        setUser(result.user);
      }
      
    } catch (error) {
      const authError = error as AuthError;
      setError(authError);
      setIsLoading(false);
      
      // Record failed attempt
      const identifier = `auth.${provider}.${window.location.hostname}`;
      recordAuthAttempt(identifier, false);
      
      throw authError;
    }
  }, []);

  // Enhanced sign out with session cleanup
  const signOut = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      await sessionManager.signOut();
      setUser(null);
      setSession(null);
      setSessionStats(sessionManager.getSessionStats());
    } catch (error) {
      const authError = error as AuthError;
      setError(authError);
      throw authError;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Manual session refresh
  const refreshSession = useCallback(async () => {
    try {
      const newSession = await sessionManager.refreshSession();
      setSession(newSession);
      setSessionStats(sessionManager.getSessionStats());
      return newSession;
    } catch (error) {
      const authError = error as AuthError;
      setError(authError);
      console.error('Failed to refresh session:', error);
      return null;
    }
  }, []);

  // Clear error state
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Check if auth system is ready
  const checkAuthReady = useCallback(async () => {
    try {
      const { isAuthReady } = await import('../utils/auth-config');
      return await isAuthReady();
    } catch (error) {
      console.error('Failed to check auth readiness:', error);
      return false;
    }
  }, []);

  // Reset password method
  const resetPassword = useCallback(async (email: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await AuthService.resetPassword(email);
    } catch (error) {
      const authError = error as AuthError;
      setError(authError);
      throw authError;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update password method
  const updatePassword = useCallback(async (password: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await AuthService.updatePassword(password);
    } catch (error) {
      const authError = error as AuthError;
      setError(authError);
      throw authError;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // OAuth sign in method
  const signInWithOAuth = useCallback(async (provider: 'github' | 'google') => {
    await signIn(provider);
  }, [signIn]);

  // Get environment validation
  const validateEnvironment = useCallback(() => {
    return validateAuthEnvironment();
  }, []);

  // Context value with comprehensive auth state and methods
  const value: AuthContextType = {
    // Basic auth state
    user,
    isAuthenticated: !!user && sessionManager.isAuthenticated(),
    isLoading,
    
    // Extended state
    session,
    sessionStats,
    error,
    authConfig,
    
    // Auth methods
    signIn,
    signOut,
    refreshSession,
    resetPassword,
    updatePassword,
    signInWithOAuth,
    
    // Error handling
    clearError,
    
    // Utilities
    checkAuthReady,
    validateEnvironment,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Enhanced useAuth hook with type safety
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};