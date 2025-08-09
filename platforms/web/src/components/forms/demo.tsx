import React from 'react';
import { LoginForm, RegisterForm, PasswordResetForm } from './index';

// Demo component to test forms
export const FormsDemo: React.FC = () => {
  const [currentForm, setCurrentForm] = React.useState<'login' | 'register' | 'reset'>('login');

  return (
    <div className="max-w-md mx-auto p-4 space-y-4">
      <div className="flex gap-2 mb-6">
        <button 
          onClick={() => setCurrentForm('login')}
          className={`px-4 py-2 rounded ${currentForm === 'login' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
        >
          Login
        </button>
        <button 
          onClick={() => setCurrentForm('register')}
          className={`px-4 py-2 rounded ${currentForm === 'register' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
        >
          Register
        </button>
        <button 
          onClick={() => setCurrentForm('reset')}
          className={`px-4 py-2 rounded ${currentForm === 'reset' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
        >
          Reset
        </button>
      </div>

      {currentForm === 'login' && (
        <LoginForm 
          onToggleForm={() => setCurrentForm('register')}
          onForgotPassword={() => setCurrentForm('reset')}
        />
      )}
      
      {currentForm === 'register' && (
        <RegisterForm 
          onToggleForm={() => setCurrentForm('login')}
        />
      )}
      
      {currentForm === 'reset' && (
        <PasswordResetForm 
          onBackToLogin={() => setCurrentForm('login')}
        />
      )}
    </div>
  );
};