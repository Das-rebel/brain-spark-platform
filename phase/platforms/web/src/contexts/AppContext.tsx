import React, { createContext, useContext, useReducer } from 'react';
import type { BookmarkView, SortOrder, ThemeMode } from '../types';

interface AppState {
  theme: ThemeMode;
  view: BookmarkView;
  sortOrder: SortOrder;
  sidebarOpen: boolean;
  loading: boolean;
  error: string | null;
}

type AppAction =
  | { type: 'SET_THEME'; payload: ThemeMode }
  | { type: 'SET_VIEW'; payload: BookmarkView }
  | { type: 'SET_SORT_ORDER'; payload: SortOrder }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' };

const initialState: AppState = {
  theme: 'light',
  view: 'grid',
  sortOrder: 'newest',
  sidebarOpen: false,
  loading: false,
  error: null,
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'SET_VIEW':
      return { ...state, view: action.payload };
    case 'SET_SORT_ORDER':
      return { ...state, sortOrder: action.payload };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
};

interface AppContextType {
  state: AppState;
  setTheme: (theme: ThemeMode) => void;
  setView: (view: BookmarkView) => void;
  setSortOrder: (order: SortOrder) => void;
  toggleSidebar: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setTheme = (theme: ThemeMode) => dispatch({ type: 'SET_THEME', payload: theme });
  const setView = (view: BookmarkView) => dispatch({ type: 'SET_VIEW', payload: view });
  const setSortOrder = (order: SortOrder) => dispatch({ type: 'SET_SORT_ORDER', payload: order });
  const toggleSidebar = () => dispatch({ type: 'TOGGLE_SIDEBAR' });
  const setLoading = (loading: boolean) => dispatch({ type: 'SET_LOADING', payload: loading });
  const setError = (error: string | null) => dispatch({ type: 'SET_ERROR', payload: error });
  const clearError = () => dispatch({ type: 'CLEAR_ERROR' });

  const value = {
    state,
    setTheme,
    setView,
    setSortOrder,
    toggleSidebar,
    setLoading,
    setError,
    clearError,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};