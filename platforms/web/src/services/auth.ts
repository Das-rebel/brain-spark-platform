import { supabase, isDemoMode } from '../lib/supabase';
import type { User, AuthError } from '@supabase/supabase-js';
import { DatabaseService } from './database';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar_url?: string | null;
  provider?: string;
}

export class AuthService {
  // Demo user for demo mode
  private static demoUser: AuthUser = {
    id: 'demo-user-id',
    email: 'demo@example.com',
    name: 'Demo User',
    avatar_url: null,
    provider: 'demo',
  };

  // Get current user
  static async getCurrentUser(): Promise<AuthUser | null> {
    if (isDemoMode) {
      return this.demoUser;
    }

    try {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) {
        return null;
      }

      return this.mapSupabaseUserToAuthUser(user);
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  // Sign in with GitHub
  static async signInWithGitHub(): Promise<{ user: AuthUser | null; error: AuthError | null }> {
    if (isDemoMode) {
      return { user: this.demoUser, error: null };
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        return { user: null, error };
      }

      // OAuth redirect will handle the user session
      return { user: null, error: null };
    } catch (error) {
      return { 
        user: null, 
        error: error as AuthError 
      };
    }
  }

  // Sign in with Google
  static async signInWithGoogle(): Promise<{ user: AuthUser | null; error: AuthError | null }> {
    if (isDemoMode) {
      return { user: this.demoUser, error: null };
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        return { user: null, error };
      }

      // OAuth redirect will handle the user session
      return { user: null, error: null };
    } catch (error) {
      return { 
        user: null, 
        error: error as AuthError 
      };
    }
  }

  // Demo sign in
  static async signInDemo(): Promise<{ user: AuthUser | null; error: AuthError | null }> {
    // Always return demo user for demo sign in
    return { user: this.demoUser, error: null };
  }

  // Generic sign in with provider
  static async signInWithProvider(provider: 'github' | 'google' | 'demo'): Promise<{ user: AuthUser | null; error: AuthError | null }> {
    switch (provider) {
      case 'github':
        return this.signInWithGitHub();
      case 'google':
        return this.signInWithGoogle();
      case 'demo':
        return this.signInDemo();
      default:
        return { user: null, error: { message: `Unsupported provider: ${provider}` } as AuthError };
    }
  }

  // Sign out
  static async signOut(): Promise<{ error: AuthError | null }> {
    if (isDemoMode) {
      return { error: null };
    }

    try {
      const { error } = await supabase.auth.signOut();
      return { error };
    } catch (error) {
      return { error: error as AuthError };
    }
  }

  // Listen to auth state changes
  static onAuthStateChange(
    callback: (user: AuthUser | null) => void
  ): { unsubscribe: () => void } {
    if (isDemoMode) {
      // In demo mode, just call callback with demo user
      callback(this.demoUser);
      return { unsubscribe: () => {} };
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_, session) => {
        if (session?.user) {
          const authUser = this.mapSupabaseUserToAuthUser(session.user);
          
          // Create or update user profile
          await this.ensureUserProfile(authUser);
          
          callback(authUser);
        } else {
          callback(null);
        }
      }
    );

    return {
      unsubscribe: () => {
        subscription.unsubscribe();
      },
    };
  }

  // Helper to map Supabase user to our AuthUser type
  private static mapSupabaseUserToAuthUser(user: User): AuthUser {
    return {
      id: user.id,
      email: user.email || '',
      name: user.user_metadata?.full_name || user.user_metadata?.name || user.email || 'User',
      avatar_url: user.user_metadata?.avatar_url,
      provider: user.app_metadata?.provider,
    };
  }

  // Ensure user profile exists in database
  private static async ensureUserProfile(user: AuthUser): Promise<void> {
    if (isDemoMode) {
      return;
    }

    try {
      // Check if profile exists
      const existingProfile = await DatabaseService.getProfile(user.id);

      if (!existingProfile) {
        // Create new profile
        await DatabaseService.createProfile({
          id: user.id,
          email: user.email,
          name: user.name,
          avatar_url: user.avatar_url || null,
        });
      } else {
        // Update existing profile with latest info
        await DatabaseService.updateProfile(user.id, {
          email: user.email,
          name: user.name,
          avatar_url: user.avatar_url || null,
        });
      }
    } catch (error) {
      console.error('Error ensuring user profile:', error);
    }
  }

  // Get OAuth URL for manual handling
  static async getOAuthUrl(provider: 'github' | 'google'): Promise<string | null> {
    if (isDemoMode) {
      return null;
    }

    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error || !data.url) {
        return null;
      }

      return data.url;
    } catch (error) {
      console.error('Error getting OAuth URL:', error);
      return null;
    }
  }

  // Handle OAuth callback
  static async handleOAuthCallback(): Promise<{ user: AuthUser | null; error: AuthError | null }> {
    if (isDemoMode) {
      return { user: this.demoUser, error: null };
    }

    try {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session?.user) {
        return { user: null, error };
      }

      const authUser = this.mapSupabaseUserToAuthUser(data.session.user);
      await this.ensureUserProfile(authUser);

      return { user: authUser, error: null };
    } catch (error) {
      return { 
        user: null, 
        error: error as AuthError 
      };
    }
  }

  // Check if user is authenticated
  static async isAuthenticated(): Promise<boolean> {
    if (isDemoMode) {
      return true;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      return !!session?.user;
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  }
}