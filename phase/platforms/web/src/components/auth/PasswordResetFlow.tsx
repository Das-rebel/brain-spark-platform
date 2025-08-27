import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from '../ui';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const resetSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
});

const updatePasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type ResetFormData = z.infer<typeof resetSchema>;
type UpdatePasswordFormData = z.infer<typeof updatePasswordSchema>;

interface PasswordResetFlowProps {
  mode: 'request' | 'update';
  onComplete?: () => void;
}

const PasswordResetFlow: React.FC<PasswordResetFlowProps> = ({ mode, onComplete }) => {
  const { resetPassword, updatePassword } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
  });

  const updateForm = useForm<UpdatePasswordFormData>({
    resolver: zodResolver(updatePasswordSchema),
  });

  const handleResetRequest = async (data: ResetFormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await resetPassword(data.email);
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordUpdate = async (data: UpdatePasswordFormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      await updatePassword(data.password);
      setIsSuccess(true);
      onComplete?.();
    } catch (err: any) {
      setError(err.message || 'Failed to update password');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess && mode === 'request') {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="text-center p-6">
          <div className="text-green-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-ink-900 mb-2">
            Check Your Email
          </h3>
          <p className="text-ink-600">
            We've sent password reset instructions to your email address.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (isSuccess && mode === 'update') {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="text-center p-6">
          <div className="text-green-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-ink-900 mb-2">
            Password Updated
          </h3>
          <p className="text-ink-600">
            Your password has been successfully updated.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>
          {mode === 'request' ? 'Reset Password' : 'Update Password'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {mode === 'request' ? (
          <form onSubmit={resetForm.handleSubmit(handleResetRequest)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">
                Email Address
              </label>
              <Input
                type="email"
                {...resetForm.register('email')}
                placeholder="Enter your email"
                className={resetForm.formState.errors.email ? 'border-red-500' : ''}
              />
              {resetForm.formState.errors.email && (
                <p className="text-red-500 text-sm mt-1">
                  {resetForm.formState.errors.email.message}
                </p>
              )}
            </div>

            {error && (
              <div className="text-red-600 text-sm p-3 bg-red-50 rounded-md">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-sage-600 hover:bg-sage-700"
            >
              {isLoading ? 'Sending...' : 'Send Reset Email'}
            </Button>
          </form>
        ) : (
          <form onSubmit={updateForm.handleSubmit(handlePasswordUpdate)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">
                New Password
              </label>
              <Input
                type="password"
                {...updateForm.register('password')}
                placeholder="Enter new password"
                className={updateForm.formState.errors.password ? 'border-red-500' : ''}
              />
              {updateForm.formState.errors.password && (
                <p className="text-red-500 text-sm mt-1">
                  {updateForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">
                Confirm Password
              </label>
              <Input
                type="password"
                {...updateForm.register('confirmPassword')}
                placeholder="Confirm new password"
                className={updateForm.formState.errors.confirmPassword ? 'border-red-500' : ''}
              />
              {updateForm.formState.errors.confirmPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {updateForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>

            {error && (
              <div className="text-red-600 text-sm p-3 bg-red-50 rounded-md">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-sage-600 hover:bg-sage-700"
            >
              {isLoading ? 'Updating...' : 'Update Password'}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
};

export default PasswordResetFlow;