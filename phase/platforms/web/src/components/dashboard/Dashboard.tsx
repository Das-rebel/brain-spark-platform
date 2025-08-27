import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import InteractiveCharts from '../analytics/InteractiveCharts';
import ProgressTracker from '../learning/ProgressTracker';
import LearningPathBuilder from '../learning/LearningPathBuilder';
import MultiPlatformBookmarkManager from '../bookmarks/MultiPlatformBookmarkManager';
import ContentSummarizer from '../ai/ContentSummarizer';
import { OfflineProvider, OfflineStatus } from '../../services/offline/OfflineManager.tsx';
import { BackendProvider, BackendStatus } from '../../services/api/BackendIntegration.tsx';
import { RealtimeSyncProvider, RealtimeSyncStatus } from '../../services/sync/RealtimeSync.tsx';

// Mock data for demo
const mockStats = {
  totalBookmarks: 127,
  favoriteBookmarks: 23,
  totalLearningPaths: 8,
  activePaths: 3,
  completedPaths: 2,
  pendingActionables: 5,
  streak: 12,
  completedItems: 89,
  progress: 75,
  achievements: 15,
  goals: 7,
};

export const Dashboard: React.FC = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [showQuickCapture, setShowQuickCapture] = useState(false);

  // Handle responsive layout
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        setShowQuickCapture(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Brain Spark Header */}
      <header className="brain-spark-gradient particle-bg text-white py-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-6">
            <h1 className="text-4xl font-bold mb-2 gradient-text">
              🧠✨ Brain Spark Platform
            </h1>
            <p className="text-xl opacity-90">
              Your intelligent knowledge management system
            </p>
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="glassmorphism-light text-center p-4 rounded-xl">
              <div className="text-2xl font-bold text-actionable">{mockStats.totalBookmarks}</div>
              <div className="text-sm opacity-80">Bookmarks</div>
            </div>
            <div className="glassmorphism-light text-center p-4 rounded-xl">
              <div className="text-2xl font-bold text-actionable">{mockStats.activePaths}</div>
              <div className="text-sm opacity-80">Learning Paths</div>
            </div>
            <div className="glassmorphism-light text-center p-4 rounded-xl">
              <div className="text-2xl font-bold text-actionable">{mockStats.streak}</div>
              <div className="text-sm opacity-80">Day Streak</div>
            </div>
            <div className="glassmorphism-light text-center p-4 rounded-xl">
              <div className="text-2xl font-bold text-actionable">{mockStats.achievements}</div>
              <div className="text-sm opacity-80">Achievements</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="glassmorphism p-6 rounded-xl brain-spark-hover">
            <h3 className="text-xl font-semibold mb-4 text-primary">🎯 Learning Progress</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Active Paths</span>
                <span className="font-semibold text-actionable">{mockStats.activePaths}</span>
              </div>
              <div className="flex justify-between">
                <span>Completed</span>
                <span className="font-semibold text-success">{mockStats.completedPaths}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-actionable h-2 rounded-full" 
                  style={{ width: `${mockStats.progress}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="glassmorphism p-6 rounded-xl brain-spark-hover">
            <h3 className="text-xl font-semibold mb-4 text-primary">📚 Knowledge Base</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Total Bookmarks</span>
                <span className="font-semibold text-actionable">{mockStats.totalBookmarks}</span>
              </div>
              <div className="flex justify-between">
                <span>Favorites</span>
                <span className="font-semibold text-secondary">{mockStats.favoriteBookmarks}</span>
              </div>
              <div className="flex justify-between">
                <span>Recent Activity</span>
                <span className="font-semibold text-success">Today</span>
              </div>
            </div>
          </div>

          <div className="glassmorphism p-6 rounded-xl brain-spark-hover">
            <h3 className="text-xl font-semibold mb-4 text-primary">⚡ Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full bg-actionable text-white py-2 px-4 rounded-lg hover:bg-actionable-hover transition-colors">
                + Add Bookmark
              </button>
              <button className="w-full bg-primary text-white py-2 px-4 rounded-lg hover:bg-primary/90 transition-colors">
                Create Learning Path
              </button>
              <button className="w-full border border-gray-300 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors">
                Explore Knowledge
              </button>
            </div>
          </div>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <InteractiveCharts />
          <ProgressTracker 
            pathId="react-advanced"
            pathTitle="React Advanced Patterns"
            overallProgress={{
              current: 5,
              total: 8,
              percentage: 75,
              label: "modules"
            }}
            milestones={[
              {
                id: '1',
                title: 'Higher-Order Components',
                description: 'Master HOC patterns and best practices',
                completed: true,
                progress: 100,
                icon: '🎯',
                date: '2 days ago'
              },
              {
                id: '2',
                title: 'Render Props Pattern',
                description: 'Implement flexible component composition',
                completed: true,
                progress: 100,
                icon: '🔄',
                date: '1 day ago'
              },
              {
                id: '3',
                title: 'Custom Hooks',
                description: 'Build reusable stateful logic',
                completed: true,
                progress: 100,
                icon: '🪝',
                date: 'Today'
              },
              {
                id: '4',
                title: 'Context Patterns',
                description: 'Advanced context usage and optimization',
                completed: false,
                progress: 60,
                icon: '🎭'
              },
              {
                id: '5',
                title: 'Performance Optimization',
                description: 'React.memo, useMemo, and useCallback',
                completed: false,
                progress: 20,
                icon: '⚡'
              }
            ]}
          />
        </div>

        {/* Learning Path Builder Section */}
        <LearningPathBuilder />

        {/* Bookmark Management Section */}
        <div className="mb-8">
          <MultiPlatformBookmarkManager />
        </div>

        {/* AI Content Summarizer Section */}
        <div className="mb-8">
          <ContentSummarizer 
            content="React Server Components represent a paradigm shift in how we think about rendering and data fetching in React applications. They allow us to write components that run on the server, giving us access to backend resources directly without the need for APIs. This approach can significantly improve performance by reducing client-side JavaScript bundle sizes and enabling better caching strategies."
            platform="medium"
            url="https://medium.com/@developer/react-server-components"
          />
        </div>

        {/* System Status Section */}
        <BackendProvider>
          <OfflineProvider>
            <RealtimeSyncProvider userId="demo_user">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <BackendStatus showDetails />
                <OfflineStatus />
                <RealtimeSyncStatus showEvents />
              </div>
            </RealtimeSyncProvider>
          </OfflineProvider>
        </BackendProvider>
      </main>

      {/* Floating Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="fixed top-1/4 left-1/4 w-2 h-2 bg-primary/10 rounded-full animate-floating opacity-30" />
        <div className="fixed top-1/3 right-1/4 w-3 h-3 bg-secondary/15 rounded-full animate-floating-delayed opacity-25" />
        <div className="fixed bottom-1/4 left-1/3 w-1 h-1 bg-actionable/20 rounded-full animate-floating opacity-40" />
        <div className="fixed top-2/3 right-12 w-3 h-3 bg-actionable/10 rounded-full animate-floating-delayed opacity-30" />
        <div className="fixed bottom-1/3 left-1/4 w-2 h-2 bg-secondary/15 rounded-full animate-floating opacity-35" />
      </div>
    </div>
  );
};