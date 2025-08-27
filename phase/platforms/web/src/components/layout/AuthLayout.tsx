import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-cream-50 paper-texture flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="heading-serif text-4xl text-ink-900 mb-2">
            Second Brain
          </h1>
          <p className="text-ink-600 text-sm">
            Your intelligent bookmark and knowledge management system
          </p>
        </div>

        {/* Content */}
        <div className="bg-white stationery-shadow rounded-lg p-8">
          {children}
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-ink-500">
          <p>Built with Japanese stationery aesthetic</p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;