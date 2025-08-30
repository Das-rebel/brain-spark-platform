import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
import { Badge } from '../ui/Badge/Badge';
import { InteractiveCharts } from './InteractiveCharts';
import { KPICard } from './KPICard';
import { generateMockAnalyticsData } from '../../lib/analytics';
import { cn } from '../../lib/utils';

interface EnhancedAnalyticsDashboardProps {
  className?: string;
}

export const EnhancedAnalyticsDashboard: React.FC<EnhancedAnalyticsDashboardProps> = ({
  className
}) => {
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedMetric, setSelectedMetric] = useState('overview');
  const [realTimeData, setRealTimeData] = useState({
    activeUsers: 0,
    currentStreak: 0,
    todaysReading: 0,
    weeklyGoal: 0
  });

  useEffect(() => {
    const loadAnalyticsData = async () => {
      setIsLoading(true);
      try {
        // Simulate API call with mock data
        await new Promise(resolve => setTimeout(resolve, 1500));
        const data = generateMockAnalyticsData(timeRange);
        setAnalyticsData(data);

        // Simulate real-time data
        setRealTimeData({
          activeUsers: Math.floor(Math.random() * 100) + 50,
          currentStreak: Math.floor(Math.random() * 30) + 1,
          todaysReading: Math.floor(Math.random() * 120) + 30,
          weeklyGoal: Math.floor(Math.random() * 20) + 80
        });
      } catch (err) {
        console.error('Analytics data loading error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalyticsData();
  }, [timeRange]);

  const timeRangeOptions = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
    { value: '1y', label: 'Last year' }
  ];

  const metricOptions = [
    { value: 'overview', label: 'Overview', icon: '📊' },
    { value: 'learning', label: 'Learning', icon: '🧠' },
    { value: 'content', label: 'Content', icon: '📚' },
    { value: 'ai', label: 'AI Usage', icon: '🤖' }
  ];

  const renderRealtimeStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <Card className="text-center border-green-200 bg-green-50">
        <CardContent className="pt-4">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-green-600 font-medium">LIVE</span>
          </div>
          <div className="text-2xl font-bold text-green-600">{realTimeData.activeUsers}</div>
          <p className="text-sm text-green-700">Active Users Today</p>
        </CardContent>
      </Card>

      <Card className="text-center border-orange-200 bg-orange-50">
        <CardContent className="pt-4">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-orange-600 font-medium">STREAK</span>
          </div>
          <div className="text-2xl font-bold text-orange-600">{realTimeData.currentStreak}</div>
          <p className="text-sm text-orange-700">Day Learning Streak</p>
        </CardContent>
      </Card>

      <Card className="text-center border-blue-200 bg-blue-50">
        <CardContent className="pt-4">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-blue-600 font-medium">TODAY</span>
          </div>
          <div className="text-2xl font-bold text-blue-600">{realTimeData.todaysReading}</div>
          <p className="text-sm text-blue-700">Minutes Read Today</p>
        </CardContent>
      </Card>

      <Card className="text-center border-purple-200 bg-purple-50">
        <CardContent className="pt-4">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-purple-600 font-medium">GOAL</span>
          </div>
          <div className="text-2xl font-bold text-purple-600">{realTimeData.weeklyGoal}%</div>
          <p className="text-sm text-purple-700">Weekly Goal Progress</p>
        </CardContent>
      </Card>
    </div>
  );

  const renderMetricSelector = () => (
    <div className="flex flex-wrap justify-center gap-3 mb-6">
      {metricOptions.map((option) => (
        <Button
          key={option.value}
          onClick={() => setSelectedMetric(option.value)}
          variant={selectedMetric === option.value ? "default" : "outline"}
          className={cn(
            "flex items-center space-x-2 transition-all duration-300",
            selectedMetric === option.value && "bg-gradient-to-r from-purple-600 to-indigo-600"
          )}
        >
          <span>{option.icon}</span>
          <span>{option.label}</span>
        </Button>
      ))}
    </div>
  );

  if (isLoading) {
    return (
      <div className={cn("min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50", className)}>
        <div className="container mx-auto px-4 py-8">
          {/* Header Skeleton */}
          <div className="h-20 bg-white rounded-2xl shadow-lg animate-pulse mb-6"></div>

          {/* Stats Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-white rounded-xl shadow-lg animate-pulse"></div>
            ))}
          </div>

          {/* Charts Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-80 bg-white rounded-2xl shadow-lg animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100", className)}>
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 opacity-10 blur-3xl"></div>
        <Card className="relative border-0 shadow-2xl bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg">
                📊
              </div>
              <div>
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  Advanced Analytics Dashboard
                </CardTitle>
                <p className="text-gray-600 mt-1 text-lg">
                  Deep insights into your knowledge journey with AI-powered analytics
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap justify-center gap-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Time Range:</label>
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white shadow-sm"
                >
                  {timeRangeOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <Button variant="outline" className="flex items-center space-x-2">
                <span>📤</span>
                <span>Export Report</span>
              </Button>
            </div>
          </CardHeader>
        </Card>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Real-time Stats */}
        {renderRealtimeStats()}

        {/* Metric Selector */}
        {renderMetricSelector()}

        {/* Main Analytics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Interactive Charts */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>📈</span>
                <span>Interactive Analytics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InteractiveCharts />
            </CardContent>
          </Card>

          {/* KPI Cards */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <KPICard
              title="Total Knowledge Items"
              value={analyticsData?.kpis?.totalItems?.value || 0}
              change={analyticsData?.kpis?.totalItems?.change || 0}
              icon="📚"
              trend={analyticsData?.kpis?.totalItems?.trend || 'up'}
            />
            <KPICard
              title="Reading Time"
              value={analyticsData?.kpis?.readingTime?.value || 0}
              change={analyticsData?.kpis?.readingTime?.change || 0}
              icon="⏱️"
              trend={analyticsData?.kpis?.readingTime?.trend || 'up'}
            />
            <KPICard
              title="AI Interactions"
              value={analyticsData?.kpis?.aiInteractions?.value || 0}
              change={analyticsData?.kpis?.aiInteractions?.change || 0}
              icon="🤖"
              trend={analyticsData?.kpis?.aiInteractions?.trend || 'up'}
            />
            <KPICard
              title="Learning Score"
              value={analyticsData?.kpis?.learningScore?.value || 0}
              change={analyticsData?.kpis?.learningScore?.change || 0}
              icon="🧠"
              trend={analyticsData?.kpis?.learningScore?.trend || 'up'}
            />
          </div>
        </div>

        {/* Advanced Insights Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* AI-Powered Insights */}
          <div className="lg:col-span-2">
            <Card className="h-full border-purple-200 bg-gradient-to-br from-purple-50 to-white">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-purple-700">
                  <span>🧠</span>
                  <span>AI-Powered Insights</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyticsData?.insights?.map((insight: any, index: number) => (
                    <div
                      key={index}
                      className="p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-purple-100 hover:shadow-md transition-all duration-300"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{insight.icon}</span>
                        <div className="flex-1">
                          <h4 className="font-semibold text-purple-800 mb-2">
                            {insight.title}
                          </h4>
                          <p className="text-sm text-purple-700 leading-relaxed">
                            {insight.description}
                          </p>
                          <div className="mt-3 flex items-center space-x-2">
                            <Badge variant="secondary" className="text-xs">
                              AI Generated
                            </Badge>
                            <span className="text-xs text-gray-500">
                              Confidence: {Math.floor(Math.random() * 20) + 80}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Learning Goals Progress */}
          <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-green-700">
                <span>🎯</span>
                <span>Learning Goals</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData?.goals?.map((goal: any, index: number) => (
                  <div key={index} className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-green-800">
                        {goal.title}
                      </span>
                      <span className="text-sm font-bold text-green-700">
                        {goal.progress}%
                      </span>
                    </div>
                    <div className="w-full bg-green-100 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-green-400 to-green-600 h-3 rounded-full transition-all duration-1000 shadow-sm"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-xs text-green-600">
                      <span>{Math.round((goal.progress / 100) * 50)} / 50 items</span>
                      <span>{Math.max(0, 7 - Math.floor(goal.progress / 15))} days left</span>
                    </div>
                  </div>
                ))}

                {/* Add Goal Button */}
                <Button className="w-full mt-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700">
                  + Add New Goal
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Advanced Features Section */}
        <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-white">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-indigo-700">
              <span>⚡</span>
              <span>Advanced Analytics Features</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-white/60 rounded-xl">
                <div className="text-3xl mb-3">🔍</div>
                <h4 className="font-semibold text-indigo-800 mb-2">Deep Learning Analysis</h4>
                <p className="text-sm text-indigo-600 mb-4">
                  Advanced pattern recognition in your learning behavior
                </p>
                <Button size="sm" variant="outline" className="border-indigo-300 text-indigo-600 hover:bg-indigo-50">
                  Analyze Patterns
                </Button>
              </div>

              <div className="text-center p-4 bg-white/60 rounded-xl">
                <div className="text-3xl mb-3">📈</div>
                <h4 className="font-semibold text-indigo-800 mb-2">Predictive Insights</h4>
                <p className="text-sm text-indigo-600 mb-4">
                  AI predictions for optimal learning times and topics
                </p>
                <Button size="sm" variant="outline" className="border-indigo-300 text-indigo-600 hover:bg-indigo-50">
                  View Predictions
                </Button>
              </div>

              <div className="text-center p-4 bg-white/60 rounded-xl">
                <div className="text-3xl mb-3">🎯</div>
                <h4 className="font-semibold text-indigo-800 mb-2">Personalized Recommendations</h4>
                <p className="text-sm text-indigo-600 mb-4">
                  Tailored learning recommendations based on your profile
                </p>
                <Button size="sm" variant="outline" className="border-indigo-300 text-indigo-600 hover:bg-indigo-50">
                  Get Recommendations
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EnhancedAnalyticsDashboard;
