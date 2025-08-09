/**
 * Auth Configuration Validation and Management Utilities
 * Provides comprehensive validation and management for Supabase auth configuration
 */

import { 
  validateSupabaseConfig, 
  authFeatures, 
  rateLimitConfig, 
  oauthProviders,
  STORAGE_KEYS,
  AuthRateLimitError,
  SupabaseConfigError
} from '../lib/supabase';

// Export the OAuthProvider type
export type OAuthProvider = 'google' | 'github' | 'discord' | 'twitter';

// Rate limiting state management
interface RateLimitState {
  attempts: number;
  lastAttempt: number;
  lockedUntil?: number;
}

// Rate limiting storage helper
class RateLimitManager {
  private static getStorageKey(identifier: string): string {
    return `${STORAGE_KEYS.RATE_LIMIT}.${identifier}`;
  }

  private static getState(identifier: string): RateLimitState {
    const key = this.getStorageKey(identifier);
    const stored = localStorage.getItem(key);
    
    if (!stored) {
      return { attempts: 0, lastAttempt: 0 };
    }
    
    try {
      return JSON.parse(stored);
    } catch {
      return { attempts: 0, lastAttempt: 0 };
    }
  }

  private static setState(identifier: string, state: RateLimitState): void {
    const key = this.getStorageKey(identifier);
    localStorage.setItem(key, JSON.stringify(state));
  }

  static checkRateLimit(identifier: string): { allowed: boolean; retryAfter?: number } {
    if (!rateLimitConfig.enabled) {
      return { allowed: true };
    }

    const state = this.getState(identifier);
    const now = Date.now();

    // Check if currently locked out
    if (state.lockedUntil && now < state.lockedUntil) {
      const retryAfter = Math.ceil((state.lockedUntil - now) / 1000);
      return { allowed: false, retryAfter };
    }

    // Reset if lockout period has passed
    if (state.lockedUntil && now >= state.lockedUntil) {
      this.setState(identifier, { attempts: 0, lastAttempt: now });
      return { allowed: true };
    }

    // Check if attempts exceeded
    if (state.attempts >= rateLimitConfig.maxAttempts) {
      const lockedUntil = now + rateLimitConfig.lockoutDuration;
      this.setState(identifier, { ...state, lockedUntil });
      const retryAfter = Math.ceil(rateLimitConfig.lockoutDuration / 1000);
      return { allowed: false, retryAfter };
    }

    return { allowed: true };
  }

  static recordAttempt(identifier: string, success: boolean): void {
    if (!rateLimitConfig.enabled) {
      return;
    }

    const state = this.getState(identifier);
    const now = Date.now();

    if (success) {
      // Reset on successful attempt
      this.setState(identifier, { attempts: 0, lastAttempt: now });
    } else {
      // Increment failed attempts
      this.setState(identifier, {
        attempts: state.attempts + 1,
        lastAttempt: now,
      });
    }
  }

  static clearRateLimit(identifier: string): void {
    const key = this.getStorageKey(identifier);
    localStorage.removeItem(key);
  }
}

// OAuth provider validation
export const validateOAuthProvider = (provider: string): provider is OAuthProvider => {
  return provider in oauthProviders;
};

export const isOAuthProviderEnabled = (provider: OAuthProvider): boolean => {
  return oauthProviders[provider].enabled && authFeatures.socialLogin;
};

// Auth feature validation
export const getEnabledAuthMethods = () => {
  const methods: string[] = [];
  
  if (authFeatures.emailLogin) methods.push('email');
  if (authFeatures.phoneLogin) methods.push('phone');
  if (authFeatures.magicLink) methods.push('magic_link');
  if (authFeatures.socialLogin) {
    if (oauthProviders.google.enabled) methods.push('google');
    if (oauthProviders.github.enabled) methods.push('github');
  }
  if (authFeatures.demoMode) methods.push('demo');
  
  return methods;
};

// Environment validation
export const validateAuthEnvironment = () => {
  const validation = validateSupabaseConfig();
  const warnings: string[] = [];
  const criticalErrors: string[] = [];
  
  // Check for production considerations
  if (typeof window !== 'undefined') {
    const isDev = window.location.hostname === 'localhost' || 
                  window.location.hostname === '127.0.0.1';
    
    if (!isDev) {
      // Production environment checks
      if (import.meta.env.VITE_DEBUG_AUTH === 'true') {
        warnings.push('Debug mode is enabled in production');
      }
      
      if (import.meta.env.VITE_ENABLE_DEMO_MODE === 'true') {
        warnings.push('Demo mode is enabled in production');
      }
      
      if (!import.meta.env.VITE_AUTH_RATE_LIMIT_ENABLED) {
        warnings.push('Rate limiting is disabled in production');
      }
    }
  }
  
  // Check OAuth configuration
  if (authFeatures.socialLogin) {
    if (!oauthProviders.google.enabled && !oauthProviders.github.enabled) {
      warnings.push('Social login is enabled but no OAuth providers are configured');
    }
  }
  
  // Check session configuration
  const sessionTimeout = parseInt(import.meta.env.VITE_AUTH_SESSION_TIMEOUT || '3600000');
  if (sessionTimeout < 300000) { // Less than 5 minutes
    warnings.push('Session timeout is very short (less than 5 minutes)');
  }
  if (sessionTimeout > 86400000) { // More than 24 hours
    warnings.push('Session timeout is very long (more than 24 hours)');
  }
  
  return {
    ...validation,
    warnings,
    criticalErrors,
    hasWarnings: warnings.length > 0,
    hasCriticalErrors: criticalErrors.length > 0,
  };
};

// Auth method availability checker
export const checkAuthMethodAvailability = async () => {
  const methods = getEnabledAuthMethods();
  const availability: Record<string, boolean> = {};
  
  for (const method of methods) {
    switch (method) {
      case 'demo':
        availability[method] = true;
        break;
      case 'email':
      case 'phone':
      case 'magic_link':
        // These require Supabase connection
        availability[method] = !authFeatures.demoMode;
        break;
      case 'google':
      case 'github':
        // OAuth requires proper configuration and connection
        availability[method] = !authFeatures.demoMode && isOAuthProviderEnabled(method as OAuthProvider);
        break;
      default:
        availability[method] = false;
    }
  }
  
  return availability;
};

// Configuration summary for debugging
export const getAuthConfigSummary = () => {
  const validation = validateAuthEnvironment();
  
  return {
    configured: validation.isValid,
    demoMode: authFeatures.demoMode,
    enabledMethods: getEnabledAuthMethods(),
    rateLimiting: {
      enabled: rateLimitConfig.enabled,
      maxAttempts: rateLimitConfig.maxAttempts,
      lockoutDuration: rateLimitConfig.lockoutDuration,
    },
    oauthProviders: Object.entries(oauthProviders).reduce((acc, [key, config]) => {
      acc[key] = {
        enabled: config.enabled,
        configured: !!config.clientId,
      };
      return acc;
    }, {} as Record<string, { enabled: boolean; configured: boolean }>),
    validation: {
      errors: validation.errors,
      warnings: validation.warnings,
      criticalErrors: validation.criticalErrors,
    },
  };
};

// Helper to check if auth is ready
export const isAuthReady = async (): Promise<boolean> => {
  const validation = validateSupabaseConfig();
  
  if (!validation.isValid && !authFeatures.demoMode) {
    return false;
  }
  
  const enabledMethods = getEnabledAuthMethods();
  return enabledMethods.length > 0;
};

// Rate limiting helper with error throwing
export const checkAndEnforceRateLimit = (identifier: string): void => {
  const result = RateLimitManager.checkRateLimit(identifier);
  
  if (!result.allowed) {
    throw new AuthRateLimitError(
      `Too many authentication attempts. Please try again in ${result.retryAfter} seconds.`,
      result.retryAfter || rateLimitConfig.lockoutDuration / 1000
    );
  }
};

// Success/failure recording helper
export const recordAuthAttempt = (identifier: string, success: boolean): void => {
  RateLimitManager.recordAttempt(identifier, success);
};

// Clear rate limiting for user (admin function)
export const clearUserRateLimit = (identifier: string): void => {
  RateLimitManager.clearRateLimit(identifier);
};

// Export the rate limit manager for advanced usage
export { RateLimitManager };

// Demo mode check
export const isDemoMode = authFeatures.demoMode;

// Configuration health check
export const healthCheck = async () => {
  const summary = getAuthConfigSummary();
  const isReady = await isAuthReady();
  
  return {
    status: isReady ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    summary,
    recommendations: generateRecommendations(summary),
  };
};

// Generate configuration recommendations
const generateRecommendations = (summary: ReturnType<typeof getAuthConfigSummary>) => {
  const recommendations: string[] = [];
  
  if (!summary.configured && !summary.demoMode) {
    recommendations.push('Configure Supabase URL and anonymous key');
  }
  
  if (summary.enabledMethods.length === 0) {
    recommendations.push('Enable at least one authentication method');
  }
  
  if (summary.enabledMethods.includes('demo') && typeof window !== 'undefined' && 
      window.location.hostname !== 'localhost') {
    recommendations.push('Disable demo mode in production');
  }
  
  if (!summary.rateLimiting.enabled) {
    recommendations.push('Enable rate limiting for security');
  }
  
  if (summary.validation.errors.length > 0) {
    recommendations.push(`Fix configuration errors: ${summary.validation.errors.join(', ')}`);
  }
  
  if (summary.validation.warnings.length > 0) {
    recommendations.push(`Address warnings: ${summary.validation.warnings.join(', ')}`);
  }
  
  return recommendations;
};