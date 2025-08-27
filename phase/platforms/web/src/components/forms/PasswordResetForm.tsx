import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../ui';
import { FormInput } from './FormInput';
import { passwordResetSchema, PasswordResetFormData } from './validation-schemas';
import { clsx } from 'clsx';

interface PasswordResetFormProps {
  onBackToLogin?: () => void;
  className?: string;
}

export const PasswordResetForm: React.FC<PasswordResetFormProps> = ({
  onBackToLogin,
  className,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues,
  } = useForm<PasswordResetFormData>({
    resolver: zodResolver(passwordResetSchema),
    mode: 'onBlur',
  });

  const onSubmit = async (data: PasswordResetFormData) => {
    try {
      setIsLoading(true);
      setError(null);

      // Import and use the AuthService for password reset
      const { AuthService } = await import('../../services/auth');
      const result = await AuthService.resetPassword(data.email);
      
      if (result.error) {
        const errorMessage = result.error.message || 'Failed to send reset email';
        setError(errorMessage);
        return;
      }

      console.log('Password reset email sent for:', data.email);
      setIsSubmitted(true);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send reset email';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className={clsx('space-y-6 text-center', className)}>
        {/* Success State */}
        <div className="space-y-4">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-serif text-japanese-ink">
              Check Your Email
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              We've sent a password reset link to{' '}
              <span className="font-medium text-base-foreground">
                {getValues('email')}
              </span>
            </p>
          </div>
        </div>

        <div className="bg-japanese-washi border border-japanese-gold/20 rounded-base p-4 text-left">
          <h3 className="font-medium text-base-foreground mb-2">
            Didn't receive the email?
          </h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Check your spam or junk folder</li>
            <li>• Make sure you entered the correct email address</li>
            <li>• Wait a few minutes for the email to arrive</li>
          </ul>
        </div>

        <div className="space-y-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setIsSubmitted(false);
              setError(null);
            }}
            className="w-full"
          >
            Try Different Email
          </Button>
          
          {onBackToLogin && (
            <Button
              type="button"
              variant="ghost"
              onClick={onBackToLogin}
              className="w-full"
            >
              Back to Sign In
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={clsx('space-y-6', className)}>
      {/* Form Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-serif text-japanese-ink">
          Reset Your Password
        </h2>
        <p className="text-muted-foreground">
          Enter your email address and we'll send you a link to reset your password
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div 
          className="bg-destructive-default/10 border border-destructive-default/20 rounded-base p-4"
          role="alert"
          aria-live="polite"
        >
          <div className="flex items-center gap-3">
            <svg
              className="h-5 w-5 text-destructive-default flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-sm text-destructive-default">{error}</p>
          </div>
        </div>
      )}

      {/* Reset Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormInput
          {...register('email')}
          label="Email address"
          type="email"
          placeholder="Enter your email address"
          error={errors.email?.message}
          required
          autoComplete="email"
          disabled={isLoading}
          helperText="We'll send reset instructions to this email address"
        />

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={isLoading || isSubmitting}
        >
          {isLoading ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Sending reset link...
            </>
          ) : (
            'Send Reset Link'
          )}
        </Button>
      </form>

      {/* Back to Login */}
      {onBackToLogin && (
        <div className="text-center">
          <button
            type="button"
            onClick={onBackToLogin}
            className="text-sm text-muted-foreground hover:text-base-foreground underline"
            disabled={isLoading}
          >
            ← Back to sign in
          </button>
        </div>
      )}
    </div>
  );
};