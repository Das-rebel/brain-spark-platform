import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { treeQuestService, AIUtils, type AITask, type AITaskResult } from '../../services/ai';
import { DEFAULT_AI_CONFIGURATION } from '../../services/ai/config';
import type { Bookmark, CategorySuggestion, TagSuggestion, DuplicateDetection, ContentSummary, RelatedBookmark } from '../../types';

interface AIFeaturesContextType {
  // AI Feature Status
  isAIEnabled: boolean;
  featureStatus: {
    categorization: boolean;
    tagging: boolean;
    duplicates: boolean;
    summarization: boolean;
    relatedBookmarks: boolean;
    nlpSearch: boolean;
    batchProcessing: boolean;
  };

  // AI Operations
  categorizeBookmark: (bookmark: Bookmark) => Promise<CategorySuggestion>;
  suggestTags: (bookmark: Bookmark) => Promise<TagSuggestion>;
  detectDuplicates: (bookmark: Bookmark) => Promise<DuplicateDetection>;
  summarizeContent: (bookmark: Bookmark) => Promise<ContentSummary>;
  findRelatedBookmarks: (bookmark: Bookmark) => Promise<RelatedBookmark[]>;
  processNLPQuery: (query: string) => Promise<any>;

  // Batch Operations
  batchCategorize: (bookmarks: Bookmark[]) => Promise<CategorySuggestion[]>;
  batchTag: (bookmarks: Bookmark[]) => Promise<TagSuggestion[]>;
  batchDuplicateScan: (bookmarks: Bookmark[]) => Promise<DuplicateDetection[]>;

  // AI State
  isProcessing: boolean;
  lastOperation: string | null;
  error: string | null;
  costTracking: {
    dailyCost: number;
    monthlyCost: number;
    lastReset: Date;
  };

  // Utility Functions
  resetError: () => void;
  getCostInfo: () => { daily: string; monthly: string; limit: string };
}

const AIFeaturesContext = createContext<AIFeaturesContextType | undefined>(undefined);

export const AIFeaturesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { } = useAuth();
  const { state: bookmarkState } = useBookmarks();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastOperation, setLastOperation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [costTracking, setCostTracking] = useState({
    dailyCost: 0,
    monthlyCost: 0,
    lastReset: new Date(),
  });

  const isAIEnabled = AIUtils.isAIEnabled();
  const featureStatus = AIUtils.getFeatureStatus();

  // Reset error state
  const resetError = useCallback(() => {
    setError(null);
  }, []);

  // Cost tracking utilities
  const getCostInfo = useCallback(() => {
    return {
      daily: `$${costTracking.dailyCost.toFixed(4)}`,
      monthly: `$${costTracking.monthlyCost.toFixed(4)}`,
      limit: `$${DEFAULT_AI_CONFIGURATION.costLimits.dailyLimit.toFixed(2)}`,
    };
  }, [costTracking]);

  // Update cost tracking
  const updateCostTracking = useCallback((cost: number) => {
    setCostTracking(prev => ({
      dailyCost: prev.dailyCost + cost,
      monthlyCost: prev.monthlyCost + cost,
      lastReset: prev.lastReset,
    }));
  }, []);

  // Generic AI task executor
  const executeAITask = useCallback(async (task: AITask): Promise<AITaskResult> => {
    if (!isAIEnabled) {
      throw new Error('AI features are not enabled');
    }

    setIsProcessing(true);
    setLastOperation(task.type);
    setError(null);

    try {
      const result = await treeQuestService.executeTask(task);
      
      // Update cost tracking
      if (result.cost) {
        updateCostTracking(result.cost);
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown AI error';
      setError(errorMessage);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  }, [isAIEnabled, updateCostTracking]);

  // Individual AI operations
  const categorizeBookmark = useCallback(async (bookmark: Bookmark): Promise<CategorySuggestion> => {
    const task: AITask = {
      id: `categorize-${bookmark.id}`,
      type: 'categorize-bookmark',
      input: {
        title: bookmark.title,
        description: bookmark.description,
        url: bookmark.url,
        content: bookmark.content,
      },
      priority: 'medium',
      complexity: 'medium',
      userId: '', // We'll need to get this from auth context
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as CategorySuggestion;
  }, [executeAITask]);

  const suggestTags = useCallback(async (bookmark: Bookmark): Promise<TagSuggestion> => {
    const task: AITask = {
      id: `tag-${bookmark.id}`,
      type: 'suggest-tags',
      input: {
        title: bookmark.title,
        description: bookmark.description,
        url: bookmark.url,
        content: bookmark.content,
        existingTags: bookmark.tags || [],
      },
      priority: 'medium',
      complexity: 'medium',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as TagSuggestion;
  }, [executeAITask]);

  const detectDuplicates = useCallback(async (bookmark: Bookmark): Promise<DuplicateDetection> => {
    const task: AITask = {
      id: `duplicate-${bookmark.id}`,
      type: 'detect-duplicates',
      input: {
        bookmark: bookmark,
        existingBookmarks: bookmarkState.bookmarks.filter(b => b.id !== bookmark.id),
      },
      priority: 'high',
      complexity: 'medium',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as DuplicateDetection;
  }, [executeAITask, bookmarkState.bookmarks]);

  const summarizeContent = useCallback(async (bookmark: Bookmark): Promise<ContentSummary> => {
    const task: AITask = {
      id: `summarize-${bookmark.id}`,
      type: 'summarize-content',
      input: {
        title: bookmark.title,
        description: bookmark.description,
        content: bookmark.content,
        url: bookmark.url,
      },
      priority: 'low',
      complexity: 'medium',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as ContentSummary;
  }, [executeAITask]);

  const findRelatedBookmarks = useCallback(async (bookmark: Bookmark): Promise<RelatedBookmark[]> => {
    const task: AITask = {
      id: `related-${bookmark.id}`,
      type: 'find-related',
      input: {
        bookmark: bookmark,
        existingBookmarks: bookmarkState.bookmarks.filter(b => b.id !== bookmark.id),
      },
      priority: 'medium',
      complexity: 'medium',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as RelatedBookmark[];
  }, [executeAITask, bookmarkState.bookmarks]);

  const processNLPQuery = useCallback(async (query: string): Promise<any> => {
    const task: AITask = {
      id: `nlp-${Date.now()}`,
      type: 'process-nlp-query',
      input: {
        query: query,
        context: {
          totalBookmarks: bookmarkState.bookmarks.length,
          recentBookmarks: bookmarkState.bookmarks.slice(-10),
        },
      },
      priority: 'high',
      complexity: 'medium',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result;
  }, [executeAITask, bookmarkState.bookmarks]);

  // Batch operations
  const batchCategorize = useCallback(async (bookmarks: Bookmark[]): Promise<CategorySuggestion[]> => {
    const task: AITask = {
      id: `batch-categorize-${Date.now()}`,
      type: 'batch-categorize',
      input: {
        bookmarks: bookmarks,
      },
      priority: 'medium',
      complexity: 'complex',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as CategorySuggestion[];
  }, [executeAITask]);

  const batchTag = useCallback(async (bookmarks: Bookmark[]): Promise<TagSuggestion[]> => {
    const task: AITask = {
      id: `batch-tag-${Date.now()}`,
      type: 'batch-tag',
      input: {
        bookmarks: bookmarks,
      },
      priority: 'medium',
      complexity: 'complex',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as TagSuggestion[];
  }, [executeAITask]);

  const batchDuplicateScan = useCallback(async (bookmarks: Bookmark[]): Promise<DuplicateDetection[]> => {
    const task: AITask = {
      id: `batch-duplicate-${Date.now()}`,
      type: 'batch-duplicate-scan',
      input: {
        bookmarks: bookmarks,
        existingBookmarks: bookmarkState.bookmarks.filter(b => !bookmarks.some(nb => nb.id === b.id)),
      },
      priority: 'high',
      complexity: 'complex',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as DuplicateDetection[];
  }, [executeAITask, bookmarkState.bookmarks]);

  // Reset cost tracking daily
  useEffect(() => {
    const now = new Date();
    const lastReset = costTracking.lastReset;
    const daysSinceReset = (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24);

    if (daysSinceReset >= 1) {
      setCostTracking(prev => ({
        ...prev,
        dailyCost: 0,
        lastReset: now,
      }));
    }
  }, [costTracking.lastReset]);

  // Reset monthly cost tracking
  useEffect(() => {
    const now = new Date();
    const lastReset = costTracking.lastReset;
    const monthsSinceReset = (now.getFullYear() - lastReset.getFullYear()) * 12 + 
                            (now.getMonth() - lastReset.getMonth());

    if (monthsSinceReset >= 1) {
      setCostTracking(prev => ({
        ...prev,
        monthlyCost: 0,
        lastReset: now,
      }));
    }
  }, [costTracking.lastReset]);

  const contextValue: AIFeaturesContextType = {
    isAIEnabled,
    featureStatus,
    categorizeBookmark,
    suggestTags,
    detectDuplicates,
    summarizeContent,
    findRelatedBookmarks,
    processNLPQuery,
    batchCategorize,
    batchTag,
    batchDuplicateScan,
    isProcessing,
    lastOperation,
    error,
    costTracking,
    resetError,
    getCostInfo,
  };

  return (
    <AIFeaturesContext.Provider value={contextValue}>
      {children}
    </AIFeaturesContext.Provider>
  );
};

export const useAIFeatures = () => {
  const context = useContext(AIFeaturesContext);
  if (context === undefined) {
    throw new Error('useAIFeatures must be used within an AIFeaturesProvider');
  }
  return context;
};
