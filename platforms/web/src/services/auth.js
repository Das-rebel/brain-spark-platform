import { supabase, isDemoMode } from '../lib/supabase';
import { DatabaseService } from './database';
export class AuthService {
    // Demo user for demo mode
    static demoUser = {
        id: 'demo-user-id',
        email: 'demo@example.com',
        name: 'Demo User',
        avatar_url: null,
        provider: 'demo',
    };
    // Get current user
    static async getCurrentUser() {
        if (isDemoMode) {
            return this.demoUser;
        }
        try {
            const { data: { user }, error } = await supabase.auth.getUser();
            if (error || !user) {
                return null;
            }
            return this.mapSupabaseUserToAuthUser(user);
        }
        catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
    }
    // Sign in with GitHub
    static async signInWithGitHub() {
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
        }
        catch (error) {
            return {
                user: null,
                error: error
            };
        }
    }
    // Sign in with Google
    static async signInWithGoogle() {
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
        }
        catch (error) {
            return {
                user: null,
                error: error
            };
        }
    }
    // Demo sign in
    static async signInDemo() {
        // Always return demo user for demo sign in
        return { user: this.demoUser, error: null };
    }
    // Generic sign in with provider
    static async signInWithProvider(provider) {
        switch (provider) {
            case 'github':
                return this.signInWithGitHub();
            case 'google':
                return this.signInWithGoogle();
            case 'demo':
                return this.signInDemo();
            default:
                return { user: null, error: { message: `Unsupported provider: ${provider}` } };
        }
    }
    // Sign out
    static async signOut() {
        if (isDemoMode) {
            return { error: null };
        }
        try {
            const { error } = await supabase.auth.signOut();
            return { error };
        }
        catch (error) {
            return { error: error };
        }
    }
    // Listen to auth state changes
    static onAuthStateChange(callback) {
        if (isDemoMode) {
            // In demo mode, just call callback with demo user
            callback(this.demoUser);
            return { unsubscribe: () => { } };
        }
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_, session) => {
            if (session?.user) {
                const authUser = this.mapSupabaseUserToAuthUser(session.user);
                // Create or update user profile
                await this.ensureUserProfile(authUser);
                callback(authUser);
            }
            else {
                callback(null);
            }
        });
        return {
            unsubscribe: () => {
                subscription.unsubscribe();
            },
        };
    }
    // Helper to map Supabase user to our AuthUser type
    static mapSupabaseUserToAuthUser(user) {
        return {
            id: user.id,
            email: user.email || '',
            name: user.user_metadata?.full_name || user.user_metadata?.name || user.email || 'User',
            avatar_url: user.user_metadata?.avatar_url,
            provider: user.app_metadata?.provider,
        };
    }
    // Ensure user profile exists in database
    static async ensureUserProfile(user) {
        if (isDemoMode) {
            return;
        }
        try {
            // Create/update user record
            await DatabaseService.upsertUser({
                id: user.id,
                email: user.email,
                display_name: user.name,
                avatar_url: user.avatar_url || null,
                github_username: user.provider === 'github' ? user.email.split('@')[0] : null,
                google_id: user.provider === 'google' ? user.id : null,
                subscription_tier: 'free',
                preferences: {},
            });
            // Create/update user profile with default settings
            await DatabaseService.upsertUserProfile({
                user_id: user.id,
                bio: null,
                website_url: null,
                location: null,
                timezone: 'UTC',
                language: 'en',
                theme: 'light',
                email_notifications: true,
                push_notifications: true,
                marketing_emails: false,
            });
            // Initialize user preferences with defaults
            await DatabaseService.updateUserPreferences(user.id, {
                dashboard_layout: {},
                bookmark_view: 'grid',
                items_per_page: 25,
                auto_save_enabled: true,
                keyboard_shortcuts_enabled: true,
                ai_suggestions_enabled: true,
                collaboration_enabled: true,
            });
        }
        catch (error) {
            console.error('Error ensuring user profile:', error);
        }
    }
    // Get OAuth URL for manual handling
    static async getOAuthUrl(provider) {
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
        }
        catch (error) {
            console.error('Error getting OAuth URL:', error);
            return null;
        }
    }
    // Handle OAuth callback
    static async handleOAuthCallback() {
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
        }
        catch (error) {
            return {
                user: null,
                error: error
            };
        }
    }
    // Check if user is authenticated
    static async isAuthenticated() {
        if (isDemoMode) {
            return true;
        }
        try {
            const { data: { session } } = await supabase.auth.getSession();
            return !!session?.user;
        }
        catch (error) {
            console.error('Error checking authentication:', error);
            return false;
        }
    }
    // Reset password
    static async resetPassword(email) {
        if (isDemoMode) {
            // In demo mode, simulate successful password reset
            console.log('Demo mode: Password reset email would be sent to:', email);
            return { error: null };
        }
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/auth/callback?type=password_reset`,
            });
            return { error };
        }
        catch (error) {
            return { error: error };
        }
    }
    // Update password (requires authenticated user)
    static async updatePassword(password) {
        if (isDemoMode) {
            // In demo mode, simulate successful password update
            console.log('Demo mode: Password would be updated for demo user');
            return { error: null };
        }
        try {
            const { error } = await supabase.auth.updateUser({
                password: password,
            });
            return { error };
        }
        catch (error) {
            return { error: error };
        }
    }
    // Sign in with email and password
    static async signInWithEmail(email, password) {
        if (isDemoMode) {
            // In demo mode, check if it's the demo credentials
            if (email === 'demo@brainspark.com' || email === 'demo@example.com') {
                return { user: this.demoUser, error: null };
            }
            else {
                return {
                    user: null,
                    error: { message: 'In demo mode, use demo@brainspark.com or try OAuth providers' }
                };
            }
        }
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });
            if (error || !data.user) {
                return { user: null, error };
            }
            const authUser = this.mapSupabaseUserToAuthUser(data.user);
            await this.ensureUserProfile(authUser);
            return { user: authUser, error: null };
        }
        catch (error) {
            return {
                user: null,
                error: error
            };
        }
    }
    // Sign up with email and password
    static async signUpWithEmail(email, password, metadata) {
        if (isDemoMode) {
            // In demo mode, return demo user for any signup attempt
            console.log('Demo mode: User signup simulated for:', email);
            return { user: this.demoUser, error: null };
        }
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        name: metadata?.name || email.split('@')[0],
                    },
                    emailRedirectTo: `${window.location.origin}/auth/callback?type=signup`,
                },
            });
            if (error || !data.user) {
                return { user: null, error };
            }
            // Handle case where email confirmation is required
            if (!data.session) {
                return {
                    user: null,
                    error: {
                        message: 'Please check your email and click the confirmation link to complete registration.',
                    },
                };
            }
            const authUser = this.mapSupabaseUserToAuthUser(data.user);
            await this.ensureUserProfile(authUser);
            return { user: authUser, error: null };
        }
        catch (error) {
            return {
                user: null,
                error: error
            };
        }
    }
}
