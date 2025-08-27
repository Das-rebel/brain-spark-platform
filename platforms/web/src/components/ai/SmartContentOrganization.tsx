import React, { useState, useCallback, useEffect } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
import type { SmartOrganization, Bookmark } from '../../types';

interface SmartContentOrganizationProps {
  bookmarks: Bookmark[];
  onOrganizationComplete?: (organization: SmartOrganization) => void;
}

export const SmartContentOrganization: React.FC<SmartContentOrganizationProps> = ({
  bookmarks,
  onOrganizationComplete
}) => {
  const { smartContentOrganization, isProcessing, error } = useAIFeatures();
  const [organization, setOrganization] = useState<SmartOrganization | null>(null);
  const [isOrganizing, setIsOrganizing] = useState(false);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleSmartOrganization = useCallback(async () => {
    if (bookmarks.length === 0) return;

    setIsOrganizing(true);
    try {
      const result = await smartContentOrganization(bookmarks);
      setOrganization(result);
      onOrganizationComplete?.(result);
    } catch (err) {
      console.error('Failed to organize content:', err);
    } finally {
      setIsOrganizing(false);
    }
  }, [bookmarks, smartContentOrganization, onOrganizationComplete]);

  const handleCollectionToggle = useCallback((collectionId: string) => {
    setSelectedCollections(prev => 
      prev.includes(collectionId) 
        ? prev.filter(id => id !== collectionId)
        : [...prev, collectionId]
    );
  }, []);

  const handleTagToggle = useCallback((tagId: string) => {
    setSelectedTags(prev => 
      prev.includes(tagId) 
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  }, []);

  const handleApplyOrganization = useCallback(() => {
    // This would integrate with your existing bookmark management system
    console.log('Applying organization:', { selectedCollections, selectedTags });
    // TODO: Integrate with bookmark context to apply changes
  }, [selectedCollections, selectedTags]);

  useEffect(() => {
    if (organization) {
      // Auto-select high-confidence suggestions
      const highConfidenceCollections = organization.collections
        .filter(c => c.confidence >= 0.8)
        .map(c => c.id);
      const highConfidenceTags = organization.tags
        .filter(t => t.confidence >= 0.8)
        .map(t => t.id);
      
      setSelectedCollections(highConfidenceCollections);
      setSelectedTags(highConfidenceTags);
    }
  }, [organization]);

  return (
    <div className="smart-content-organization bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          🧠 AI-Powered Smart Organization
        </h3>
        <p className="text-gray-600 text-sm">
          Automatically organize your bookmarks with AI-powered categorization and smart collections
        </p>
      </div>

      {/* Organization Trigger */}
      <div className="mb-6">
        <button
          onClick={handleSmartOrganization}
          disabled={bookmarks.length === 0 || isOrganizing || isProcessing}
          className="w-full bg-purple-600 text-white py-3 px-4 rounded-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isOrganizing ? '🤖 AI is organizing your content...' : '🚀 Start Smart Organization'}
        </button>
        <p className="text-xs text-gray-500 mt-2 text-center">
          {bookmarks.length} bookmarks available for organization
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* Organization Results */}
      {organization && (
        <div className="space-y-6">
          {/* Smart Collections */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              📁 Smart Collections ({organization.collections.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {organization.collections.map(collection => (
                <div
                  key={collection.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    selectedCollections.includes(collection.id)
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleCollectionToggle(collection.id)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-medium text-gray-900 text-sm">{collection.name}</h5>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                        {collection.bookmarks.length} bookmarks
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        collection.confidence >= 0.8 ? 'bg-green-100 text-green-800' :
                        collection.confidence >= 0.6 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {Math.round(collection.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-xs mb-2">{collection.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Theme: {collection.theme}</span>
                    <span className="text-xs text-gray-500">
                      {collection.autoGenerated ? '🤖 Auto' : '👤 Manual'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Smart Tags */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              🏷️ Smart Tags ({organization.tags.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {organization.tags.map(tag => (
                <div
                  key={tag.id}
                  className={`px-3 py-2 rounded-full cursor-pointer transition-all ${
                    selectedTags.includes(tag.id)
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => handleTagToggle(tag.id)}
                >
                  <span className="text-sm font-medium">{tag.name}</span>
                  <div className="flex items-center space-x-1 mt-1">
                    <span className="text-xs opacity-75">
                      {tag.usageCount} uses
                    </span>
                    <span className={`text-xs px-1 rounded ${
                      tag.confidence >= 0.8 ? 'bg-green-200 text-green-800' :
                      tag.confidence >= 0.6 ? 'bg-yellow-200 text-yellow-800' :
                      'bg-red-200 text-red-800'
                    }`}>
                      {Math.round(tag.confidence * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Smart Categories */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              📂 Smart Categories ({organization.categories.length})
            </h4>
            <div className="space-y-3">
              {organization.categories.map(category => (
                <div key={category.id} className="p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-medium text-gray-900">{category.name}</h5>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      category.confidence >= 0.8 ? 'bg-green-100 text-green-800' :
                      category.confidence >= 0.6 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {Math.round(category.confidence * 100)}%
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{category.description}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{category.bookmarks.length} bookmarks</span>
                    <span>{category.subcategories.length} subcategories</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Organization Recommendations */}
          {organization.recommendations.length > 0 && (
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-3">
                💡 Organization Recommendations
              </h4>
              <div className="space-y-3">
                {organization.recommendations.map((recommendation, index) => (
                  <div key={index} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-blue-600">
                          {recommendation.type === 'merge-collections' ? '🔗' :
                           recommendation.type === 'split-collection' ? '✂️' :
                           recommendation.type === 'add-tags' ? '🏷️' : '🔄'}
                        </span>
                        <span className="font-medium text-blue-900">
                          {recommendation.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        recommendation.impact === 'high' ? 'bg-red-100 text-red-800' :
                        recommendation.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {recommendation.impact} impact
                      </span>
                    </div>
                    <p className="text-blue-800 text-sm mb-2">{recommendation.description}</p>
                    <div className="text-xs text-blue-600">
                      Affects {recommendation.bookmarks.length} bookmarks • 
                      Confidence: {Math.round(recommendation.confidence * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Apply Organization Button */}
          <div className="pt-4 border-t border-gray-200">
            <button
              onClick={handleApplyOrganization}
              disabled={selectedCollections.length === 0 && selectedTags.length === 0}
              className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              ✅ Apply Smart Organization
              {selectedCollections.length > 0 && (
                <span className="ml-2 text-sm">
                  ({selectedCollections.length} collections, {selectedTags.length} tags)
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!organization && !isOrganizing && (
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-2">🧠</div>
          <p className="text-gray-600 text-sm">
            Click "Start Smart Organization" to let AI analyze your bookmarks and suggest the best way to organize them.
          </p>
        </div>
      )}
    </div>
  );
};

export default SmartContentOrganization;
