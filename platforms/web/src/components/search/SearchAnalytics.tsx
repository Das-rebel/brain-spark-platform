import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { useSearch } from '../../contexts/SearchContext';
import { Card, CardContent, CardHeader, CardTitle, Badge } from '../ui';
import type { SearchAnalytics as SearchAnalyticsType } from '../../types';

interface SearchAnalyticsProps {
  className?: string;
  showPerformanceMetrics?: boolean;
  showPopularQueries?: boolean;
  showSearchPatterns?: boolean;
  maxItems?: number;
}

const SearchAnalytics: React.FC<SearchAnalyticsProps> = ({
  className,
  showPerformanceMetrics = true,
  showPopularQueries = true,
  showSearchPatterns = true,
  maxItems = 10,
}) => {
  const { getSearchAnalytics, state } = useSearch();
  const [analytics, setAnalytics] = useState<SearchAnalyticsType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      setIsLoading(true);
      try {
        const data = await getSearchAnalytics();
        setAnalytics(data);
      } catch (error) {
        console.error('Failed to load search analytics:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalytics();
  }, [getSearchAnalytics]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatPercentage = (num: number) => {
    return `${(num * 100).toFixed(1)}%`;
  };

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  if (isLoading) {
    return (
      <div className={cn("space-y-6", className)}>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin w-8 h-8 border-2 border-sage-500 border-t-transparent rounded-full"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className={cn("text-center py-8", className)}>
        <div className="space-y-3">
          <div className="text-4xl">📊</div>
          <div className="text-ink-600">No analytics data available</div>
          <div className="text-sm text-ink-500">
            Start searching to see analytics insights
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="text-2xl">🔍</div>
              <div>
                <div className="text-2xl font-bold text-ink-800">
                  {formatNumber(analytics.total_searches)}
                </div>
                <div className="text-sm text-ink-500">Total Searches</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {showPerformanceMetrics && analytics.performance_stats && (
          <>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">🚀</div>
                  <div>
                    <div className="text-2xl font-bold text-ink-800">
                      {formatTime(analytics.performance_stats.avg_query_time)}
                    </div>
                    <div className="text-sm text-ink-500">Avg Query Time</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">📈</div>
                  <div>
                    <div className="text-2xl font-bold text-ink-800">
                      {formatNumber(analytics.performance_stats.avg_results_per_query)}
                    </div>
                    <div className="text-sm text-ink-500">Avg Results</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">💾</div>
                  <div>
                    <div className="text-2xl font-bold text-ink-800">
                      {formatPercentage(analytics.performance_stats.cache_hit_rate)}
                    </div>
                    <div className="text-sm text-ink-500">Cache Hit Rate</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Queries */}
        {showPopularQueries && analytics.popular_queries.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span>⭐</span>
                Popular Search Queries
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {analytics.popular_queries.slice(0, maxItems).map((item, index) => (
                <div
                  key={item.query}
                  className="flex items-center justify-between p-3 rounded-lg border border-sage-200 hover:border-sage-300 hover:bg-sage-50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-medium text-ink-500 w-6 text-center">
                      #{index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-ink-700">"{item.query}"</div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-sage-100 text-sage-700">
                    {formatNumber(item.count)} searches
                  </Badge>
                </div>
              ))}
              
              {analytics.popular_queries.length === 0 && (
                <div className="text-center py-6 text-ink-500">
                  <div className="text-3xl mb-2">🔍</div>
                  <div className="text-sm">No popular queries yet</div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Popular Filters */}
        {analytics.popular_filters.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span>🔧</span>
                Popular Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {analytics.popular_filters.slice(0, maxItems).map((item, index) => (
                <div
                  key={item.filter}
                  className="flex items-center justify-between p-3 rounded-lg border border-sage-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-medium text-ink-500 w-6 text-center">
                      #{index + 1}
                    </div>
                    <div className="font-medium text-ink-700">{item.filter}</div>
                  </div>
                  <Badge variant="outline">
                    {formatNumber(item.count)} uses
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Search Patterns */}
      {showSearchPatterns && analytics.search_patterns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>📊</span>
              Search Patterns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {analytics.search_patterns.slice(0, maxItems).map((pattern, index) => (
                <div
                  key={pattern.pattern}
                  className="p-4 rounded-lg border border-sage-200 bg-sage-50"
                >
                  <div className="text-sm font-medium text-ink-700 mb-2">
                    {pattern.pattern}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-sage-200 rounded-full h-2">
                      <div
                        className="bg-sage-500 h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, (pattern.frequency / Math.max(...analytics.search_patterns.map(p => p.frequency))) * 100)}%`
                        }}
                      />
                    </div>
                    <div className="text-xs text-ink-500">
                      {formatNumber(pattern.frequency)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* User Engagement */}
      {analytics.user_engagement && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>👥</span>
              User Engagement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-ink-800">
                  {formatPercentage(analytics.user_engagement.click_through_rate)}
                </div>
                <div className="text-sm text-ink-500 mt-1">Click-through Rate</div>
                <div className="text-xs text-ink-400 mt-1">
                  Users who clicked on search results
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-ink-800">
                  {formatPercentage(analytics.user_engagement.result_interaction_rate)}
                </div>
                <div className="text-sm text-ink-500 mt-1">Interaction Rate</div>
                <div className="text-xs text-ink-400 mt-1">
                  Users who interacted with results
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-ink-800">
                  {formatNumber(analytics.user_engagement.saved_search_usage)}
                </div>
                <div className="text-sm text-ink-500 mt-1">Saved Searches</div>
                <div className="text-xs text-ink-400 mt-1">
                  Active saved search queries
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Session Stats */}
      {state.searchPerformance && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>⚡</span>
              Current Session
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-ink-800">
                  {formatTime(state.searchPerformance.query_time)}
                </div>
                <div className="text-sm text-ink-500">Last Query Time</div>
              </div>
              
              <div>
                <div className="text-2xl font-bold text-ink-800">
                  {formatNumber(state.searchPerformance.result_count)}
                </div>
                <div className="text-sm text-ink-500">Results Found</div>
              </div>
              
              <div>
                <div className="text-2xl font-bold text-ink-800 capitalize">
                  {state.searchPerformance.search_method}
                </div>
                <div className="text-sm text-ink-500">Search Method</div>
              </div>
              
              <div>
                <div className="text-2xl font-bold text-ink-800">
                  {state.searchPerformance.cache_hit ? '✅' : '❌'}
                </div>
                <div className="text-sm text-ink-500">Cache Hit</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Last Updated */}
      <div className="text-center text-xs text-ink-400">
        Last updated: {new Date(analytics.last_updated).toLocaleString()}
      </div>
    </div>
  );
};

export default SearchAnalytics;