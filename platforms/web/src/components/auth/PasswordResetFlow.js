import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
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
const PasswordResetFlow = ({ mode, onComplete }) => {
    const { resetPassword, updatePassword } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState(null);
    const resetForm = useForm({
        resolver: zodResolver(resetSchema),
    });
    const updateForm = useForm({
        resolver: zodResolver(updatePasswordSchema),
    });
    const handleResetRequest = async (data) => {
        setIsLoading(true);
        setError(null);
        try {
            await resetPassword(data.email);
            setIsSuccess(true);
        }
        catch (err) {
            setError(err.message || 'Failed to send reset email');
        }
        finally {
            setIsLoading(false);
        }
    };
    const handlePasswordUpdate = async (data) => {
        setIsLoading(true);
        setError(null);
        try {
            await updatePassword(data.password);
            setIsSuccess(true);
            onComplete?.();
        }
        catch (err) {
            setError(err.message || 'Failed to update password');
        }
        finally {
            setIsLoading(false);
        }
    };
    if (isSuccess && mode === 'request') {
        return (_jsx(Card, { className: "max-w-md mx-auto", children: _jsxs(CardContent, { className: "text-center p-6", children: [_jsx("div", { className: "text-green-600 mb-4", children: _jsx("svg", { className: "w-16 h-16 mx-auto", fill: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsx("h3", { className: "text-lg font-semibold text-ink-900 mb-2", children: "Check Your Email" }), _jsx("p", { className: "text-ink-600", children: "We've sent password reset instructions to your email address." })] }) }));
    }
    if (isSuccess && mode === 'update') {
        return (_jsx(Card, { className: "max-w-md mx-auto", children: _jsxs(CardContent, { className: "text-center p-6", children: [_jsx("div", { className: "text-green-600 mb-4", children: _jsx("svg", { className: "w-16 h-16 mx-auto", fill: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsx("h3", { className: "text-lg font-semibold text-ink-900 mb-2", children: "Password Updated" }), _jsx("p", { className: "text-ink-600", children: "Your password has been successfully updated." })] }) }));
    }
    return (_jsxs(Card, { className: "max-w-md mx-auto", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: mode === 'request' ? 'Reset Password' : 'Update Password' }) }), _jsx(CardContent, { children: mode === 'request' ? (_jsxs("form", { onSubmit: resetForm.handleSubmit(handleResetRequest), className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-ink-700 mb-1", children: "Email Address" }), _jsx(Input, { type: "email", ...resetForm.register('email'), placeholder: "Enter your email", className: resetForm.formState.errors.email ? 'border-red-500' : '' }), resetForm.formState.errors.email && (_jsx("p", { className: "text-red-500 text-sm mt-1", children: resetForm.formState.errors.email.message }))] }), error && (_jsx("div", { className: "text-red-600 text-sm p-3 bg-red-50 rounded-md", children: error })), _jsx(Button, { type: "submit", disabled: isLoading, className: "w-full bg-sage-600 hover:bg-sage-700", children: isLoading ? 'Sending...' : 'Send Reset Email' })] })) : (_jsxs("form", { onSubmit: updateForm.handleSubmit(handlePasswordUpdate), className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-ink-700 mb-1", children: "New Password" }), _jsx(Input, { type: "password", ...updateForm.register('password'), placeholder: "Enter new password", className: updateForm.formState.errors.password ? 'border-red-500' : '' }), updateForm.formState.errors.password && (_jsx("p", { className: "text-red-500 text-sm mt-1", children: updateForm.formState.errors.password.message }))] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-ink-700 mb-1", children: "Confirm Password" }), _jsx(Input, { type: "password", ...updateForm.register('confirmPassword'), placeholder: "Confirm new password", className: updateForm.formState.errors.confirmPassword ? 'border-red-500' : '' }), updateForm.formState.errors.confirmPassword && (_jsx("p", { className: "text-red-500 text-sm mt-1", children: updateForm.formState.errors.confirmPassword.message }))] }), error && (_jsx("div", { className: "text-red-600 text-sm p-3 bg-red-50 rounded-md", children: error })), _jsx(Button, { type: "submit", disabled: isLoading, className: "w-full bg-sage-600 hover:bg-sage-700", children: isLoading ? 'Updating...' : 'Update Password' })] })) })] }));
};
export default PasswordResetFlow;
