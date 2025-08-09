import React, { useState, useEffect } from 'react';
import { BrainSparkCard } from '../BrainSparkCard';
import { ChartCard } from './ChartCard';
import { KPICard } from './KPICard';
import { generateMockAnalyticsData } from '../../lib/analytics';

interface AnalyticsDashboardProps {
  className?: string;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  className = ''
}) => {
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadAnalyticsData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Simulate API call with mock data
        await new Promise(resolve => setTimeout(resolve, 1000));
        const data = generateMockAnalyticsData(timeRange);
        setAnalyticsData(data);
      } catch (err) {
        setError('Failed to load analytics data');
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

  if (error) {
    return (
      <div className={`min-h-screen bg-gradient-to-br from-amber-50 to-pink-50 ${className}`}>
        <div className="max-w-6xl mx-auto px-6 py-8">
          <BrainSparkCard
            title="Error Loading Analytics"
            description={error}
            icon="⚠️"
            gradient="washi"
            className="w-full"
          >
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg transition-colors"
            >
              Retry
            </button>
          </BrainSparkCard>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-amber-50 to-pink-50 ${className}`}>
      {/* Header */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-xl flex items-center justify-center text-white text-lg">
                📊
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Analytics Dashboard</h1>
                <p className="text-sm text-gray-600">Brain Spark Knowledge Insights</p>
              </div>
            </div>
            
            {/* Time Range Selector */}
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-gray-700">Time Range:</label>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
                disabled={isLoading}
              >
                {timeRangeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-white rounded-2xl shadow-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <KPICard
                title="Total Knowledge Items"
                value={analyticsData.kpis.totalItems.value}
                change={analyticsData.kpis.totalItems.change}
                icon="📚"
                trend={analyticsData.kpis.totalItems.trend}
              />
              <KPICard
                title="Reading Time"
                value={analyticsData.kpis.readingTime.value}
                change={analyticsData.kpis.readingTime.change}
                icon="⏱️"
                trend={analyticsData.kpis.readingTime.trend}
              />
              <KPICard
                title="AI Interactions"
                value={analyticsData.kpis.aiInteractions.value}
                change={analyticsData.kpis.aiInteractions.change}
                icon="🤖"
                trend={analyticsData.kpis.aiInteractions.trend}
              />
              <KPICard
                title="Learning Score"
                value={analyticsData.kpis.learningScore.value}
                change={analyticsData.kpis.learningScore.change}
                icon="🧠"
                trend={analyticsData.kpis.learningScore.trend}
              />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Knowledge Growth Chart */}
              <ChartCard
                title="Knowledge Growth Over Time"
                description="Track your learning progress and content accumulation"
                chartType="line"
                data={analyticsData.charts.knowledgeGrowth}
                height={300}
              />

              {/* Category Distribution */}
              <ChartCard
                title="Content by Category"
                description="Distribution of your saved content across different topics"
                chartType="doughnut"
                data={analyticsData.charts.categoryDistribution}
                height={300}
              />

              {/* Reading Activity */}
              <ChartCard
                title="Daily Reading Activity"
                description="Your reading patterns and engagement over time"
                chartType="bar"
                data={analyticsData.charts.readingActivity}
                height={300}
              />

              {/* AI Usage Analytics */}
              <ChartCard
                title="AI Assistant Usage"
                description="How you interact with your AI knowledge assistant"
                chartType="line"
                data={analyticsData.charts.aiUsage}
                height={300}
              />
            </div>

            {/* Learning Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <BrainSparkCard
                  title="📈 Learning Insights"
                  description="AI-powered insights about your knowledge journey"
                  gradient="primary"
                  className="h-full"
                >
                  <div className="space-y-4 mt-4">
                    {analyticsData.insights.map((insight: any, index: number) => (
                      <div
                        key={index}
                        className="p-4 bg-white/20 backdrop-blur-sm rounded-xl"
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">{insight.icon}</span>
                          <div>
                            <h4 className="font-medium text-white mb-1">
                              {insight.title}
                            </h4>
                            <p className="text-sm text-white/90 leading-relaxed">
                              {insight.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </BrainSparkCard>
              </div>

              <div>
                <BrainSparkCard
                  title="🎯 Learning Goals"
                  description="Your progress towards knowledge objectives"
                  gradient="gold"
                  className="h-full"
                >
                  <div className="space-y-3 mt-4">
                    {analyticsData.goals.map((goal: any, index: number) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-800">
                            {goal.title}
                          </span>
                          <span className="text-sm font-bold text-gray-800">
                            {goal.progress}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-yellow-400 to-yellow-500 h-2 rounded-full transition-all duration-1000"
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </BrainSparkCard>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;