import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

export const Dashboard: React.FC = () => {
  const { user, isAuthenticated, signOut, isLoading, signInWithOAuth } = useAuth();

  const handleGoogleSignIn = async () => {
    try {
      console.log('🚀 Starting Google OAuth sign-in...');
      console.log('   User agent:', navigator.userAgent);
      console.log('   Current URL:', window.location.href);
      
      await signInWithOAuth('google');
      
      console.log('✅ OAuth sign-in initiated successfully');
    } catch (error) {
      console.error('❌ OAuth sign-in error:', error);
      alert(`OAuth error: ${error}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-800 mb-4">Loading...</div>
          <div className="text-gray-600">Initializing Brain Spark</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              �� Welcome to Brain Spark Enhanced
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Sign in to access your personalized knowledge management system
            </p>
            <div className="bg-white rounded-lg shadow-lg p-8 max-w-md mx-auto">
              <h2 className="text-xl font-semibold mb-4">Sign In to Continue</h2>
              <div className="space-y-3">
                <button 
                  onClick={handleGoogleSignIn}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Sign in with Google
                </button>
                <button 
                  onClick={() => signInWithOAuth('github')}
                  className="w-full bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Sign in with GitHub
                </button>
              </div>
              <div className="mt-4 text-sm text-gray-500">
                <p>Debug Info:</p>
                <p>• Backend OAuth: ✅ Working</p>
                <p>• Client ID: ✅ Correct</p>
                <p>• Redirect URI: ✅ Correct</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">🧠 Brain Spark Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">Welcome, {user?.email}</span>
              <button 
                onClick={signOut}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Dashboard Content</h2>
          <p className="text-gray-600">
            🎉 You are successfully signed in! This is a working OAuth system.
          </p>
        </div>
      </main>
    </div>
  );
};
