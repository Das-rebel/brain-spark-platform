import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navigation } from '../components/layout/Navigation';
import { useBookmarks } from '../contexts/BookmarkContext';
import GlassmorphismCard from '../components/ui/GlassmorphismCard';
import PlatformIcon from '../components/ui/PlatformIcon';
import MicroInteractions from '../components/ui/MicroInteractions';

const EnhancedBookmarksPage: React.FC = () => {
  const { state: { bookmarks }, isLoading } = useBookmarks();
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'recent' | 'favorites' | 'by-platform'>('all');

  // Mock platform data for demonstration
  const platforms = [
    { name: 'twitter', label: 'Twitter', count: 12, color: '#1DA1F2' },
    { name: 'github', label: 'GitHub', count: 8, color: '#24292e' },
    { name: 'medium', label: 'Medium', count: 5, color: '#00ab6c' },
    { name: 'reddit', label: 'Reddit', count: 7, color: '#FF4500' },
    { name: 'linkedin', label: 'LinkedIn', count: 3, color: '#0077B5' },
    { name: 'youtube', label: 'YouTube', count: 4, color: '#FF0000' },
  ];

  const recentBookmarks = [
    {
      id: '1',
      title: 'React 19 Release Notes',
      platform: 'github',
      url: 'https://github.com/facebook/react/releases',
      description: 'Exciting new features in React 19 including concurrent features...',
      tags: ['react', 'javascript', 'frontend'],
      dateAdded: '2 hours ago',
      aiSummary: 'React 19 introduces groundbreaking concurrent rendering capabilities...',
      isFavorite: true
    },
    {
      id: '2',
      title: 'Advanced TypeScript Patterns',
      platform: 'medium',
      url: 'https://medium.com/...',
      description: 'Deep dive into advanced TypeScript patterns for enterprise applications...',
      tags: ['typescript', 'patterns', 'advanced'],
      dateAdded: '1 day ago',
      aiSummary: 'This article explores sophisticated TypeScript patterns that improve code maintainability...',
      isFavorite: false
    },
    {
      id: '3',
      title: 'AI in Software Development',
      platform: 'reddit',
      url: 'https://reddit.com/...',
      description: 'Discussion about the impact of AI tools on modern software development...',
      tags: ['ai', 'development', 'future'],
      dateAdded: '3 days ago',
      aiSummary: 'Community insights on how AI is transforming the software development landscape...',
      isFavorite: true
    }
  ];

  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Enhanced Hero Section with Glassmorphism */}
      <div className="relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white overflow-hidden brain-spark-performance">
        <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-white/5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(233,30,99,0.15),transparent)]" />

        <div className="relative max-w-6xl mx-auto px-6 py-12">
          <div className="flex items-center space-x-4 mb-6 stagger-animation">
            <div className="w-16 h-16 bg-pink-500/20 backdrop-blur-sm rounded-2xl flex items-center justify-center brain-spark-card-advanced">
              <span className="text-3xl">📚</span>
            </div>
            <div>
              <h1 className="brain-spark-typography-hero mb-2">Smart Bookmarks</h1>
              <p className="brain-spark-typography-subtitle text-pink-200">AI-powered bookmark management with platform integration</p>
            </div>
          </div>

          {/* Enhanced Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="stagger-animation">
              <GlassmorphismCard variant="default" className="text-center brain-spark-card-advanced glassmorphism-enhanced">
                <div className="brain-spark-typography-title text-pink-400 mb-1">{bookmarks?.length || 0}</div>
                <div className="brain-spark-typography-caption text-white/80">Total Bookmarks</div>
              </GlassmorphismCard>
            </div>
            <div className="stagger-animation">
              <GlassmorphismCard variant="default" className="text-center brain-spark-card-advanced glassmorphism-enhanced">
                <div className="brain-spark-typography-title text-green-400 mb-1">12</div>
                <div className="brain-spark-typography-caption text-white/80">AI Insights</div>
              </GlassmorphismCard>
            </div>
            <div className="stagger-animation">
              <GlassmorphismCard variant="default" className="text-center brain-spark-card-advanced glassmorphism-enhanced">
                <div className="brain-spark-typography-title text-blue-400 mb-1">6</div>
                <div className="brain-spark-typography-caption text-white/80">Platforms</div>
              </GlassmorphismCard>
            </div>
            <div className="stagger-animation">
              <GlassmorphismCard variant="default" className="text-center brain-spark-card-advanced glassmorphism-enhanced">
                <div className="brain-spark-typography-title text-purple-400 mb-1">94%</div>
                <div className="brain-spark-typography-caption text-white/80">Organization</div>
              </GlassmorphismCard>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8 bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 min-h-screen">
        {/* Enhanced Platform Overview */}
        <div className="mb-8 stagger-animation">
          <h2 className="brain-spark-typography-title text-gray-800 mb-6">📊 Platform Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {platforms.map((platform, index) => (
              <div key={platform.name} className="stagger-animation">
                <GlassmorphismCard
                  variant="subtle"
                  className="text-center cursor-pointer brain-spark-card-advanced glassmorphism-card"
                >
                  <div className="flex flex-col items-center space-y-2">
                    <PlatformIcon platform={platform.name} size="lg" />
                    <div className="brain-spark-typography-body text-gray-800">{platform.label}</div>
                    <div className="brain-spark-typography-caption text-gray-600">{platform.count} bookmarks</div>
                  </div>
                </GlassmorphismCard>
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced Filter Tabs */}
        <div className="mb-8 stagger-animation">
          <div className="flex space-x-1 bg-white/50 backdrop-blur-sm rounded-xl p-1 glassmorphism-card">
            {[
              { id: 'all', label: 'All Bookmarks', icon: '📚' },
              { id: 'recent', label: 'Recent', icon: '🕐' },
              { id: 'favorites', label: 'Favorites', icon: '⭐' },
              { id: 'by-platform', label: 'By Platform', icon: '🔗' }
            ].map((filter, index) => (
              <button
                key={filter.id}
                onClick={() => setSelectedFilter(filter.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg brain-spark-typography-caption font-medium brain-spark-button-enhanced ${
                  selectedFilter === filter.id
                    ? 'bg-pink-500 text-white shadow-lg brain-spark-card-advanced'
                    : 'text-gray-600 hover:bg-white/70 hover:text-gray-800'
                }`}
              >
                <span>{filter.icon}</span>
                <span>{filter.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Enhanced Recent Bookmarks */}
          <div className="mb-8 stagger-animation">
          <h2 className="brain-spark-typography-title text-gray-800 mb-6">🕐 Recent Bookmarks</h2>
          <div className="space-y-4">
            {recentBookmarks.map((bookmark, index) => (
              <div key={bookmark.id} className="stagger-animation">
                <GlassmorphismCard
                  variant="elevated"
                  className="cursor-pointer brain-spark-card-advanced glassmorphism-enhanced"
                >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 mt-1">
                    <PlatformIcon platform={bookmark.platform} size="md" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="brain-spark-typography-body text-gray-800 mb-1 hover:text-pink-600 transition-colors">
                          {bookmark.title}
                        </h3>
                        <p className="brain-spark-typography-caption text-gray-600 mb-2 line-clamp-2">
                          {bookmark.description}
                        </p>
                        <div className="flex items-center space-x-4 brain-spark-typography-caption text-gray-500 mb-3">
                          <span>{bookmark.dateAdded}</span>
                          <div className="flex space-x-1">
                            {bookmark.tags.slice(0, 3).map((tag) => (
                              <span key={tag} className="px-2 py-1 bg-pink-100 text-pink-700 rounded-full brain-spark-typography-caption">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="brain-spark-typography-caption text-gray-700 bg-gray-50 p-3 rounded-lg glassmorphism-card">
                          <strong>AI Summary:</strong> {bookmark.aiSummary}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <button className="p-2 text-gray-400 hover:text-pink-500 transition-colors brain-spark-button-enhanced rounded-lg">
                          {bookmark.isFavorite ? '⭐' : '☆'}
                        </button>
                        <button className="p-2 text-gray-400 hover:text-blue-500 transition-colors brain-spark-button-enhanced rounded-lg">
                          🔗
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </GlassmorphismCard>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to="/smart-actions">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">🤖</div>
                <h3 className="font-semibold text-gray-800">AI Smart Actions</h3>
                <p className="text-sm text-gray-600">Get intelligent suggestions for your bookmarks</p>
              </div>
            </GlassmorphismCard>
          </Link>

          <Link to="/search">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">🔍</div>
                <h3 className="font-semibold text-gray-800">Advanced Search</h3>
                <p className="text-sm text-gray-600">Find anything in your bookmark collection</p>
              </div>
            </GlassmorphismCard>
          </Link>

          <Link to="/analytics">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">📊</div>
                <h3 className="font-semibold text-gray-800">Analytics</h3>
                <p className="text-sm text-gray-600">Insights into your reading patterns</p>
              </div>
            </GlassmorphismCard>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EnhancedBookmarksPage;
