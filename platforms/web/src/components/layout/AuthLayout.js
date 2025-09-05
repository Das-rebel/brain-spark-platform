import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const AuthLayout = ({ children }) => {
    return (_jsx("div", { className: "min-h-screen bg-cream-50 paper-texture flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8", children: _jsxs("div", { className: "max-w-md w-full space-y-8", children: [_jsxs("div", { className: "text-center", children: [_jsx("h1", { className: "heading-serif text-4xl text-ink-900 mb-2", children: "Second Brain" }), _jsx("p", { className: "text-ink-600 text-sm", children: "Your intelligent bookmark and knowledge management system" })] }), _jsx("div", { className: "bg-white stationery-shadow rounded-lg p-8", children: children }), _jsx("div", { className: "text-center text-xs text-ink-500", children: _jsx("p", { children: "Built with Japanese stationery aesthetic" }) })] }) }));
};
export default AuthLayout;
