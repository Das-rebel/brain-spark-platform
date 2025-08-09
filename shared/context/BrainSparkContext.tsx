/* Brain Spark Knowledge Management Platform - State Management */
/* Implementation based on TreeQuest Agent 3 recommendations */

import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';

// ==========================================
// TYPE DEFINITIONS
// ==========================================

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  notifications: NotificationSettings;
  dashboard: DashboardSettings;
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  learningReminders: boolean;
  weeklyDigest: boolean;
}

export interface DashboardSettings {
  layout: 'grid' | 'list' | 'kanban';
  showStats: boolean;
  defaultView: 'dashboard' | 'bookmarks' | 'learning';
  recentItemsCount: number;
}

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
  tags: string[];
  collection: string;
  dateAdded: string;
  dateModified: string;
  isFavorite: boolean;
  readLater: boolean;
  notes?: string;
  thumbnail?: string;
  metadata: BookmarkMetadata;
}

export interface BookmarkMetadata {
  domain: string;
  contentType: 'article' | 'video' | 'document' | 'tool' | 'other';
  readingTime?: number;
  author?: string;
  publishDate?: string;
  aiSummary?: string;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  isPublic: boolean;
  bookmarkCount: number;
  dateCreated: string;
  dateModified: string;
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number; // in minutes
  modules: LearningModule[];
  progress: PathProgress;
  dateCreated: string;
  dateModified: string;
  isPublic: boolean;
  tags: string[];
}

export interface LearningModule {
  id: string;
  title: string;
  description: string;
  type: 'reading' | 'video' | 'exercise' | 'quiz' | 'project';
  content: string;
  resources: string[];
  estimatedTime: number;
  isCompleted: boolean;
  completedAt?: string;
  notes?: string;
}

export interface PathProgress {
  completedModules: number;
  totalModules: number;
  currentModule?: string;
  startedAt?: string;
  lastAccessedAt?: string;
  completedAt?: string;
  timeSpent: number; // in minutes
}

export interface SmartActionable {
  id: string;
  title: string;
  description: string;
  type: 'task' | 'reminder' | 'follow_up' | 'research';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  isCompleted: boolean;
  completedAt?: string;
  sourceBookmark?: string;
  sourceLearningPath?: string;
  aiGenerated: boolean;
  tags: string[];
}

export interface AppState {
  user: User | null;
  bookmarks: Bookmark[];
  collections: Collection[];
  learningPaths: LearningPath[];
  actionables: SmartActionable[];
  loading: {
    bookmarks: boolean;
    learningPaths: boolean;
    actionables: boolean;
    user: boolean;
  };
  error: string | null;
  filters: {
    bookmarks: BookmarkFilters;
    learningPaths: LearningPathFilters;
  };
  ui: UIState;
}

export interface BookmarkFilters {
  search: string;
  collections: string[];
  tags: string[];
  contentType: string[];
  dateRange: [string, string] | null;
  isFavorite?: boolean;
  readLater?: boolean;
}

export interface LearningPathFilters {
  search: string;
  category: string[];
  difficulty: string[];
  status: 'all' | 'in_progress' | 'completed' | 'not_started';
}

export interface UIState {
  sidebarOpen: boolean;
  currentView: string;
  selectedBookmarks: string[];
  selectedLearningPaths: string[];
  modals: {
    bookmarkEditor: boolean;
    learningPathEditor: boolean;
    settingsModal: boolean;
  };
  toast: {
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    visible: boolean;
  } | null;
}

// ==========================================
// ACTION TYPES
// ==========================================

export type BrainSparkAction =
  // User Actions
  | { type: 'SET_USER'; payload: User }
  | { type: 'UPDATE_USER_PREFERENCES'; payload: Partial<UserPreferences> }
  | { type: 'LOGOUT_USER' }

  // Bookmark Actions
  | { type: 'SET_BOOKMARKS'; payload: Bookmark[] }
  | { type: 'ADD_BOOKMARK'; payload: Bookmark }
  | { type: 'UPDATE_BOOKMARK'; payload: { id: string; updates: Partial<Bookmark> } }
  | { type: 'DELETE_BOOKMARK'; payload: string }
  | { type: 'TOGGLE_BOOKMARK_FAVORITE'; payload: string }
  | { type: 'UPDATE_BOOKMARK_FILTERS'; payload: Partial<BookmarkFilters> }

  // Collection Actions
  | { type: 'SET_COLLECTIONS'; payload: Collection[] }
  | { type: 'ADD_COLLECTION'; payload: Collection }
  | { type: 'UPDATE_COLLECTION'; payload: { id: string; updates: Partial<Collection> } }
  | { type: 'DELETE_COLLECTION'; payload: string }

  // Learning Path Actions
  | { type: 'SET_LEARNING_PATHS'; payload: LearningPath[] }
  | { type: 'ADD_LEARNING_PATH'; payload: LearningPath }
  | { type: 'UPDATE_LEARNING_PATH'; payload: { id: string; updates: Partial<LearningPath> } }
  | { type: 'DELETE_LEARNING_PATH'; payload: string }
  | { type: 'COMPLETE_MODULE'; payload: { pathId: string; moduleId: string } }
  | { type: 'UPDATE_LEARNING_PATH_FILTERS'; payload: Partial<LearningPathFilters> }

  // Actionable Actions
  | { type: 'SET_ACTIONABLES'; payload: SmartActionable[] }
  | { type: 'ADD_ACTIONABLE'; payload: SmartActionable }
  | { type: 'UPDATE_ACTIONABLE'; payload: { id: string; updates: Partial<SmartActionable> } }
  | { type: 'DELETE_ACTIONABLE'; payload: string }
  | { type: 'COMPLETE_ACTIONABLE'; payload: string }

  // Loading Actions
  | { type: 'SET_LOADING'; payload: { key: keyof AppState['loading']; value: boolean } }

  // Error Actions
  | { type: 'SET_ERROR'; payload: string | null }

  // UI Actions
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_CURRENT_VIEW'; payload: string }
  | { type: 'TOGGLE_BOOKMARK_SELECTION'; payload: string }
  | { type: 'CLEAR_BOOKMARK_SELECTION' }
  | { type: 'TOGGLE_MODAL'; payload: { modal: keyof UIState['modals']; open: boolean } }
  | { type: 'SHOW_TOAST'; payload: { message: string; type: 'success' | 'error' | 'warning' | 'info' } }
  | { type: 'HIDE_TOAST' };

// ==========================================
// INITIAL STATE
// ==========================================

const initialState: AppState = {
  user: null,
  bookmarks: [],
  collections: [],
  learningPaths: [],
  actionables: [],
  loading: {
    bookmarks: false,
    learningPaths: false,
    actionables: false,
    user: false,
  },
  error: null,
  filters: {
    bookmarks: {
      search: '',
      collections: [],
      tags: [],
      contentType: [],
      dateRange: null,
    },
    learningPaths: {
      search: '',
      category: [],
      difficulty: [],
      status: 'all',
    },
  },
  ui: {
    sidebarOpen: true,
    currentView: 'dashboard',
    selectedBookmarks: [],
    selectedLearningPaths: [],
    modals: {
      bookmarkEditor: false,
      learningPathEditor: false,
      settingsModal: false,
    },
    toast: null,
  },
};

// ==========================================
// REDUCER
// ==========================================

function brainSparkReducer(state: AppState, action: BrainSparkAction): AppState {
  switch (action.type) {
    // User Actions
    case 'SET_USER':
      return { ...state, user: action.payload };

    case 'UPDATE_USER_PREFERENCES':
      return {
        ...state,
        user: state.user ? { ...state.user, preferences: { ...state.user.preferences, ...action.payload } } : null,
      };

    case 'LOGOUT_USER':
      return { ...state, user: null };

    // Bookmark Actions
    case 'SET_BOOKMARKS':
      return { ...state, bookmarks: action.payload };

    case 'ADD_BOOKMARK':
      return { ...state, bookmarks: [...state.bookmarks, action.payload] };

    case 'UPDATE_BOOKMARK':
      return {
        ...state,
        bookmarks: state.bookmarks.map(bookmark =>
          bookmark.id === action.payload.id ? { ...bookmark, ...action.payload.updates } : bookmark
        ),
      };

    case 'DELETE_BOOKMARK':
      return {
        ...state,
        bookmarks: state.bookmarks.filter(bookmark => bookmark.id !== action.payload),
      };

    case 'TOGGLE_BOOKMARK_FAVORITE':
      return {
        ...state,
        bookmarks: state.bookmarks.map(bookmark =>
          bookmark.id === action.payload ? { ...bookmark, isFavorite: !bookmark.isFavorite } : bookmark
        ),
      };

    case 'UPDATE_BOOKMARK_FILTERS':
      return {
        ...state,
        filters: {
          ...state.filters,
          bookmarks: { ...state.filters.bookmarks, ...action.payload },
        },
      };

    // Collection Actions
    case 'SET_COLLECTIONS':
      return { ...state, collections: action.payload };

    case 'ADD_COLLECTION':
      return { ...state, collections: [...state.collections, action.payload] };

    case 'UPDATE_COLLECTION':
      return {
        ...state,
        collections: state.collections.map(collection =>
          collection.id === action.payload.id ? { ...collection, ...action.payload.updates } : collection
        ),
      };

    case 'DELETE_COLLECTION':
      return {
        ...state,
        collections: state.collections.filter(collection => collection.id !== action.payload),
      };

    // Learning Path Actions
    case 'SET_LEARNING_PATHS':
      return { ...state, learningPaths: action.payload };

    case 'ADD_LEARNING_PATH':
      return { ...state, learningPaths: [...state.learningPaths, action.payload] };

    case 'UPDATE_LEARNING_PATH':
      return {
        ...state,
        learningPaths: state.learningPaths.map(path =>
          path.id === action.payload.id ? { ...path, ...action.payload.updates } : path
        ),
      };

    case 'DELETE_LEARNING_PATH':
      return {
        ...state,
        learningPaths: state.learningPaths.filter(path => path.id !== action.payload),
      };

    case 'COMPLETE_MODULE':
      return {
        ...state,
        learningPaths: state.learningPaths.map(path => {
          if (path.id === action.payload.pathId) {
            const updatedModules = path.modules.map(module =>
              module.id === action.payload.moduleId
                ? { ...module, isCompleted: true, completedAt: new Date().toISOString() }
                : module
            );
            const completedCount = updatedModules.filter(m => m.isCompleted).length;
            const updatedProgress = {
              ...path.progress,
              completedModules: completedCount,
              lastAccessedAt: new Date().toISOString(),
              completedAt: completedCount === path.modules.length ? new Date().toISOString() : undefined,
            };
            return { ...path, modules: updatedModules, progress: updatedProgress };
          }
          return path;
        }),
      };

    case 'UPDATE_LEARNING_PATH_FILTERS':
      return {
        ...state,
        filters: {
          ...state.filters,
          learningPaths: { ...state.filters.learningPaths, ...action.payload },
        },
      };

    // Actionable Actions
    case 'SET_ACTIONABLES':
      return { ...state, actionables: action.payload };

    case 'ADD_ACTIONABLE':
      return { ...state, actionables: [...state.actionables, action.payload] };

    case 'UPDATE_ACTIONABLE':
      return {
        ...state,
        actionables: state.actionables.map(actionable =>
          actionable.id === action.payload.id ? { ...actionable, ...action.payload.updates } : actionable
        ),
      };

    case 'DELETE_ACTIONABLE':
      return {
        ...state,
        actionables: state.actionables.filter(actionable => actionable.id !== action.payload),
      };

    case 'COMPLETE_ACTIONABLE':
      return {
        ...state,
        actionables: state.actionables.map(actionable =>
          actionable.id === action.payload
            ? { ...actionable, isCompleted: true, completedAt: new Date().toISOString() }
            : actionable
        ),
      };

    // Loading Actions
    case 'SET_LOADING':
      return {
        ...state,
        loading: { ...state.loading, [action.payload.key]: action.payload.value },
      };

    // Error Actions
    case 'SET_ERROR':
      return { ...state, error: action.payload };

    // UI Actions
    case 'TOGGLE_SIDEBAR':
      return {
        ...state,
        ui: { ...state.ui, sidebarOpen: !state.ui.sidebarOpen },
      };

    case 'SET_CURRENT_VIEW':
      return {
        ...state,
        ui: { ...state.ui, currentView: action.payload },
      };

    case 'TOGGLE_BOOKMARK_SELECTION':
      const isSelected = state.ui.selectedBookmarks.includes(action.payload);
      return {
        ...state,
        ui: {
          ...state.ui,
          selectedBookmarks: isSelected
            ? state.ui.selectedBookmarks.filter(id => id !== action.payload)
            : [...state.ui.selectedBookmarks, action.payload],
        },
      };

    case 'CLEAR_BOOKMARK_SELECTION':
      return {
        ...state,
        ui: { ...state.ui, selectedBookmarks: [] },
      };

    case 'TOGGLE_MODAL':
      return {
        ...state,
        ui: {
          ...state.ui,
          modals: { ...state.ui.modals, [action.payload.modal]: action.payload.open },
        },
      };

    case 'SHOW_TOAST':
      return {
        ...state,
        ui: {
          ...state.ui,
          toast: { ...action.payload, visible: true },
        },
      };

    case 'HIDE_TOAST':
      return {
        ...state,
        ui: { ...state.ui, toast: null },
      };

    default:
      return state;
  }
}

// ==========================================
// CONTEXT CREATION
// ==========================================

interface BrainSparkContextValue {
  state: AppState;
  dispatch: React.Dispatch<BrainSparkAction>;
  
  // User Actions
  setUser: (user: User) => void;
  updateUserPreferences: (preferences: Partial<UserPreferences>) => void;
  logoutUser: () => void;
  
  // Bookmark Actions
  setBookmarks: (bookmarks: Bookmark[]) => void;
  addBookmark: (bookmark: Bookmark) => void;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => void;
  deleteBookmark: (id: string) => void;
  toggleBookmarkFavorite: (id: string) => void;
  updateBookmarkFilters: (filters: Partial<BookmarkFilters>) => void;
  
  // Collection Actions
  setCollections: (collections: Collection[]) => void;
  addCollection: (collection: Collection) => void;
  updateCollection: (id: string, updates: Partial<Collection>) => void;
  deleteCollection: (id: string) => void;
  
  // Learning Path Actions
  setLearningPaths: (paths: LearningPath[]) => void;
  addLearningPath: (path: LearningPath) => void;
  updateLearningPath: (id: string, updates: Partial<LearningPath>) => void;
  deleteLearningPath: (id: string) => void;
  completeModule: (pathId: string, moduleId: string) => void;
  updateLearningPathFilters: (filters: Partial<LearningPathFilters>) => void;
  
  // Actionable Actions
  setActionables: (actionables: SmartActionable[]) => void;
  addActionable: (actionable: SmartActionable) => void;
  updateActionable: (id: string, updates: Partial<SmartActionable>) => void;
  deleteActionable: (id: string) => void;
  completeActionable: (id: string) => void;
  
  // Loading Actions
  setLoading: (key: keyof AppState['loading'], value: boolean) => void;
  
  // Error Actions
  setError: (error: string | null) => void;
  
  // UI Actions
  toggleSidebar: () => void;
  setCurrentView: (view: string) => void;
  toggleBookmarkSelection: (id: string) => void;
  clearBookmarkSelection: () => void;
  toggleModal: (modal: keyof UIState['modals'], open: boolean) => void;
  showToast: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  hideToast: () => void;
}

const BrainSparkContext = createContext<BrainSparkContextValue | undefined>(undefined);

// ==========================================
// CONTEXT PROVIDER
// ==========================================

export interface BrainSparkProviderProps {
  children: React.ReactNode;
}

export const BrainSparkProvider: React.FC<BrainSparkProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(brainSparkReducer, initialState);

  // Local Storage Integration
  useEffect(() => {
    // Load data from localStorage on mount
    const savedState = localStorage.getItem('brainSparkState');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        // Restore user preferences and non-sensitive data
        if (parsed.user) {
          dispatch({ type: 'SET_USER', payload: parsed.user });
        }
        if (parsed.collections) {
          dispatch({ type: 'SET_COLLECTIONS', payload: parsed.collections });
        }
      } catch (error) {
        console.error('Failed to load saved state:', error);
      }
    }
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    const dataToSave = {
      user: state.user,
      collections: state.collections,
      filters: state.filters,
      ui: {
        sidebarOpen: state.ui.sidebarOpen,
        currentView: state.ui.currentView,
      },
    };
    localStorage.setItem('brainSparkState', JSON.stringify(dataToSave));
  }, [state.user, state.collections, state.filters, state.ui.sidebarOpen, state.ui.currentView]);

  // Action Creators
  const setUser = useCallback((user: User) => {
    dispatch({ type: 'SET_USER', payload: user });
  }, []);

  const updateUserPreferences = useCallback((preferences: Partial<UserPreferences>) => {
    dispatch({ type: 'UPDATE_USER_PREFERENCES', payload: preferences });
  }, []);

  const logoutUser = useCallback(() => {
    dispatch({ type: 'LOGOUT_USER' });
    localStorage.removeItem('brainSparkState');
  }, []);

  const setBookmarks = useCallback((bookmarks: Bookmark[]) => {
    dispatch({ type: 'SET_BOOKMARKS', payload: bookmarks });
  }, []);

  const addBookmark = useCallback((bookmark: Bookmark) => {
    dispatch({ type: 'ADD_BOOKMARK', payload: bookmark });
  }, []);

  const updateBookmark = useCallback((id: string, updates: Partial<Bookmark>) => {
    dispatch({ type: 'UPDATE_BOOKMARK', payload: { id, updates } });
  }, []);

  const deleteBookmark = useCallback((id: string) => {
    dispatch({ type: 'DELETE_BOOKMARK', payload: id });
  }, []);

  const toggleBookmarkFavorite = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_BOOKMARK_FAVORITE', payload: id });
  }, []);

  const updateBookmarkFilters = useCallback((filters: Partial<BookmarkFilters>) => {
    dispatch({ type: 'UPDATE_BOOKMARK_FILTERS', payload: filters });
  }, []);

  const setCollections = useCallback((collections: Collection[]) => {
    dispatch({ type: 'SET_COLLECTIONS', payload: collections });
  }, []);

  const addCollection = useCallback((collection: Collection) => {
    dispatch({ type: 'ADD_COLLECTION', payload: collection });
  }, []);

  const updateCollection = useCallback((id: string, updates: Partial<Collection>) => {
    dispatch({ type: 'UPDATE_COLLECTION', payload: { id, updates } });
  }, []);

  const deleteCollection = useCallback((id: string) => {
    dispatch({ type: 'DELETE_COLLECTION', payload: id });
  }, []);

  const setLearningPaths = useCallback((paths: LearningPath[]) => {
    dispatch({ type: 'SET_LEARNING_PATHS', payload: paths });
  }, []);

  const addLearningPath = useCallback((path: LearningPath) => {
    dispatch({ type: 'ADD_LEARNING_PATH', payload: path });
  }, []);

  const updateLearningPath = useCallback((id: string, updates: Partial<LearningPath>) => {
    dispatch({ type: 'UPDATE_LEARNING_PATH', payload: { id, updates } });
  }, []);

  const deleteLearningPath = useCallback((id: string) => {
    dispatch({ type: 'DELETE_LEARNING_PATH', payload: id });
  }, []);

  const completeModule = useCallback((pathId: string, moduleId: string) => {
    dispatch({ type: 'COMPLETE_MODULE', payload: { pathId, moduleId } });
  }, []);

  const updateLearningPathFilters = useCallback((filters: Partial<LearningPathFilters>) => {
    dispatch({ type: 'UPDATE_LEARNING_PATH_FILTERS', payload: filters });
  }, []);

  const setActionables = useCallback((actionables: SmartActionable[]) => {
    dispatch({ type: 'SET_ACTIONABLES', payload: actionables });
  }, []);

  const addActionable = useCallback((actionable: SmartActionable) => {
    dispatch({ type: 'ADD_ACTIONABLE', payload: actionable });
  }, []);

  const updateActionable = useCallback((id: string, updates: Partial<SmartActionable>) => {
    dispatch({ type: 'UPDATE_ACTIONABLE', payload: { id, updates } });
  }, []);

  const deleteActionable = useCallback((id: string) => {
    dispatch({ type: 'DELETE_ACTIONABLE', payload: id });
  }, []);

  const completeActionable = useCallback((id: string) => {
    dispatch({ type: 'COMPLETE_ACTIONABLE', payload: id });
  }, []);

  const setLoading = useCallback((key: keyof AppState['loading'], value: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: { key, value } });
  }, []);

  const setError = useCallback((error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const toggleSidebar = useCallback(() => {
    dispatch({ type: 'TOGGLE_SIDEBAR' });
  }, []);

  const setCurrentView = useCallback((view: string) => {
    dispatch({ type: 'SET_CURRENT_VIEW', payload: view });
  }, []);

  const toggleBookmarkSelection = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_BOOKMARK_SELECTION', payload: id });
  }, []);

  const clearBookmarkSelection = useCallback(() => {
    dispatch({ type: 'CLEAR_BOOKMARK_SELECTION' });
  }, []);

  const toggleModal = useCallback((modal: keyof UIState['modals'], open: boolean) => {
    dispatch({ type: 'TOGGLE_MODAL', payload: { modal, open } });
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    dispatch({ type: 'SHOW_TOAST', payload: { message, type } });
    // Auto-hide toast after 5 seconds
    setTimeout(() => {
      dispatch({ type: 'HIDE_TOAST' });
    }, 5000);
  }, []);

  const hideToast = useCallback(() => {
    dispatch({ type: 'HIDE_TOAST' });
  }, []);

  const contextValue: BrainSparkContextValue = {
    state,
    dispatch,
    setUser,
    updateUserPreferences,
    logoutUser,
    setBookmarks,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    toggleBookmarkFavorite,
    updateBookmarkFilters,
    setCollections,
    addCollection,
    updateCollection,
    deleteCollection,
    setLearningPaths,
    addLearningPath,
    updateLearningPath,
    deleteLearningPath,
    completeModule,
    updateLearningPathFilters,
    setActionables,
    addActionable,
    updateActionable,
    deleteActionable,
    completeActionable,
    setLoading,
    setError,
    toggleSidebar,
    setCurrentView,
    toggleBookmarkSelection,
    clearBookmarkSelection,
    toggleModal,
    showToast,
    hideToast,
  };

  return (
    <BrainSparkContext.Provider value={contextValue}>
      {children}
    </BrainSparkContext.Provider>
  );
};

// ==========================================
// CUSTOM HOOK
// ==========================================

export const useBrainSpark = (): BrainSparkContextValue => {
  const context = useContext(BrainSparkContext);
  if (context === undefined) {
    throw new Error('useBrainSpark must be used within a BrainSparkProvider');
  }
  return context;
};