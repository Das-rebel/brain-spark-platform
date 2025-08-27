import React, { useState, useCallback, useEffect } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
import type { ContentAnalytics, Bookmark } from '../../types';

interface ContentAnalyticsDashboardProps {
  bookmarks: Bookmark[];
  onInsightAction?: (insight: any) => void;
}

export const ContentAnalyticsDashboard: React.FC<ContentAnalyticsDashboardProps> = ({
  bookmarks,
  onInsightAction
}) => {
  const { analyzeContentAnalytics, isProcessing, error } = useAIFeatures();
  const [analytics, setAnalytics] = useState<ContentAnalytics | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('7d');
  const [selectedInsight, setSelectedInsight] = useState<string | null>(null);

  const timeRangeOptions = [
    { value: '7d', label: 'Last 7 Days' },
    { value: '30d', label: 'Last 30 Days' },
    { value: '90d', label: 'Last 90 Days' },
    { value: '1y', label: 'Last Year' },
    { value: 'all', label: 'All Time' }
  ];

  const handleAnalyze = useCallback(async () => {
    if (bookmarks.length === 0) return;

    setIsAnalyzing(true);
    try {
      const result = await analyzeContentAnalytics(selectedTimeRange);
      setAnalytics(result);
    } catch (err) {
      console.error('Failed to analyze content:', err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [bookmarks.length, selectedTimeRange, analyzeContentAnalytics]);

  const handleInsightClick = useCallback((insightId: string) => {
    setSelectedInsight(selectedInsight === insightId ? null : insightId);
  }, [selectedInsight]);

  const handleRecommendationAction = useCallback((recommendation: any) => {
    onInsightAction?.(recommendation);
  }, [onInsightAction]);

  useEffect(() => {
    if (bookmarks.length > 0) {
      handleAnalyze();
    }
  }, [bookmarks.length, selectedTimeRange]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="content-analytics-dashboard bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          📊 AI-Powered Content Analytics Dashboard
        </h3>
        <p className="text-gray-600 text-sm">
          Gain insights into your learning patterns and discover opportunities for growth
        </p>
      </div>

      {/* Time Range Selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Analysis Time Range
        </label>
        <div className="flex flex-wrap gap-2">
          {timeRangeOptions.map(option => (
            <button
              key={option.value}
              onClick={() => setSelectedTimeRange(option.value)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedTimeRange === option.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Analysis Trigger */}
      <div className="mb-6">
        <button
          onClick={handleAnalyze}
          disabled={bookmarks.length === 0 || isAnalyzing || isProcessing}
          className="w-full bg-indigo-600 text-white py-3 px-4 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isAnalyzing ? '🔍 AI is analyzing your content...' : '🚀 Analyze Content & Generate Insights'}
        </button>
        <p className="text-xs text-gray-500 mt-2 text-center">
          {bookmarks.length} bookmarks available for analysis
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* Analytics Results */}
      {analytics && (
        <div className="space-y-6">
          {/* Reading Patterns */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              📈 Reading Patterns & Habits
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {analytics.readingPatterns.map((pattern, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      {pattern.dayOfWeek} at {pattern.timeOfDay}
                    </span>
                    <span className="text-xs text-gray-500">
                      {pattern.sessionDuration} min
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm text-gray-600">
                      📚 {pattern.bookmarksRead} bookmarks read
                    </div>
                    <div className="text-xs text-gray-500">
                      Topics: {pattern.topics.slice(0, 3).join(', ')}
                      {pattern.topics.length > 3 && '...'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Learning Progress */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              🎯 Learning Progress & Mastery
            </h4>
            <div className="space-y-4">
              {analytics.learningProgress.map((progress, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-medium text-gray-900">{progress.topic}</h5>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      progress.confidence >= 0.8 ? 'bg-green-100 text-green-800' :
                      progress.confidence >= 0.6 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {Math.round(progress.confidence * 100)}% confident
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Progress</span>
                      <span>{progress.bookmarksCompleted}/{progress.totalBookmarks}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(progress.bookmarksCompleted / progress.totalBookmarks) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="text-sm text-gray-600 mb-2">
                    ⏱️ Time spent: {progress.timeSpent} minutes
                  </div>

                  {progress.nextSteps.length > 0 && (
                    <div>
                      <span className="text-xs font-medium text-gray-700">Next steps:</span>
                      <ul className="mt-1 space-y-1">
                        {progress.nextSteps.slice(0, 3).map((step, stepIndex) => (
                          <li key={stepIndex} className="text-xs text-gray-600 flex items-center">
                            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mr-2"></span>
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Content Insights */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              💡 AI-Generated Content Insights
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analytics.contentInsights.map((insight, index) => (
                <div 
                  key={index} 
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedInsight === `${insight.type}-${index}`
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleInsightClick(`${insight.type}-${index}`)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">
                        {insight.type === 'trending-topic' ? '🔥' :
                         insight.type === 'knowledge-gap' ? '🕳️' :
                         insight.type === 'learning-streak' ? '🔥' :
                         '📊'}
                      </span>
                      <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {insight.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      insight.confidence >= 0.8 ? 'bg-green-100 text-green-800' :
                      insight.confidence >= 0.6 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {Math.round(insight.confidence * 100)}%
                    </span>
                  </div>
                  
                  <h5 className="font-medium text-gray-900 mb-2">{insight.description}</h5>
                  
                  {selectedInsight === `${insight.type}-${index}` && insight.data && (
                    <div className="mt-3 p-2 bg-gray-50 rounded text-xs text-gray-700">
                      <pre className="whitespace-pre-wrap">{JSON.stringify(insight.data, null, 2)}</pre>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-2">
                    <span className={`text-xs px-2 py-1 rounded ${
                      insight.actionable ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {insight.actionable ? '✅ Actionable' : 'ℹ️ Informational'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              🎯 Actionable Recommendations
            </h4>
            <div className="space-y-3">
              {analytics.recommendations.map((recommendation, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">
                        {recommendation.type === 'focus-area' ? '🎯' :
                         recommendation.type === 'explore-topic' ? '🔍' :
                         recommendation.type === 'review-content' ? '📖' :
                         '🤝'}
                      </span>
                      <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {recommendation.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(recommendation.priority)}`}>
                        {recommendation.priority} priority
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${getImpactColor(recommendation.impact)}`}>
                        {recommendation.impact} impact
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${getEffortColor(recommendation.effort)}`}>
                        {recommendation.effort} effort
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 mb-3">{recommendation.description}</p>
                  
                  <div className="flex justify-end">
                    <button
                      onClick={() => handleRecommendationAction(recommendation)}
                      className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                    >
                      Take Action →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!analytics && !isAnalyzing && (
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-2">📊</div>
          <p className="text-gray-600 text-sm">
            Click "Analyze Content & Generate Insights" to discover patterns and opportunities in your learning journey.
          </p>
        </div>
      )}
    </div>
  );
};

export default ContentAnalyticsDashboard;
