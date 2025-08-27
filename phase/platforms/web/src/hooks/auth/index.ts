/**
 * Auth Hooks Index
 * Centralized exports for all authentication hooks and utilities
 */

// Main auth hooks (legacy - now using enhanced versions)
export { useAuth, useAuthStatus, useCurrentUser, useSessionStats } from './useAuth';
export type { UseAuthState, UseAuthActions, UseAuthReturn } from './useAuth';

// Enhanced user hooks
export { 
  useUser, 
  useCurrentUser as useCurrentUserEnhanced, 
  useUserStatus, 
  useUserProfile 
} from './useUser';
export type { 
  UseUserState, 
  UseUserActions, 
  UseUserReturn 
} from './useUser';

// Session management hooks
export { 
  useSession, 
  useSessionStatus, 
  useSessionExpiry, 
  useSessionStats as useSessionStatsEnhanced, 
  useSessionToken 
} from './useSession';
export type { 
  UseSessionState, 
  UseSessionActions, 
  UseSessionReturn 
} from './useSession';

// Auth guard and protection hooks
export { 
  useAuthGuard, 
  useRouteProtection, 
  useAdminGuard, 
  useDemoUserCheck 
} from './useAuthGuard';
export type { 
  AuthGuardConfig, 
  AuthGuardState, 
  UseAuthGuardReturn 
} from './useAuthGuard';

// OAuth callback hooks
export { 
  useOAuthCallback, 
  useAutoOAuthCallback, 
  useOAuthUrl 
} from './useOAuthCallback';
export type { 
  OAuthCallbackState, 
  OAuthCallbackActions, 
  UseOAuthCallbackReturn 
} from './useOAuthCallback';

// Auth redirect and routing hooks
export { 
  useAuthRedirect, 
  useLoginRedirect, 
  useDashboardRedirect, 
  useConditionalRedirect, 
  useReturnUrl, 
  useProtectedRoute 
} from './useAuthRedirect';
export type { 
  AuthRedirectConfig, 
  AuthRedirectState 
} from './useAuthRedirect';

// Re-export commonly used types from services and utilities
export type { AuthUser } from '../../services/auth';
export type { Session, AuthError } from '@supabase/supabase-js';
export type { SessionStats, AuthEventType } from '../../types';

// Utility functions for direct use
export { 
  validateAuthEnvironment,
  getAuthConfigSummary,
  isAuthReady,
  checkAndEnforceRateLimit,
  recordAuthAttempt,
  isOAuthProviderEnabled,
} from '../../utils/auth-config';