import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../ui';
import { FormInput } from './FormInput';
import { passwordResetSchema } from './validation-schemas';
import { clsx } from 'clsx';
export const PasswordResetForm = ({ onBackToLogin, className, }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [error, setError] = useState(null);
    const { register, handleSubmit, formState: { errors, isSubmitting }, getValues, } = useForm({
        resolver: zodResolver(passwordResetSchema),
        mode: 'onBlur',
    });
    const onSubmit = async (data) => {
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
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to send reset email';
            setError(errorMessage);
        }
        finally {
            setIsLoading(false);
        }
    };
    if (isSubmitted) {
        return (_jsxs("div", { className: clsx('space-y-6 text-center', className), children: [_jsxs("div", { className: "space-y-4", children: [_jsx("div", { className: "mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center", children: _jsx("svg", { className: "w-8 h-8 text-green-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 13l4 4L19 7" }) }) }), _jsxs("div", { className: "space-y-2", children: [_jsx("h2", { className: "text-2xl font-serif text-japanese-ink", children: "Check Your Email" }), _jsxs("p", { className: "text-muted-foreground max-w-md mx-auto", children: ["We've sent a password reset link to", ' ', _jsx("span", { className: "font-medium text-base-foreground", children: getValues('email') })] })] })] }), _jsxs("div", { className: "bg-japanese-washi border border-japanese-gold/20 rounded-base p-4 text-left", children: [_jsx("h3", { className: "font-medium text-base-foreground mb-2", children: "Didn't receive the email?" }), _jsxs("ul", { className: "text-sm text-muted-foreground space-y-1", children: [_jsx("li", { children: "\u2022 Check your spam or junk folder" }), _jsx("li", { children: "\u2022 Make sure you entered the correct email address" }), _jsx("li", { children: "\u2022 Wait a few minutes for the email to arrive" })] })] }), _jsxs("div", { className: "space-y-3", children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => {
                                setIsSubmitted(false);
                                setError(null);
                            }, className: "w-full", children: "Try Different Email" }), onBackToLogin && (_jsx(Button, { type: "button", variant: "ghost", onClick: onBackToLogin, className: "w-full", children: "Back to Sign In" }))] })] }));
    }
    return (_jsxs("div", { className: clsx('space-y-6', className), children: [_jsxs("div", { className: "text-center space-y-2", children: [_jsx("h2", { className: "text-3xl font-serif text-japanese-ink", children: "Reset Your Password" }), _jsx("p", { className: "text-muted-foreground", children: "Enter your email address and we'll send you a link to reset your password" })] }), error && (_jsx("div", { className: "bg-destructive-default/10 border border-destructive-default/20 rounded-base p-4", role: "alert", "aria-live": "polite", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("svg", { className: "h-5 w-5 text-destructive-default flex-shrink-0", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }), _jsx("p", { className: "text-sm text-destructive-default", children: error })] }) })), _jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "space-y-4", noValidate: true, children: [_jsx(FormInput, { ...register('email'), label: "Email address", type: "email", placeholder: "Enter your email address", error: errors.email?.message, required: true, autoComplete: "email", disabled: isLoading, helperText: "We'll send reset instructions to this email address" }), _jsx(Button, { type: "submit", className: "w-full", size: "lg", disabled: isLoading || isSubmitting, children: isLoading ? (_jsxs(_Fragment, { children: [_jsxs("svg", { className: "animate-spin -ml-1 mr-3 h-5 w-5", fill: "none", viewBox: "0 0 24 24", "aria-hidden": "true", children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" })] }), "Sending reset link..."] })) : ('Send Reset Link') })] }), onBackToLogin && (_jsx("div", { className: "text-center", children: _jsx("button", { type: "button", onClick: onBackToLogin, className: "text-sm text-muted-foreground hover:text-base-foreground underline", disabled: isLoading, children: "\u2190 Back to sign in" }) }))] }));
};
