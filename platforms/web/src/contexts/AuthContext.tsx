import React, { createContext, useContext, useEffect, useState } from 'react';
import type { AuthState } from '../types';
import { AuthService, type AuthUser } from '../services/auth';

interface AuthContextType extends AuthState {
  signIn: (provider: 'github' | 'google' | 'demo') => Promise<void>;
  signOut: () => Promise<void>;
  user: AuthUser | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Set up auth state listener
    const { unsubscribe } = AuthService.onAuthStateChange((user) => {
      setUser(user);
      setIsLoading(false);
    });

    // Get current user on mount
    AuthService.getCurrentUser().then((user) => {
      setUser(user);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (provider: 'github' | 'google' | 'demo') => {
    setIsLoading(true);
    
    try {
      let result;
      
      switch (provider) {
        case 'demo':
          result = await AuthService.signInDemo();
          break;
        case 'github':
          result = await AuthService.signInWithGitHub();
          break;
        case 'google':
          result = await AuthService.signInWithGoogle();
          break;
        default:
          throw new Error(`Unsupported provider: ${provider}`);
      }

      if (result.error) {
        throw result.error;
      }

      if (result.user) {
        setUser(result.user);
      }
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    
    try {
      const { error } = await AuthService.signOut();
      
      if (error) {
        console.error('Sign out error:', error);
        throw error;
      }
      
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    signIn,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};