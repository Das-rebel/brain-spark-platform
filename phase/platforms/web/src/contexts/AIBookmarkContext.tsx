// Enhanced Bookmark Context with AI-Powered Features
import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import type { Bookmark, Collection, SearchFilters } from '../types';
import { useAuth } from './AuthContext';
import { DatabaseService } from '../services/database';
import { aiService, type CategorySuggestion, type TagSuggestion, type DuplicateDetection, type ContentSummary, type RelatedBookmark } from '../services/ai';
import type { BookmarkRow, CollectionRow } from '../types/database';

// Extended state interface with AI features
interface AIBookmarkState {
  bookmarks: Bookmark[];
  collections: Collection[];
  selectedBookmarks: string[];
  searchFilters: SearchFilters;
  loading: boolean;
  error: string | null;
  
  // AI-powered features state
  aiEnabled: boolean;
  aiLoading: boolean;
  categorySuggestions: Map<string, CategorySuggestion>;
  tagSuggestions: Map<string, TagSuggestion[]>;
  duplicateDetections: Map<string, DuplicateDetection[]>;
  contentSummaries: Map<string, ContentSummary>;
  relatedBookmarks: Map<string, RelatedBookmark[]>;
  batchProcessing: {
    active: boolean;
    progress: number;
    total: number;
    operation: 'categorize' | 'tag' | 'duplicates' | null;
  };
}

type AIBookmarkAction =
  | { type: 'SET_BOOKMARKS'; payload: Bookmark[] }
  | { type: 'ADD_BOOKMARK'; payload: Bookmark }
  | { type: 'UPDATE_BOOKMARK'; payload: Bookmark }
  | { type: 'DELETE_BOOKMARK'; payload: string }
  | { type: 'SET_COLLECTIONS'; payload: Collection[] }
  | { type: 'ADD_COLLECTION'; payload: Collection }
  | { type: 'UPDATE_COLLECTION'; payload: Collection }
  | { type: 'DELETE_COLLECTION'; payload: string }
  | { type: 'SET_SELECTED_BOOKMARKS'; payload: string[] }
  | { type: 'TOGGLE_BOOKMARK_SELECTION'; payload: string }
  | { type: 'SET_SEARCH_FILTERS'; payload: SearchFilters }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_AI_ENABLED'; payload: boolean }
  | { type: 'SET_AI_LOADING'; payload: boolean }
  | { type: 'SET_CATEGORY_SUGGESTION'; payload: { bookmarkId: string; suggestion: CategorySuggestion } }
  | { type: 'SET_TAG_SUGGESTIONS'; payload: { bookmarkId: string; suggestions: TagSuggestion[] } }
  | { type: 'SET_DUPLICATE_DETECTIONS'; payload: { bookmarkId: string; duplicates: DuplicateDetection[] } }
  | { type: 'SET_CONTENT_SUMMARY'; payload: { bookmarkId: string; summary: ContentSummary } }
  | { type: 'SET_RELATED_BOOKMARKS'; payload: { bookmarkId: string; related: RelatedBookmark[] } }
  | { type: 'SET_BATCH_PROCESSING'; payload: Partial<AIBookmarkState['batchProcessing']> }
  | { type: 'CLEAR_AI_DATA'; payload: string };

const initialState: AIBookmarkState = {
  bookmarks: [],
  collections: [],
  selectedBookmarks: [],
  searchFilters: {},
  loading: false,
  error: null,
  aiEnabled: false,
  aiLoading: false,
  categorySuggestions: new Map(),
  tagSuggestions: new Map(),
  duplicateDetections: new Map(),
  contentSummaries: new Map(),
  relatedBookmarks: new Map(),
  batchProcessing: {
    active: false,
    progress: 0,
    total: 0,
    operation: null
  }
};

const aiBookmarkReducer = (state: AIBookmarkState, action: AIBookmarkAction): AIBookmarkState => {
  switch (action.type) {
    case 'SET_BOOKMARKS':
      return { ...state, bookmarks: action.payload };
    case 'ADD_BOOKMARK':
      return { ...state, bookmarks: [action.payload, ...state.bookmarks] };
    case 'UPDATE_BOOKMARK':
      return {
        ...state,
        bookmarks: state.bookmarks.map(b => 
          b.id === action.payload.id ? action.payload : b
        )
      };
    case 'DELETE_BOOKMARK': {
      const newState = {
        ...state,
        bookmarks: state.bookmarks.filter(b => b.id !== action.payload),
        selectedBookmarks: state.selectedBookmarks.filter(id => id !== action.payload)
      };
      
      // Clean up AI data for deleted bookmark
      newState.categorySuggestions.delete(action.payload);
      newState.tagSuggestions.delete(action.payload);
      newState.duplicateDetections.delete(action.payload);
      newState.contentSummaries.delete(action.payload);
      newState.relatedBookmarks.delete(action.payload);
      
      return newState;
    }
    case 'SET_COLLECTIONS':
      return { ...state, collections: action.payload };
    case 'ADD_COLLECTION':
      return { ...state, collections: [action.payload, ...state.collections] };
    case 'UPDATE_COLLECTION':
      return {
        ...state,
        collections: state.collections.map(c => 
          c.id === action.payload.id ? action.payload : c
        )
      };
    case 'DELETE_COLLECTION':
      return {
        ...state,
        collections: state.collections.filter(c => c.id !== action.payload)
      };
    case 'SET_SELECTED_BOOKMARKS':
      return { ...state, selectedBookmarks: action.payload };
    case 'TOGGLE_BOOKMARK_SELECTION':
      const isSelected = state.selectedBookmarks.includes(action.payload);
      return {
        ...state,
        selectedBookmarks: isSelected
          ? state.selectedBookmarks.filter(id => id !== action.payload)
          : [...state.selectedBookmarks, action.payload]
      };
    case 'SET_SEARCH_FILTERS':
      return { ...state, searchFilters: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_AI_ENABLED':
      return { ...state, aiEnabled: action.payload };
    case 'SET_AI_LOADING':
      return { ...state, aiLoading: action.payload };
    case 'SET_CATEGORY_SUGGESTION':
      const newCategorySuggestions = new Map(state.categorySuggestions);
      newCategorySuggestions.set(action.payload.bookmarkId, action.payload.suggestion);
      return { ...state, categorySuggestions: newCategorySuggestions };
    case 'SET_TAG_SUGGESTIONS':
      const newTagSuggestions = new Map(state.tagSuggestions);
      newTagSuggestions.set(action.payload.bookmarkId, action.payload.suggestions);
      return { ...state, tagSuggestions: newTagSuggestions };
    case 'SET_DUPLICATE_DETECTIONS':
      const newDuplicateDetections = new Map(state.duplicateDetections);
      newDuplicateDetections.set(action.payload.bookmarkId, action.payload.duplicates);
      return { ...state, duplicateDetections: newDuplicateDetections };
    case 'SET_CONTENT_SUMMARY':
      const newContentSummaries = new Map(state.contentSummaries);
      newContentSummaries.set(action.payload.bookmarkId, action.payload.summary);
      return { ...state, contentSummaries: newContentSummaries };
    case 'SET_RELATED_BOOKMARKS':
      const newRelatedBookmarks = new Map(state.relatedBookmarks);
      newRelatedBookmarks.set(action.payload.bookmarkId, action.payload.related);
      return { ...state, relatedBookmarks: newRelatedBookmarks };
    case 'SET_BATCH_PROCESSING':
      return {
        ...state,
        batchProcessing: { ...state.batchProcessing, ...action.payload }
      };
    case 'CLEAR_AI_DATA':
      const bookmarkId = action.payload;
      const clearedState = { ...state };
      clearedState.categorySuggestions.delete(bookmarkId);
      clearedState.tagSuggestions.delete(bookmarkId);
      clearedState.duplicateDetections.delete(bookmarkId);
      clearedState.contentSummaries.delete(bookmarkId);
      clearedState.relatedBookmarks.delete(bookmarkId);
      return clearedState;
    default:
      return state;
  }
};

interface AIBookmarkContextType {
  state: AIBookmarkState;
  
  // Standard bookmark operations
  fetchBookmarks: () => Promise<void>;
  createBookmark: (bookmark: Omit<Bookmark, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => Promise<void>;
  deleteBookmark: (id: string) => Promise<void>;
  fetchCollections: () => Promise<void>;
  createCollection: (collection: Omit<Collection, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateCollection: (id: string, updates: Partial<Collection>) => Promise<void>;
  deleteCollection: (id: string) => Promise<void>;
  setSelectedBookmarks: (ids: string[]) => void;
  toggleBookmarkSelection: (id: string) => void;
  setSearchFilters: (filters: SearchFilters) => void;
  
  // AI-powered operations
  enableAI: () => void;
  disableAI: () => void;
  categorizeBookmark: (bookmarkId: string) => Promise<void>;
  suggestTagsForBookmark: (bookmarkId: string) => Promise<void>;
  detectDuplicatesForBookmark: (bookmarkId: string) => Promise<void>;
  summarizeBookmarkContent: (bookmarkId: string) => Promise<void>;
  findRelatedBookmarks: (bookmarkId: string) => Promise<void>;
  
  // Batch AI operations
  batchCategorizeBookmarks: (bookmarkIds?: string[]) => Promise<void>;
  batchSuggestTags: (bookmarkIds?: string[]) => Promise<void>;
  batchDetectDuplicates: () => Promise<void>;
  
  // AI data management
  applyCategorySuggestion: (bookmarkId: string) => Promise<void>;
  applyTagSuggestions: (bookmarkId: string, tagIndices: number[]) => Promise<void>;
  dismissDuplicate: (bookmarkId: string, duplicateIndex: number) => void;
  mergeDuplicate: (bookmarkId: string, duplicateId: string) => Promise<void>;
  clearAIDataForBookmark: (bookmarkId: string) => void;
  
  // Utility functions
  getAICostSummary: () => { daily: number; monthly: number; limit: number };
  getAIFeatureStatus: () => any;
}

const AIBookmarkContext = createContext<AIBookmarkContextType | undefined>(undefined);

export const AIBookmarkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(aiBookmarkReducer, initialState);
  const { user, isAuthenticated } = useAuth();

  // Initialize AI features when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchBookmarks();
      fetchCollections();
      initializeAI();

      // Set up real-time subscriptions (same as original BookmarkContext)
      const bookmarkSubscription = DatabaseService.subscribeToBookmarks(
        user.id,
        (payload) => {
          console.log('Real-time bookmark update:', payload);
          
          switch (payload.eventType) {
            case 'INSERT':
              const newBookmark = mapBookmarkRowToBookmark(payload.new);
              dispatch({ type: 'ADD_BOOKMARK', payload: newBookmark });
              
              // Trigger AI analysis for new bookmark if enabled
              if (state.aiEnabled) {
                setTimeout(() => {
                  categorizeBookmark(newBookmark.id);
                  suggestTagsForBookmark(newBookmark.id);
                }, 1000);
              }
              break;
            case 'UPDATE':
              const updatedBookmark = mapBookmarkRowToBookmark(payload.new);
              dispatch({ type: 'UPDATE_BOOKMARK', payload: updatedBookmark });
              break;
            case 'DELETE':
              dispatch({ type: 'DELETE_BOOKMARK', payload: payload.old.id });
              break;
          }
        }
      );

      const collectionSubscription = DatabaseService.subscribeToCollections(
        user.id,
        (payload) => {
          console.log('Real-time collection update:', payload);
          
          switch (payload.eventType) {
            case 'INSERT':
              const newCollection = mapCollectionRowToCollection(payload.new);
              dispatch({ type: 'ADD_COLLECTION', payload: newCollection });
              break;
            case 'UPDATE':
              const updatedCollection = mapCollectionRowToCollection(payload.new);
              dispatch({ type: 'UPDATE_COLLECTION', payload: updatedCollection });
              break;
            case 'DELETE':
              dispatch({ type: 'DELETE_COLLECTION', payload: payload.old.id });
              break;
          }
        }
      );

      return () => {
        bookmarkSubscription.unsubscribe();
        collectionSubscription.unsubscribe();
      };
    }
  }, [isAuthenticated, user]);

  // Initialize AI service
  const initializeAI = useCallback(async () => {
    try {
      const isConnected = await aiService.testConnection();
      dispatch({ type: 'SET_AI_ENABLED', payload: isConnected });
    } catch (error) {
      console.error('Failed to initialize AI service:', error);
      dispatch({ type: 'SET_AI_ENABLED', payload: false });
    }
  }, []);

  // Helper functions (same as original BookmarkContext)
  const mapBookmarkRowToBookmark = (row: BookmarkRow): Bookmark => ({
    id: row.id,
    user_id: row.user_id,
    url: row.url,
    title: row.title,
    description: row.description,
    tags: row.tags,
    thumbnail_url: row.thumbnail_url,
    content: row.content,
    is_thread: row.is_thread,
    thread_id: row.thread_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
  });

  const mapCollectionRowToCollection = (row: CollectionRow): Collection => ({
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    description: row.description,
    is_public: row.is_public,
    bookmark_ids: row.bookmark_ids,
    created_at: row.created_at,
    updated_at: row.updated_at,
  });

  // Standard bookmark operations (same as original)
  const fetchBookmarks = async () => {
    if (!user) return;
    
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const bookmarkRows = await DatabaseService.getBookmarks(user.id);
      const bookmarks = bookmarkRows.map(mapBookmarkRowToBookmark);
      dispatch({ type: 'SET_BOOKMARKS', payload: bookmarks });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const createBookmark = async (bookmarkData: Omit<Bookmark, 'id' | 'created_at' | 'updated_at'>) => {
    if (!user) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const newBookmarkRow = await DatabaseService.createBookmark({
        ...bookmarkData,
        user_id: user.id,
      });

      if (newBookmarkRow) {
        const newBookmark = mapBookmarkRowToBookmark(newBookmarkRow);
        dispatch({ type: 'ADD_BOOKMARK', payload: newBookmark });
        
        // Trigger AI analysis if enabled
        if (state.aiEnabled) {
          setTimeout(() => {
            categorizeBookmark(newBookmark.id);
            suggestTagsForBookmark(newBookmark.id);
          }, 1000);
        }
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateBookmark = async (id: string, updates: Partial<Bookmark>) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const updatedBookmarkRow = await DatabaseService.updateBookmark(id, updates);

      if (updatedBookmarkRow) {
        const updatedBookmark = mapBookmarkRowToBookmark(updatedBookmarkRow);
        dispatch({ type: 'UPDATE_BOOKMARK', payload: updatedBookmark });
        
        // Clear and regenerate AI data if significant changes were made
        if (updates.title || updates.description || updates.content || updates.url) {
          clearAIDataForBookmark(id);
          if (state.aiEnabled) {
            setTimeout(() => {
              categorizeBookmark(id);
              suggestTagsForBookmark(id);
            }, 1000);
          }
        }
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const deleteBookmark = async (id: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const success = await DatabaseService.deleteBookmark(id);

      if (success) {
        dispatch({ type: 'DELETE_BOOKMARK', payload: id });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Collection operations (same as original)
  const fetchCollections = async () => {
    if (!user) return;
    
    try {
      const collectionRows = await DatabaseService.getCollections(user.id);
      const collections = collectionRows.map(mapCollectionRowToCollection);
      dispatch({ type: 'SET_COLLECTIONS', payload: collections });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  const createCollection = async (collectionData: Omit<Collection, 'id' | 'created_at' | 'updated_at'>) => {
    if (!user) return;

    try {
      const newCollectionRow = await DatabaseService.createCollection({
        ...collectionData,
        user_id: user.id,
      });

      if (newCollectionRow) {
        const newCollection = mapCollectionRowToCollection(newCollectionRow);
        dispatch({ type: 'ADD_COLLECTION', payload: newCollection });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  const updateCollection = async (id: string, updates: Partial<Collection>) => {
    try {
      const updatedCollectionRow = await DatabaseService.updateCollection(id, updates);

      if (updatedCollectionRow) {
        const updatedCollection = mapCollectionRowToCollection(updatedCollectionRow);
        dispatch({ type: 'UPDATE_COLLECTION', payload: updatedCollection });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  const deleteCollection = async (id: string) => {
    try {
      const success = await DatabaseService.deleteCollection(id);

      if (success) {
        dispatch({ type: 'DELETE_COLLECTION', payload: id });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  // Selection and filter operations
  const setSelectedBookmarks = (ids: string[]) => {
    dispatch({ type: 'SET_SELECTED_BOOKMARKS', payload: ids });
  };

  const toggleBookmarkSelection = (id: string) => {
    dispatch({ type: 'TOGGLE_BOOKMARK_SELECTION', payload: id });
  };

  const setSearchFilters = (filters: SearchFilters) => {
    dispatch({ type: 'SET_SEARCH_FILTERS', payload: filters });
  };

  // AI operations
  const enableAI = () => {
    dispatch({ type: 'SET_AI_ENABLED', payload: true });
  };

  const disableAI = () => {
    dispatch({ type: 'SET_AI_ENABLED', payload: false });
  };

  const categorizeBookmark = async (bookmarkId: string) => {
    if (!user || !state.aiEnabled) return;

    const bookmark = state.bookmarks.find(b => b.id === bookmarkId);
    if (!bookmark) return;

    dispatch({ type: 'SET_AI_LOADING', payload: true });
    try {
      const existingCategories = Array.from(new Set(state.collections.map(c => c.name)));
      const suggestion = await aiService.categorizeBookmark(bookmark, existingCategories, user.id);
      
      dispatch({ 
        type: 'SET_CATEGORY_SUGGESTION', 
        payload: { bookmarkId, suggestion } 
      });
    } catch (error) {
      console.error('Categorization failed:', error);
      dispatch({ type: 'SET_ERROR', payload: `Categorization failed: ${error}` });
    } finally {
      dispatch({ type: 'SET_AI_LOADING', payload: false });
    }
  };

  const suggestTagsForBookmark = async (bookmarkId: string) => {
    if (!user || !state.aiEnabled) return;

    const bookmark = state.bookmarks.find(b => b.id === bookmarkId);
    if (!bookmark) return;

    dispatch({ type: 'SET_AI_LOADING', payload: true });
    try {
      const existingTags = Array.from(new Set(state.bookmarks.flatMap(b => b.tags)));
      const suggestions = await aiService.suggestTags(bookmark, existingTags, user.id);
      
      dispatch({ 
        type: 'SET_TAG_SUGGESTIONS', 
        payload: { bookmarkId, suggestions } 
      });
    } catch (error) {
      console.error('Tag suggestion failed:', error);
      dispatch({ type: 'SET_ERROR', payload: `Tag suggestion failed: ${error}` });
    } finally {
      dispatch({ type: 'SET_AI_LOADING', payload: false });
    }
  };

  const detectDuplicatesForBookmark = async (bookmarkId: string) => {
    if (!user || !state.aiEnabled) return;

    const bookmark = state.bookmarks.find(b => b.id === bookmarkId);
    if (!bookmark) return;

    const candidates = state.bookmarks.filter(b => b.id !== bookmarkId);
    if (candidates.length === 0) return;

    dispatch({ type: 'SET_AI_LOADING', payload: true });
    try {
      const duplicates = await aiService.detectDuplicates(bookmark, candidates, user.id);
      
      dispatch({ 
        type: 'SET_DUPLICATE_DETECTIONS', 
        payload: { bookmarkId, duplicates } 
      });
    } catch (error) {
      console.error('Duplicate detection failed:', error);
      dispatch({ type: 'SET_ERROR', payload: `Duplicate detection failed: ${error}` });
    } finally {
      dispatch({ type: 'SET_AI_LOADING', payload: false });
    }
  };

  const summarizeBookmarkContent = async (bookmarkId: string) => {
    if (!user || !state.aiEnabled) return;

    const bookmark = state.bookmarks.find(b => b.id === bookmarkId);
    if (!bookmark) return;

    dispatch({ type: 'SET_AI_LOADING', payload: true });
    try {
      const summary = await aiService.summarizeContent(bookmark, user.id);
      
      dispatch({ 
        type: 'SET_CONTENT_SUMMARY', 
        payload: { bookmarkId, summary } 
      });
    } catch (error) {
      console.error('Content summarization failed:', error);
      dispatch({ type: 'SET_ERROR', payload: `Content summarization failed: ${error}` });
    } finally {
      dispatch({ type: 'SET_AI_LOADING', payload: false });
    }
  };

  const findRelatedBookmarks = async (bookmarkId: string) => {
    if (!user || !state.aiEnabled) return;

    const bookmark = state.bookmarks.find(b => b.id === bookmarkId);
    if (!bookmark) return;

    const candidates = state.bookmarks.filter(b => b.id !== bookmarkId);
    if (candidates.length === 0) return;

    dispatch({ type: 'SET_AI_LOADING', payload: true });
    try {
      const related = await aiService.findRelatedBookmarks(bookmark, candidates, user.id, 10);
      
      dispatch({ 
        type: 'SET_RELATED_BOOKMARKS', 
        payload: { bookmarkId, related } 
      });
    } catch (error) {
      console.error('Related bookmarks discovery failed:', error);
      dispatch({ type: 'SET_ERROR', payload: `Related bookmarks discovery failed: ${error}` });
    } finally {
      dispatch({ type: 'SET_AI_LOADING', payload: false });
    }
  };

  // Batch operations
  const batchCategorizeBookmarks = async (bookmarkIds?: string[]) => {
    if (!user || !state.aiEnabled) return;

    const targetBookmarks = bookmarkIds 
      ? state.bookmarks.filter(b => bookmarkIds.includes(b.id))
      : state.selectedBookmarks.length > 0 
        ? state.bookmarks.filter(b => state.selectedBookmarks.includes(b.id))
        : state.bookmarks;

    if (targetBookmarks.length === 0) return;

    dispatch({ 
      type: 'SET_BATCH_PROCESSING', 
      payload: { active: true, progress: 0, total: targetBookmarks.length, operation: 'categorize' } 
    });

    try {
      const existingCategories = Array.from(new Set(state.collections.map(c => c.name)));
      
      const results = await aiService.batchCategorizeBookmarks(
        targetBookmarks, 
        existingCategories,
        user.id,
        (completed, total) => {
          dispatch({ 
            type: 'SET_BATCH_PROCESSING', 
            payload: { progress: completed, total } 
          });
        }
      );

      // Update state with all results
      results.forEach((suggestion, bookmarkId) => {
        dispatch({ 
          type: 'SET_CATEGORY_SUGGESTION', 
          payload: { bookmarkId, suggestion } 
        });
      });

    } catch (error) {
      console.error('Batch categorization failed:', error);
      dispatch({ type: 'SET_ERROR', payload: `Batch categorization failed: ${error}` });
    } finally {
      dispatch({ 
        type: 'SET_BATCH_PROCESSING', 
        payload: { active: false, progress: 0, total: 0, operation: null } 
      });
    }
  };

  const batchSuggestTags = async (bookmarkIds?: string[]) => {
    if (!user || !state.aiEnabled) return;

    const targetBookmarks = bookmarkIds 
      ? state.bookmarks.filter(b => bookmarkIds.includes(b.id))
      : state.selectedBookmarks.length > 0 
        ? state.bookmarks.filter(b => state.selectedBookmarks.includes(b.id))
        : state.bookmarks;

    if (targetBookmarks.length === 0) return;

    dispatch({ 
      type: 'SET_BATCH_PROCESSING', 
      payload: { active: true, progress: 0, total: targetBookmarks.length, operation: 'tag' } 
    });

    try {
      const existingTags = Array.from(new Set(state.bookmarks.flatMap(b => b.tags)));
      
      const results = await aiService.batchSuggestTags(
        targetBookmarks, 
        existingTags,
        user.id,
        (completed, total) => {
          dispatch({ 
            type: 'SET_BATCH_PROCESSING', 
            payload: { progress: completed, total } 
          });
        }
      );

      // Update state with all results
      results.forEach((suggestions, bookmarkId) => {
        dispatch({ 
          type: 'SET_TAG_SUGGESTIONS', 
          payload: { bookmarkId, suggestions } 
        });
      });

    } catch (error) {
      console.error('Batch tag suggestion failed:', error);
      dispatch({ type: 'SET_ERROR', payload: `Batch tag suggestion failed: ${error}` });
    } finally {
      dispatch({ 
        type: 'SET_BATCH_PROCESSING', 
        payload: { active: false, progress: 0, total: 0, operation: null } 
      });
    }
  };

  const batchDetectDuplicates = async () => {
    if (!user || !state.aiEnabled || state.bookmarks.length < 2) return;

    dispatch({ 
      type: 'SET_BATCH_PROCESSING', 
      payload: { active: true, progress: 0, total: state.bookmarks.length, operation: 'duplicates' } 
    });

    try {
      let processed = 0;
      
      for (const bookmark of state.bookmarks) {
        const candidates = state.bookmarks.filter(b => b.id !== bookmark.id);
        
        try {
          const duplicates = await aiService.detectDuplicates(bookmark, candidates, user.id);
          
          if (duplicates.length > 0) {
            dispatch({ 
              type: 'SET_DUPLICATE_DETECTIONS', 
              payload: { bookmarkId: bookmark.id, duplicates } 
            });
          }
        } catch (error) {
          console.error(`Duplicate detection failed for bookmark ${bookmark.id}:`, error);
        }
        
        processed++;
        dispatch({ 
          type: 'SET_BATCH_PROCESSING', 
          payload: { progress: processed } 
        });
        
        // Add delay to avoid overwhelming the AI service
        await new Promise(resolve => setTimeout(resolve, 500));
      }

    } catch (error) {
      console.error('Batch duplicate detection failed:', error);
      dispatch({ type: 'SET_ERROR', payload: `Batch duplicate detection failed: ${error}` });
    } finally {
      dispatch({ 
        type: 'SET_BATCH_PROCESSING', 
        payload: { active: false, progress: 0, total: 0, operation: null } 
      });
    }
  };

  // AI data management
  const applyCategorySuggestion = async (bookmarkId: string) => {
    const suggestion = state.categorySuggestions.get(bookmarkId);
    if (!suggestion) return;

    // If it's a new category, create collection first
    if (suggestion.isNewCategory) {
      try {
        await createCollection({
          name: suggestion.category,
          description: `Auto-created collection: ${suggestion.category}`,
          is_public: false,
          bookmark_ids: [bookmarkId]
        });
      } catch (error) {
        console.error('Failed to create new collection:', error);
        return;
      }
    } else {
      // Add bookmark to existing collection
      const collection = state.collections.find(c => c.name === suggestion.category);
      if (collection && !collection.bookmark_ids.includes(bookmarkId)) {
        await updateCollection(collection.id, {
          bookmark_ids: [...collection.bookmark_ids, bookmarkId]
        });
      }
    }

    // Clear the suggestion
    const newSuggestions = new Map(state.categorySuggestions);
    newSuggestions.delete(bookmarkId);
    dispatch({ type: 'SET_CATEGORY_SUGGESTION', payload: { bookmarkId, suggestion: null as any } });
  };

  const applyTagSuggestions = async (bookmarkId: string, tagIndices: number[]) => {
    const suggestions = state.tagSuggestions.get(bookmarkId);
    const bookmark = state.bookmarks.find(b => b.id === bookmarkId);
    
    if (!suggestions || !bookmark) return;

    const selectedTags = tagIndices.map(index => suggestions[index]?.tag).filter(Boolean);
    const newTags = Array.from(new Set([...bookmark.tags, ...selectedTags]));

    await updateBookmark(bookmarkId, { tags: newTags });

    // Clear the suggestions
    const newSuggestions = new Map(state.tagSuggestions);
    newSuggestions.delete(bookmarkId);
    dispatch({ type: 'SET_TAG_SUGGESTIONS', payload: { bookmarkId, suggestions: [] } });
  };

  const dismissDuplicate = (bookmarkId: string, duplicateIndex: number) => {
    const duplicates = state.duplicateDetections.get(bookmarkId);
    if (!duplicates) return;

    const newDuplicates = duplicates.filter((_, index) => index !== duplicateIndex);
    dispatch({ 
      type: 'SET_DUPLICATE_DETECTIONS', 
      payload: { bookmarkId, duplicates: newDuplicates } 
    });
  };

  const mergeDuplicate = async (bookmarkId: string, duplicateId: string) => {
    const bookmark = state.bookmarks.find(b => b.id === bookmarkId);
    const duplicate = state.bookmarks.find(b => b.id === duplicateId);
    
    if (!bookmark || !duplicate) return;

    // Merge tags and keep the newer bookmark
    const mergedTags = Array.from(new Set([...bookmark.tags, ...duplicate.tags]));
    const newerBookmark = new Date(bookmark.created_at) > new Date(duplicate.created_at) ? bookmark : duplicate;
    const olderBookmark = newerBookmark === bookmark ? duplicate : bookmark;

    // Update the newer bookmark with merged data
    await updateBookmark(newerBookmark.id, {
      tags: mergedTags,
      description: newerBookmark.description || olderBookmark.description
    });

    // Delete the older bookmark
    await deleteBookmark(olderBookmark.id);

    // Clear duplicate detections for both bookmarks
    clearAIDataForBookmark(bookmarkId);
    clearAIDataForBookmark(duplicateId);
  };

  const clearAIDataForBookmark = (bookmarkId: string) => {
    dispatch({ type: 'CLEAR_AI_DATA', payload: bookmarkId });
  };

  // Utility functions
  const getAICostSummary = () => {
    if (!user) return { daily: 0, monthly: 0, limit: 0 };
    return aiService.getCostSummary(user.id);
  };

  const getAIFeatureStatus = () => {
    return aiService.getConfiguration().features;
  };

  const value: AIBookmarkContextType = {
    state,
    fetchBookmarks,
    createBookmark,
    updateBookmark,
    deleteBookmark,
    fetchCollections,
    createCollection,
    updateCollection,
    deleteCollection,
    setSelectedBookmarks,
    toggleBookmarkSelection,
    setSearchFilters,
    enableAI,
    disableAI,
    categorizeBookmark,
    suggestTagsForBookmark,
    detectDuplicatesForBookmark,
    summarizeBookmarkContent,
    findRelatedBookmarks,
    batchCategorizeBookmarks,
    batchSuggestTags,
    batchDetectDuplicates,
    applyCategorySuggestion,
    applyTagSuggestions,
    dismissDuplicate,
    mergeDuplicate,
    clearAIDataForBookmark,
    getAICostSummary,
    getAIFeatureStatus,
  };

  return (
    <AIBookmarkContext.Provider value={value}>
      {children}
    </AIBookmarkContext.Provider>
  );
};

export const useAIBookmarks = () => {
  const context = useContext(AIBookmarkContext);
  if (context === undefined) {
    throw new Error('useAIBookmarks must be used within an AIBookmarkProvider');
  }
  return context;
};