import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui';
import { FormInput } from './FormInput';
import { FormCheckbox } from './FormCheckbox';
import { registerSchema } from './validation-schemas';
import { clsx } from 'clsx';
export const RegisterForm = ({ onToggleForm, className, }) => {
    const { signIn } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [authError, setAuthError] = useState(null);
    const { register, handleSubmit, formState: { errors, isSubmitting }, setError, clearErrors, watch, } = useForm({
        resolver: zodResolver(registerSchema),
        mode: 'onBlur',
    });
    // Watch password to provide real-time feedback
    const password = watch('password');
    const confirmPassword = watch('confirmPassword');
    const getPasswordStrength = (pwd) => {
        if (!pwd)
            return { strength: 0, label: '', color: '' };
        let strength = 0;
        const checks = {
            length: pwd.length >= 8,
            lowercase: /[a-z]/.test(pwd),
            uppercase: /[A-Z]/.test(pwd),
            numbers: /\d/.test(pwd),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(pwd),
        };
        strength = Object.values(checks).filter(Boolean).length;
        const levels = [
            { strength: 0, label: '', color: '' },
            { strength: 1, label: 'Very Weak', color: 'text-red-500' },
            { strength: 2, label: 'Weak', color: 'text-orange-500' },
            { strength: 3, label: 'Fair', color: 'text-yellow-500' },
            { strength: 4, label: 'Good', color: 'text-blue-500' },
            { strength: 5, label: 'Strong', color: 'text-green-500' },
        ];
        return levels[strength];
    };
    const passwordStrength = getPasswordStrength(password || '');
    const onSubmit = async (data) => {
        try {
            setIsLoading(true);
            setAuthError(null);
            clearErrors();
            // Import and use the AuthService directly for email/password registration
            const { AuthService } = await import('../../services/auth');
            const fullName = `${data.firstName} ${data.lastName}`.trim();
            const result = await AuthService.signUpWithEmail(data.email, data.password, { name: fullName });
            if (result.error) {
                const errorMessage = result.error.message || 'Registration failed';
                setAuthError(errorMessage);
                // Set form-level errors based on the type of error
                if (errorMessage.toLowerCase().includes('email')) {
                    setError('email', { message: 'Email already exists or is invalid' });
                }
                else if (errorMessage.toLowerCase().includes('password')) {
                    setError('password', { message: 'Password does not meet requirements' });
                }
                return;
            }
            // Handle email confirmation required case
            if (result.error?.message?.includes('email')) {
                setAuthError('Registration successful! Please check your email and click the confirmation link to complete registration.');
                return;
            }
            // If successful, the AuthContext will handle the user state update
            console.log('Email registration successful:', result.user);
            // Show success message and potentially redirect
            setAuthError(null);
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Registration failed';
            setAuthError(errorMessage);
            // Set form-level errors based on the type of error
            if (errorMessage.toLowerCase().includes('email')) {
                setError('email', { message: 'Email already exists or is invalid' });
            }
            else if (errorMessage.toLowerCase().includes('password')) {
                setError('password', { message: 'Password does not meet requirements' });
            }
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleOAuthSignIn = async (provider) => {
        try {
            setIsLoading(true);
            setAuthError(null);
            await signIn(provider);
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Sign up failed';
            setAuthError(errorMessage);
        }
        finally {
            setIsLoading(false);
        }
    };
    return (_jsxs("div", { className: clsx('space-y-6', className), children: [_jsxs("div", { className: "text-center space-y-2", children: [_jsx("h2", { className: "text-3xl font-serif text-japanese-ink", children: "Create Your Account" }), _jsx("p", { className: "text-muted-foreground", children: "Join us and start building your knowledge vault" })] }), authError && (_jsx("div", { className: "bg-destructive-default/10 border border-destructive-default/20 rounded-base p-4", role: "alert", "aria-live": "polite", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("svg", { className: "h-5 w-5 text-destructive-default flex-shrink-0", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }), _jsx("p", { className: "text-sm text-destructive-default", children: authError })] }) })), _jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "space-y-4", noValidate: true, children: [_jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [_jsx(FormInput, { ...register('firstName'), label: "First name", placeholder: "Enter your first name", error: errors.firstName?.message, required: true, autoComplete: "given-name", disabled: isLoading }), _jsx(FormInput, { ...register('lastName'), label: "Last name", placeholder: "Enter your last name", error: errors.lastName?.message, required: true, autoComplete: "family-name", disabled: isLoading })] }), _jsx(FormInput, { ...register('email'), label: "Email address", type: "email", placeholder: "Enter your email", error: errors.email?.message, required: true, autoComplete: "email", disabled: isLoading }), _jsx(FormInput, { ...register('password'), label: "Password", type: "password", placeholder: "Create a strong password", error: errors.password?.message, required: true, autoComplete: "new-password", disabled: isLoading, showPasswordToggle: true, helperText: password && passwordStrength.strength > 0
                            ? `Password strength: ${passwordStrength.label}`
                            : 'Must be at least 8 characters with mix of letters, numbers, and symbols' }), password && (_jsxs("div", { className: "space-y-2", children: [_jsx("div", { className: "flex gap-1", children: [1, 2, 3, 4, 5].map((level) => (_jsx("div", { className: clsx('h-1 flex-1 rounded-full transition-colors', passwordStrength.strength >= level
                                        ? passwordStrength.strength <= 2
                                            ? 'bg-red-500'
                                            : passwordStrength.strength <= 3
                                                ? 'bg-yellow-500'
                                                : passwordStrength.strength <= 4
                                                    ? 'bg-blue-500'
                                                    : 'bg-green-500'
                                        : 'bg-muted-default') }, level))) }), passwordStrength.label && (_jsx("p", { className: clsx('text-xs', passwordStrength.color), children: passwordStrength.label }))] })), _jsx(FormInput, { ...register('confirmPassword'), label: "Confirm password", type: "password", placeholder: "Confirm your password", error: errors.confirmPassword?.message, required: true, autoComplete: "new-password", disabled: isLoading, showPasswordToggle: true }), confirmPassword && password && (_jsx("div", { className: "flex items-center gap-2 text-sm", children: password === confirmPassword ? (_jsxs(_Fragment, { children: [_jsx("svg", { className: "h-4 w-4 text-green-500", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 13l4 4L19 7" }) }), _jsx("span", { className: "text-green-600", children: "Passwords match" })] })) : (_jsxs(_Fragment, { children: [_jsx("svg", { className: "h-4 w-4 text-red-500", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M6 18L18 6M6 6l12 12" }) }), _jsx("span", { className: "text-red-600", children: "Passwords don't match" })] })) })), _jsxs("div", { className: "space-y-3", children: [_jsx(FormCheckbox, { ...register('acceptTerms'), error: errors.acceptTerms?.message, disabled: isLoading, label: _jsxs("span", { children: ["I agree to the", ' ', _jsx("a", { href: "#", className: "text-primary-default hover:text-primary-600 underline", target: "_blank", rel: "noopener noreferrer", children: "Terms of Service" }), ' ', "and", ' ', _jsx("a", { href: "#", className: "text-primary-default hover:text-primary-600 underline", target: "_blank", rel: "noopener noreferrer", children: "Privacy Policy" })] }) }), _jsx(FormCheckbox, { ...register('allowMarketing'), disabled: isLoading, label: "I'd like to receive updates about new features and tips" })] }), _jsx(Button, { type: "submit", className: "w-full", size: "lg", disabled: isLoading || isSubmitting, children: isLoading ? (_jsxs(_Fragment, { children: [_jsxs("svg", { className: "animate-spin -ml-1 mr-3 h-5 w-5", fill: "none", viewBox: "0 0 24 24", "aria-hidden": "true", children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" })] }), "Creating account..."] })) : ('Create Account') })] }), _jsxs("div", { className: "relative", children: [_jsx("div", { className: "absolute inset-0 flex items-center", children: _jsx("div", { className: "w-full border-t border-border" }) }), _jsx("div", { className: "relative flex justify-center text-sm", children: _jsx("span", { className: "px-2 bg-base-background text-muted-foreground", children: "Or sign up with" }) })] }), _jsxs("div", { className: "grid grid-cols-1 gap-3 sm:grid-cols-2", children: [_jsxs(Button, { type: "button", variant: "outline", onClick: () => handleOAuthSignIn('github'), disabled: isLoading, className: "flex items-center justify-center gap-2", children: [_jsx("svg", { className: "w-5 h-5", fill: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { d: "M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" }) }), "GitHub"] }), _jsxs(Button, { type: "button", variant: "outline", onClick: () => handleOAuthSignIn('google'), disabled: isLoading, className: "flex items-center justify-center gap-2", children: [_jsxs("svg", { className: "w-5 h-5", viewBox: "0 0 24 24", "aria-hidden": "true", children: [_jsx("path", { fill: "#4285F4", d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" }), _jsx("path", { fill: "#34A853", d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" }), _jsx("path", { fill: "#FBBC05", d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" }), _jsx("path", { fill: "#EA4335", d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" })] }), "Google"] })] }), onToggleForm && (_jsxs("div", { className: "text-center text-sm", children: [_jsx("span", { className: "text-muted-foreground", children: "Already have an account?" }), ' ', _jsx("button", { type: "button", onClick: onToggleForm, className: "text-primary-default hover:text-primary-600 underline font-medium", disabled: isLoading, children: "Sign in instead" })] }))] }));
};
