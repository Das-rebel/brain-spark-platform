import React, { useState, useCallback, useEffect } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
import type { ContentRecommendation, Bookmark } from '../../types';

interface ContentRecommendationsProps {
  bookmarks: Bookmark[];
  currentBookmarkId?: string;
  onBookmarkSelect?: (bookmarkId: string) => void;
}

export const ContentRecommendations: React.FC<ContentRecommendationsProps> = ({
  bookmarks,
  currentBookmarkId,
  onBookmarkSelect
}) => {
  const { getContentRecommendations, isProcessing, error } = useAIFeatures();
  const [recommendations, setRecommendations] = useState<ContentRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<'all' | 'similar-content' | 'next-step' | 'prerequisite' | 'related-topic'>('all');

  const loadRecommendations = useCallback(async () => {
    if (bookmarks.length === 0) return;

    setIsLoading(true);
    try {
      const recs = await getContentRecommendations(currentBookmarkId);
      setRecommendations(recs);
    } catch (err) {
      console.error('Failed to load recommendations:', err);
    } finally {
      setIsLoading(false);
    }
  }, [bookmarks.length, currentBookmarkId, getContentRecommendations]);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  const handleBookmarkSelect = useCallback((bookmarkId: string) => {
    onBookmarkSelect?.(bookmarkId);
  }, [onBookmarkSelect]);

  const filteredRecommendations = selectedType === 'all' 
    ? recommendations 
    : recommendations.filter(rec => rec.type === selectedType);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'similar-content': return '🔄';
      case 'next-step': return '➡️';
      case 'prerequisite': return '⬅️';
      case 'related-topic': return '🔗';
      default: return '💡';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'similar-content': return 'Similar Content';
      case 'next-step': return 'Next Step';
      case 'prerequisite': return 'Prerequisite';
      case 'related-topic': return 'Related Topic';
      default: return 'Recommendation';
    }
  };

  const getRelevanceColor = (relevance: number) => {
    if (relevance >= 0.8) return 'text-green-600 bg-green-100';
    if (relevance >= 0.6) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getValueColor = (value: number) => {
    if (value >= 0.8) return 'text-green-600 bg-green-100';
    if (value >= 0.6) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="content-recommendations bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          🎯 AI-Powered Content Recommendations
        </h3>
        <p className="text-gray-600 text-sm">
          Discover related content and learning opportunities from your bookmarks
        </p>
      </div>

      {/* Filter Controls */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Recommendation Type
        </label>
        <div className="flex flex-wrap gap-2">
          {(['all', 'similar-content', 'next-step', 'prerequisite', 'related-topic'] as const).map(type => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedType === type
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {type === 'all' ? 'All Types' : getTypeLabel(type)}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600 text-sm">Finding recommendations...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* Recommendations List */}
      {!isLoading && filteredRecommendations.length > 0 && (
        <div className="space-y-4">
          {filteredRecommendations.map((recommendation) => {
            const bookmark = bookmarks.find(b => b.id === recommendation.bookmarkId);
            if (!bookmark) return null;

            return (
              <div
                key={recommendation.id}
                className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                onClick={() => handleBookmarkSelect(recommendation.bookmarkId)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{getTypeIcon(recommendation.type)}</span>
                    <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {getTypeLabel(recommendation.type)}
                    </span>
                  </div>
                  <div className="flex space-x-2">
                    <span className={`text-xs px-2 py-1 rounded ${getRelevanceColor(recommendation.relevance)}`}>
                      Relevance: {Math.round(recommendation.relevance * 100)}%
                    </span>
                    <span className={`text-xs px-2 py-1 rounded ${getValueColor(recommendation.estimatedValue)}`}>
                      Value: {Math.round(recommendation.estimatedValue * 100)}%
                    </span>
                  </div>
                </div>

                <h4 className="font-medium text-gray-900 mb-2 line-clamp-2">
                  {bookmark.title}
                </h4>
                
                {bookmark.description && (
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {bookmark.description}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-500">
                    Confidence: {Math.round(recommendation.confidence * 100)}%
                  </div>
                  <div className="text-xs text-blue-600 font-medium">
                    Click to view →
                  </div>
                </div>

                {recommendation.reason && (
                  <div className="mt-3 p-2 bg-blue-50 rounded text-xs text-blue-800">
                    <span className="font-medium">Why recommended:</span> {recommendation.reason}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredRecommendations.length === 0 && (
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-2">🔍</div>
          <p className="text-gray-600 text-sm">
            {selectedType === 'all' 
              ? 'No recommendations available yet. Add more bookmarks to get personalized suggestions.'
              : `No ${getTypeLabel(selectedType).toLowerCase()} recommendations available.`
            }
          </p>
        </div>
      )}

      {/* Refresh Button */}
      <div className="mt-6 text-center">
        <button
          onClick={loadRecommendations}
          disabled={isLoading || isProcessing}
          className="px-4 py-2 text-sm text-blue-600 hover:text-blue-700 disabled:text-gray-400 transition-colors"
        >
          {isLoading ? 'Loading...' : '🔄 Refresh Recommendations'}
        </button>
      </div>
    </div>
  );
};

export default ContentRecommendations;
