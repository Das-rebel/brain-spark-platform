import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { cn } from '../../lib/utils';
import { Button, Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui';
import { BrainSparkCard } from '../BrainSparkCard';
const MobileOptimizedLayout = ({ children, className, showMobileNav = false, onMobileNavToggle, }) => {
    const [isMobile, setIsMobile] = useState(false);
    const [isPWAInstalled, setIsPWAInstalled] = useState(false);
    const [showInstallPrompt, setShowInstallPrompt] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [touchStart, setTouchStart] = useState(null);
    const [touchEnd, setTouchEnd] = useState(null);
    const [isPullToRefresh, setIsPullToRefresh] = useState(false);
    const [pullDistance, setPullDistance] = useState(0);
    const containerRef = useRef(null);
    const touchStartRef = useRef(null);
    // Check if device is mobile
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);
    // PWA Installation
    useEffect(() => {
        const handleBeforeInstallPrompt = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setShowInstallPrompt(true);
        };
        const handleAppInstalled = () => {
            setIsPWAInstalled(true);
            setShowInstallPrompt(false);
        };
        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.addEventListener('appinstalled', handleAppInstalled);
        // Check if already installed
        if (window.matchMedia('(display-mode: standalone)').matches) {
            setIsPWAInstalled(true);
        }
        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);
    const handleInstallPWA = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                setIsPWAInstalled(true);
                setShowInstallPrompt(false);
            }
            setDeferredPrompt(null);
        }
    };
    // Touch gesture handling
    const handleTouchStart = (e) => {
        const touch = e.touches[0];
        setTouchStart({ x: touch.clientX, y: touch.clientY });
        touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    };
    const handleTouchMove = (e) => {
        if (!touchStartRef.current)
            return;
        const touch = e.touches[0];
        const deltaY = touch.clientY - touchStartRef.current.y;
        const deltaX = touch.clientX - touchStartRef.current.x;
        // Pull to refresh (only if at top of page)
        if (window.scrollY === 0 && deltaY > 0 && Math.abs(deltaY) > Math.abs(deltaX)) {
            e.preventDefault();
            const distance = Math.min(deltaY * 0.5, 100);
            setPullDistance(distance);
            setIsPullToRefresh(distance > 50);
        }
    };
    const handleTouchEnd = (e) => {
        if (!touchStart || !touchEnd)
            return;
        const deltaX = touchEnd.x - touchStart.x;
        const deltaY = touchEnd.y - touchStart.y;
        const minSwipeDistance = 50;
        // Reset pull to refresh
        if (isPullToRefresh) {
            // Trigger refresh
            window.location.reload();
        }
        setPullDistance(0);
        setIsPullToRefresh(false);
        // Swipe gestures
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0) {
                // Swipe right - open mobile nav
                onMobileNavToggle?.(true);
            }
            else {
                // Swipe left - close mobile nav
                onMobileNavToggle?.(false);
            }
        }
        setTouchStart(null);
        setTouchEnd(null);
        touchStartRef.current = null;
    };
    // Keyboard shortcuts for mobile
    useHotkeys('escape', () => {
        if (isMobile && showMobileNav) {
            onMobileNavToggle?.(false);
        }
    }, { enableOnFormTags: false });
    // Long press detection
    const [longPressTimer, setLongPressTimer] = useState(null);
    const [isLongPress, setIsLongPress] = useState(false);
    const handleLongPressStart = (e) => {
        const timer = setTimeout(() => {
            setIsLongPress(true);
            // Trigger context menu or long press action
            console.log('Long press detected');
        }, 500);
        setLongPressTimer(timer);
    };
    const handleLongPressEnd = () => {
        if (longPressTimer) {
            clearTimeout(longPressTimer);
            setLongPressTimer(null);
        }
        setIsLongPress(false);
    };
    return (_jsxs("div", { ref: containerRef, className: cn("min-h-screen bg-gradient-to-br from-amber-50 to-pink-50", isMobile && "touch-manipulation", className), onTouchStart: handleTouchStart, onTouchMove: handleTouchMove, onTouchEnd: handleTouchEnd, onTouchStartCapture: handleLongPressStart, onTouchEndCapture: handleLongPressEnd, onTouchCancel: handleLongPressEnd, children: [isMobile && (_jsx("div", { className: cn("fixed top-0 left-0 right-0 z-50 flex items-center justify-center bg-blue-500 text-white transition-all duration-300", pullDistance > 0 ? "h-16" : "h-0"), style: { transform: `translateY(${Math.max(0, pullDistance - 64)}px)` }, children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: cn("w-5 h-5 border-2 border-white border-t-transparent rounded-full", isPullToRefresh ? "animate-spin" : "") }), _jsx("span", { className: "text-sm font-medium", children: isPullToRefresh ? "Release to refresh" : "Pull to refresh" })] }) })), showInstallPrompt && !isPWAInstalled && (_jsx("div", { className: "fixed bottom-4 left-4 right-4 z-50", children: _jsx(BrainSparkCard, { title: "\uD83D\uDCF1 Install Brain Spark", description: "Add to home screen for a better experience", gradient: "primary", children: _jsxs("div", { className: "flex gap-3 mt-4", children: [_jsx(Button, { onClick: handleInstallPWA, className: "flex-1", children: "Install App" }), _jsx(Button, { variant: "outline", onClick: () => setShowInstallPrompt(false), children: "Later" })] }) }) })), isMobile && showMobileNav && (_jsx("div", { className: "fixed inset-0 z-40 bg-black/50", onClick: () => onMobileNavToggle?.(false), children: _jsx(Sheet, { open: showMobileNav, onOpenChange: onMobileNavToggle, children: _jsxs(SheetContent, { side: "left", className: "w-80 p-0", children: [_jsx(SheetHeader, { className: "p-6 border-b", children: _jsxs(SheetTitle, { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-2xl", children: "\uD83E\uDDE0" }), "Brain Spark"] }) }), _jsxs("div", { className: "p-6 space-y-4", children: [_jsxs(Button, { variant: "ghost", className: "w-full justify-start", size: "lg", children: [_jsx("span", { className: "mr-3", children: "\uD83C\uDFE0" }), "Dashboard"] }), _jsxs(Button, { variant: "ghost", className: "w-full justify-start", size: "lg", children: [_jsx("span", { className: "mr-3", children: "\uD83D\uDD0D" }), "Search"] }), _jsxs(Button, { variant: "ghost", className: "w-full justify-start", size: "lg", children: [_jsx("span", { className: "mr-3", children: "\uD83D\uDCDA" }), "Bookmarks"] }), _jsxs(Button, { variant: "ghost", className: "w-full justify-start", size: "lg", children: [_jsx("span", { className: "mr-3", children: "\uD83D\uDCC1" }), "Collections"] }), _jsxs(Button, { variant: "ghost", className: "w-full justify-start", size: "lg", children: [_jsx("span", { className: "mr-3", children: "\uD83D\uDCCA" }), "Analytics"] }), _jsxs(Button, { variant: "ghost", className: "w-full justify-start", size: "lg", children: [_jsx("span", { className: "mr-3", children: "\u2699\uFE0F" }), "Settings"] })] })] }) }) })), isMobile && (_jsx("div", { className: "sticky top-0 z-30 bg-white/80 backdrop-blur-sm border-b border-gray-200", children: _jsxs("div", { className: "flex items-center justify-between px-4 py-3", children: [_jsx(Button, { variant: "ghost", size: "sm", onClick: () => onMobileNavToggle?.(!showMobileNav), className: "p-2", children: _jsx("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" }) }) }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-lg", children: "\uD83E\uDDE0" }), _jsx("span", { className: "font-semibold text-gray-800", children: "Brain Spark" })] }), _jsx(Button, { variant: "ghost", size: "sm", className: "p-2", onClick: () => {
                                // Quick action button
                                console.log('Quick action');
                            }, children: _jsx("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" }) }) })] }) })), _jsx("div", { className: cn("transition-all duration-300", isMobile && showMobileNav && "translate-x-80"), children: children }), isMobile && (_jsx("div", { className: "fixed bottom-6 right-6 z-30", children: _jsx(Button, { size: "lg", className: "w-14 h-14 rounded-full shadow-lg", onClick: () => {
                        // Quick add bookmark
                        console.log('Quick add bookmark');
                    }, children: _jsx("span", { className: "text-xl", children: "+" }) }) })), isMobile && (_jsx("div", { className: "fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200", children: _jsxs("div", { className: "flex items-center justify-around py-2", children: [_jsxs(Button, { variant: "ghost", size: "sm", className: "flex flex-col items-center p-2", children: [_jsx("span", { className: "text-lg", children: "\uD83C\uDFE0" }), _jsx("span", { className: "text-xs", children: "Home" })] }), _jsxs(Button, { variant: "ghost", size: "sm", className: "flex flex-col items-center p-2", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDD0D" }), _jsx("span", { className: "text-xs", children: "Search" })] }), _jsxs(Button, { variant: "ghost", size: "sm", className: "flex flex-col items-center p-2", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDCDA" }), _jsx("span", { className: "text-xs", children: "Bookmarks" })] }), _jsxs(Button, { variant: "ghost", size: "sm", className: "flex flex-col items-center p-2", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDCCA" }), _jsx("span", { className: "text-xs", children: "Analytics" })] })] }) })), isMobile && (_jsx("div", { className: "pb-20" }) // Space for bottom navigation
            )] }));
};
export default MobileOptimizedLayout;
