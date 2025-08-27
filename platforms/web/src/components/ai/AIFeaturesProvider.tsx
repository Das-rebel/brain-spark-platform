import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { treeQuestService } from '../../services/ai/TreeQuestService';
import type { 
  AITask, 
  AITaskResult, 
  CategorySuggestion, 
  TagSuggestion, 
  DuplicateDetection, 
  ContentSummary,
  RelatedBookmark,
  LearningPath,
  KnowledgeGraph,
  SmartOrganization,
  ContentRecommendation,
  CollaborativeInsight,
  CrossPlatformSync,
  ExportImportData,
  TeamLearningPath,
  ContentAnalytics
} from '../../services/ai/types';
import type { Bookmark } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { DEFAULT_AI_CONFIGURATION } from '../../services/ai/config';

interface AIFeaturesContextType {
  // Basic AI operations
  categorizeBookmark: (bookmark: Bookmark) => Promise<CategorySuggestion>;
  suggestTags: (bookmark: Bookmark) => Promise<TagSuggestion>;
  detectDuplicates: (bookmark: Bookmark) => Promise<DuplicateDetection>;
  summarizeContent: (bookmark: Bookmark) => Promise<ContentSummary>;
  findRelatedBookmarks: (bookmark: Bookmark) => Promise<RelatedBookmark[]>;
  processNLPQuery: (query: string) => Promise<any>;
  
  // Batch operations
  batchCategorize: (bookmarks: Bookmark[]) => Promise<CategorySuggestion[]>;
  batchTag: (bookmarks: Bookmark[]) => Promise<TagSuggestion[]>;
  batchDuplicateScan: (bookmarks: Bookmark[]) => Promise<DuplicateDetection[]>;
  
  // New competitive features to beat competitors
  generateLearningPath: (topic: string, bookmarks: Bookmark[]) => Promise<LearningPath>;
  createKnowledgeGraph: (bookmarks: Bookmark[]) => Promise<KnowledgeGraph>;
  smartContentOrganization: (bookmarks: Bookmark[]) => Promise<SmartOrganization>;
  aiPoweredSearch: (query: string, context?: any) => Promise<any>;
  getContentRecommendations: (bookmarkId?: string) => Promise<ContentRecommendation[]>;
  generateCollaborativeInsights: (teamMembers: string[], sharedBookmarks: Bookmark[]) => Promise<CollaborativeInsight[]>;
  syncCrossPlatform: (platforms: string[]) => Promise<CrossPlatformSync>;
  exportImportData: (format: string, action: 'export' | 'import', data?: any) => Promise<ExportImportData>;
  createTeamLearningPath: (teamMembers: string[], learningObjectives: string[]) => Promise<TeamLearningPath>;
  analyzeContentAnalytics: (timeRange: string) => Promise<ContentAnalytics>;
  
  // State and utilities
  isProcessing: boolean;
  lastOperation: string | null;
  error: string | null;
  costTracking: {
    dailyCost: number;
    monthlyCost: number;
    lastReset: string;
  };
  isAIEnabled: boolean;
  toggleAI: () => void;
  resetCostTracking: () => void;
}

const AIFeaturesContext = createContext<AIFeaturesContextType | undefined>(undefined);

export const AIFeaturesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { } = useAuth();
  const { state: bookmarkState } = useBookmarks();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastOperation, setLastOperation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAIEnabled, setIsAIEnabled] = useState(true);
  const [costTracking, setCostTracking] = useState({
    dailyCost: 0,
    monthlyCost: 0,
    lastReset: new Date().toISOString(),
  });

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

  // Batch duplicate scan function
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

  // New competitive features to beat competitors
  const generateLearningPath = useCallback(async (topic: string, bookmarks: Bookmark[]): Promise<LearningPath> => {
    const task: AITask = {
      id: `learning-path-${Date.now()}`,
      type: 'generate-learning-path',
      input: {
        topic: topic,
        bookmarks: bookmarks,
        userPreferences: {
          difficulty: 'intermediate',
          timeAvailable: 60, // minutes
          learningStyle: 'practical',
        },
      },
      priority: 'high',
      complexity: 'complex',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as LearningPath;
  }, [executeAITask]);

  const createKnowledgeGraph = useCallback(async (bookmarks: Bookmark[]): Promise<KnowledgeGraph> => {
    const task: AITask = {
      id: `knowledge-graph-${Date.now()}`,
      type: 'create-knowledge-graph',
      input: {
        bookmarks: bookmarks,
        includeConcepts: true,
        includeRelationships: true,
        maxDepth: 3,
      },
      priority: 'medium',
      complexity: 'complex',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as KnowledgeGraph;
  }, [executeAITask]);

  const smartContentOrganization = useCallback(async (bookmarks: Bookmark[]): Promise<SmartOrganization> => {
    const task: AITask = {
      id: `smart-org-${Date.now()}`,
      type: 'smart-content-organization',
      input: {
        bookmarks: bookmarks,
        existingCollections: [], // Will be populated from state
        existingTags: [], // Will be populated from state
        organizationPreferences: {
          maxCollections: 10,
          maxTagsPerBookmark: 5,
          autoGenerateCollections: true,
        },
      },
      priority: 'high',
      complexity: 'complex',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as SmartOrganization;
  }, [executeAITask]);

  const aiPoweredSearch = useCallback(async (query: string, context?: any): Promise<any> => {
    const task: AITask = {
      id: `ai-search-${Date.now()}`,
      type: 'ai-powered-search',
      input: {
        query: query,
        context: context || {
          recentBookmarks: bookmarkState.bookmarks.slice(-20),
          userInterests: [], // Will be populated from user profile
          searchHistory: [], // Will be populated from search state
        },
        searchPreferences: {
          includeContent: true,
          includeMetadata: true,
          semanticSearch: true,
          fuzzyMatching: true,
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

  const getContentRecommendations = useCallback(async (bookmarkId?: string): Promise<ContentRecommendation[]> => {
    const task: AITask = {
      id: `recommendations-${Date.now()}`,
      type: 'content-recommendations',
      input: {
        bookmarkId: bookmarkId,
        userProfile: {
          interests: [], // Will be populated from user profile
          readingHistory: bookmarkState.bookmarks.slice(-50),
          learningGoals: [], // Will be populated from user goals
        },
        recommendationPreferences: {
          maxRecommendations: 10,
          includeSimilar: true,
          includeNextSteps: true,
          includePrerequisites: true,
        },
      },
      priority: 'medium',
      complexity: 'medium',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as ContentRecommendation[];
  }, [executeAITask, bookmarkState.bookmarks]);

  const generateCollaborativeInsights = useCallback(async (teamMembers: string[], sharedBookmarks: Bookmark[]): Promise<CollaborativeInsight[]> => {
    const task: AITask = {
      id: `collaborative-${Date.now()}`,
      type: 'collaborative-insights',
      input: {
        teamMembers: teamMembers,
        sharedBookmarks: sharedBookmarks,
        teamContext: {
          projectGoals: [], // Will be populated from team context
          learningObjectives: [], // Will be populated from team context
          collaborationHistory: [], // Will be populated from team context
        },
      },
      priority: 'medium',
      complexity: 'complex',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as CollaborativeInsight[];
  }, [executeAITask]);

  const syncCrossPlatform = useCallback(async (platforms: string[]): Promise<CrossPlatformSync> => {
    const task: AITask = {
      id: `cross-platform-sync-${Date.now()}`,
      type: 'cross-platform-sync',
      input: {
        platforms: platforms,
        localData: {
          bookmarks: bookmarkState.bookmarks,
          collections: [], // Will be populated from collections state
          tags: [], // Will be populated from tags state
        },
        syncPreferences: {
          conflictResolution: 'smart-merge',
          syncFrequency: 'realtime',
          includeMetadata: true,
        },
      },
      priority: 'high',
      complexity: 'complex',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as CrossPlatformSync;
  }, [executeAITask, bookmarkState.bookmarks]);

  const exportImportData = useCallback(async (format: string, action: 'export' | 'import', data?: any): Promise<ExportImportData> => {
    const task: AITask = {
      id: `export-import-${Date.now()}`,
      type: 'export-import-data',
      input: {
        format: format,
        action: action,
        data: data || {
          bookmarks: bookmarkState.bookmarks,
          collections: [], // Will be populated from collections state
          tags: [], // Will be populated from tags state
        },
        exportPreferences: {
          includeMetadata: true,
          includeAnalytics: true,
          formatOptions: {}, // Will be populated based on format
        },
      },
      priority: 'medium',
      complexity: 'medium',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as ExportImportData;
  }, [executeAITask, bookmarkState.bookmarks]);

  const createTeamLearningPath = useCallback(async (teamMembers: string[], learningObjectives: string[]): Promise<TeamLearningPath> => {
    const task: AITask = {
      id: `team-learning-${Date.now()}`,
      type: 'team-learning-paths',
      input: {
        teamMembers: teamMembers,
        learningObjectives: learningObjectives,
        teamContext: {
          skillLevels: {}, // Will be populated from team profiles
          availability: {}, // Will be populated from team schedules
          preferences: {}, // Will be populated from team preferences
        },
        pathPreferences: {
          collaborativeLearning: true,
          individualProgress: true,
          groupActivities: true,
          estimatedDuration: 30, // days
        },
      },
      priority: 'high',
      complexity: 'complex',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as TeamLearningPath;
  }, [executeAITask]);

  const analyzeContentAnalytics = useCallback(async (timeRange: string): Promise<ContentAnalytics> => {
    const task: AITask = {
      id: `analytics-${Date.now()}`,
      type: 'content-analytics',
      input: {
        timeRange: timeRange,
        data: {
          bookmarks: bookmarkState.bookmarks,
          readingSessions: [], // Will be populated from analytics state
          userInteractions: [], // Will be populated from analytics state
          learningProgress: [], // Will be populated from progress state
        },
        analysisPreferences: {
          includePatterns: true,
          includeInsights: true,
          includeRecommendations: true,
          granularity: 'daily',
        },
      },
      priority: 'low',
      complexity: 'complex',
      userId: '',
      createdAt: new Date().toISOString(),
    };

    const result = await executeAITask(task);
    return result.result as ContentAnalytics;
  }, [executeAITask, bookmarkState.bookmarks]);

  // Reset cost tracking daily
  useEffect(() => {
    const now = new Date();
    const lastReset = new Date(costTracking.lastReset);
    
    // Reset daily cost if it's a new day
    if (now.getTime() - lastReset.getTime() > 24 * 60 * 60 * 1000) {
      setCostTracking(prev => ({
        ...prev,
        dailyCost: 0,
        lastReset: now.toISOString(),
      }));
    }
    
    // Reset monthly cost if it's a new month
    if (now.getFullYear() !== lastReset.getFullYear() || now.getMonth() !== lastReset.getMonth()) {
      setCostTracking(prev => ({
        ...prev,
        monthlyCost: 0,
        lastReset: now.toISOString(),
      }));
    }
  }, [costTracking.lastReset]);

  const resetCostTracking = useCallback(() => {
    const now = new Date();
    setCostTracking({
      dailyCost: 0,
      monthlyCost: 0,
      lastReset: now.toISOString(),
    });
  }, []);

  const toggleAI = useCallback(() => {
    setIsAIEnabled(prev => !prev);
  }, []);

  const value: AIFeaturesContextType = {
    // Basic AI operations
    categorizeBookmark,
    suggestTags,
    detectDuplicates,
    summarizeContent,
    findRelatedBookmarks,
    processNLPQuery,
    
    // Batch operations
    batchCategorize,
    batchTag,
    batchDuplicateScan,
    
    // New competitive features to beat competitors
    generateLearningPath,
    createKnowledgeGraph,
    smartContentOrganization,
    aiPoweredSearch,
    getContentRecommendations,
    generateCollaborativeInsights,
    syncCrossPlatform,
    exportImportData,
    createTeamLearningPath,
    analyzeContentAnalytics,
    
    // State and utilities
    isProcessing,
    lastOperation,
    error,
    costTracking,
    isAIEnabled,
    toggleAI,
    resetCostTracking,
  };

  return (
    <AIFeaturesContext.Provider value={value}>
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
