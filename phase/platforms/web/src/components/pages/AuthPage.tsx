import React, { useState } from 'react';
import { Card, CardContent } from '../ui';
import { LoginForm, RegisterForm, PasswordResetForm } from '../forms';
import { clsx } from 'clsx';

type AuthMode = 'login' | 'register' | 'reset';

interface AuthPageProps {
  initialMode?: AuthMode;
  className?: string;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  className,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);

  const renderAuthForm = () => {
    switch (mode) {
      case 'register':
        return (
          <RegisterForm
            onToggleForm={() => setMode('login')}
          />
        );
      case 'reset':
        return (
          <PasswordResetForm
            onBackToLogin={() => setMode('login')}
          />
        );
      case 'login':
      default:
        return (
          <LoginForm
            onToggleForm={() => setMode('register')}
            onForgotPassword={() => setMode('reset')}
          />
        );
    }
  };

  return (
    <div className={clsx(
      'min-h-screen bg-gradient-to-br from-base-background to-japanese-washi',
      'flex items-center justify-center p-4',
      className
    )}>
      <div className="w-full max-w-md">
        {/* Brain Spark Logo/Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-japanese-sakura to-japanese-gold rounded-lg flex items-center justify-center shadow-soft">
              <svg
                className="w-7 h-7 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-serif text-japanese-ink">
                Brain Spark
              </h1>
              <p className="text-sm text-muted-foreground">
                Knowledge Management Platform
              </p>
            </div>
          </div>
        </div>

        {/* Auth Form Card */}
        <Card className="bg-base-card/80 backdrop-blur-sm border-japanese-gold/20 shadow-paper">
          <CardContent className="p-8">
            {renderAuthForm()}
          </CardContent>
        </Card>

        {/* Additional Features Notice */}
        <div className="mt-8 text-center text-xs text-muted-foreground">
          <p>
            Secure authentication powered by Supabase |{' '}
            <a
              href="#"
              className="text-japanese-sakura hover:text-japanese-sakuraDark underline"
            >
              Help & Support
            </a>
          </p>
        </div>
      </div>

      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Sakura Petals */}
        <div className="absolute top-20 left-10 w-6 h-6 bg-japanese-sakura/20 rounded-full blur-sm animate-pulse" />
        <div className="absolute top-40 right-20 w-4 h-4 bg-japanese-gold/30 rounded-full blur-sm animate-pulse delay-1000" />
        <div className="absolute bottom-32 left-1/4 w-5 h-5 bg-japanese-sakura/15 rounded-full blur-sm animate-pulse delay-2000" />
        <div className="absolute bottom-20 right-1/3 w-3 h-3 bg-japanese-gold/25 rounded-full blur-sm animate-pulse delay-3000" />
        
        {/* Subtle Paper Texture Overlay */}
        <div 
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>
    </div>
  );
};