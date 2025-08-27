/**
 * Auth Redirect Hook
 * Handles authentication-based redirects and route protection
 */

import { useState, useEffect, useCallback } from 'react';
import { sessionManager } from '../../services/auth/session-manager';
import { AuthService } from '../../services/auth';

// Redirect configuration
export interface AuthRedirectConfig {
  authenticatedRedirect?: string;
  unauthenticatedRedirect?: string;
  loadingRedirect?: string;
  checkInterval?: number;
  skipInitialCheck?: boolean;
}

// Redirect state
export interface AuthRedirectState {
  shouldRedirect: boolean;
  redirectTo: string | null;
  reason: 'authenticated' | 'unauthenticated' | 'loading' | null;
  isReady: boolean;
}

// Auth redirect hook
export const useAuthRedirect = (config: AuthRedirectConfig = {}) => {
  const {
    authenticatedRedirect = '/dashboard',
    unauthenticatedRedirect = '/login',
    loadingRedirect = null,
    checkInterval = 1000,
    skipInitialCheck = false,
  } = config;

  const [state, setState] = useState<AuthRedirectState>({
    shouldRedirect: false,
    redirectTo: null,
    reason: null,
    isReady: false,
  });

  // Check auth state and determine redirect
  const checkRedirect = useCallback(async () => {
    try {
      const isLoading = sessionManager.isLoading();
      
      // Handle loading state
      if (isLoading) {
        if (loadingRedirect) {
          setState({
            shouldRedirect: true,
            redirectTo: loadingRedirect,
            reason: 'loading',
            isReady: false,
          });
        } else {
          setState(prev => ({ ...prev, isReady: false }));
        }
        return;
      }

      const isAuthenticated = sessionManager.isAuthenticated();
      
      // Handle authenticated state
      if (isAuthenticated && authenticatedRedirect) {
        setState({
          shouldRedirect: true,
          redirectTo: authenticatedRedirect,
          reason: 'authenticated',
          isReady: true,
        });
        return;
      }

      // Handle unauthenticated state
      if (!isAuthenticated && unauthenticatedRedirect) {
        setState({
          shouldRedirect: true,
          redirectTo: unauthenticatedRedirect,
          reason: 'unauthenticated',
          isReady: true,
        });
        return;
      }

      // No redirect needed
      setState({
        shouldRedirect: false,
        redirectTo: null,
        reason: null,
        isReady: true,
      });

    } catch (error) {
      console.error('Auth redirect check failed:', error);
      setState({
        shouldRedirect: false,
        redirectTo: null,
        reason: null,
        isReady: true,
      });
    }
  }, [authenticatedRedirect, unauthenticatedRedirect, loadingRedirect]);

  // Set up auth event listener
  useEffect(() => {
    const unsubscribe = sessionManager.addEventListener(() => {
      checkRedirect();
    });

    // Initial check (unless skipped)
    if (!skipInitialCheck) {
      checkRedirect();
    }

    return unsubscribe;
  }, [checkRedirect, skipInitialCheck]);

  // Periodic check (optional)
  useEffect(() => {
    if (checkInterval <= 0) {
      return;
    }

    const interval = setInterval(checkRedirect, checkInterval);
    return () => clearInterval(interval);
  }, [checkRedirect, checkInterval]);

  return state;
};

// Login redirect hook (redirects to login if not authenticated)
export const useLoginRedirect = (loginPath: string = '/login') => {
  return useAuthRedirect({
    unauthenticatedRedirect: loginPath,
    authenticatedRedirect: undefined,
  });
};

// Dashboard redirect hook (redirects to dashboard if authenticated)
export const useDashboardRedirect = (dashboardPath: string = '/dashboard') => {
  return useAuthRedirect({
    authenticatedRedirect: dashboardPath,
    unauthenticatedRedirect: undefined,
  });
};

// Conditional redirect hook
export const useConditionalRedirect = (
  condition: () => boolean | Promise<boolean>,
  redirectTo: string,
  checkInterval: number = 1000
) => {
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const checkCondition = useCallback(async () => {
    if (isChecking) {
      return;
    }

    setIsChecking(true);
    
    try {
      const result = await condition();
      setShouldRedirect(result);
    } catch (error) {
      console.error('Conditional redirect check failed:', error);
      setShouldRedirect(false);
    } finally {
      setIsChecking(false);
    }
  }, [condition, isChecking]);

  useEffect(() => {
    checkCondition();

    if (checkInterval > 0) {
      const interval = setInterval(checkCondition, checkInterval);
      return () => clearInterval(interval);
    }
  }, [checkCondition, checkInterval]);

  return {
    shouldRedirect,
    redirectTo: shouldRedirect ? redirectTo : null,
    isChecking,
  };
};

// Return URL management hook
export const useReturnUrl = () => {
  const [returnUrl, setReturnUrl] = useState<string | null>(null);

  // Get return URL from various sources
  const getReturnUrl = useCallback(() => {
    // Check URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const urlReturn = urlParams.get('returnUrl') || urlParams.get('redirect');
    
    if (urlReturn) {
      return decodeURIComponent(urlReturn);
    }

    // Check localStorage
    const storedReturn = localStorage.getItem('auth.returnUrl');
    if (storedReturn) {
      return storedReturn;
    }

    // Check sessionStorage
    const sessionReturn = sessionStorage.getItem('auth.returnUrl');
    if (sessionReturn) {
      return sessionReturn;
    }

    return null;
  }, []);

  // Save return URL
  const saveReturnUrl = useCallback((url: string, persistent: boolean = false) => {
    setReturnUrl(url);
    
    if (persistent) {
      localStorage.setItem('auth.returnUrl', url);
    } else {
      sessionStorage.setItem('auth.returnUrl', url);
    }
  }, []);

  // Clear return URL
  const clearReturnUrl = useCallback(() => {
    setReturnUrl(null);
    localStorage.removeItem('auth.returnUrl');
    sessionStorage.removeItem('auth.returnUrl');
  }, []);

  // Auto-save current URL as return URL
  const saveCurrentUrl = useCallback((persistent: boolean = false) => {
    const currentUrl = window.location.pathname + window.location.search;
    saveReturnUrl(currentUrl, persistent);
  }, [saveReturnUrl]);

  // Initialize return URL on mount
  useEffect(() => {
    const url = getReturnUrl();
    if (url) {
      setReturnUrl(url);
    }
  }, [getReturnUrl]);

  return {
    returnUrl,
    getReturnUrl,
    saveReturnUrl,
    clearReturnUrl,
    saveCurrentUrl,
  };
};

// Protected route hook
export const useProtectedRoute = (options: {
  requireAuth?: boolean;
  redirectTo?: string;
  allowDemo?: boolean;
} = {}) => {
  const {
    requireAuth = true,
    redirectTo = '/login',
    allowDemo = true,
  } = options;

  const [protection, setProtection] = useState({
    isProtected: true,
    isAllowed: false,
    shouldRedirect: false,
    redirectTo: null as string | null,
    isLoading: true,
  });

  useEffect(() => {
    const checkProtection = async () => {
      try {
        if (!requireAuth) {
          setProtection({
            isProtected: false,
            isAllowed: true,
            shouldRedirect: false,
            redirectTo: null,
            isLoading: false,
          });
          return;
        }

        const isAuthenticated = sessionManager.isAuthenticated();
        
        if (!isAuthenticated) {
          setProtection({
            isProtected: true,
            isAllowed: false,
            shouldRedirect: true,
            redirectTo,
            isLoading: false,
          });
          return;
        }

        // Check demo user restriction
        if (!allowDemo) {
          const user = await AuthService.getCurrentUser();
          if (user?.provider === 'demo') {
            setProtection({
              isProtected: true,
              isAllowed: false,
              shouldRedirect: true,
              redirectTo: '/demo-limitation',
              isLoading: false,
            });
            return;
          }
        }

        // All checks passed
        setProtection({
          isProtected: true,
          isAllowed: true,
          shouldRedirect: false,
          redirectTo: null,
          isLoading: false,
        });

      } catch (error) {
        console.error('Route protection check failed:', error);
        setProtection({
          isProtected: true,
          isAllowed: false,
          shouldRedirect: true,
          redirectTo,
          isLoading: false,
        });
      }
    };

    const unsubscribe = sessionManager.addEventListener(() => {
      checkProtection();
    });

    checkProtection();

    return unsubscribe;
  }, [requireAuth, redirectTo, allowDemo]);

  return protection;
};