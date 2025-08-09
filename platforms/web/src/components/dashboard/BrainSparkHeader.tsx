/* Brain Spark Knowledge Management Platform - Dashboard Header */
/* Implementation based on Figma design specifications */

import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { cn } from '../../lib/utils';

interface BrainSparkHeaderProps {
  userName?: string;
  stats?: {
    totalBookmarks: number;
    activePaths: number;
    pendingActionables: number;
    streak: number;
    completedItems: number;
    progress: number;
    achievements: number;
    goals: number;
  };
  onQuickCapture?: () => void;
  onNewLearningPath?: () => void;
  onExploreBookmarks?: () => void;
  onExploreLearning?: () => void;
}

export const BrainSparkHeader: React.FC<BrainSparkHeaderProps> = ({
  userName = 'Explorer',
  stats = {
    totalBookmarks: 0,
    activePaths: 0,
    pendingActionables: 0,
    streak: 0,
    completedItems: 0,
    progress: 0,
    achievements: 0,
    goals: 0
  },
  onQuickCapture,
  onNewLearningPath,
  onExploreBookmarks,
  onExploreLearning
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Handle scroll to hide/show header
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollingDown = currentScrollY > lastScrollY;
      const scrollingUp = currentScrollY < lastScrollY;
      
      // Hide header when scrolling down, show when scrolling up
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

  return (
    <div className={cn(
      "relative transition-all duration-500 ease-in-out",
      isVisible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
    )}>
      {/* Brain Spark Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-navy-default opacity-90" />
      
      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Large floating particles */}
        <div className="absolute top-8 left-1/4 w-4 h-4 bg-white/20 rounded-full animate-floating" />
        <div className="absolute top-16 right-1/3 w-3 h-3 bg-white/30 rounded-full animate-floating-delayed" />
        <div className="absolute top-24 left-2/3 w-2 h-2 bg-white/25 rounded-full animate-floating" />
        <div className="absolute top-12 right-1/4 w-5 h-5 bg-white/15 rounded-full animate-floating-delayed" />
        
        {/* Medium particles */}
        <div className="absolute top-32 left-1/6 w-2 h-2 bg-white/20 rounded-full animate-floating" />
        <div className="absolute top-20 right-1/6 w-3 h-3 bg-white/25 rounded-full animate-floating-delayed" />
        <div className="absolute top-28 left-3/4 w-2 h-2 bg-white/30 rounded-full animate-floating" />
        
        {/* Small particles */}
        <div className="absolute top-8 left-1/2 w-1 h-1 bg-white/40 rounded-full animate-floating" />
        <div className="absolute top-16 left-1/8 w-1 h-1 bg-white/35 rounded-full animate-floating-delayed" />
        <div className="absolute top-24 right-1/8 w-1 h-1 bg-white/45 rounded-full animate-floating" />
        <div className="absolute top-36 left-1/3 w-1 h-1 bg-white/30 rounded-full animate-floating-delayed" />
      </div>

      {/* Header Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
            <span className="bg-gradient-to-r from-white via-primary-100 to-secondary-100 bg-clip-text text-transparent">
              Welcome back, {userName}! 👋
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-white/90 font-medium">
            Ready to expand your knowledge today?
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
          <div className="glassmorphism-light text-center p-4 rounded-xl">
            <div className="text-2xl md:text-3xl font-bold text-white mb-1">
              {stats.streak}
            </div>
            <div className="text-sm text-white/80">Day Streak</div>
          </div>
          
          <div className="glassmorphism-light text-center p-4 rounded-xl">
            <div className="text-2xl md:text-3xl font-bold text-white mb-1">
              {stats.completedItems}
            </div>
            <div className="text-sm text-white/80">Completed</div>
          </div>
          
          <div className="glassmorphism-light text-center p-4 rounded-xl">
            <div className="text-2xl md:text-3xl font-bold text-white mb-1">
              {stats.progress}%
            </div>
            <div className="text-sm text-white/80">Progress</div>
          </div>
          
          <div className="glassmorphism-light text-center p-4 rounded-xl">
            <div className="text-2xl md:text-3xl font-bold text-white mb-1">
              {stats.achievements}
            </div>
            <div className="text-sm text-white/80">Achievements</div>
          </div>
          
          <div className="glassmorphism-light text-center p-4 rounded-xl">
            <div className="text-2xl md:text-3xl font-bold text-white mb-1">
              {stats.goals}
            </div>
            <div className="text-sm text-white/80">Goals</div>
          </div>
          
          <div className="glassmorphism-light text-center p-4 rounded-xl">
            <div className="text-2xl md:text-3xl font-bold text-white mb-1">
              {stats.totalBookmarks}
            </div>
            <div className="text-sm text-white/80">Bookmarks</div>
          </div>
          
          <div className="glassmorphism-light text-center p-4 rounded-xl">
            <div className="text-2xl md:text-3xl font-bold text-white mb-1">
              {stats.activePaths}
            </div>
            <div className="text-sm text-white/80">Active Paths</div>
          </div>
          
          <div className="glassmorphism-light text-center p-4 rounded-xl">
            <div className="text-2xl md:text-3xl font-bold text-white mb-1">
              {stats.pendingActionables}
            </div>
            <div className="text-sm text-white/80">Tasks</div>
          </div>
        </div>

        {/* Quick Action Bar */}
        <div className="flex flex-wrap justify-center gap-4">
          <Button
            onClick={onQuickCapture}
            className={cn(
              "px-6 py-3 text-lg font-semibold rounded-xl transition-all duration-300",
              "bg-gradient-to-r from-actionable to-actionable-600 text-white",
              "hover:scale-105 hover:shadow-xl",
              "focus:outline-none focus:ring-2 focus:ring-actionable/50 focus:ring-offset-2"
            )}
          >
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Quick Capture
          </Button>
          
          <Button
            onClick={onNewLearningPath}
            className={cn(
              "px-6 py-3 text-lg font-semibold rounded-xl transition-all duration-300",
              "bg-gradient-to-r from-primary to-primary-600 text-white",
              "hover:scale-105 hover:shadow-xl",
              "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2"
            )}
          >
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            New Learning Path
          </Button>
          
          <Button
            onClick={onExploreBookmarks}
            variant="outline"
            className={cn(
              "px-6 py-3 text-lg font-semibold rounded-xl transition-all duration-300",
              "border-white/30 text-white hover:bg-white/10",
              "hover:scale-105 hover:shadow-xl",
              "focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2"
            )}
          >
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7l2 2m0 0l2 2m-2-2v6a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            Explore Bookmarks
          </Button>
          
          <Button
            onClick={onExploreLearning}
            variant="outline"
            className={cn(
              "px-6 py-3 text-lg font-semibold rounded-xl transition-all duration-300",
              "border-white/30 text-white hover:bg-white/10",
              "hover:scale-105 hover:shadow-xl",
              "focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2"
            )}
          >
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Explore Learning
          </Button>
        </div>
      </div>

      {/* Bottom Gradient Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
};

export default BrainSparkHeader;
