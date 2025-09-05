/**
 * OAuth Callback Hook
 * Handles OAuth callback processing and authentication state updates
 */
import { useState, useEffect, useCallback } from 'react';
import { AuthService } from '../../services/auth';
// Extract OAuth state from URL parameters
const extractOAuthState = () => {
    if (typeof window === 'undefined') {
        return null;
    }
    const url = new URL(window.location.href);
    const params = new URLSearchParams(url.search);
    const fragment = new URLSearchParams(url.hash.slice(1));
    return {
        code: params.get('code') || fragment.get('code'),
        state: params.get('state') || fragment.get('state'),
        error: params.get('error') || fragment.get('error'),
        errorDescription: params.get('error_description') || fragment.get('error_description'),
        accessToken: fragment.get('access_token'),
        tokenType: fragment.get('token_type'),
        expiresIn: fragment.get('expires_in'),
        refreshToken: fragment.get('refresh_token'),
    };
};
// Clean OAuth parameters from URL
const cleanOAuthUrl = () => {
    if (typeof window === 'undefined') {
        return;
    }
    const url = new URL(window.location.href);
    const params = new URLSearchParams(url.search);
    // Remove OAuth parameters
    const oauthParams = ['code', 'state', 'error', 'error_description'];
    oauthParams.forEach(param => params.delete(param));
    // Clean fragment
    url.hash = '';
    url.search = params.toString();
    // Update URL without triggering a reload
    window.history.replaceState({}, document.title, url.toString());
};
// Main OAuth callback hook
export const useOAuthCallback = () => {
    const [state, setState] = useState({
        isProcessing: false,
        isComplete: false,
        user: null,
        error: null,
        redirectUrl: null,
    });
    // Process OAuth callback
    const processCallback = useCallback(async () => {
        setState(prev => ({ ...prev, isProcessing: true, error: null }));
        try {
            const oauthState = extractOAuthState();
            // Check for OAuth error in URL
            if (oauthState?.error) {
                const error = {
                    message: oauthState.errorDescription || oauthState.error,
                    status: 400,
                };
                setState(prev => ({
                    ...prev,
                    isProcessing: false,
                    isComplete: true,
                    error,
                }));
                cleanOAuthUrl();
                return false;
            }
            // Check if we have OAuth parameters
            const hasOAuthParams = oauthState?.code || oauthState?.accessToken;
            if (!hasOAuthParams) {
                // No OAuth parameters, not a callback
                setState(prev => ({
                    ...prev,
                    isProcessing: false,
                    isComplete: true,
                }));
                return true;
            }
            // Process the OAuth callback
            const result = await AuthService.handleOAuthCallback();
            if (result.error) {
                setState(prev => ({
                    ...prev,
                    isProcessing: false,
                    isComplete: true,
                    error: result.error,
                }));
                cleanOAuthUrl();
                return false;
            }
            // Success
            setState(prev => ({
                ...prev,
                isProcessing: false,
                isComplete: true,
                user: result.user,
                redirectUrl: getRedirectUrl(oauthState?.state),
            }));
            cleanOAuthUrl();
            return true;
        }
        catch (error) {
            console.error('OAuth callback processing failed:', error);
            setState(prev => ({
                ...prev,
                isProcessing: false,
                isComplete: true,
                error: error,
            }));
            cleanOAuthUrl();
            return false;
        }
    }, []);
    // Get redirect URL from state parameter
    const getRedirectUrl = (stateParam) => {
        if (!stateParam) {
            return null;
        }
        try {
            const decoded = decodeURIComponent(stateParam);
            const parsed = JSON.parse(decoded);
            return parsed.redirectUrl || null;
        }
        catch (error) {
            console.warn('Failed to parse OAuth state parameter:', error);
            return null;
        }
    };
    // Clear error
    const clearError = useCallback(() => {
        setState(prev => ({ ...prev, error: null }));
    }, []);
    // Reset state
    const reset = useCallback(() => {
        setState({
            isProcessing: false,
            isComplete: false,
            user: null,
            error: null,
            redirectUrl: null,
        });
    }, []);
    // Auto-process callback on mount if OAuth parameters are present
    useEffect(() => {
        const oauthState = extractOAuthState();
        const hasOAuthParams = oauthState?.code || oauthState?.accessToken || oauthState?.error;
        if (hasOAuthParams && !state.isProcessing && !state.isComplete) {
            processCallback();
        }
    }, [processCallback, state.isProcessing, state.isComplete]);
    return {
        isProcessing: state.isProcessing,
        isComplete: state.isComplete,
        user: state.user,
        error: state.error,
        redirectUrl: state.redirectUrl,
        processCallback,
        clearError,
        reset,
    };
};
// Auto-processing OAuth callback hook (fire and forget)
export const useAutoOAuthCallback = (onSuccess, onError) => {
    const [isProcessed, setIsProcessed] = useState(false);
    useEffect(() => {
        if (isProcessed) {
            return;
        }
        const processCallback = async () => {
            const oauthState = extractOAuthState();
            const hasOAuthParams = oauthState?.code || oauthState?.accessToken || oauthState?.error;
            if (!hasOAuthParams) {
                setIsProcessed(true);
                return;
            }
            try {
                if (oauthState?.error) {
                    const error = {
                        message: oauthState.errorDescription || oauthState.error,
                        status: 400,
                    };
                    onError?.(error);
                }
                else {
                    const result = await AuthService.handleOAuthCallback();
                    if (result.error) {
                        onError?.(result.error);
                    }
                    else if (result.user) {
                        onSuccess?.(result.user);
                    }
                }
            }
            catch (error) {
                onError?.(error);
            }
            finally {
                cleanOAuthUrl();
                setIsProcessed(true);
            }
        };
        processCallback();
    }, [isProcessed, onSuccess, onError]);
    return { isProcessed };
};
// OAuth URL generation hook
export const useOAuthUrl = () => {
    const [isGenerating, setIsGenerating] = useState(false);
    const generateOAuthUrl = useCallback(async (provider, options) => {
        setIsGenerating(true);
        try {
            // Prepare state parameter with redirect info
            const stateData = {
                redirectUrl: options?.redirectTo || window.location.pathname,
                ...options?.state,
            };
            const stateParam = encodeURIComponent(JSON.stringify(stateData));
            const url = await AuthService.getOAuthUrl(provider);
            if (url) {
                // Add state parameter to URL
                const urlObj = new URL(url);
                urlObj.searchParams.set('state', stateParam);
                return urlObj.toString();
            }
            return null;
        }
        catch (error) {
            console.error('Failed to generate OAuth URL:', error);
            return null;
        }
        finally {
            setIsGenerating(false);
        }
    }, []);
    return { generateOAuthUrl, isGenerating };
};
