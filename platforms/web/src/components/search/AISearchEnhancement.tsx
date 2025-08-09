import React, { useState, useEffect, useCallback } from 'react';
import { useAIFeatures } from '../ai/AIFeaturesProvider';
import { useSearch } from '../../contexts/SearchContext';
import { Button, Badge, Card, CardContent, CardHeader, CardTitle, Alert, AlertDescription } from '../ui';
import { BrainSparkCard } from '../BrainSparkCard';
import type { Bookmark } from '../../types';

interface AISearchEnhancementProps {
  className?: string;
  onSuggestionSelect?: (suggestion: string) => void;
  onRelatedBookmarksFound?: (bookmarks: Bookmark[]) => void;
}

const AISearchEnhancement: React.FC<AISearchEnhancementProps> = ({
  className,
  onSuggestionSelect,
  onRelatedBookmarksFound,
}) => {
  const { state } = useSearch();
  const { 
    isAIEnabled, 
    featureStatus, 
    processNLPQuery, 
    findRelatedBookmarks,
    isProcessing, 
    lastOperation, 
    error, 
    resetError,
    getCostInfo 
  } = useAIFeatures();

  const [nlpSuggestions, setNlpSuggestions] = useState<string[]>([]);
  const [relatedBookmarks, setRelatedBookmarks] = useState<Bookmark[]>([]);
  const [showAIInsights, setShowAIInsights] = useState(false);

  // Process NLP query when search query changes
  useEffect(() => {
    if (state.query && isAIEnabled && featureStatus.nlpSearch) {
      const processQuery = async () => {
        try {
          const result = await processNLPQuery(state.query);
          if (result.suggestions) {
            setNlpSuggestions(result.suggestions);
          }
        } catch (err) {
          console.error('NLP query processing failed:', err);
        }
      };

      // Debounce NLP processing
      const timeoutId = setTimeout(processQuery, 1000);
      return () => clearTimeout(timeoutId);
    } else {
      setNlpSuggestions([]);
    }
  }, [state.query, isAIEnabled, featureStatus.nlpSearch, processNLPQuery]);

  // Find related bookmarks for search results
  useEffect(() => {
    if (state.results.length > 0 && isAIEnabled && featureStatus.relatedBookmarks) {
      const findRelated = async () => {
        try {
          const firstResult = state.results[0].bookmark;
          const related = await findRelatedBookmarks(firstResult);
          setRelatedBookmarks(related.map(r => r.bookmark));
          onRelatedBookmarksFound?.(related.map(r => r.bookmark));
        } catch (err) {
          console.error('Related bookmarks search failed:', err);
        }
      };

      const timeoutId = setTimeout(findRelated, 2000);
      return () => clearTimeout(timeoutId);
    } else {
      setRelatedBookmarks([]);
    }
  }, [state.results, isAIEnabled, featureStatus.relatedBookmarks, findRelatedBookmarks, onRelatedBookmarksFound]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    onSuggestionSelect?.(suggestion);
  }, [onSuggestionSelect]);

  const handleToggleAIInsights = useCallback(() => {
    setShowAIInsights(!showAIInsights);
  }, [showAIInsights]);

  if (!isAIEnabled) {
    return null;
  }

  const costInfo = getCostInfo();

  return (
    <div className={className}>
      {/* AI Status Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between bg-gradient-to-r from-sage-50 to-amber-50 border border-sage-200 rounded-lg p-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">🤖</span>
              <span className="text-sm font-medium text-gray-700">AI Enhanced Search</span>
            </div>
            
            <div className="flex items-center gap-2">
              {featureStatus.nlpSearch && (
                <Badge variant="secondary" className="text-xs">
                  NLP
                </Badge>
              )}
              {featureStatus.relatedBookmarks && (
                <Badge variant="secondary" className="text-xs">
                  Related
                </Badge>
              )}
              {featureStatus.categorization && (
                <Badge variant="secondary" className="text-xs">
                  Smart
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-xs text-gray-600">
              <span>Daily: {costInfo.daily}</span>
              <span className="mx-2">•</span>
              <span>Limit: {costInfo.limit}</span>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleAIInsights}
              className="text-xs"
            >
              {showAIInsights ? 'Hide' : 'Show'} AI Insights
            </Button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <Alert className="mb-4 bg-red-50 border-red-200">
          <AlertDescription className="text-red-800">
            AI Error: {error}
            <Button
              variant="link"
              size="sm"
              onClick={resetError}
              className="ml-2 p-0 h-auto text-red-800 underline"
            >
              Dismiss
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* AI Processing Indicator */}
      {isProcessing && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
            <span className="text-sm text-blue-800">
              AI Processing: {lastOperation}
            </span>
          </div>
        </div>
      )}

      {/* AI Insights Panel */}
      {showAIInsights && (
        <div className="space-y-4">
          {/* NLP Suggestions */}
          {nlpSuggestions.length > 0 && (
            <BrainSparkCard
              title="🧠 AI Search Suggestions"
              description="Intelligent suggestions based on your search query"
              gradient="primary"
            >
              <div className="flex flex-wrap gap-2 mt-4">
                {nlpSuggestions.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="text-xs"
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </BrainSparkCard>
          )}

          {/* Related Bookmarks */}
          {relatedBookmarks.length > 0 && (
            <BrainSparkCard
              title="🔗 Related Bookmarks"
              description="AI-discovered related content you might find interesting"
              gradient="sakura"
            >
              <div className="space-y-3 mt-4">
                {relatedBookmarks.slice(0, 5).map((bookmark) => (
                  <Card key={bookmark.id} className="bg-white/50 border-sage-200">
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-sage-100 rounded-lg flex items-center justify-center text-sm">
                          📄
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 text-sm truncate">
                            {bookmark.title}
                          </h4>
                          <p className="text-gray-600 text-xs mt-1 line-clamp-2">
                            {bookmark.description}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-gray-500">
                              {new URL(bookmark.url).hostname}
                            </span>
                            {bookmark.tags && bookmark.tags.length > 0 && (
                              <div className="flex gap-1">
                                {bookmark.tags.slice(0, 2).map((tag) => (
                                  <Badge key={tag} variant="secondary" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(bookmark.url, '_blank')}
                          className="text-xs"
                        >
                          Open
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </BrainSparkCard>
          )}

          {/* Search Analytics */}
          {state.results.length > 0 && (
            <BrainSparkCard
              title="📊 Search Analytics"
              description="AI-powered insights about your search results"
              gradient="bamboo"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-800">
                    {state.totalResults}
                  </div>
                  <div className="text-xs text-gray-600">Total Results</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-800">
                    {state.results.length}
                  </div>
                  <div className="text-xs text-gray-600">Displayed</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-800">
                    {Math.round((state.results.length / state.totalResults) * 100)}%
                  </div>
                  <div className="text-xs text-gray-600">Relevance</div>
                </div>
              </div>
            </BrainSparkCard>
          )}

          {/* AI Feature Status */}
          <BrainSparkCard
            title="⚙️ AI Features Status"
            description="Current status of AI-powered features"
            gradient="gold"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              <div className="text-center">
                <div className={`w-3 h-3 rounded-full mx-auto mb-1 ${
                  featureStatus.nlpSearch ? 'bg-green-500' : 'bg-gray-300'
                }`}></div>
                <div className="text-xs text-gray-600">NLP Search</div>
              </div>
              
              <div className="text-center">
                <div className={`w-3 h-3 rounded-full mx-auto mb-1 ${
                  featureStatus.relatedBookmarks ? 'bg-green-500' : 'bg-gray-300'
                }`}></div>
                <div className="text-xs text-gray-600">Related</div>
              </div>
              
              <div className="text-center">
                <div className={`w-3 h-3 rounded-full mx-auto mb-1 ${
                  featureStatus.categorization ? 'bg-green-500' : 'bg-gray-300'
                }`}></div>
                <div className="text-xs text-gray-600">Smart Tags</div>
              </div>
              
              <div className="text-center">
                <div className={`w-3 h-3 rounded-full mx-auto mb-1 ${
                  featureStatus.duplicates ? 'bg-green-500' : 'bg-gray-300'
                }`}></div>
                <div className="text-xs text-gray-600">Duplicates</div>
              </div>
            </div>
          </BrainSparkCard>
        </div>
      )}
    </div>
  );
};

export default AISearchEnhancement;
