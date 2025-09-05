import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { LoginForm, RegisterForm, PasswordResetForm } from './index';
// Demo component to test forms
export const FormsDemo = () => {
    const [currentForm, setCurrentForm] = React.useState('login');
    return (_jsxs("div", { className: "max-w-md mx-auto p-4 space-y-4", children: [_jsxs("div", { className: "flex gap-2 mb-6", children: [_jsx("button", { onClick: () => setCurrentForm('login'), className: `px-4 py-2 rounded ${currentForm === 'login' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`, children: "Login" }), _jsx("button", { onClick: () => setCurrentForm('register'), className: `px-4 py-2 rounded ${currentForm === 'register' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`, children: "Register" }), _jsx("button", { onClick: () => setCurrentForm('reset'), className: `px-4 py-2 rounded ${currentForm === 'reset' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`, children: "Reset" })] }), currentForm === 'login' && (_jsx(LoginForm, { onToggleForm: () => setCurrentForm('register'), onForgotPassword: () => setCurrentForm('reset') })), currentForm === 'register' && (_jsx(RegisterForm, { onToggleForm: () => setCurrentForm('login') })), currentForm === 'reset' && (_jsx(PasswordResetForm, { onBackToLogin: () => setCurrentForm('login') }))] }));
};
