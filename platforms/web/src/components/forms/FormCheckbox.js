import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { clsx } from 'clsx';
export const FormCheckbox = forwardRef(({ label, error, helperText, className, id, ...props }, ref) => {
    const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = `${checkboxId}-error`;
    const helperId = `${checkboxId}-helper`;
    return (_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-start gap-3", children: [_jsx("input", { ref: ref, id: checkboxId, type: "checkbox", className: clsx('mt-1 h-4 w-4 rounded border-input text-primary-default', 'focus:ring-2 focus:ring-ring focus:ring-offset-2', 'disabled:cursor-not-allowed disabled:opacity-50', {
                            'border-destructive-default': error,
                        }, className), "aria-invalid": !!error, "aria-describedby": clsx({
                            [errorId]: !!error,
                            [helperId]: !!helperText,
                        }), ...props }), _jsx("label", { htmlFor: checkboxId, className: "text-sm text-base-foreground leading-5 cursor-pointer", children: label })] }), error && (_jsxs("p", { id: errorId, className: "text-sm text-destructive-default flex items-center gap-1 ml-7", role: "alert", children: [_jsx("svg", { className: "h-4 w-4 flex-shrink-0", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }), error] })), helperText && !error && (_jsx("p", { id: helperId, className: "text-sm text-muted-foreground ml-7", children: helperText }))] }));
});
FormCheckbox.displayName = 'FormCheckbox';
