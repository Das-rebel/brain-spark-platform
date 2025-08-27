import React, { createContext, useContext, useEffect, useReducer } from 'react';
import type { Bookmark, Collection, SearchFilters } from '../types';
import { useAuth } from './AuthContext';
import { DatabaseService } from '../services/database';
import type { BookmarkRow, CollectionRow } from '../types/database';

interface BookmarkState {
  bookmarks: Bookmark[];
  collections: Collection[];
  selectedBookmarks: string[];
  searchFilters: SearchFilters;
  loading: boolean;
  error: string | null;
}

type BookmarkAction =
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
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: BookmarkState = {
  bookmarks: [],
  collections: [],
  selectedBookmarks: [],
  searchFilters: {},
  loading: false,
  error: null,
};

const bookmarkReducer = (state: BookmarkState, action: BookmarkAction): BookmarkState => {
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
      return {
        ...state,
        bookmarks: state.bookmarks.filter(b => b.id !== action.payload),
        selectedBookmarks: state.selectedBookmarks.filter(id => id !== action.payload)
      };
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
    default:
      return state;
  }
};

interface BookmarkContextType {
  state: BookmarkState;
  fetchBookmarks: () => Promise<void>;
  createBookmark: (bookmark: Omit<Bookmark, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  addBookmark: (bookmark: Omit<Bookmark, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => Promise<void>;
  deleteBookmark: (id: string) => Promise<void>;
  restoreBookmark: (id: string) => Promise<void>;
  exportBookmarks: (format?: 'json' | 'csv' | 'html') => Promise<Blob>;
  fetchCollections: () => Promise<void>;
  createCollection: (collection: Omit<Collection, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateCollection: (id: string, updates: Partial<Collection>) => Promise<void>;
  deleteCollection: (id: string) => Promise<void>;
  setSelectedBookmarks: (ids: string[]) => void;
  toggleBookmarkSelection: (id: string) => void;
  setSearchFilters: (filters: SearchFilters) => void;
  isLoading: boolean;
}

const BookmarkContext = createContext<BookmarkContextType | undefined>(undefined);

export const BookmarkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(bookmarkReducer, initialState);
  const { user, isAuthenticated } = useAuth();

  // Fetch bookmarks when user authenticates and set up real-time subscriptions
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchBookmarks();
      fetchCollections();

      // Set up real-time subscriptions
      const bookmarkSubscription = DatabaseService.subscribeToBookmarks(
        user.id,
        (payload) => {
          console.log('Real-time bookmark update:', payload);
          
          switch (payload.eventType) {
            case 'INSERT':
              const newBookmark = mapBookmarkRowToBookmark(payload.new);
              dispatch({ type: 'ADD_BOOKMARK', payload: newBookmark });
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

      // Cleanup subscriptions on unmount
      return () => {
        bookmarkSubscription.unsubscribe();
        collectionSubscription.unsubscribe();
      };
    }
  }, [isAuthenticated, user]);

  // Helper function to convert database row to app type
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

  const setSelectedBookmarks = (ids: string[]) => {
    dispatch({ type: 'SET_SELECTED_BOOKMARKS', payload: ids });
  };

  const toggleBookmarkSelection = (id: string) => {
    dispatch({ type: 'TOGGLE_BOOKMARK_SELECTION', payload: id });
  };

  const setSearchFilters = (filters: SearchFilters) => {
    dispatch({ type: 'SET_SEARCH_FILTERS', payload: filters });
  };

  // Add alias for createBookmark to match interface
  const addBookmark = createBookmark;

  // Restore a deleted bookmark (placeholder implementation)
  const restoreBookmark = async (id: string) => {
    // TODO: Implement restore functionality when soft deletes are added
    console.warn('Restore bookmark not yet implemented:', id);
  };

  // Export bookmarks in various formats
  const exportBookmarks = async (format: 'json' | 'csv' | 'html' = 'json'): Promise<Blob> => {
    try {
      const bookmarks = state.bookmarks;
      
      switch (format) {
        case 'json':
          const jsonData = JSON.stringify(bookmarks, null, 2);
          return new Blob([jsonData], { type: 'application/json' });
        
        case 'csv':
          const csvHeader = 'Title,URL,Description,Tags,Created At\n';
          const csvRows = bookmarks.map(b => 
            `"${b.title}","${b.url}","${b.description || ''}","${b.tags?.join(';') || ''}","${b.created_at}"`
          ).join('\n');
          const csvData = csvHeader + csvRows;
          return new Blob([csvData], { type: 'text/csv' });
        
        case 'html':
          const htmlData = `
            <!DOCTYPE html>
            <html>
            <head><title>Brain Spark Bookmarks</title></head>
            <body>
              <h1>Brain Spark Bookmarks</h1>
              <ul>
                ${bookmarks.map(b => 
                  `<li><a href="${b.url}">${b.title}</a>${b.description ? ` - ${b.description}` : ''}</li>`
                ).join('')}
              </ul>
            </body>
            </html>
          `;
          return new Blob([htmlData], { type: 'text/html' });
        
        default:
          throw new Error(`Unsupported export format: ${format}`);
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
      throw error;
    }
  };

  const value = {
    state,
    fetchBookmarks,
    createBookmark,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    restoreBookmark,
    exportBookmarks,
    fetchCollections,
    createCollection,
    updateCollection,
    deleteCollection,
    setSelectedBookmarks,
    toggleBookmarkSelection,
    setSearchFilters,
    isLoading: state.loading,
  };

  return (
    <BookmarkContext.Provider value={value}>
      {children}
    </BookmarkContext.Provider>
  );
};

export const useBookmarks = () => {
  const context = useContext(BookmarkContext);
  if (context === undefined) {
    throw new Error('useBookmarks must be used within a BookmarkProvider');
  }
  return context;
};