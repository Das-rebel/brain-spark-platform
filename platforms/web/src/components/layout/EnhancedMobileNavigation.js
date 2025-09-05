import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Enhanced Mobile Navigation */
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠', path: '/' },
    { id: 'learning', label: 'Learn', icon: '🎯', path: '/learning' },
    { id: 'capture', label: 'Capture', icon: '➕', path: '/capture' },
    { id: 'bookmarks', label: 'Library', icon: '📚', path: '/bookmarks' },
    { id: 'profile', label: 'Profile', icon: '👤', path: '/profile' }
];
export const EnhancedMobileNavigation = ({ onQuickCapture, className }) => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [isVisible, setIsVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);
    const location = useLocation();
    const navigate = useNavigate();
    // Update active tab based on current route
    useEffect(() => {
        const currentItem = navItems.find(item => item.path === location.pathname);
        if (currentItem) {
            setActiveTab(currentItem.id);
        }
    }, [location.pathname]);
    // Hide/show navigation on scroll
    useEffect(() => {
        const controlNavbar = () => {
            if (window.scrollY > lastScrollY && window.scrollY > 100) {
                setIsVisible(false); // Hide when scrolling down
            }
            else {
                setIsVisible(true); // Show when scrolling up
            }
            setLastScrollY(window.scrollY);
        };
        window.addEventListener('scroll', controlNavbar);
        return () => window.removeEventListener('scroll', controlNavbar);
    }, [lastScrollY]);
    const handleNavigation = (item) => {
        if (item.id === 'capture') {
            onQuickCapture?.();
        }
        else {
            setActiveTab(item.id);
            navigate(item.path);
            // Haptic feedback simulation
            if (navigator.vibrate) {
                navigator.vibrate(10);
            }
        }
    };
    return (_jsxs("nav", { className: cn("fixed bottom-0 left-0 right-0 z-50 transition-transform duration-300", isVisible ? "translate-y-0" : "translate-y-full", className), children: [_jsxs("div", { className: "glassmorphism-strong border-t border-white/20 px-4 py-2", children: [_jsx("div", { className: "flex items-center justify-around max-w-md mx-auto", children: navItems.map((item, index) => {
                            const isActive = activeTab === item.id;
                            const isCapture = item.id === 'capture';
                            return (_jsx("button", { onClick: () => handleNavigation(item), className: cn("relative flex flex-col items-center justify-center p-2 min-w-[60px] transition-all duration-300", "transform active:scale-95", isCapture && "order-3", // Center the capture button
                                isActive && !isCapture && "scale-110"), style: {
                                    animationDelay: `${index * 100}ms`
                                }, children: isCapture ? (_jsxs("div", { className: "relative", children: [_jsx("div", { className: "w-14 h-14 bg-gradient-to-r from-actionable to-actionable-secondary rounded-full flex items-center justify-center shadow-lg animate-pulse", children: _jsx("span", { className: "text-2xl text-white", children: item.icon }) }), _jsx("div", { className: "absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full animate-ping opacity-75" })] })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: cn("relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300", isActive
                                                ? "bg-primary/20 text-primary scale-110"
                                                : "text-gray-600 hover:text-primary hover:bg-primary/10"), children: [_jsx("span", { className: "text-xl", children: item.icon }), item.badge && (_jsx("div", { className: "absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center", children: item.badge > 99 ? '99+' : item.badge })), isActive && (_jsx("div", { className: "absolute -bottom-1 w-1 h-1 bg-primary rounded-full animate-bounce" }))] }), _jsx("span", { className: cn("text-xs mt-1 transition-all duration-300", isActive
                                                ? "text-primary font-medium"
                                                : "text-gray-500"), children: item.label })] })) }, item.id));
                        }) }), _jsx("div", { className: "absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" })] }), _jsx("div", { className: "h-safe-area-inset-bottom bg-white/10" })] }));
};
export default EnhancedMobileNavigation;
