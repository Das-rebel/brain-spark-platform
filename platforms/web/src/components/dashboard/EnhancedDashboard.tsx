import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { useAuth } from '../../contexts/AuthContext';
import { LearningStreakEnhanced } from '../learning/LearningStreakEnhanced';
import { SmartActionablesEnhanced } from '../learning/SmartActionablesEnhanced';
import { AICompetitiveFeaturesDashboard } from '../ai/AICompetitiveFeaturesDashboard';
import EnhancedAIFeatures from '../ai/EnhancedAIFeatures';
import { useBookmarks } from '../../contexts/BookmarkContext';
import GlassmorphismCard from '../ui/GlassmorphismCard';
import PlatformIcon from '../ui/PlatformIcon';
import MicroInteractions from '../ui/MicroInteractions';

export const EnhancedDashboard: React.FC = () => {
  const { user, signOut } = useAuth();
  const { state: { bookmarks }, isLoading: bookmarksLoading } = useBookmarks();
  const [activeTab, setActiveTab] = useState<'overview' | 'learning' | 'actionables' | 'ai-features'>('overview');

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-800">
              🧠✨ Brain Spark Platform
            </CardTitle>
            <p className="text-gray-600">Please sign in to continue</p>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Enhanced stats with real bookmark data
  const stats = {
    totalBookmarks: bookmarks?.length || 0,
    unreadCount: bookmarks?.filter(b => !b.content).length || 0,
    readingCount: bookmarks?.filter(b => b.content && b.content.length > 100).length || 0,
    completedCount: bookmarks?.filter(b => b.content && b.content.length > 500).length || 0,
    aiInsights: 12,
    learningPaths: 3,
    syncStatus: 'synced'
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '🏠' },
    { id: 'learning', label: 'Learning', icon: '📚' },
    { id: 'actionables', label: 'AI Actions', icon: '🤖' },
    { id: 'ai-features', label: 'AI Features', icon: '🧠' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Welcome Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-gray-800">
                  Welcome back, {user.email?.split('@')[0] || 'Learner'}! 🎉
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Ready to continue your learning journey with AI-powered insights?
                </p>
              </CardHeader>
            </Card>

            {/* Enhanced Stats Grid with Real Data */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="text-center p-6">
                  <div className="text-3xl font-bold text-blue-600 mb-2">📚</div>
                  <div className="text-2xl font-bold text-gray-800">{stats.totalBookmarks}</div>
                  <div className="text-sm text-gray-600">Total Bookmarks</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="text-center p-6">
                  <div className="text-3xl font-bold text-green-600 mb-2">🔥</div>
                  <div className="text-2xl font-bold text-gray-800">7</div>
                  <div className="text-sm text-gray-600">Day Streak</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="text-center p-6">
                  <div className="text-3xl font-bold text-purple-600 mb-2">🤖</div>
                  <div className="text-2xl font-bold text-gray-800">{stats.aiInsights}</div>
                  <div className="text-sm text-gray-600">AI Insights</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="text-center p-6">
                  <div className="text-3xl font-bold text-orange-600 mb-2">🎯</div>
                  <div className="text-2xl font-bold text-gray-800">{stats.learningPaths}</div>
                  <div className="text-sm text-gray-600">Learning Paths</div>
                </CardContent>
              </Card>
            </div>

            {/* Learning Streak Component */}
            <div className="max-w-md mx-auto">
              <LearningStreakEnhanced />
            </div>

            {/* AI-Powered Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-800">
                  🚀 AI-Powered Quick Actions
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Intelligent suggestions based on your learning patterns
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">🛤️</span>
                      <div>
                        <div className="font-medium text-gray-800">Create Learning Path</div>
                        <div className="text-sm text-gray-600">Based on your recent content</div>
                      </div>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">High Priority</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">📁</span>
                      <div>
                        <div className="font-medium text-gray-800">Organize Collection</div>
                        <div className="text-sm text-gray-600">Group related bookmarks</div>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Medium Priority</Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">🧠</span>
                      <div>
                        <div className="font-medium text-gray-800">AI Content Analysis</div>
                        <div className="text-sm text-gray-600">Get insights from your bookmarks</div>
                      </div>
                    </div>
                    <Badge className="bg-purple-100 text-purple-800">New Feature</Badge>
                  </div>
                </div>
                
                <div className="text-center mt-4 space-x-3">
                  <Button 
                    onClick={() => setActiveTab('ai-features')}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    🧠 Explore AI Features
                  </Button>
                  <Button 
                    onClick={() => setActiveTab('actionables')}
                    variant="outline"
                    className="text-blue-600 border-blue-600 hover:bg-blue-50"
                  >
                    View All Suggestions →
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'learning':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800">
                  📚 Learning Dashboard
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Track your progress and manage your learning journey with AI insights
                </p>
              </CardHeader>
            </Card>
            
            <LearningStreakEnhanced />

            {/* AI-Enhanced Learning Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-800">
                  🧠 AI Learning Insights
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Personalized recommendations based on your reading patterns
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">📈 Reading Progress</h4>
                    <p className="text-sm text-blue-700">
                      You're 23% ahead of your weekly reading goal. Great progress!
                    </p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg">
                    <h4 className="font-semibold text-green-800 mb-2">🎯 Focus Areas</h4>
                    <p className="text-sm text-green-700">
                      Consider diving deeper into React patterns and state management.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'actionables':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800">
                  🤖 Smart Actionables
                </CardTitle>
                <p className="text-sm text-gray-600">
                  AI-powered suggestions to enhance your learning and productivity
                </p>
              </CardHeader>
            </Card>
            
            <SmartActionablesEnhanced />
          </div>
        );

      case 'ai-features':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-800">
                  🧠 AI-Powered Competitive Features
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Advanced AI capabilities to supercharge your knowledge management
                </p>
              </CardHeader>
            </Card>
            
            <AICompetitiveFeaturesDashboard 
              bookmarks={bookmarks || []}
              onFeatureAction={(feature, action) => {
                console.log('AI Feature Action:', feature, action);
                // Handle AI feature actions here
              }}
            />
            
            {/* Enhanced AI Features with Glassmorphism */}
            <div className="mt-8">
              <EnhancedAIFeatures 
                bookmarks={bookmarks || []}
                learningPaths={[]}
                userId={user.email || 'anonymous'}
              />
            </div>
            
            {/* Glassmorphism Showcase */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                🎨 Glassmorphism Design System
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <GlassmorphismCard variant="default" className="text-center">
                  <div className="space-y-3">
                    <div className="text-3xl">✨</div>
                    <h4 className="font-semibold">Default Glassmorphism</h4>
                    <p className="text-sm text-gray-600">Subtle transparency with backdrop blur</p>
                  </div>
                </GlassmorphismCard>
                
                <GlassmorphismCard variant="elevated" className="text-center">
                  <div className="space-y-3">
                    <div className="text-3xl">🚀</div>
                    <h4 className="font-semibold">Elevated Glassmorphism</h4>
                    <p className="text-sm text-gray-600">Enhanced depth and shadows</p>
                  </div>
                </GlassmorphismCard>
                
                <GlassmorphismCard variant="subtle" className="text-center">
                  <div className="space-y-3">
                    <div className="text-3xl">💎</div>
                    <h4 className="font-semibold">Subtle Glassmorphism</h4>
                    <p className="text-sm text-gray-600">Minimal transparency effect</p>
                  </div>
                </GlassmorphismCard>
              </div>
            </div>
            
            {/* Platform Icons Showcase */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                🔗 Platform Icon System
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="text-center">
                  <PlatformIcon platform="twitter" size="lg" variant="glassmorphism" />
                  <p className="text-xs mt-2">Twitter</p>
                </div>
                <div className="text-center">
                  <PlatformIcon platform="github" size="lg" variant="glassmorphism" />
                  <p className="text-xs mt-2">GitHub</p>
                </div>
                <div className="text-center">
                  <PlatformIcon platform="reddit" size="lg" variant="glassmorphism" />
                  <p className="text-xs mt-2">Reddit</p>
                </div>
                <div className="text-center">
                  <PlatformIcon platform="linkedin" size="lg" variant="glassmorphism" />
                  <p className="text-xs mt-2">LinkedIn</p>
                </div>
                <div className="text-center">
                  <PlatformIcon platform="youtube" size="lg" variant="glassmorphism" />
                  <p className="text-xs mt-2">YouTube</p>
                </div>
                <div className="text-center">
                  <PlatformIcon platform="medium" size="lg" variant="glassmorphism" />
                  <p className="text-xs mt-2">Medium</p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="text-2xl">🧠✨</div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Brain Spark Platform</h1>
                <p className="text-sm text-gray-600">AI-Powered Learning & Knowledge Management</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Signed in as <span className="font-medium">{user.email}</span>
              </div>
              <Button onClick={handleSignOut} variant="outline" size="sm">
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderTabContent()}
      </main>
    </div>
  );
};
