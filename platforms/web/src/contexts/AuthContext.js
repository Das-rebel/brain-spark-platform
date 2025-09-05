import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    // Initialize auth state
    useEffect(() => {
        // Get initial session
        const getInitialSession = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.user) {
                    setUser({
                        id: session.user.id,
                        email: session.user.email || '',
                        name: session.user.user_metadata?.full_name || session.user.user_metadata?.name
                    });
                }
            }
            catch (error) {
                console.error('Error getting initial session:', error);
            }
            finally {
                setIsLoading(false);
            }
        };
        getInitialSession();
        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log('Auth state changed:', event, session?.user?.email);
            if (event === 'SIGNED_IN' && session?.user) {
                setUser({
                    id: session.user.id,
                    email: session.user.email || '',
                    name: session.user.user_metadata?.full_name || session.user.user_metadata?.name
                });
            }
            else if (event === 'SIGNED_OUT') {
                setUser(null);
            }
            setIsLoading(false);
        });
        return () => subscription.unsubscribe();
    }, []);
    const signInWithOAuth = async (provider) => {
        try {
            setIsLoading(true);
            console.log(`Starting OAuth sign-in with ${provider}...`);
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider,
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                }
            });
            if (error) {
                console.error(`OAuth error with ${provider}:`, error);
                alert(`OAuth error: ${error.message}`);
            }
            else {
                console.log(`OAuth initiated with ${provider}:`, data);
                // The redirect will happen automatically
            }
        }
        catch (error) {
            console.error(`Unexpected error during ${provider} OAuth:`, error);
            alert(`Unexpected error: ${error}`);
        }
        finally {
            setIsLoading(false);
        }
    };
    const signOut = async () => {
        try {
            setIsLoading(true);
            const { error } = await supabase.auth.signOut();
            if (error) {
                console.error('Sign out error:', error);
                alert(`Sign out error: ${error.message}`);
            }
            else {
                setUser(null);
                console.log('Successfully signed out');
            }
        }
        catch (error) {
            console.error('Unexpected sign out error:', error);
            alert(`Unexpected error: ${error}`);
        }
        finally {
            setIsLoading(false);
        }
    };
    const value = {
        user,
        isAuthenticated: !!user,
        isLoading,
        signInWithOAuth,
        signOut,
    };
    return (_jsx(AuthContext.Provider, { value: value, children: children }));
};
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
