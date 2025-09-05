/**
 * Auth Hooks Index
 * Centralized exports for all authentication hooks and utilities
 */
// Main auth hooks (legacy - now using enhanced versions)
export { useAuth, useAuthStatus, useCurrentUser, useSessionStats } from './useAuth';
// Enhanced user hooks
export { useUser, useCurrentUser as useCurrentUserEnhanced, useUserStatus, useUserProfile } from './useUser';
// Session management hooks
export { useSession, useSessionStatus, useSessionExpiry, useSessionStats as useSessionStatsEnhanced, useSessionToken } from './useSession';
// Auth guard and protection hooks
export { useAuthGuard, useRouteProtection, useAdminGuard, useDemoUserCheck } from './useAuthGuard';
// OAuth callback hooks
export { useOAuthCallback, useAutoOAuthCallback, useOAuthUrl } from './useOAuthCallback';
// Auth redirect and routing hooks
export { useAuthRedirect, useLoginRedirect, useDashboardRedirect, useConditionalRedirect, useReturnUrl, useProtectedRoute } from './useAuthRedirect';
// Utility functions for direct use
export { validateAuthEnvironment, getAuthConfigSummary, isAuthReady, checkAndEnforceRateLimit, recordAuthAttempt, isOAuthProviderEnabled, } from '../../utils/auth-config';
