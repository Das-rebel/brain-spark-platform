import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useState } from 'react';
import { clsx } from 'clsx';
export const FormInput = forwardRef(({ label, error, helperText, required = false, showPasswordToggle = false, type = 'text', className, id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || `form-input-${label.toLowerCase().replace(/\s+/g, '-')}`;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;
    const inputType = showPasswordToggle && type === 'password'
        ? (showPassword ? 'text' : 'password')
        : type;
    return (_jsxs("div", { className: "space-y-2", children: [_jsxs("label", { htmlFor: inputId, className: "block text-sm font-medium text-japanese-ink", children: [label, required && (_jsx("span", { className: "text-destructive-default ml-1", "aria-label": "required", children: "*" }))] }), _jsxs("div", { className: "relative", children: [_jsx("input", { ref: ref, id: inputId, type: inputType, className: clsx('w-full px-4 py-3 bg-base-background border border-input rounded-base', 'text-base-foreground placeholder:text-muted-foreground', 'transition-all duration-200 ease-out', 'focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring', 'hover:border-muted-foreground', 'disabled:cursor-not-allowed disabled:opacity-50', {
                            'border-destructive-default focus:border-destructive-default focus:ring-destructive-default': error,
                            'pr-12': showPasswordToggle && type === 'password',
                        }, className), "aria-invalid": !!error, "aria-describedby": clsx({
                            [errorId]: !!error,
                            [helperId]: !!helperText,
                        }), ...props }), showPasswordToggle && type === 'password' && (_jsx("button", { type: "button", className: "absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-base-foreground transition-colors", onClick: () => setShowPassword(!showPassword), "aria-label": showPassword ? 'Hide password' : 'Show password', children: showPassword ? (_jsx("svg", { className: "h-5 w-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" }) })) : (_jsxs("svg", { className: "h-5 w-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" })] })) }))] }), error && (_jsxs("p", { id: errorId, className: "text-sm text-destructive-default flex items-center gap-1", role: "alert", children: [_jsx("svg", { className: "h-4 w-4 flex-shrink-0", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }), error] })), helperText && !error && (_jsx("p", { id: helperId, className: "text-sm text-muted-foreground", children: helperText }))] }));
});
FormInput.displayName = 'FormInput';
