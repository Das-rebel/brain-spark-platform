import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import EnhancedHeader from './EnhancedHeader';
import MobileBottomNavigation from './MobileBottomNavigation';
import QuickCaptureModal from './QuickCaptureModal';
import { Button } from '../ui/Button/Button';
const DashboardLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false);
    const handleQuickCapture = () => {
        setIsQuickCaptureOpen(true);
    };
    const handleSaveBookmark = async (bookmark) => {
        console.log('Saving bookmark:', bookmark);
        // TODO: Implement bookmark saving logic
        // This would typically call an API to save the bookmark
    };
    const handleSearch = () => {
        console.log('Search triggered');
        // Navigate to search page or open search modal
    };
    const handleProfile = () => {
        console.log('Profile clicked');
        // Navigate to profile/settings
    };
    const handleNotifications = () => {
        console.log('Notifications clicked');
        // Open notifications panel
    };
    // Check if device is mobile
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);
    return (_jsxs("div", { className: "min-h-screen bg-background", children: [!isMobile && (_jsx(EnhancedHeader, { onQuickCapture: handleQuickCapture, onSearch: handleSearch, onProfile: handleProfile, onNotifications: handleNotifications })), _jsx("main", { className: isMobile ? "pt-4 pb-20" : "pt-20 pb-6", children: _jsx("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8", children: children || _jsx(Outlet, {}) }) }), isSidebarOpen && (_jsx("div", { className: "fixed inset-0 z-40 bg-black/50 lg:hidden", onClick: () => setIsSidebarOpen(false) })), _jsxs("div", { className: `fixed inset-y-0 left-0 z-50 w-64 bg-background border-r border-border transform transition-transform duration-300 ease-in-out lg:hidden ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`, children: [_jsxs("div", { className: "flex items-center justify-between p-4 border-b border-border", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Navigation" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setIsSidebarOpen(false), children: _jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M6 18L18 6M6 6l12 12" }) }) })] }), _jsxs("nav", { className: "p-4 space-y-2", children: [_jsxs("a", { href: "/dashboard", className: "flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors", children: [_jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" }) }), _jsx("span", { children: "Dashboard" })] }), _jsxs("a", { href: "/bookmarks", className: "flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors", children: [_jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" }) }), _jsx("span", { children: "Bookmarks" })] }), _jsxs("a", { href: "/collections", className: "flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors", children: [_jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 11H5m14-7l2 2m0 0l2 2m-2-2v6a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2z" }) }), _jsx("span", { children: "Collections" })] }), _jsxs("a", { href: "/learning", className: "flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors", children: [_jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" }) }), _jsx("span", { children: "Learning Paths" })] }), _jsxs("a", { href: "/chat", className: "flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors", children: [_jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" }) }), _jsx("span", { children: "AI Assistant" })] }), _jsxs("a", { href: "/search", className: "flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors", children: [_jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" }) }), _jsx("span", { children: "Search" })] }), _jsxs("a", { href: "/settings", className: "flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors", children: [_jsxs("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" })] }), _jsx("span", { children: "Settings" })] })] })] }), isMobile && (_jsx(MobileBottomNavigation, { onQuickCapture: handleQuickCapture, onSearch: handleSearch, onProfile: handleProfile })), _jsx(QuickCaptureModal, { isOpen: isQuickCaptureOpen, onClose: () => setIsQuickCaptureOpen(false), onSave: handleSaveBookmark })] }));
};
export default DashboardLayout;
