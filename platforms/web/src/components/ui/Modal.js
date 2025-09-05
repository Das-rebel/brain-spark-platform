import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { cn } from '../../lib/utils';
const Modal = ({ isOpen, onClose, title, description, children, size = 'md', showCloseButton = true, }) => {
    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);
    if (!isOpen)
        return null;
    const sizes = {
        sm: 'max-w-md',
        md: 'max-w-lg',
        lg: 'max-w-2xl',
        xl: 'max-w-4xl',
    };
    return (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center", children: [_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-200", onClick: onClose, "aria-hidden": "true" }), _jsxs("div", { className: cn('relative w-full mx-4 bg-white rounded-lg stationery-shadow animate-scale-in', sizes[size]), role: "dialog", "aria-modal": "true", "aria-labelledby": title ? 'modal-title' : undefined, "aria-describedby": description ? 'modal-description' : undefined, children: [(title || showCloseButton) && (_jsxs("div", { className: "flex items-center justify-between p-6 border-b border-sage-100", children: [_jsxs("div", { children: [title && (_jsx("h2", { id: "modal-title", className: "heading-serif text-xl font-semibold text-ink-900", children: title })), description && (_jsx("p", { id: "modal-description", className: "mt-1 text-sm text-ink-600", children: description }))] }), showCloseButton && (_jsx("button", { onClick: onClose, className: "rounded-md p-2 text-ink-400 hover:text-ink-600 hover:bg-sage-50 transition-colors duration-200", "aria-label": "Close modal", children: _jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M6 18L18 6M6 6l12 12" }) }) }))] })), _jsx("div", { className: "p-6", children: children })] })] }));
};
export { Modal };
