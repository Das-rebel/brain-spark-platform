import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Button } from '../ui';
const CollectionToast = ({ message, onDismiss, onRetry, }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isExiting, setIsExiting] = useState(false);
    useEffect(() => {
        if (message) {
            setIsVisible(true);
            setIsExiting(false);
            if (message.duration && message.duration > 0) {
                const timer = setTimeout(() => {
                    handleDismiss();
                }, message.duration);
                return () => clearTimeout(timer);
            }
        }
    }, [message]);
    const handleDismiss = () => {
        if (!message)
            return;
        setIsExiting(true);
        setTimeout(() => {
            setIsVisible(false);
            onDismiss(message.id);
        }, 300);
    };
    const getToastStyles = (type) => {
        const baseStyles = 'border rounded-lg shadow-lg p-4 mb-3 transition-all duration-300 transform';
        switch (type) {
            case 'success':
                return `${baseStyles} bg-green-50 border-green-200 text-green-800`;
            case 'error':
                return `${baseStyles} bg-red-50 border-red-200 text-red-800`;
            case 'warning':
                return `${baseStyles} bg-yellow-50 border-yellow-200 text-yellow-800`;
            case 'info':
                return `${baseStyles} bg-blue-50 border-blue-200 text-blue-800`;
            default:
                return `${baseStyles} bg-[var(--color-base-card)] border-[var(--color-border)] text-[var(--color-base-foreground)]`;
        }
    };
    const getIconForType = (type) => {
        switch (type) {
            case 'success':
                return (_jsx("svg", { className: "w-5 h-5 text-green-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 13l4 4L19 7" }) }));
            case 'error':
                return (_jsx("svg", { className: "w-5 h-5 text-red-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M6 18L18 6M6 6l12 12" }) }));
            case 'warning':
                return (_jsx("svg", { className: "w-5 h-5 text-yellow-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.99-.833-2.76 0L3.054 16.5C2.284 18.333 3.246 20 4.786 20z" }) }));
            case 'info':
                return (_jsx("svg", { className: "w-5 h-5 text-blue-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }));
            default:
                return null;
        }
    };
    if (!message || !isVisible) {
        return null;
    }
    return (_jsx("div", { className: `${getToastStyles(message.type)} ${isExiting ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'}`, children: _jsxs("div", { className: "flex items-start space-x-3", children: [_jsx("div", { className: "flex-shrink-0", children: getIconForType(message.type) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("div", { className: "text-sm font-medium", children: message.title }), message.message && (_jsx("div", { className: "text-sm mt-1 opacity-90", children: message.message })), message.actions && message.actions.length > 0 && (_jsx("div", { className: "flex items-center gap-2 mt-3", children: message.actions.map((action, index) => (_jsx(Button, { size: "sm", variant: action.variant === 'primary' ? 'default' : 'outline', onClick: action.onClick, className: "text-xs", children: action.label }, index))) }))] }), message.dismissible !== false && (_jsx("button", { onClick: handleDismiss, className: "flex-shrink-0 p-1 rounded-md hover:bg-black hover:bg-opacity-10 transition-colors", children: _jsx("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M6 18L18 6M6 6l12 12" }) }) }))] }) }));
};
export const ToastContainer = ({ messages, onDismiss, onRetry, }) => {
    if (messages.length === 0) {
        return null;
    }
    return (_jsx("div", { className: "fixed top-4 right-4 z-50 w-96 max-w-sm", children: messages.map((message) => (_jsx(CollectionToast, { message: message, onDismiss: onDismiss, onRetry: onRetry ? () => onRetry(message.id) : undefined }, message.id))) }));
};
// Hook for managing toast messages
export const useToast = () => {
    const [messages, setMessages] = useState([]);
    const showToast = (toast) => {
        const id = Date.now().toString();
        setMessages(prev => [...prev, { ...toast, id }]);
    };
    const dismissToast = (id) => {
        setMessages(prev => prev.filter(msg => msg.id !== id));
    };
    const clearAllToasts = () => {
        setMessages([]);
    };
    // Helper methods for common toast types
    const showSuccess = (title, message, duration = 5000) => {
        showToast({
            type: 'success',
            title,
            message: message || '',
            duration,
        });
    };
    const showError = (errorInfo, onRetry) => {
        const actions = [];
        if (errorInfo.retryable && onRetry) {
            actions.push({
                label: 'Retry',
                onClick: onRetry,
                variant: 'primary',
            });
        }
        showToast({
            type: 'error',
            title: 'Error',
            message: errorInfo.userMessage,
            duration: errorInfo.retryable ? 0 : 8000, // Don't auto-dismiss retryable errors
            actions,
        });
    };
    const showWarning = (title, message, duration = 6000) => {
        showToast({
            type: 'warning',
            title,
            message: message || '',
            duration,
        });
    };
    const showInfo = (title, message, duration = 4000) => {
        showToast({
            type: 'info',
            title,
            message: message || '',
            duration,
        });
    };
    return {
        messages,
        showToast,
        dismissToast,
        clearAllToasts,
        showSuccess,
        showError,
        showWarning,
        showInfo,
    };
};
export default CollectionToast;
