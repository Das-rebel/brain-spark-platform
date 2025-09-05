/**
 * Auth Guard Hook
 * Provides authentication guards and route protection utilities
 */
import { useState, useEffect, useCallback } from 'react';
import { sessionManager } from '../../services/auth/session-manager';
import { AuthService } from '../../services/auth';
// Main auth guard hook
export const useAuthGuard = (config = {}) => {
    const { requireAuth = true, redirectTo = '/login', allowDemo = true, requireRoles = [], requirePermissions = [], onUnauthorized, onError, } = config;
    const [state, setState] = useState({
        isAuthorized: false,
        isLoading: true,
        error: null,
        redirectTo: null,
        reason: null,
    });
    // Check authorization
    const checkAuthorization = useCallback(async () => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            // If auth is not required, always authorize
            if (!requireAuth) {
                setState({
                    isAuthorized: true,
                    isLoading: false,
                    error: null,
                    redirectTo: null,
                    reason: null,
                });
                return true;
            }
            // Check if user is authenticated
            const isAuthenticated = sessionManager.isAuthenticated();
            if (!isAuthenticated) {
                const reason = 'Authentication required';
                setState({
                    isAuthorized: false,
                    isLoading: false,
                    error: null,
                    redirectTo,
                    reason,
                });
                onUnauthorized?.(reason);
                return false;
            }
            // Get current user for role/permission checks
            const user = await AuthService.getCurrentUser();
            if (!user) {
                const reason = 'Unable to verify user identity';
                setState({
                    isAuthorized: false,
                    isLoading: false,
                    error: null,
                    redirectTo,
                    reason,
                });
                onUnauthorized?.(reason);
                return false;
            }
            // Check demo mode restrictions
            if (!allowDemo && user.provider === 'demo') {
                const reason = 'Demo users not allowed for this action';
                setState({
                    isAuthorized: false,
                    isLoading: false,
                    error: null,
                    redirectTo,
                    reason,
                });
                onUnauthorized?.(reason);
                return false;
            }
            // TODO: Implement role checking when user roles are added to the system
            if (requireRoles.length > 0) {
                // For now, we'll assume all authenticated users have basic access
                // This should be implemented when the role system is added
                console.warn('Role checking not yet implemented');
            }
            // TODO: Implement permission checking when permission system is added
            if (requirePermissions.length > 0) {
                // For now, we'll assume all authenticated users have basic permissions
                // This should be implemented when the permission system is added
                console.warn('Permission checking not yet implemented');
            }
            // All checks passed
            setState({
                isAuthorized: true,
                isLoading: false,
                error: null,
                redirectTo: null,
                reason: null,
            });
            return true;
        }
        catch (error) {
            const authError = error;
            setState({
                isAuthorized: false,
                isLoading: false,
                error: authError,
                redirectTo: null,
                reason: 'Authorization check failed',
            });
            onError?.(authError);
            return false;
        }
    }, [requireAuth, redirectTo, allowDemo, requireRoles, requirePermissions, onUnauthorized, onError]);
    // Set up auth event listener
    useEffect(() => {
        const unsubscribe = sessionManager.addEventListener(async () => {
            await checkAuthorization();
        });
        // Initial check
        checkAuthorization();
        return unsubscribe;
    }, [checkAuthorization]);
    // Clear error
    const clearError = useCallback(() => {
        setState(prev => ({ ...prev, error: null }));
    }, []);
    return {
        isAuthorized: state.isAuthorized,
        isLoading: state.isLoading,
        error: state.error,
        redirectTo: state.redirectTo,
        reason: state.reason,
        checkAuthorization,
        clearError,
    };
};
// Route protection hook
export const useRouteProtection = (config = {}) => {
    const guard = useAuthGuard(config);
    // Auto-redirect logic can be added here
    useEffect(() => {
        if (guard.redirectTo && !guard.isLoading && !guard.isAuthorized) {
            // In a real app, you'd use your router here
            console.warn('Route protection would redirect to:', guard.redirectTo);
            // navigate(guard.redirectTo);
        }
    }, [guard.redirectTo, guard.isLoading, guard.isAuthorized]);
    return guard;
};
// Admin guard hook (example of specialized guard)
export const useAdminGuard = () => {
    return useAuthGuard({
        requireAuth: true,
        allowDemo: false,
        requireRoles: ['admin'],
        redirectTo: '/unauthorized',
    });
};
// Demo user check hook
export const useDemoUserCheck = () => {
    const [isDemoUser, setIsDemoUser] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        const checkDemoUser = async () => {
            try {
                const user = await AuthService.getCurrentUser();
                setIsDemoUser(user?.provider === 'demo');
            }
            catch (error) {
                console.error('Failed to check demo user status:', error);
                setIsDemoUser(false);
            }
            finally {
                setIsLoading(false);
            }
        };
        const unsubscribe = sessionManager.addEventListener(async () => {
            await checkDemoUser();
        });
        checkDemoUser();
        return unsubscribe;
    }, []);
    return { isDemoUser, isLoading };
};
