/**
 * User Data Access Hook
 * Provides user state with automatic updates and profile management
 */
import { useState, useEffect, useCallback } from 'react';
import { sessionManager } from '../../services/auth/session-manager';
import { AuthService } from '../../services/auth';
import { DatabaseService } from '../../services/database';
// Main user hook
export const useUser = () => {
    const [state, setState] = useState({
        user: null,
        profile: null,
        isLoading: true,
        error: null,
        isAuthenticated: sessionManager.isAuthenticated(),
    });
    // Load user from current session
    const loadUser = useCallback(async (session) => {
        if (!session) {
            setState(prev => ({
                ...prev,
                user: null,
                profile: null,
                isAuthenticated: false,
                isLoading: false,
            }));
            return null;
        }
        try {
            setState(prev => ({ ...prev, isLoading: true, error: null }));
            // Get current user
            const user = await AuthService.getCurrentUser();
            // Get user profile from database if user exists
            let profile = null;
            if (user) {
                try {
                    profile = await DatabaseService.getProfile(user.id);
                }
                catch (profileError) {
                    console.warn('Failed to load user profile:', profileError);
                    // Don't fail the entire user load if profile fetch fails
                }
            }
            setState(prev => ({
                ...prev,
                user,
                profile,
                isAuthenticated: !!user,
                isLoading: false,
                error: null,
            }));
            return user;
        }
        catch (error) {
            console.error('Failed to load user:', error);
            setState(prev => ({
                ...prev,
                user: null,
                profile: null,
                isAuthenticated: false,
                isLoading: false,
                error: error,
            }));
            return null;
        }
    }, []);
    // Handle auth events
    const handleAuthEvent = useCallback(async (event, session, error) => {
        if (error) {
            setState(prev => ({ ...prev, error, isLoading: false }));
            return;
        }
        switch (event) {
            case 'SIGNED_IN':
            case 'TOKEN_REFRESHED':
            case 'USER_UPDATED':
                await loadUser(session);
                break;
            case 'SIGNED_OUT':
            case 'SESSION_EXPIRED':
                setState(prev => ({
                    ...prev,
                    user: null,
                    profile: null,
                    isAuthenticated: false,
                    isLoading: false,
                    error: null,
                }));
                break;
            case 'AUTH_ERROR':
                setState(prev => ({
                    ...prev,
                    error,
                    isLoading: false,
                }));
                break;
        }
    }, [loadUser]);
    // Set up auth event listener
    useEffect(() => {
        const unsubscribe = sessionManager.addEventListener(handleAuthEvent);
        // Initial load
        const initialSession = sessionManager.getSession();
        loadUser(initialSession);
        return unsubscribe;
    }, [handleAuthEvent, loadUser]);
    // Refresh user data
    const refreshUser = useCallback(async () => {
        const session = sessionManager.getSession();
        return await loadUser(session);
    }, [loadUser]);
    // Update user profile
    const updateProfile = useCallback(async (updates) => {
        if (!state.user) {
            throw new Error('No user to update');
        }
        try {
            setState(prev => ({ ...prev, isLoading: true, error: null }));
            // Update profile in database
            await DatabaseService.updateProfile(state.user.id, updates);
            // Reload user data to get updated info
            await refreshUser();
            return true;
        }
        catch (error) {
            console.error('Failed to update profile:', error);
            setState(prev => ({
                ...prev,
                error: error,
                isLoading: false,
            }));
            return false;
        }
    }, [state.user, refreshUser]);
    // Reload user profile from database
    const reloadProfile = useCallback(async () => {
        if (!state.user) {
            return;
        }
        try {
            setState(prev => ({ ...prev, isLoading: true, error: null }));
            const profile = await DatabaseService.getProfile(state.user.id);
            setState(prev => ({
                ...prev,
                profile,
                isLoading: false,
                error: null,
            }));
        }
        catch (error) {
            console.error('Failed to reload profile:', error);
            setState(prev => ({
                ...prev,
                error: error,
                isLoading: false,
            }));
        }
    }, [state.user]);
    // Clear error
    const clearError = useCallback(() => {
        setState(prev => ({ ...prev, error: null }));
    }, []);
    return {
        // State
        user: state.user,
        profile: state.profile,
        isLoading: state.isLoading,
        error: state.error,
        isAuthenticated: state.isAuthenticated,
        // Actions
        refreshUser,
        updateProfile,
        clearError,
        reloadProfile,
    };
};
// Simplified hook for just current user (lighter weight)
export const useCurrentUser = () => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        const loadUser = async () => {
            try {
                const currentUser = await AuthService.getCurrentUser();
                setUser(currentUser);
            }
            catch (error) {
                console.error('Failed to load current user:', error);
                setUser(null);
            }
            finally {
                setIsLoading(false);
            }
        };
        const unsubscribe = sessionManager.addEventListener(async (event, session) => {
            if (session) {
                await loadUser();
            }
            else {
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
// Hook for just user authentication status
export const useUserStatus = () => {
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
// Hook for user profile only (database data)
export const useUserProfile = () => {
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect(() => {
        const loadProfile = async (user) => {
            if (!user) {
                setProfile(null);
                setIsLoading(false);
                return;
            }
            try {
                setIsLoading(true);
                setError(null);
                const userProfile = await DatabaseService.getProfile(user.id);
                setProfile(userProfile);
            }
            catch (err) {
                console.error('Failed to load user profile:', err);
                setError(err);
                setProfile(null);
            }
            finally {
                setIsLoading(false);
            }
        };
        const unsubscribe = sessionManager.addEventListener(async (event, session) => {
            if (session) {
                const user = await AuthService.getCurrentUser();
                await loadProfile(user);
            }
            else {
                setProfile(null);
                setIsLoading(false);
            }
        });
        // Initial load
        AuthService.getCurrentUser().then(loadProfile);
        return unsubscribe;
    }, []);
    const updateProfile = useCallback(async (updates) => {
        const user = await AuthService.getCurrentUser();
        if (!user) {
            throw new Error('No authenticated user');
        }
        try {
            await DatabaseService.updateProfile(user.id, updates);
            const updatedProfile = await DatabaseService.getProfile(user.id);
            setProfile(updatedProfile);
            return true;
        }
        catch (error) {
            console.error('Failed to update profile:', error);
            setError(error);
            return false;
        }
    }, []);
    return {
        profile,
        isLoading,
        error,
        updateProfile,
        refreshProfile: () => {
            AuthService.getCurrentUser().then(async (user) => {
                if (user) {
                    const userProfile = await DatabaseService.getProfile(user.id);
                    setProfile(userProfile);
                }
            });
        }
    };
};
