import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';
const Dropdown = ({ options, value, onSelect, placeholder = 'Select an option', disabled = false, className, }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const selectedOption = options.find(option => option.value === value);
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen]);
    const handleSelect = (optionValue) => {
        onSelect(optionValue);
        setIsOpen(false);
    };
    return (_jsxs("div", { ref: dropdownRef, className: cn('relative', className), children: [_jsxs("button", { type: "button", onClick: () => !disabled && setIsOpen(!isOpen), disabled: disabled, className: cn('flex h-10 w-full items-center justify-between rounded-md border border-sage-300 bg-white px-3 py-2 text-sm', 'focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-offset-0', 'disabled:cursor-not-allowed disabled:opacity-50', 'transition-colors duration-200', isOpen && 'border-sage-500 ring-2 ring-sage-500'), "aria-haspopup": "listbox", "aria-expanded": isOpen, children: [_jsx("span", { className: cn('truncate', selectedOption ? 'text-ink-900' : 'text-ink-500'), children: selectedOption ? (_jsxs("span", { className: "flex items-center space-x-2", children: [selectedOption.icon && _jsx("span", { children: selectedOption.icon }), _jsx("span", { children: selectedOption.label })] })) : (placeholder) }), _jsx("svg", { className: cn('h-4 w-4 text-ink-400 transition-transform duration-200', isOpen && 'rotate-180'), fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 9l-7 7-7-7" }) })] }), isOpen && (_jsx("div", { className: "absolute z-50 mt-1 w-full rounded-md border border-sage-200 bg-white py-1 shadow-lg animate-slide-up", role: "listbox", children: options.map((option) => (_jsxs("button", { type: "button", onClick: () => !option.disabled && handleSelect(option.value), disabled: option.disabled, className: cn('flex w-full items-center space-x-2 px-3 py-2 text-left text-sm transition-colors duration-150', 'hover:bg-sage-50 focus:bg-sage-50 focus:outline-none', 'disabled:cursor-not-allowed disabled:opacity-50', value === option.value && 'bg-sage-100 text-sage-900'), role: "option", "aria-selected": value === option.value, children: [option.icon && _jsx("span", { children: option.icon }), _jsx("span", { className: "truncate", children: option.label }), value === option.value && (_jsx("svg", { className: "ml-auto h-4 w-4 text-sage-600", fill: "currentColor", viewBox: "0 0 20 20", children: _jsx("path", { fillRule: "evenodd", d: "M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z", clipRule: "evenodd" }) }))] }, option.value))) }))] }));
};
export { Dropdown };
