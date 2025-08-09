import React, { createContext, useContext, useEffect, useReducer, useMemo } from 'react';
import type { 
  Collection, 
  CollectionTemplate,
  SmartCollectionRule,
  CollectionAnalytics,
  DragDropResult,
  CollectionSortOrder,
  Bookmark
} from '../types';
import { useAuth } from './AuthContext';
import { DatabaseService } from '../services/database';
import type { CollectionRow } from '../types/database';
import { 
  getCollectionErrorInfo, 
  createCollectionError, 
  CollectionErrorCodes 
} from '../utils/errors/collectionErrors';

interface CollectionState {
  collections: Collection[];
  templates: CollectionTemplate[];
  analytics: { [collectionId: string]: CollectionAnalytics };
  selectedCollections: string[];
  expandedFolders: string[];
  activeCollectionId: string | null;
  sortOrder: CollectionSortOrder;
  loading: {
    collections: boolean;
    templates: boolean;
    analytics: boolean;
    create: boolean;
    update: boolean;
    delete: boolean;
    dragDrop: boolean;
    smartRules: boolean;
  };
  error: {
    collections: string | null;
    templates: string | null;
    analytics: string | null;
    create: string | null;
    update: string | null;
    delete: string | null;
    dragDrop: string | null;
    smartRules: string | null;
    general: string | null;
  };
  dragState: {
    isDragging: boolean;
    draggedItem: string | null;
    draggedType: 'collection' | 'bookmark' | null;
  };
  retryQueue: {
    operation: string;
    payload: unknown;
    attempts: number;
    maxAttempts: number;
  }[];
}

type CollectionAction =
  | { type: 'SET_COLLECTIONS'; payload: Collection[] }
  | { type: 'ADD_COLLECTION'; payload: Collection }
  | { type: 'UPDATE_COLLECTION'; payload: Collection }
  | { type: 'DELETE_COLLECTION'; payload: string }
  | { type: 'SET_TEMPLATES'; payload: CollectionTemplate[] }
  | { type: 'SET_ANALYTICS'; payload: { [collectionId: string]: CollectionAnalytics } }
  | { type: 'SET_SELECTED_COLLECTIONS'; payload: string[] }
  | { type: 'TOGGLE_COLLECTION_SELECTION'; payload: string }
  | { type: 'SET_EXPANDED_FOLDERS'; payload: string[] }
  | { type: 'TOGGLE_FOLDER_EXPANSION'; payload: string }
  | { type: 'SET_ACTIVE_COLLECTION'; payload: string | null }
  | { type: 'SET_SORT_ORDER'; payload: CollectionSortOrder }
  | { type: 'SET_LOADING'; payload: { operation: keyof CollectionState['loading']; loading: boolean } }
  | { type: 'SET_ERROR'; payload: { operation: keyof CollectionState['error']; error: string | null } }
  | { type: 'CLEAR_ERRORS'; payload?: void }
  | { type: 'SET_DRAG_STATE'; payload: Partial<CollectionState['dragState']> }
  | { type: 'MOVE_COLLECTION'; payload: { collectionId: string; newParentId: string | null; newIndex: number } }
  | { type: 'ADD_BOOKMARK_TO_COLLECTION'; payload: { collectionId: string; bookmarkId: string } }
  | { type: 'REMOVE_BOOKMARK_FROM_COLLECTION'; payload: { collectionId: string; bookmarkId: string } }
  | { type: 'ADD_TO_RETRY_QUEUE'; payload: { operation: string; payload: unknown; maxAttempts?: number } }
  | { type: 'REMOVE_FROM_RETRY_QUEUE'; payload: { operation: string } }
  | { type: 'UPDATE_RETRY_ATTEMPTS'; payload: { operation: string; attempts: number } };

const initialState: CollectionState = {
  collections: [],
  templates: [],
  analytics: {},
  selectedCollections: [],
  expandedFolders: [],
  activeCollectionId: null,
  sortOrder: 'manual',
  loading: {
    collections: false,
    templates: false,
    analytics: false,
    create: false,
    update: false,
    delete: false,
    dragDrop: false,
    smartRules: false,
  },
  error: {
    collections: null,
    templates: null,
    analytics: null,
    create: null,
    update: null,
    delete: null,
    dragDrop: null,
    smartRules: null,
    general: null,
  },
  dragState: {
    isDragging: false,
    draggedItem: null,
    draggedType: null,
  },
  retryQueue: [],
};

const collectionReducer = (state: CollectionState, action: CollectionAction): CollectionState => {
  switch (action.type) {
    case 'SET_COLLECTIONS':
      return { ...state, collections: action.payload };
    
    case 'ADD_COLLECTION':
      return { 
        ...state, 
        collections: [action.payload, ...state.collections]
      };
    
    case 'UPDATE_COLLECTION':
      return {
        ...state,
        collections: state.collections.map(c => 
          c.id === action.payload.id ? action.payload : c
        )
      };
    
    case 'DELETE_COLLECTION': {
      // Also remove as parent from child collections
      const updatedCollections = state.collections
        .filter(c => c.id !== action.payload)
        .map(c => 
          c.parent_id === action.payload 
            ? { ...c, parent_id: null }
            : c
        );
      
      return {
        ...state,
        collections: updatedCollections,
        selectedCollections: state.selectedCollections.filter(id => id !== action.payload),
        expandedFolders: state.expandedFolders.filter(id => id !== action.payload),
        activeCollectionId: state.activeCollectionId === action.payload ? null : state.activeCollectionId
      };
    }
    
    case 'SET_TEMPLATES':
      return { ...state, templates: action.payload };
    
    case 'SET_ANALYTICS':
      return { ...state, analytics: action.payload };
    
    case 'SET_SELECTED_COLLECTIONS':
      return { ...state, selectedCollections: action.payload };
    
    case 'TOGGLE_COLLECTION_SELECTION': {
      const isSelected = state.selectedCollections.includes(action.payload);
      return {
        ...state,
        selectedCollections: isSelected
          ? state.selectedCollections.filter(id => id !== action.payload)
          : [...state.selectedCollections, action.payload]
      };
    }
    
    case 'SET_EXPANDED_FOLDERS':
      return { ...state, expandedFolders: action.payload };
    
    case 'TOGGLE_FOLDER_EXPANSION': {
      const isExpanded = state.expandedFolders.includes(action.payload);
      return {
        ...state,
        expandedFolders: isExpanded
          ? state.expandedFolders.filter(id => id !== action.payload)
          : [...state.expandedFolders, action.payload]
      };
    }
    
    case 'SET_ACTIVE_COLLECTION':
      return { ...state, activeCollectionId: action.payload };
    
    case 'SET_SORT_ORDER':
      return { ...state, sortOrder: action.payload };
    
    case 'SET_LOADING':
      return { 
        ...state, 
        loading: { 
          ...state.loading, 
          [action.payload.operation]: action.payload.loading 
        } 
      };
    
    case 'SET_ERROR':
      return { 
        ...state, 
        error: { 
          ...state.error, 
          [action.payload.operation]: action.payload.error 
        } 
      };
    
    case 'CLEAR_ERRORS':
      return {
        ...state,
        error: {
          collections: null,
          templates: null,
          analytics: null,
          create: null,
          update: null,
          delete: null,
          dragDrop: null,
          smartRules: null,
          general: null,
        },
      };
    
    case 'SET_DRAG_STATE':
      return { 
        ...state, 
        dragState: { ...state.dragState, ...action.payload }
      };
    
    case 'MOVE_COLLECTION': {
      const { collectionId, newParentId, newIndex } = action.payload;
      return {
        ...state,
        collections: state.collections.map(c => 
          c.id === collectionId 
            ? { ...c, parent_id: newParentId, sort_order: newIndex }
            : c
        )
      };
    }
    
    case 'ADD_BOOKMARK_TO_COLLECTION': {
      const { collectionId, bookmarkId } = action.payload;
      return {
        ...state,
        collections: state.collections.map(c => 
          c.id === collectionId 
            ? { 
                ...c, 
                bookmark_ids: [...c.bookmark_ids.filter(id => id !== bookmarkId), bookmarkId]
              }
            : c
        )
      };
    }
    
    case 'REMOVE_BOOKMARK_FROM_COLLECTION': {
      const { collectionId, bookmarkId } = action.payload;
      return {
        ...state,
        collections: state.collections.map(c => 
          c.id === collectionId 
            ? { 
                ...c, 
                bookmark_ids: c.bookmark_ids.filter(id => id !== bookmarkId)
              }
            : c
        )
      };
    }
    
    case 'ADD_TO_RETRY_QUEUE': {
      const { operation, payload, maxAttempts = 3 } = action.payload;
      return {
        ...state,
        retryQueue: [
          ...state.retryQueue.filter(item => item.operation !== operation),
          {
            operation,
            payload,
            attempts: 0,
            maxAttempts,
          },
        ],
      };
    }
    
    case 'REMOVE_FROM_RETRY_QUEUE': {
      return {
        ...state,
        retryQueue: state.retryQueue.filter(item => item.operation !== action.payload.operation),
      };
    }
    
    case 'UPDATE_RETRY_ATTEMPTS': {
      const { operation, attempts } = action.payload;
      return {
        ...state,
        retryQueue: state.retryQueue.map(item =>
          item.operation === operation
            ? { ...item, attempts }
            : item
        ),
      };
    }
    
    default:
      return state;
  }
};

interface CollectionContextType {
  state: CollectionState;
  
  // Collection CRUD operations
  fetchCollections: () => Promise<void>;
  createCollection: (collection: Omit<Collection, 'id' | 'created_at' | 'updated_at'>) => Promise<Collection | null>;
  updateCollection: (id: string, updates: Partial<Collection>) => Promise<void>;
  deleteCollection: (id: string) => Promise<void>;
  duplicateCollection: (id: string, name?: string) => Promise<Collection | null>;
  
  // Smart collection operations
  applySmartRules: (collectionId: string, bookmarks?: Bookmark[]) => Promise<void>;
  testSmartRule: (rule: SmartCollectionRule, bookmarks: Bookmark[]) => Bookmark[];
  
  // Hierarchical operations
  moveCollection: (collectionId: string, newParentId: string | null, newIndex: number) => Promise<void>;
  getCollectionHierarchy: () => Collection[];
  getCollectionChildren: (parentId: string | null) => Collection[];
  getCollectionPath: (collectionId: string) => Collection[];
  
  // Bookmark-collection operations
  addBookmarkToCollection: (collectionId: string, bookmarkId: string) => Promise<void>;
  removeBookmarkFromCollection: (collectionId: string, bookmarkId: string) => Promise<void>;
  moveBookmarkBetweenCollections: (bookmarkId: string, fromCollectionId: string, toCollectionId: string) => Promise<void>;
  
  // Template operations
  fetchTemplates: () => Promise<void>;
  createCollectionFromTemplate: (templateId: string, customizations?: Partial<Collection>) => Promise<Collection | null>;
  
  // Analytics operations
  fetchCollectionAnalytics: (collectionId: string) => Promise<void>;
  
  // UI state management
  setSelectedCollections: (ids: string[]) => void;
  toggleCollectionSelection: (id: string) => void;
  setExpandedFolders: (ids: string[]) => void;
  toggleFolderExpansion: (id: string) => void;
  setActiveCollection: (id: string | null) => void;
  setSortOrder: (order: CollectionSortOrder) => void;
  
  // Drag and drop operations
  handleDragStart: (itemId: string, itemType: 'collection' | 'bookmark') => void;
  handleDragEnd: (result: DragDropResult) => Promise<void>;
  setDragState: (dragState: Partial<CollectionState['dragState']>) => void;
}

const CollectionContext = createContext<CollectionContextType | undefined>(undefined);

export const CollectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(collectionReducer, initialState);
  const { user, isAuthenticated } = useAuth();

  // Auto-expand folders on mount
  useEffect(() => {
    if (state.collections.length > 0 && state.expandedFolders.length === 0) {
      // Auto-expand root level folders
      const rootFolders = state.collections
        .filter(c => !c.parent_id && state.collections.some(child => child.parent_id === c.id))
        .map(c => c.id);
      
      if (rootFolders.length > 0) {
        dispatch({ type: 'SET_EXPANDED_FOLDERS', payload: rootFolders });
      }
    }
  }, [state.collections, state.expandedFolders.length]);

  // Fetch collections when user authenticates
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchCollections();
      fetchTemplates();

      // Set up real-time subscriptions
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
        collectionSubscription.unsubscribe();
      };
    }
  }, [isAuthenticated, user]);

  // Helper function to convert database row to app type
  const mapCollectionRowToCollection = (row: CollectionRow): Collection => ({
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    description: row.description,
    is_public: row.is_public,
    bookmark_ids: row.bookmark_ids,
    parent_id: row.parent_id,
    is_smart: row.is_smart || false,
    smart_rules: row.smart_rules || [],
    icon: row.icon,
    color: row.color,
    sort_order: row.sort_order || 0,
    sharing_permissions: row.sharing_permissions || {
      is_public: row.is_public,
      allow_public_discovery: false,
      shared_with_users: [],
      allow_comments: false,
      allow_suggestions: false,
    },
    template_id: row.template_id,
    metadata: row.metadata || {
      bookmark_count: row.bookmark_ids.length,
      folder_count: 0,
      tags: [],
      is_archived: false,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  });

  // Collection hierarchy helpers
  const getCollectionHierarchy = useMemo(() => {
    return (): Collection[] => {
      const sortedCollections = [...state.collections].sort((a, b) => {
        switch (state.sortOrder) {
          case 'alphabetical':
            return a.name.localeCompare(b.name);
          case 'newest':
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          case 'oldest':
            return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          case 'bookmark_count':
            return b.bookmark_ids.length - a.bookmark_ids.length;
          case 'manual':
          default:
            return a.sort_order - b.sort_order;
        }
      });

      return sortedCollections;
    };
  }, [state.collections, state.sortOrder]);

  const getCollectionChildren = useMemo(() => {
    return (parentId: string | null): Collection[] => {
      return state.collections
        .filter(c => c.parent_id === parentId)
        .sort((a, b) => a.sort_order - b.sort_order);
    };
  }, [state.collections]);

  const getCollectionPath = useMemo(() => {
    return (collectionId: string): Collection[] => {
      const path: Collection[] = [];
      let currentCollection = state.collections.find(c => c.id === collectionId);
      
      while (currentCollection) {
        path.unshift(currentCollection);
        currentCollection = currentCollection.parent_id 
          ? state.collections.find(c => c.id === currentCollection!.parent_id)
          : undefined;
      }
      
      return path;
    };
  }, [state.collections]);

  // API operations
  const fetchCollections = async () => {
    if (!user) return;
    
    dispatch({ type: 'SET_LOADING', payload: { operation: 'collections', loading: true } });
    dispatch({ type: 'SET_ERROR', payload: { operation: 'collections', error: null } });
    
    try {
      const collectionRows = await DatabaseService.getCollections(user.id);
      const collections = collectionRows.map(mapCollectionRowToCollection);
      dispatch({ type: 'SET_COLLECTIONS', payload: collections });
    } catch (error) {
      const errorInfo = getCollectionErrorInfo(error);
      dispatch({ type: 'SET_ERROR', payload: { operation: 'collections', error: errorInfo.userMessage } });
      
      // Add to retry queue if retryable
      if (errorInfo.retryable) {
        dispatch({ 
          type: 'ADD_TO_RETRY_QUEUE', 
          payload: { operation: 'fetchCollections', payload: null } 
        });
      }
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { operation: 'collections', loading: false } });
    }
  };

  const createCollection = async (collectionData: Omit<Collection, 'id' | 'created_at' | 'updated_at'>): Promise<Collection | null> => {
    if (!user) return null;

    dispatch({ type: 'SET_LOADING', payload: { operation: 'create', loading: true } });
    dispatch({ type: 'SET_ERROR', payload: { operation: 'create', error: null } });
    
    try {
      // Set default values for enhanced collection properties
      const enhancedCollectionData = {
        ...collectionData,
        user_id: user.id,
        is_smart: collectionData.is_smart || false,
        smart_rules: collectionData.smart_rules || [],
        sort_order: collectionData.sort_order || Date.now(),
        sharing_permissions: collectionData.sharing_permissions || {
          is_public: collectionData.is_public,
          allow_public_discovery: false,
          shared_with_users: [],
          allow_comments: false,
          allow_suggestions: false,
        },
        metadata: collectionData.metadata || {
          bookmark_count: 0,
          folder_count: 0,
          tags: [],
          is_archived: false,
        },
      };

      const newCollectionRow = await DatabaseService.createCollection(enhancedCollectionData);

      if (newCollectionRow) {
        const newCollection = mapCollectionRowToCollection(newCollectionRow);
        dispatch({ type: 'ADD_COLLECTION', payload: newCollection });
        return newCollection;
      }
      return null;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
      return null;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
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

  const duplicateCollection = async (id: string, name?: string): Promise<Collection | null> => {
    const originalCollection = state.collections.find(c => c.id === id);
    if (!originalCollection) return null;

    const duplicatedData: Omit<Collection, 'id' | 'created_at' | 'updated_at'> = {
      ...originalCollection,
      name: name || `${originalCollection.name} (Copy)`,
      bookmark_ids: [...originalCollection.bookmark_ids], // Create new array
      smart_rules: originalCollection.smart_rules ? [...originalCollection.smart_rules] : [],
      sort_order: Date.now(),
    };

    return await createCollection(duplicatedData);
  };

  // Smart collection operations
  const testSmartRule = (rule: SmartCollectionRule, bookmarks: Bookmark[]): Bookmark[] => {
    return bookmarks.filter(bookmark => {
      let testValue: string;
      
      switch (rule.type) {
        case 'url_pattern':
        case 'domain':
          testValue = rule.type === 'domain' 
            ? new URL(bookmark.url).hostname
            : bookmark.url;
          break;
        case 'title_keyword':
          testValue = bookmark.title;
          break;
        case 'tag':
          return bookmark.tags.some(tag => {
            const tagValue = rule.case_sensitive ? tag : tag.toLowerCase();
            const ruleValue = rule.case_sensitive ? rule.value : rule.value.toLowerCase();
            
            switch (rule.condition) {
              case 'contains': return tagValue.includes(ruleValue);
              case 'equals': return tagValue === ruleValue;
              case 'starts_with': return tagValue.startsWith(ruleValue);
              case 'ends_with': return tagValue.endsWith(ruleValue);
              case 'matches_regex': 
                try {
                  return new RegExp(ruleValue).test(tagValue);
                } catch {
                  return false;
                }
              default: return false;
            }
          });
        case 'content_analysis':
          testValue = bookmark.content || bookmark.description || '';
          break;
        default:
          return false;
      }

      if (!rule.case_sensitive) {
        testValue = testValue.toLowerCase();
      }

      const ruleValue = rule.case_sensitive ? rule.value : rule.value.toLowerCase();

      switch (rule.condition) {
        case 'contains': return testValue.includes(ruleValue);
        case 'equals': return testValue === ruleValue;
        case 'starts_with': return testValue.startsWith(ruleValue);
        case 'ends_with': return testValue.endsWith(ruleValue);
        case 'matches_regex':
          try {
            return new RegExp(ruleValue).test(testValue);
          } catch {
            return false;
          }
        default: return false;
      }
    });
  };

  const applySmartRules = async (collectionId: string, bookmarks?: Bookmark[]) => {
    const collection = state.collections.find(c => c.id === collectionId);
    if (!collection || !collection.is_smart || !collection.smart_rules) return;

    // Use provided bookmarks or fetch all bookmarks (would need access to BookmarkContext)
    // For now, we'll assume bookmarks are provided
    if (!bookmarks) return;

    const enabledRules = collection.smart_rules
      .filter(rule => rule.enabled)
      .sort((a, b) => b.priority - a.priority);

    let matchingBookmarkIds: string[] = [];

    for (const rule of enabledRules) {
      const matchingBookmarks = testSmartRule(rule, bookmarks);
      const newIds = matchingBookmarks.map(b => b.id);
      matchingBookmarkIds = [...new Set([...matchingBookmarkIds, ...newIds])];
    }

    // Update collection with new bookmark IDs
    await updateCollection(collectionId, {
      bookmark_ids: matchingBookmarkIds,
      metadata: {
        ...collection.metadata,
        bookmark_count: matchingBookmarkIds.length,
      },
    });
  };

  // Template operations
  const fetchTemplates = async () => {
    try {
      // In a real implementation, this would fetch from a templates API/database
      const mockTemplates: CollectionTemplate[] = [
        {
          id: 'template-work',
          name: 'Work Resources',
          description: 'Organize work-related bookmarks and tools',
          category: 'work',
          icon: '💼',
          color: '#2D3748',
          default_rules: [
            {
              type: 'domain',
              condition: 'contains',
              value: 'slack.com',
              case_sensitive: false,
              enabled: true,
              priority: 1,
            },
          ],
          suggested_structure: [
            { name: 'Documentation', icon: '📚' },
            { name: 'Tools', icon: '🔧' },
            { name: 'Team Resources', icon: '👥' },
          ],
          is_public: true,
          usage_count: 245,
          created_by: 'system',
          created_at: new Date().toISOString(),
        },
      ];
      
      dispatch({ type: 'SET_TEMPLATES', payload: mockTemplates });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  const createCollectionFromTemplate = async (templateId: string, customizations?: Partial<Collection>): Promise<Collection | null> => {
    const template = state.templates.find(t => t.id === templateId);
    if (!template) return null;

    const collectionData: Omit<Collection, 'id' | 'created_at' | 'updated_at'> = {
      user_id: user!.id,
      name: customizations?.name || template.name,
      description: customizations?.description || template.description,
      is_public: customizations?.is_public ?? false,
      bookmark_ids: customizations?.bookmark_ids || [],
      parent_id: customizations?.parent_id || null,
      is_smart: true,
      smart_rules: template.default_rules.map((rule, index) => ({
        ...rule,
        id: `rule-${Date.now()}-${index}`,
      })),
      icon: customizations?.icon || template.icon,
      color: customizations?.color || template.color,
      sort_order: customizations?.sort_order || Date.now(),
      sharing_permissions: customizations?.sharing_permissions || {
        is_public: false,
        allow_public_discovery: false,
        shared_with_users: [],
        allow_comments: false,
        allow_suggestions: false,
      },
      template_id: templateId,
      metadata: customizations?.metadata || {
        bookmark_count: 0,
        folder_count: template.suggested_structure.length,
        tags: [],
        is_archived: false,
      },
    };

    const newCollection = await createCollection(collectionData);

    // Create suggested folder structure
    if (newCollection && template.suggested_structure.length > 0) {
      for (let i = 0; i < template.suggested_structure.length; i++) {
        const folder = template.suggested_structure[i];
        await createCollection({
          user_id: user!.id,
          name: folder.name,
          description: folder.description,
          is_public: false,
          bookmark_ids: [],
          parent_id: newCollection.id,
          is_smart: folder.suggested_rules ? true : false,
          smart_rules: folder.suggested_rules?.map((rule, ruleIndex) => ({
            ...rule,
            id: `rule-${Date.now()}-${i}-${ruleIndex}`,
          })) || [],
          icon: folder.icon,
          color: newCollection.color,
          sort_order: i,
          sharing_permissions: {
            is_public: false,
            allow_public_discovery: false,
            shared_with_users: [],
            allow_comments: false,
            allow_suggestions: false,
          },
          template_id: templateId,
          metadata: {
            bookmark_count: 0,
            folder_count: 0,
            tags: [],
            is_archived: false,
          },
        });
      }
    }

    return newCollection;
  };

  // Analytics operations
  const fetchCollectionAnalytics = async (collectionId: string) => {
    try {
      // Mock analytics data - in real implementation, fetch from analytics service
      const mockAnalytics: CollectionAnalytics = {
        collection_id: collectionId,
        bookmark_count: state.collections.find(c => c.id === collectionId)?.bookmark_ids.length || 0,
        growth_rate: Math.random() * 10,
        most_active_tags: ['design', 'development', 'inspiration'],
        domain_distribution: {
          'github.com': 15,
          'medium.com': 8,
          'dev.to': 5,
        },
        created_bookmarks_timeline: {
          '2024-01': 5,
          '2024-02': 8,
          '2024-03': 12,
        },
        sharing_stats: {
          total_views: 42,
          unique_viewers: 15,
          shared_count: 3,
        },
        last_updated: new Date().toISOString(),
      };

      dispatch({ 
        type: 'SET_ANALYTICS', 
        payload: { 
          ...state.analytics, 
          [collectionId]: mockAnalytics 
        } 
      });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  // Collection-bookmark operations
  const addBookmarkToCollection = async (collectionId: string, bookmarkId: string) => {
    dispatch({ type: 'ADD_BOOKMARK_TO_COLLECTION', payload: { collectionId, bookmarkId } });
    
    try {
      const collection = state.collections.find(c => c.id === collectionId);
      if (collection) {
        await updateCollection(collectionId, {
          bookmark_ids: [...collection.bookmark_ids.filter(id => id !== bookmarkId), bookmarkId],
          metadata: {
            ...collection.metadata,
            bookmark_count: collection.bookmark_ids.length + 1,
          },
        });
      }
    } catch (error) {
      // Revert on error
      dispatch({ type: 'REMOVE_BOOKMARK_FROM_COLLECTION', payload: { collectionId, bookmarkId } });
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  const removeBookmarkFromCollection = async (collectionId: string, bookmarkId: string) => {
    dispatch({ type: 'REMOVE_BOOKMARK_FROM_COLLECTION', payload: { collectionId, bookmarkId } });
    
    try {
      const collection = state.collections.find(c => c.id === collectionId);
      if (collection) {
        await updateCollection(collectionId, {
          bookmark_ids: collection.bookmark_ids.filter(id => id !== bookmarkId),
          metadata: {
            ...collection.metadata,
            bookmark_count: Math.max(0, collection.bookmark_ids.length - 1),
          },
        });
      }
    } catch (error) {
      // Revert on error
      dispatch({ type: 'ADD_BOOKMARK_TO_COLLECTION', payload: { collectionId, bookmarkId } });
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  const moveBookmarkBetweenCollections = async (bookmarkId: string, fromCollectionId: string, toCollectionId: string) => {
    try {
      await removeBookmarkFromCollection(fromCollectionId, bookmarkId);
      await addBookmarkToCollection(toCollectionId, bookmarkId);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  // Hierarchical operations
  const moveCollection = async (collectionId: string, newParentId: string | null, newIndex: number) => {
    dispatch({ type: 'MOVE_COLLECTION', payload: { collectionId, newParentId, newIndex } });
    
    try {
      await updateCollection(collectionId, {
        parent_id: newParentId,
        sort_order: newIndex,
      });
    } catch (error) {
      // Would need to revert the optimistic update here
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  // Drag and drop operations
  const handleDragStart = (itemId: string, itemType: 'collection' | 'bookmark') => {
    dispatch({ 
      type: 'SET_DRAG_STATE', 
      payload: { 
        isDragging: true, 
        draggedItem: itemId, 
        draggedType: itemType 
      } 
    });
  };

  const handleDragEnd = async (result: DragDropResult) => {
    dispatch({ 
      type: 'SET_DRAG_STATE', 
      payload: { 
        isDragging: false, 
        draggedItem: null, 
        draggedType: null 
      } 
    });

    if (!result.destination) return;

    const { draggableId, type, source, destination } = result;

    try {
      if (type === 'collection') {
        // Moving a collection to a new parent or position
        const newParentId = destination.droppableId === 'root' ? null : destination.droppableId;
        await moveCollection(draggableId, newParentId, destination.index);
      } else if (type === 'bookmark') {
        // Moving a bookmark between collections
        const fromCollectionId = source.droppableId;
        const toCollectionId = destination.droppableId;
        
        if (fromCollectionId !== toCollectionId) {
          await moveBookmarkBetweenCollections(draggableId, fromCollectionId, toCollectionId);
        }
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    }
  };

  // UI state management functions
  const setSelectedCollections = (ids: string[]) => {
    dispatch({ type: 'SET_SELECTED_COLLECTIONS', payload: ids });
  };

  const toggleCollectionSelection = (id: string) => {
    dispatch({ type: 'TOGGLE_COLLECTION_SELECTION', payload: id });
  };

  const setExpandedFolders = (ids: string[]) => {
    dispatch({ type: 'SET_EXPANDED_FOLDERS', payload: ids });
  };

  const toggleFolderExpansion = (id: string) => {
    dispatch({ type: 'TOGGLE_FOLDER_EXPANSION', payload: id });
  };

  const setActiveCollection = (id: string | null) => {
    dispatch({ type: 'SET_ACTIVE_COLLECTION', payload: id });
  };

  const setSortOrder = (order: CollectionSortOrder) => {
    dispatch({ type: 'SET_SORT_ORDER', payload: order });
  };

  const setDragState = (dragState: Partial<CollectionState['dragState']>) => {
    dispatch({ type: 'SET_DRAG_STATE', payload: dragState });
  };

  const value: CollectionContextType = {
    state,
    fetchCollections,
    createCollection,
    updateCollection,
    deleteCollection,
    duplicateCollection,
    applySmartRules,
    testSmartRule,
    moveCollection,
    getCollectionHierarchy,
    getCollectionChildren,
    getCollectionPath,
    addBookmarkToCollection,
    removeBookmarkFromCollection,
    moveBookmarkBetweenCollections,
    fetchTemplates,
    createCollectionFromTemplate,
    fetchCollectionAnalytics,
    setSelectedCollections,
    toggleCollectionSelection,
    setExpandedFolders,
    toggleFolderExpansion,
    setActiveCollection,
    setSortOrder,
    handleDragStart,
    handleDragEnd,
    setDragState,
  };

  return (
    <CollectionContext.Provider value={value}>
      {children}
    </CollectionContext.Provider>
  );
};

export const useCollections = () => {
  const context = useContext(CollectionContext);
  if (context === undefined) {
    throw new Error('useCollections must be used within a CollectionProvider');
  }
  return context;
};