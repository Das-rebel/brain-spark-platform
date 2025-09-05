import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navigation } from '../components/layout/Navigation';
import GlassmorphismCard from '../components/ui/GlassmorphismCard';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card/Card';
import { Badge } from '../components/ui/Badge/Badge';

const AnalyticsPage: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  // Mock analytics data
  const analyticsData = {
    totalBookmarks: 247,
    readingTime: '156h',
    aiInteractions: 89,
    learningScore: 94,
    weeklyGrowth: '+12%',
    topTopics: [
      { topic: 'React Development', articles: 23, growth: '+8%' },
      { topic: 'AI/ML', articles: 18, growth: '+15%' },
      { topic: 'TypeScript', articles: 16, growth: '+5%' },
      { topic: 'DevOps', articles: 12, growth: '+22%' },
    ],
    platformStats: [
      { platform: 'GitHub', bookmarks: 89, percentage: 36 },
      { platform: 'Medium', bookmarks: 67, percentage: 27 },
      { platform: 'Reddit', bookmarks: 45, percentage: 18 },
      { platform: 'Twitter', bookmarks: 32, percentage: 13 },
      { platform: 'LinkedIn', bookmarks: 14, percentage: 6 },
    ],
    aiInsights: [
      {
        title: 'Peak Learning Time',
        description: 'You learn most effectively between 9-11 AM. Consider scheduling complex topics during this time.',
        icon: '🌅',
        confidence: 92
      },
      {
        title: 'Knowledge Gaps',
        description: 'You have strong foundations in React but could benefit from deeper Node.js knowledge.',
        icon: '🎯',
        confidence: 87
      },
      {
        title: 'Reading Velocity',
        description: 'Your average reading speed has increased by 23% over the last month.',
        icon: '📈',
        confidence: 95
      }
    ]
  };

  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Hero Section with Glassmorphism */}
      <div className="relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-white/5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(233,30,99,0.15),transparent)]" />

        <div className="relative max-w-6xl mx-auto px-6 py-12">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-purple-500/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <span className="text-3xl">📊</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">Learning Analytics</h1>
              <p className="text-xl text-purple-200">AI-powered insights into your knowledge journey</p>
            </div>
          </div>

          {/* Time Range Selector */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-1 bg-white/20 backdrop-blur-sm rounded-xl p-1">
              {[
                { value: '7d', label: '7 Days' },
                { value: '30d', label: '30 Days' },
                { value: '90d', label: '90 Days' },
                { value: '1y', label: '1 Year' }
              ].map((range) => (
                <button
                  key={range.value}
                  onClick={() => setSelectedTimeRange(range.value as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    selectedTimeRange === range.value
                      ? 'bg-white/30 text-white shadow-lg'
                      : 'text-white/80 hover:bg-white/20'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8 bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 min-h-screen">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <GlassmorphismCard variant="default" className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">{analyticsData.totalBookmarks}</div>
            <div className="text-sm text-gray-600 mb-1">Total Bookmarks</div>
            <Badge className="bg-green-100 text-green-700">{analyticsData.weeklyGrowth}</Badge>
          </GlassmorphismCard>

          <GlassmorphismCard variant="default" className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">{analyticsData.readingTime}</div>
            <div className="text-sm text-gray-600 mb-1">Reading Time</div>
            <Badge className="bg-blue-100 text-blue-700">+8.5h</Badge>
          </GlassmorphismCard>

          <GlassmorphismCard variant="default" className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">{analyticsData.aiInteractions}</div>
            <div className="text-sm text-gray-600 mb-1">AI Interactions</div>
            <Badge className="bg-green-100 text-green-700">+12%</Badge>
          </GlassmorphismCard>

          <GlassmorphismCard variant="default" className="text-center">
            <div className="text-3xl font-bold text-pink-600 mb-2">{analyticsData.learningScore}%</div>
            <div className="text-sm text-gray-600 mb-1">Learning Score</div>
            <Badge className="bg-pink-100 text-pink-700">+3%</Badge>
          </GlassmorphismCard>
        </div>

        {/* Charts and Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Reading Progress Chart */}
          <GlassmorphismCard variant="elevated" className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">📚 Reading Progress</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">This Week</span>
                <span className="text-sm font-medium text-gray-800">23 articles</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full" style={{ width: '76%' }}></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Target: 30 articles</span>
                <span>76% complete</span>
              </div>
            </div>
          </GlassmorphismCard>

          {/* Platform Distribution */}
          <GlassmorphismCard variant="elevated" className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">🔗 Platform Distribution</h3>
            <div className="space-y-4">
              {analyticsData.platformStats.map((platform, index) => (
                <div key={platform.platform} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-sm">
                      {index + 1}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{platform.platform}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                        style={{ width: `${platform.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600 w-12">{platform.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </GlassmorphismCard>
        </div>

        {/* AI Insights */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">🧠 AI-Powered Insights</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {analyticsData.aiInsights.map((insight, index) => (
              <GlassmorphismCard key={index} variant="elevated" className="p-6">
                <div className="text-center space-y-4">
                  <div className="text-4xl">{insight.icon}</div>
                  <h3 className="text-lg font-semibold text-gray-800">{insight.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{insight.description}</p>
                  <div className="flex items-center justify-center space-x-2">
                    <Badge className="bg-purple-100 text-purple-700">AI Generated</Badge>
                    <span className="text-xs text-gray-500">{insight.confidence}% confidence</span>
                  </div>
                </div>
              </GlassmorphismCard>
            ))}
          </div>
        </div>

        {/* Top Topics */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📈 Top Learning Topics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {analyticsData.topTopics.map((topic, index) => (
              <GlassmorphismCard key={index} variant="elevated" className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">{topic.topic}</h3>
                  <Badge className="bg-green-100 text-green-700">{topic.growth}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{topic.articles} articles</span>
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, topic.articles * 4)}%` }}
                    ></div>
                  </div>
                </div>
              </GlassmorphismCard>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to="/bookmarks">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">📚</div>
                <h3 className="font-semibold text-gray-800">View Bookmarks</h3>
                <p className="text-sm text-gray-600">Explore your saved content</p>
              </div>
            </GlassmorphismCard>
          </Link>

          <Link to="/smart-actions">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">🤖</div>
                <h3 className="font-semibold text-gray-800">AI Recommendations</h3>
                <p className="text-sm text-gray-600">Get personalized suggestions</p>
              </div>
            </GlassmorphismCard>
          </Link>

          <Link to="/search">
            <GlassmorphismCard variant="elevated" className="text-center cursor-pointer hover:scale-105 transition-transform duration-200">
              <div className="space-y-3">
                <div className="text-3xl">🔍</div>
                <h3 className="font-semibold text-gray-800">Advanced Search</h3>
                <p className="text-sm text-gray-600">Find content with AI search</p>
              </div>
            </GlassmorphismCard>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
