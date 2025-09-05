import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { BookmarkProvider } from './contexts/BookmarkContext';
import { EnhancedDashboard } from './components/dashboard/EnhancedDashboard';
import ComponentShowcase from './components/ui/ComponentShowcase';
import SimpleTestPage from './components/ui/SimpleTestPage';
function App() {
    const [currentView, setCurrentView] = useState('dashboard');
    if (currentView === 'showcase') {
        return (_jsxs("div", { className: "min-h-screen bg-gradient-to-br from-blue-50 to-purple-50", children: [_jsxs("div", { className: "p-4 flex space-x-4", children: [_jsx("button", { onClick: () => setCurrentView('dashboard'), className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors", children: "\u2190 Back to Dashboard" }), _jsx("button", { onClick: () => setCurrentView('test'), className: "px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors", children: "\uD83E\uDDEA Test Page" })] }), _jsx(ComponentShowcase, {})] }));
    }
    if (currentView === 'test') {
        return (_jsxs("div", { className: "min-h-screen bg-gradient-to-br from-blue-50 to-purple-50", children: [_jsxs("div", { className: "p-4 flex space-x-4", children: [_jsx("button", { onClick: () => setCurrentView('dashboard'), className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors", children: "\u2190 Back to Dashboard" }), _jsx("button", { onClick: () => setCurrentView('showcase'), className: "px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors", children: "\uD83C\uDFA8 Showcase" })] }), _jsx(SimpleTestPage, {})] }));
    }
    return (_jsx(AuthProvider, { children: _jsx(BookmarkProvider, { children: _jsxs("div", { className: "relative", children: [_jsxs("div", { className: "absolute top-4 right-4 z-50 flex space-x-2", children: [_jsx("button", { onClick: () => setCurrentView('showcase'), className: "px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl", children: "\uD83C\uDFA8 Showcase" }), _jsx("button", { onClick: () => setCurrentView('test'), className: "px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl", children: "\uD83E\uDDEA Test" })] }), _jsx(EnhancedDashboard, {})] }) }) }));
}
export default App;
