/* Brain Spark Knowledge Management Platform - Enhanced Header */
/* Implementation based on Figma design specifications */

import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button/Button';
import { Card } from '../ui/Card/Card';
import { useTheme } from '../../contexts/ThemeContext';

interface EnhancedHeaderProps {
  onQuickCapture?: () => void;
  onSearch?: () => void;
  onProfile?: () => void;
  onNotifications?: () => void;
}

export const EnhancedHeader: React.FC<EnhancedHeaderProps> = ({
  onQuickCapture,
  onSearch,
  onProfile,
  onNotifications
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const { theme } = useTheme();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'b') {
        event.preventDefault();
        onQuickCapture?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onQuickCapture]);

  return (
    <header className={`
      fixed top-0 left-0 right-0 z-50 transition-all duration-300
      ${isScrolled 
        ? 'bg-white/80 backdrop-blur-md shadow-lg border-b border-primary/10' 
        : 'bg-transparent'
      }
    `}>
      {/* Brain Spark Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary via-secondary to-navy-default opacity-90" />
      
      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="particle-bg opacity-30" />
        <div className="animate-floating absolute top-4 left-1/4 w-2 h-2 bg-primary/30 rounded-full" />
        <div className="animate-floating-delayed absolute top-8 right-1/3 w-1 h-1 bg-secondary/40 rounded-full" />
        <div className="animate-floating absolute top-12 left-2/3 w-1.5 h-1.5 bg-actionable/30 rounded-full" />
      </div>

      {/* Header Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              {/* Brain Spark Logo */}
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-actionable rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="absolute -inset-1 bg-gradient-to-br from-primary to-actionable rounded-xl opacity-20 blur-sm animate-pulse" />
              </div>
              
              {/* Brand Text */}
              <div className="hidden sm:block">
                <h1 className="text-xl lg:text-2xl font-bold bg-gradient-to-r from-primary to-actionable bg-clip-text text-transparent">
                  Brain Spark
                </h1>
                <p className="text-xs text-muted-foreground">Knowledge Management</p>
              </div>
            </div>
          </div>

          {/* Navigation Links - Desktop */}
          <nav className="hidden md:flex items-center space-x-8">
            <a href="/dashboard" className="text-foreground hover:text-primary transition-colors font-medium">
              Dashboard
            </a>
            <a href="/bookmarks" className="text-foreground hover:text-primary transition-colors font-medium">
              Bookmarks
            </a>
            <a href="/bookmarks-enhanced" className="text-foreground hover:text-primary transition-colors font-medium bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
              🏷️ Enhanced Manager
            </a>
            <a href="/collections" className="text-foreground hover:text-primary transition-colors font-medium">
              Collections
            </a>
            <a href="/learning" className="text-foreground hover:text-primary transition-colors font-medium">
              Learning
            </a>
            <a href="/analytics" className="text-foreground hover:text-primary transition-colors font-medium bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              📊 Advanced Analytics
            </a>
            <a href="/ai-training" className="text-foreground hover:text-primary transition-colors font-medium bg-gradient-to-r from-pink-600 to-pink-400 bg-clip-text text-transparent">
              🚀 AI Training
            </a>
            <a href="/smart-actions" className="text-foreground hover:text-primary transition-colors font-medium bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              🧠 Smart Actions
            </a>
            <a href="/search-enhanced" className="text-foreground hover:text-primary transition-colors font-medium bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
              🔍 AI Search
            </a>
          </nav>

          {/* Quick Actions */}
          <div className="flex items-center space-x-3">
            
            {/* Search Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onSearch}
              className="glassmorphism-light hover:glassmorphism"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </Button>

            {/* Quick Capture Button */}
            <Button
              variant="actionable"
              size="sm"
              onClick={onQuickCapture}
              className="relative overflow-hidden group"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden sm:inline">Capture</span>
              <span className="text-xs opacity-70 hidden lg:inline ml-1">(Ctrl+B)</span>
              
              {/* Shimmer Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-500" />
            </Button>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onNotifications}
              className="relative glassmorphism-light hover:glassmorphism"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-actionable rounded-full animate-pulse" />
            </Button>

            {/* User Profile */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onProfile}
              className="glassmorphism-light hover:glassmorphism"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Toggle - Only visible on mobile */}
      <div className="md:hidden absolute top-4 right-4">
        <Button
          variant="ghost"
          size="sm"
          className="glassmorphism-light"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </Button>
      </div>
    </header>
  );
};

export default EnhancedHeader;
