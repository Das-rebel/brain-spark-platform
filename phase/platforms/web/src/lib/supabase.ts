import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

// Environment variables with defaults
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-key';

// Auth configuration from environment
const authConfig = {
  redirectUrl: import.meta.env.VITE_AUTH_REDIRECT_URL || `${window.location.origin}/auth/callback`,
  siteUrl: import.meta.env.VITE_AUTH_SITE_URL || window.location.origin,
  sessionTimeout: parseInt(import.meta.env.VITE_AUTH_SESSION_TIMEOUT || '3600000'), // 1 hour default
  autoRefreshToken: import.meta.env.VITE_AUTH_AUTO_REFRESH_TOKEN !== 'false',
  persistSession: import.meta.env.VITE_AUTH_PERSIST_SESSION !== 'false',
  detectSessionInUrl: import.meta.env.VITE_AUTH_DETECT_SESSION_IN_URL !== 'false',
  debugAuth: import.meta.env.VITE_DEBUG_AUTH === 'true',
};

// OAuth provider configuration
export const oauthProviders = {
  google: {
    enabled: import.meta.env.VITE_ENABLE_SOCIAL_LOGIN !== 'false',
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    scopes: 'openid profile email',
  },
  github: {
    enabled: import.meta.env.VITE_ENABLE_SOCIAL_LOGIN !== 'false',
    clientId: import.meta.env.VITE_GITHUB_CLIENT_ID,
    scopes: 'user:email',
  },
} as const;

// Feature flags
export const authFeatures = {
  socialLogin: import.meta.env.VITE_ENABLE_SOCIAL_LOGIN !== 'false',
  emailLogin: import.meta.env.VITE_ENABLE_EMAIL_LOGIN !== 'false',
  phoneLogin: import.meta.env.VITE_ENABLE_PHONE_LOGIN === 'true',
  magicLink: import.meta.env.VITE_ENABLE_MAGIC_LINK === 'true',
  demoMode: import.meta.env.VITE_ENABLE_DEMO_MODE === 'true',
} as const;

// Rate limiting configuration
export const rateLimitConfig = {
  enabled: import.meta.env.VITE_AUTH_RATE_LIMIT_ENABLED !== 'false',
  maxAttempts: parseInt(import.meta.env.VITE_AUTH_MAX_ATTEMPTS || '5'),
  lockoutDuration: parseInt(import.meta.env.VITE_AUTH_LOCKOUT_DURATION || '300000'), // 5 minutes
} as const;

// Enhanced Supabase client configuration
const supabaseClientOptions = {
  auth: {
    // Session management
    autoRefreshToken: authConfig.autoRefreshToken,
    persistSession: authConfig.persistSession,
    detectSessionInUrl: authConfig.detectSessionInUrl,
    
    // Storage key for session persistence
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    storageKey: 'supabase.auth.token',
    
    // Flow type for PKCE (more secure)
    flowType: 'pkce' as const,
    
    // Debug mode
    debug: authConfig.debugAuth,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  global: {
    headers: {
      'X-Client-Info': 'brain-spark-web',
    },
  },
} as const;

// Create Supabase client with enhanced configuration
export const supabase: SupabaseClient<Database> = createClient<Database>(
  supabaseUrl,
  supabaseAnonKey,
  supabaseClientOptions
);

// Configuration validation
export const validateSupabaseConfig = () => {
  const errors: string[] = [];
  
  if (!supabaseUrl || supabaseUrl === 'http://localhost:54321') {
    errors.push('VITE_SUPABASE_URL is not configured');
  }
  
  if (!supabaseAnonKey || supabaseAnonKey === 'demo-key') {
    errors.push('VITE_SUPABASE_ANON_KEY is not configured');
  }
  
  // Validate URL format
  try {
    new URL(supabaseUrl);
  } catch {
    errors.push('VITE_SUPABASE_URL is not a valid URL');
  }
  
  // Validate redirect URL
  try {
    new URL(authConfig.redirectUrl);
  } catch {
    errors.push('VITE_AUTH_REDIRECT_URL is not a valid URL');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Helper function to check if Supabase is properly configured
export const isSupabaseConfigured = (): boolean => {
  const validation = validateSupabaseConfig();
  return validation.isValid;
};

// Demo mode fallback
export const isDemoMode = authFeatures.demoMode || !isSupabaseConfigured();

// OAuth URL generators with proper error handling
export const getOAuthUrl = async (
  provider: 'google' | 'github',
  options?: {
    redirectTo?: string;
    scopes?: string;
    queryParams?: Record<string, string>;
  }
) => {
  if (isDemoMode) {
    throw new Error('OAuth not available in demo mode');
  }
  
  const providerConfig = oauthProviders[provider];
  if (!providerConfig.enabled) {
    throw new Error(`${provider} OAuth is disabled`);
  }
  
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: options?.redirectTo || authConfig.redirectUrl,
        scopes: options?.scopes || providerConfig.scopes,
        queryParams: options?.queryParams,
      },
    });
    
    if (error) {
      throw error;
    }
    
    return data.url;
  } catch (error) {
    console.error(`Error generating ${provider} OAuth URL:`, error);
    throw error;
  }
};

// Session management utilities
export const getSession = async () => {
  if (isDemoMode) {
    return null;
  }
  
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error('Error getting session:', error);
      return null;
    }
    return data.session;
  } catch (error) {
    console.error('Error getting session:', error);
    return null;
  }
};

// Enhanced session refresh with retry logic
export const refreshSession = async (maxRetries = 3) => {
  if (isDemoMode) {
    return null;
  }
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const { data, error } = await supabase.auth.refreshSession();
      
      if (error) {
        if (attempt === maxRetries) {
          throw error;
        }
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        continue;
      }
      
      return data.session;
    } catch (error) {
      if (attempt === maxRetries) {
        console.error('Failed to refresh session after', maxRetries, 'attempts:', error);
        throw error;
      }
    }
  }
  
  return null;
};

// Client health check
export const checkSupabaseHealth = async () => {
  try {
    const response = await fetch(`${supabaseUrl}/health`);
    return response.ok;
  } catch {
    return false;
  }
};

// Export configuration for use in other modules
export { authConfig };

// Type exports for enhanced configuration
export type OAuthProvider = keyof typeof oauthProviders;
export type AuthConfig = typeof authConfig;
export type AuthFeatures = typeof authFeatures;
export type RateLimitConfig = typeof rateLimitConfig;

// Constants
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'supabase.auth.token',
  DEMO_MODE: 'brain-spark.demo-mode',
  RATE_LIMIT: 'brain-spark.rate-limit',
} as const;

// Error types
export class SupabaseConfigError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'SupabaseConfigError';
  }
}

export class AuthRateLimitError extends Error {
  constructor(
    message: string,
    public readonly retryAfter: number
  ) {
    super(message);
    this.name = 'AuthRateLimitError';
  }
}