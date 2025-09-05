import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { treeQuestService } from '../../services/ai/TreeQuestService';
import { useAuth } from '../../contexts/AuthContext';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { DEFAULT_AI_CONFIGURATION } from '../../services/ai/config';
const AIFeaturesContext = createContext(undefined);
export const AIFeaturesProvider = ({ children }) => {
    const {} = useAuth();
    const { state: bookmarkState } = useBookmarks();
    const [isProcessing, setIsProcessing] = useState(false);
    const [lastOperation, setLastOperation] = useState(null);
    const [error, setError] = useState(null);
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
    const updateCostTracking = useCallback((cost) => {
        setCostTracking(prev => ({
            dailyCost: prev.dailyCost + cost,
            monthlyCost: prev.monthlyCost + cost,
            lastReset: prev.lastReset,
        }));
    }, []);
    // Generic AI task executor
    const executeAITask = useCallback(async (task) => {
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
        }
        catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown AI error';
            setError(errorMessage);
            throw err;
        }
        finally {
            setIsProcessing(false);
        }
    }, [isAIEnabled, updateCostTracking]);
    // Individual AI operations
    const categorizeBookmark = useCallback(async (bookmark) => {
        const task = {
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
        return result.result;
    }, [executeAITask]);
    const suggestTags = useCallback(async (bookmark) => {
        const task = {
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
        return result.result;
    }, [executeAITask]);
    const detectDuplicates = useCallback(async (bookmark) => {
        const task = {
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
        return result.result;
    }, [executeAITask, bookmarkState.bookmarks]);
    const summarizeContent = useCallback(async (bookmark) => {
        const task = {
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
        return result.result;
    }, [executeAITask]);
    const findRelatedBookmarks = useCallback(async (bookmark) => {
        const task = {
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
        return result.result;
    }, [executeAITask, bookmarkState.bookmarks]);
    const processNLPQuery = useCallback(async (query) => {
        const task = {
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
    const batchCategorize = useCallback(async (bookmarks) => {
        const task = {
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
        return result.result;
    }, [executeAITask]);
    const batchTag = useCallback(async (bookmarks) => {
        const task = {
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
        return result.result;
    }, [executeAITask]);
    // Batch duplicate scan function
    const batchDuplicateScan = useCallback(async (bookmarks) => {
        const task = {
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
        return result.result;
    }, [executeAITask, bookmarkState.bookmarks]);
    // New competitive features to beat competitors
    const generateLearningPath = useCallback(async (topic, bookmarks) => {
        const task = {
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
        return result.result;
    }, [executeAITask]);
    const createKnowledgeGraph = useCallback(async (bookmarks) => {
        const task = {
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
        return result.result;
    }, [executeAITask]);
    const smartContentOrganization = useCallback(async (bookmarks) => {
        const task = {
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
        return result.result;
    }, [executeAITask]);
    const aiPoweredSearch = useCallback(async (query, context) => {
        const task = {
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
    const getContentRecommendations = useCallback(async (bookmarkId) => {
        const task = {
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
        return result.result;
    }, [executeAITask, bookmarkState.bookmarks]);
    const generateCollaborativeInsights = useCallback(async (teamMembers, sharedBookmarks) => {
        const task = {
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
        return result.result;
    }, [executeAITask]);
    const syncCrossPlatform = useCallback(async (platforms) => {
        const task = {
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
        return result.result;
    }, [executeAITask, bookmarkState.bookmarks]);
    const exportImportData = useCallback(async (format, action, data) => {
        const task = {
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
        return result.result;
    }, [executeAITask, bookmarkState.bookmarks]);
    const createTeamLearningPath = useCallback(async (teamMembers, learningObjectives) => {
        const task = {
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
        return result.result;
    }, [executeAITask]);
    const analyzeContentAnalytics = useCallback(async (timeRange) => {
        const task = {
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
        return result.result;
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
    const value = {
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
    return (_jsx(AIFeaturesContext.Provider, { value: value, children: children }));
};
export const useAIFeatures = () => {
    const context = useContext(AIFeaturesContext);
    if (context === undefined) {
        throw new Error('useAIFeatures must be used within an AIFeaturesProvider');
    }
    return context;
};
