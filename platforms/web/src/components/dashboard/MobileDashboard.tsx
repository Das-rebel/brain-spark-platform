import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { AICompetitiveFeaturesDashboard } from '../ai/AICompetitiveFeaturesDashboard';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card/Card';
import { Button } from '../../ui/Button/Button';
import { Badge } from '../../ui/Badge/Badge';
import { 
  Brain, 
  BookOpen, 
  TrendingUp, 
  Target, 
  Zap, 
  BarChart3, 
  RefreshCw, 
  Menu,
  X,
  Home,
  Sparkles,
  Bookmark,
  Activity,
  Settings
} from 'lucide-react';

export const MobileDashboard: React.FC = () => {
  const { user, isAuthenticated, signOut, isLoading, signInWithOAuth } = useAuth();
  const { bookmarks, isLoading: bookmarksLoading } = useBookmarks();
  const [activeTab, setActiveTab] = useState('overview');
  const [showSidebar, setShowSidebar] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithOAuth('google');
    } catch (error) {
      console.error('OAuth error:', error);
      alert(`OAuth error: ${error}`);
    }
  };

  const stats = {
    totalBookmarks: bookmarks?.length || 0,
    unreadCount: bookmarks?.filter(b => b.status === 'unread').length || 0,
    readingCount: bookmarks?.filter(b => b.status === 'reading').length || 0,
    completedCount: bookmarks?.filter(b => b.status === 'read').length || 0,
    aiInsights: 12,
    learningPaths: 3,
    syncStatus: 'synced'
  };

  const recentBookmarks = bookmarks?.slice(0, 3) || [];
  const trendingTopics = ['React', 'ML', 'Design', 'API', 'DevOps'];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-xl font-bold text-gray-800 mb-4">Loading...</div>
          <div className="text-gray-600">Initializing Brain Spark</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 p-4">
        <div className="text-center pt-16">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            🧠 Brain Spark
          </h1>
          <p className="text-base text-gray-600 mb-8">
            AI-powered knowledge management
          </p>
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm mx-auto">
            <h2 className="text-lg font-semibold mb-4">Sign In</h2>
            <div className="space-y-3">
              <button 
                onClick={handleGoogleSignIn}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-lg transition-colors"
              >
                Sign in with Google
              </button>
              <button 
                onClick={() => signInWithOAuth('github')}
                className="w-full bg-gray-800 hover:bg-gray-900 text-white px-4 py-3 rounded-lg transition-colors"
              >
                Sign in with GitHub
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-4">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="p-4">
                <div className="text-center">
                  <BookOpen className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                  <div className="text-xl font-bold">{stats.totalBookmarks}</div>
                  <p className="text-xs text-gray-600">Bookmarks</p>
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-center">
                  <Brain className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                  <div className="text-xl font-bold">{stats.aiInsights}</div>
                  <p className="text-xs text-gray-600">AI Insights</p>
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-center">
                  <Target className="w-6 h-6 text-green-600 mx-auto mb-2" />
                  <div className="text-xl font-bold">{stats.learningPaths}</div>
                  <p className="text-xs text-gray-600">Learning Paths</p>
                </div>
              </Card>
              <Card className="p-4">
                <div className="text-center">
                  <RefreshCw className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                  <div className="text-sm font-bold capitalize">{stats.syncStatus}</div>
                  <p className="text-xs text-gray-600">Sync Status</p>
                </div>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center space-x-2">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={() => setActiveTab('ai-features')}
                  className="w-full h-16 flex-col space-y-1 bg-gradient-to-r from-blue-500 to-purple-600"
                >
                  <Brain className="w-5 h-5" />
                  <span className="text-sm">AI Features</span>
                </Button>
                <Button 
                  variant="outline"
                  className="w-full h-12"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Add Bookmark
                </Button>
              </CardContent>
            </Card>

            {/* Recent Bookmarks */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Recent</CardTitle>
              </CardHeader>
              <CardContent>
                {recentBookmarks.length > 0 ? (
                  <div className="space-y-2">
                    {recentBookmarks.map((bookmark, index) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <h4 className="font-medium text-sm line-clamp-2">{bookmark.title}</h4>
                        <div className="flex items-center justify-between mt-2">
                          <Badge variant="outline" className="text-xs">
                            {bookmark.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4 text-sm">No bookmarks yet</p>
                )}
              </CardContent>
            </Card>

            {/* Trending Topics */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Trending</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {trendingTopics.map((topic, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {topic}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'ai-features':
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center space-x-2">
                  <Brain className="w-5 h-5 text-blue-600" />
                  AI Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AICompetitiveFeaturesDashboard 
                  bookmarks={bookmarks || []}
                  onFeatureAction={(feature, action) => {
                    console.log('AI Feature Action:', feature, action);
                  }}
                />
              </CardContent>
            </Card>
          </div>
        );

      case 'bookmarks':
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Bookmarks</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm">
                  Your existing bookmark management components will be integrated here.
                </p>
              </CardContent>
            </Card>
          </div>
        );

      case 'analytics':
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm">
                  Deep insights into your reading patterns and learning progress.
                </p>
              </CardContent>
            </Card>
          </div>
        );

      case 'sync':
        return (
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Sync</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm">
                  Real-time synchronization across all your devices.
                </p>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Brain className="w-6 h-6 text-blue-600" />
              <h1 className="text-lg font-bold text-gray-800">Brain Spark</h1>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                AI
              </Badge>
              <Button variant="ghost" size="sm" onClick={signOut}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar */}
      {showSidebar && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="fixed left-0 top-0 h-full w-64 bg-white shadow-lg">
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Menu</h2>
                <button
                  onClick={() => setShowSidebar(false)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-4 text-sm text-gray-600">
                {user?.email}
              </div>
            </div>
            <nav className="p-4 space-y-2">
              <button
                onClick={() => { setActiveTab('overview'); setShowSidebar(false); }}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
                  activeTab === 'overview' ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'
                }`}
              >
                <Home className="w-5 h-5" />
                <span>Overview</span>
              </button>
              <button
                onClick={() => { setActiveTab('ai-features'); setShowSidebar(false); }}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
                  activeTab === 'ai-features' ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'
                }`}
              >
                <Sparkles className="w-5 h-5" />
                <span>AI Features</span>
              </button>
              <button
                onClick={() => { setActiveTab('bookmarks'); setShowSidebar(false); }}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
                  activeTab === 'bookmarks' ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'
                }`}
              >
                <Bookmark className="w-5 h-5" />
                <span>Bookmarks</span>
              </button>
              <button
                onClick={() => { setActiveTab('analytics'); setShowSidebar(false); }}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
                  activeTab === 'analytics' ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'
                }`}
              >
                <Activity className="w-5 h-5" />
                <span>Analytics</span>
              </button>
              <button
                onClick={() => { setActiveTab('sync'); setShowSidebar(false); }}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
                  activeTab === 'sync' ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'
                }`}
              >
                <RefreshCw className="w-5 h-5" />
                <span>Sync</span>
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t z-40">
        <div className="flex justify-around py-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
              activeTab === 'overview' ? 'text-blue-600' : 'text-gray-600'
            }`}
          >
            <Home className="w-5 h-5 mb-1" />
            <span className="text-xs">Home</span>
          </button>
          <button
            onClick={() => setActiveTab('ai-features')}
            className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
              activeTab === 'ai-features' ? 'text-blue-600' : 'text-gray-600'
            }`}
          >
            <Sparkles className="w-5 h-5 mb-1" />
            <span className="text-xs">AI</span>
          </button>
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
              activeTab === 'bookmarks' ? 'text-blue-600' : 'text-gray-600'
            }`}
          >
            <Bookmark className="w-5 h-5 mb-1" />
            <span className="text-xs">Bookmarks</span>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
              activeTab === 'analytics' ? 'text-blue-600' : 'text-gray-600'
            }`}
          >
            <Activity className="w-5 h-5 mb-1" />
            <span className="text-xs">Analytics</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="px-4 py-4 pb-24">
        {renderContent()}
      </main>
    </div>
  );
};
