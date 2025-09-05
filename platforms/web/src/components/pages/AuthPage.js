import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Card, CardContent } from '../ui';
import { LoginForm, RegisterForm, PasswordResetForm } from '../forms';
import { clsx } from 'clsx';
export const AuthPage = ({ initialMode = 'login', className, }) => {
    const [mode, setMode] = useState(initialMode);
    const renderAuthForm = () => {
        switch (mode) {
            case 'register':
                return (_jsx(RegisterForm, { onToggleForm: () => setMode('login') }));
            case 'reset':
                return (_jsx(PasswordResetForm, { onBackToLogin: () => setMode('login') }));
            case 'login':
            default:
                return (_jsx(LoginForm, { onToggleForm: () => setMode('register'), onForgotPassword: () => setMode('reset') }));
        }
    };
    return (_jsxs("div", { className: clsx('min-h-screen bg-gradient-to-br from-base-background to-japanese-washi', 'flex items-center justify-center p-4', className), children: [_jsxs("div", { className: "w-full max-w-md", children: [_jsx("div", { className: "text-center mb-8", children: _jsxs("div", { className: "inline-flex items-center gap-3 mb-4", children: [_jsx("div", { className: "w-12 h-12 bg-gradient-to-br from-japanese-sakura to-japanese-gold rounded-lg flex items-center justify-center shadow-soft", children: _jsx("svg", { className: "w-7 h-7 text-white", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 10V3L4 14h7v7l9-11h-7z" }) }) }), _jsxs("div", { className: "text-left", children: [_jsx("h1", { className: "text-2xl font-serif text-japanese-ink", children: "Brain Spark" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Knowledge Management Platform" })] })] }) }), _jsx(Card, { className: "bg-base-card/80 backdrop-blur-sm border-japanese-gold/20 shadow-paper", children: _jsx(CardContent, { className: "p-8", children: renderAuthForm() }) }), _jsx("div", { className: "mt-8 text-center text-xs text-muted-foreground", children: _jsxs("p", { children: ["Secure authentication powered by Supabase |", ' ', _jsx("a", { href: "#", className: "text-japanese-sakura hover:text-japanese-sakuraDark underline", children: "Help & Support" })] }) })] }), _jsxs("div", { className: "fixed inset-0 pointer-events-none overflow-hidden", children: [_jsx("div", { className: "absolute top-20 left-10 w-6 h-6 bg-japanese-sakura/20 rounded-full blur-sm animate-pulse" }), _jsx("div", { className: "absolute top-40 right-20 w-4 h-4 bg-japanese-gold/30 rounded-full blur-sm animate-pulse delay-1000" }), _jsx("div", { className: "absolute bottom-32 left-1/4 w-5 h-5 bg-japanese-sakura/15 rounded-full blur-sm animate-pulse delay-2000" }), _jsx("div", { className: "absolute bottom-20 right-1/3 w-3 h-3 bg-japanese-gold/25 rounded-full blur-sm animate-pulse delay-3000" }), _jsx("div", { className: "absolute inset-0 opacity-5", style: {
                            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/svg%3E")`,
                        } })] })] }));
};
