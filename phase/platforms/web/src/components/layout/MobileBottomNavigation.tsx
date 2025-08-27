/* Brain Spark Knowledge Management Platform - Mobile Bottom Navigation */
/* Implementation based on Figma design specifications */

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

interface MobileBottomNavigationProps {
  onQuickCapture?: () => void;
  onSearch?: () => void;
  onProfile?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
}

export const MobileBottomNavigation: React.FC<MobileBottomNavigationProps> = ({
  onQuickCapture,
  onSearch,
  onProfile
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Navigation items
  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
        </svg>
      ),
      path: '/dashboard'
    },
    {
      id: 'bookmarks',
      label: 'Bookmarks',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      ),
      path: '/bookmarks',
      badge: 3
    },
    {
      id: 'collections',
      label: 'Collections',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7l2 2m0 0l2 2m-2-2v6a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2z" />
        </svg>
      ),
      path: '/collections'
    },
    {
      id: 'learning',
      label: 'Learning',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      path: '/learning'
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      path: '/analytics'
    }
  ];

  // Update active tab based on current location
  useEffect(() => {
    const currentPath = location.pathname;
    const activeItem = navItems.find(item => currentPath.startsWith(item.path));
    if (activeItem) {
      setActiveTab(activeItem.id);
    }
  }, [location.pathname]);

  // Handle scroll to hide/show navigation
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollingDown = currentScrollY > lastScrollY;
      const scrollingUp = currentScrollY < lastScrollY;
      
      // Hide navigation when scrolling down, show when scrolling up
      if (scrollingDown && currentScrollY > 100) {
        setIsVisible(false);
      } else if (scrollingUp || currentScrollY < 100) {
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const handleNavClick = (item: NavItem) => {
    setActiveTab(item.id);
    navigate(item.path);
  };

  return (
    <>
      {/* Mobile Bottom Navigation */}
      <div className={cn(
        "fixed bottom-0 left-0 right-0 z-50 transition-transform duration-300 ease-in-out",
        isVisible ? "translate-y-0" : "translate-y-full"
      )}>
        {/* Glassmorphism Background */}
        <div className="absolute inset-0 bg-white/80 backdrop-blur-md border-t border-primary/10" />
        
        {/* Navigation Container */}
        <div className="relative z-10 px-4 py-2">
          <div className="flex items-center justify-around">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 relative group",
                  "min-w-0 flex-1 mx-1",
                  activeTab === item.id
                    ? "text-primary bg-primary/10" 
                    : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                )}
              >
                {/* Icon */}
                <div className={cn(
                  "relative transition-all duration-200",
                  activeTab === item.id && "scale-110"
                )}>
                  {item.icon}
                  
                  {/* Active indicator */}
                  {activeTab === item.id && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full animate-pulse" />
                  )}
                </div>
                
                {/* Label */}
                <span className={cn(
                  "text-xs font-medium mt-1 transition-all duration-200",
                  activeTab === item.id ? "text-primary" : "text-muted-foreground"
                )}>
                  {item.label}
                </span>
                
                {/* Badge */}
                {item.badge && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-actionable text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {item.badge}
                  </div>
                )}
                
                {/* Hover effect */}
                <div className={cn(
                  "absolute inset-0 rounded-xl transition-all duration-200 opacity-0",
                  "group-hover:opacity-100 group-hover:bg-primary/5"
                )} />
              </button>
            ))}
          </div>
        </div>
        
        {/* Quick Capture Floating Action Button */}
        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
          <Button
            onClick={onQuickCapture}
            className={cn(
              "w-12 h-12 rounded-full shadow-lg transition-all duration-200",
              "bg-gradient-to-r from-primary to-actionable text-white",
              "hover:scale-110 hover:shadow-xl",
              "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2"
            )}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </Button>
        </div>
      </div>
      
      {/* Bottom padding for content */}
      <div className="h-20" />
    </>
  );
};

export default MobileBottomNavigation;
