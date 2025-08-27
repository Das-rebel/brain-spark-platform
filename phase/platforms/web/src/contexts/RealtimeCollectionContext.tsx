/**
 * Real-time Collection Context for Brain Spark Platform
 * Comprehensive collection management with real-time synchronization
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { 
  useRealtimeCollections, 
  useOptimisticUpdates,
  usePresence,
} from '../hooks/useRealtime';
import { notificationService } from '../services/notifications';
import type {
  CollectionRealtimePayload,
  OptimisticUpdate,
  ConnectionState,
  UserPresence,
} from '../types/realtime';

// Enhanced collection interface with real-time features
export interface RealtimeCollection extends CollectionRealtimePayload {
  isOptimistic?: boolean;
  isSyncing?: boolean;
  lastSynced?: Date;
  isCollaborative?: boolean;
  collaborators?: CollectionCollaborator[];
  permissions?: CollectionPermissions;
}

// Collection collaborator interface
export interface CollectionCollaborator {
  userId: string;
  userName: string;
  email?: string;
  avatarUrl?: string;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt: Date;
  lastActive?: Date;
  isOnline: boolean;
}

// Collection permissions interface
export interface CollectionPermissions {
  canEdit: boolean;
  canDelete: boolean;
  canShare: boolean;
  canInvite: boolean;
  canManageCollaborators: boolean;
}

// Collection sharing settings
export interface CollectionSharingSettings {
  isPublic: boolean;
  allowComments: boolean;
  allowBookmarkAdditions: boolean;
  requireApproval: boolean;
  expiresAt?: Date;
  shareLink?: string;
  accessCode?: string;
}

// Collection operation types
export type CollectionOperation = 
  | 'create' 
  | 'update' 
  | 'delete' 
  | 'share' 
  | 'unshare' 
  | 'invite' 
  | 'join' 
  | 'leave';

// Collection context interface
interface RealtimeCollectionContextType {
  // State
  collections: RealtimeCollection[];
  isLoading: boolean;
  isConnected: boolean;
  connectionState: ConnectionState;
  error: Error | null;
  syncStatus: 'synced' | 'syncing' | 'pending' | 'error';
  
  // Collection operations
  createCollection: (collection: Omit<RealtimeCollection, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'bookmark_count'>) => Promise<RealtimeCollection>;
  updateCollection: (id: string, updates: Partial<RealtimeCollection>) => Promise<RealtimeCollection>;
  deleteCollection: (id: string) => Promise<void>;
  duplicateCollection: (id: string, newName?: string) => Promise<RealtimeCollection>;
  
  // Hierarchy management
  moveCollection: (collectionId: string, newParentId?: string) => Promise<RealtimeCollection>;
  getCollectionTree: () => CollectionTreeNode[];
  getCollectionPath: (collectionId: string) => RealtimeCollection[];
  
  // Collaboration features
  shareCollection: (collectionId: string, settings: CollectionSharingSettings) => Promise<string>;
  inviteCollaborator: (collectionId: string, email: string, role: CollectionCollaborator['role']) => Promise<void>;
  updateCollaboratorRole: (collectionId: string, userId: string, role: CollectionCollaborator['role']) => Promise<void>;
  removeCollaborator: (collectionId: string, userId: string) => Promise<void>;
  joinCollection: (shareLink: string, accessCode?: string) => Promise<RealtimeCollection>;
  leaveCollection: (collectionId: string) => Promise<void>;
  
  // Real-time features
  getCollectionCollaborators: (collectionId: string) => CollectionCollaborator[];
  subscribeToCollectionActivity: (collectionId: string, callback: (activity: CollectionActivity) => void) => () => void;
  getCollectionActivity: (collectionId: string) => CollectionActivity[];
  
  // Search and filtering
  searchCollections: (query: string) => RealtimeCollection[];
  filterCollections: (filters: CollectionFilter) => RealtimeCollection[];
  
  // Utilities
  getCollection: (id: string) => RealtimeCollection | undefined;
  getCollectionPermissions: (collectionId: string) => CollectionPermissions;
  refreshCollections: () => void;
  
  // Optimistic updates
  pendingOperations: OptimisticUpdate<RealtimeCollection>[];
  
  // Offline support
  isOffline: boolean;
  queuedOperations: number;
  syncPendingOperations: () => Promise<void>;
}

// Collection tree node for hierarchical display
export interface CollectionTreeNode {
  collection: RealtimeCollection;
  children: CollectionTreeNode[];
  depth: number;
  hasChildren: boolean;
}

// Collection activity interface
export interface CollectionActivity {
  id: string;
  type: CollectionOperation;
  collectionId: string;
  collectionName: string;
  userId: string;
  userName: string;
  timestamp: Date;
  details?: any;
}

// Collection filter interface
export interface CollectionFilter {
  isPublic?: boolean;
  hasCollaborators?: boolean;
  tags?: string[];
  dateRange?: {
    from: Date;
    to: Date;
  };
  search?: string;
  parentId?: string;
  excludeEmpty?: boolean;
}

const RealtimeCollectionContext = createContext<RealtimeCollectionContextType | undefined>(undefined);

export const RealtimeCollectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  
  // Real-time hooks
  const {
    data: realtimeCollections,
    isConnected,
    connectionState,
    error: realtimeError,
    subscribe,
  } = useRealtimeCollections({
    enabled: isAuthenticated,
    filter: user?.id ? `user_id=eq.${user.id}` : undefined,
  });

  const {
    pendingUpdates,
    performUpdate,
  } = useOptimisticUpdates<RealtimeCollection>('collections', {
    enabled: isAuthenticated,
    onConfirmed: (update) => {
      setCollections(prev => prev.map(collection => 
        collection.id === (update.data as RealtimeCollection).id
          ? { ...collection, isOptimistic: false, isSyncing: false, lastSynced: new Date() }
          : collection
      ));
    },
    onFailed: (update, error) => {
      console.error('Collection optimistic update failed:', error);
      setCollections(prev => prev.filter(collection => 
        collection.id !== (update.data as RealtimeCollection).id || !collection.isOptimistic
      ));
    },
  });

  // Presence for collaborative collections
  const {
    presenceState,
    onlineUsers,
    updatePresence,
  } = usePresence('collections', {
    enabled: isAuthenticated,
    initialPresence: user ? {
      user_id: user.id,
      username: user.email || 'Anonymous',
      avatar_url: user.user_metadata?.avatar_url,
      current_page: 'collections',
      status: 'online',
      last_activity: new Date().toISOString(),
    } : undefined,
  });

  // Local state
  const [collections, setCollections] = useState<RealtimeCollection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [collectionActivity, setCollectionActivity] = useState<Map<string, CollectionActivity[]>>(new Map());
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [queuedOperations, setQueuedOperations] = useState(0);

  // Refs for subscriptions and callbacks
  const activityCallbacksRef = useRef<Map<string, (activity: CollectionActivity) => void>>(new Map());

  // Sync status calculation
  const syncStatus = React.useMemo(() => {
    if (pendingUpdates.length > 0) return 'syncing';
    if (!isConnected) return 'error';
    if (queuedOperations > 0) return 'pending';
    return 'synced';
  }, [pendingUpdates.length, isConnected, queuedOperations]);

  // Merge real-time collections with local state
  useEffect(() => {
    if (realtimeCollections.length > 0) {
      setCollections(prev => {
        const optimisticCollections = prev.filter(c => c.isOptimistic);
        const serverCollections = realtimeCollections.map(collection => ({
          ...collection,
          isOptimistic: false,
          isSyncing: false,
          lastSynced: new Date(),
          // Add collaboration features
          isCollaborative: collection.is_public || false,
          permissions: calculatePermissions(collection, user?.id),
        }));
        
        return [...optimisticCollections, ...serverCollections];
      });
    }
  }, [realtimeCollections, user?.id]);

  // Handle online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      syncPendingOperations();
    };
    
    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Set up real-time subscription for collection updates
  useEffect(() => {
    if (!isAuthenticated || !user) {
      return;
    }

    const subscription = subscribe((payload, eventType) => {
      const collection = payload as RealtimeCollection;
      
      // Add to activity log
      const activity: CollectionActivity = {
        id: `activity_${Date.now()}`,
        type: eventType === 'INSERT' ? 'create' : eventType === 'UPDATE' ? 'update' : 'delete',
        collectionId: collection.id,
        collectionName: collection.name,
        userId: collection.user_id,
        userName: user.email || 'Unknown User',
        timestamp: new Date(),
        details: eventType === 'UPDATE' ? collection : undefined,
      };
      
      setCollectionActivity(prev => {
        const updated = new Map(prev);
        const activities = updated.get(collection.id) || [];
        updated.set(collection.id, [activity, ...activities.slice(0, 99)]);
        return updated;
      });

      // Notify activity subscribers
      const callbacks = Array.from(activityCallbacksRef.current.entries())
        .filter(([key]) => key.startsWith(collection.id))
        .map(([, callback]) => callback);
      
      callbacks.forEach(callback => {
        try {
          callback(activity);
        } catch (error) {
          console.error('Collection activity callback error:', error);
        }
      });

      // Show collaboration notifications
      if (collection.user_id !== user.id && eventType !== 'DELETE') {
        notificationService.sendLocalNotification({
          type: 'collection_invite',
          title: 'Collection Updated',
          message: `Collection "${collection.name}" was ${eventType === 'INSERT' ? 'shared with you' : 'updated'}`,
          priority: 'medium',
          data: { collectionId: collection.id },
          actions: [
            {
              id: 'view',
              label: 'View Collection',
              action: 'url',
              url: `/collections/${collection.id}`,
              style: 'primary',
            }
          ],
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isAuthenticated, user, subscribe]);

  // Collection operations with optimistic updates
  const createCollection = useCallback(async (
    collectionData: Omit<RealtimeCollection, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'bookmark_count'>
  ): Promise<RealtimeCollection> => {
    if (!user) throw new Error('User not authenticated');

    const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const optimisticCollection: RealtimeCollection = {
      id: tempId,
      user_id: user.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      bookmark_count: 0,
      isOptimistic: true,
      isSyncing: true,
      permissions: {
        canEdit: true,
        canDelete: true,
        canShare: true,
        canInvite: true,
        canManageCollaborators: true,
      },
      ...collectionData,
    };

    // Add optimistic update immediately
    setCollections(prev => [optimisticCollection, ...prev]);

    try {
      await performUpdate('insert', optimisticCollection);
      return optimisticCollection;
    } catch (error) {
      // Remove optimistic collection on failure
      setCollections(prev => prev.filter(c => c.id !== tempId));
      throw error;
    }
  }, [user, performUpdate]);

  const updateCollection = useCallback(async (
    id: string,
    updates: Partial<RealtimeCollection>
  ): Promise<RealtimeCollection> => {
    const existingCollection = collections.find(c => c.id === id);
    if (!existingCollection) {
      throw new Error('Collection not found');
    }

    const updatedCollection: RealtimeCollection = {
      ...existingCollection,
      ...updates,
      updated_at: new Date().toISOString(),
      isSyncing: true,
    };

    // Apply optimistic update
    setCollections(prev => prev.map(c => c.id === id ? updatedCollection : c));

    try {
      await performUpdate('update', updatedCollection, existingCollection);
      return updatedCollection;
    } catch (error) {
      // Revert optimistic update on failure
      setCollections(prev => prev.map(c => c.id === id ? existingCollection : c));
      throw error;
    }
  }, [collections, performUpdate]);

  const deleteCollection = useCallback(async (id: string): Promise<void> => {
    const existingCollection = collections.find(c => c.id === id);
    if (!existingCollection) {
      throw new Error('Collection not found');
    }

    // Remove optimistically
    setCollections(prev => prev.filter(c => c.id !== id));

    try {
      await performUpdate('delete', existingCollection);
    } catch (error) {
      // Restore collection on failure
      setCollections(prev => [existingCollection, ...prev]);
      throw error;
    }
  }, [collections, performUpdate]);

  const duplicateCollection = useCallback(async (
    id: string,
    newName?: string
  ): Promise<RealtimeCollection> => {
    const originalCollection = collections.find(c => c.id === id);
    if (!originalCollection) {
      throw new Error('Collection not found');
    }

    const duplicatedCollection = {
      ...originalCollection,
      name: newName || `${originalCollection.name} (Copy)`,
      is_public: false, // Duplicated collections are private by default
    };

    // Remove properties that shouldn't be duplicated
    const { id: _, user_id: __, created_at: ___, updated_at: ____, bookmark_count: _____, ...collectionData } = duplicatedCollection;

    return createCollection(collectionData);
  }, [collections, createCollection]);

  // Hierarchy management
  const moveCollection = useCallback(async (
    collectionId: string,
    newParentId?: string
  ): Promise<RealtimeCollection> => {
    return updateCollection(collectionId, { parent_id: newParentId });
  }, [updateCollection]);

  const getCollectionTree = useCallback((): CollectionTreeNode[] => {
    const buildTree = (parentId?: string, depth = 0): CollectionTreeNode[] => {
      return collections
        .filter(c => c.parent_id === parentId)
        .map(collection => ({
          collection,
          children: buildTree(collection.id, depth + 1),
          depth,
          hasChildren: collections.some(c => c.parent_id === collection.id),
        }));
    };

    return buildTree();
  }, [collections]);

  const getCollectionPath = useCallback((collectionId: string): RealtimeCollection[] => {
    const path: RealtimeCollection[] = [];
    let currentId: string | undefined = collectionId;

    while (currentId) {
      const collection = collections.find(c => c.id === currentId);
      if (!collection) break;
      
      path.unshift(collection);
      currentId = collection.parent_id;
    }

    return path;
  }, [collections]);

  // Collaboration features
  const shareCollection = useCallback(async (
    collectionId: string,
    settings: CollectionSharingSettings
  ): Promise<string> => {
    const collection = collections.find(c => c.id === collectionId);
    if (!collection) {
      throw new Error('Collection not found');
    }

    // Update collection sharing settings
    await updateCollection(collectionId, {
      is_public: settings.isPublic,
      metadata: {
        ...collection.metadata,
        sharing: settings,
      },
    });

    // Generate share link (in a real implementation)
    const shareLink = `${window.location.origin}/shared/collections/${collectionId}`;
    return shareLink;
  }, [collections, updateCollection]);

  const inviteCollaborator = useCallback(async (
    collectionId: string,
    email: string,
    role: CollectionCollaborator['role']
  ): Promise<void> => {
    // Send collaboration invitation notification
    await notificationService.sendLocalNotification({
      type: 'collaboration_request',
      title: 'Collection Collaboration Invite',
      message: `You've been invited to collaborate on a collection`,
      priority: 'medium',
      data: { collectionId, email, role },
      actions: [
        {
          id: 'accept',
          label: 'Accept',
          action: 'callback',
          callback: async () => {
            // Handle acceptance
          },
          style: 'primary',
        },
        {
          id: 'decline',
          label: 'Decline',
          action: 'dismiss',
          style: 'secondary',
        }
      ],
    });
  }, []);

  const updateCollaboratorRole = useCallback(async (
    collectionId: string,
    userId: string,
    role: CollectionCollaborator['role']
  ): Promise<void> => {
    const collection = collections.find(c => c.id === collectionId);
    if (!collection) {
      throw new Error('Collection not found');
    }

    // Update collaborator role in metadata
    const collaborators = collection.collaborators || [];
    const updatedCollaborators = collaborators.map(collab =>
      collab.userId === userId ? { ...collab, role } : collab
    );

    await updateCollection(collectionId, {
      collaborators: updatedCollaborators,
    });
  }, [collections, updateCollection]);

  const removeCollaborator = useCallback(async (
    collectionId: string,
    userId: string
  ): Promise<void> => {
    const collection = collections.find(c => c.id === collectionId);
    if (!collection) {
      throw new Error('Collection not found');
    }

    const collaborators = collection.collaborators || [];
    const updatedCollaborators = collaborators.filter(collab => collab.userId !== userId);

    await updateCollection(collectionId, {
      collaborators: updatedCollaborators,
    });
  }, [collections, updateCollection]);

  const joinCollection = useCallback(async (
    shareLink: string,
    accessCode?: string
  ): Promise<RealtimeCollection> => {
    // Extract collection ID from share link
    const collectionId = shareLink.split('/').pop();
    if (!collectionId) {
      throw new Error('Invalid share link');
    }

    // Add user as collaborator
    const collection = collections.find(c => c.id === collectionId);
    if (!collection) {
      throw new Error('Collection not found');
    }

    // This would typically make an API call to join the collection
    // For now, we'll just add to local state
    return collection;
  }, [collections]);

  const leaveCollection = useCallback(async (collectionId: string): Promise<void> => {
    if (!user) return;
    await removeCollaborator(collectionId, user.id);
  }, [user, removeCollaborator]);

  // Real-time collaboration features
  const getCollectionCollaborators = useCallback((collectionId: string): CollectionCollaborator[] => {
    const collection = collections.find(c => c.id === collectionId);
    if (!collection) return [];

    // Merge stored collaborators with online presence
    const collaborators = collection.collaborators || [];
    return collaborators.map(collab => ({
      ...collab,
      isOnline: onlineUsers.some(user => user.user_id === collab.userId),
    }));
  }, [collections, onlineUsers]);

  const subscribeToCollectionActivity = useCallback((
    collectionId: string,
    callback: (activity: CollectionActivity) => void
  ): () => void => {
    const subscriptionId = `${collectionId}_${Date.now()}`;
    activityCallbacksRef.current.set(subscriptionId, callback);

    return () => {
      activityCallbacksRef.current.delete(subscriptionId);
    };
  }, []);

  const getCollectionActivity = useCallback((collectionId: string): CollectionActivity[] => {
    return collectionActivity.get(collectionId) || [];
  }, [collectionActivity]);

  // Search and filtering
  const searchCollections = useCallback((query: string): RealtimeCollection[] => {
    if (!query.trim()) return collections;
    
    const searchTerm = query.toLowerCase();
    return collections.filter(collection =>
      collection.name.toLowerCase().includes(searchTerm) ||
      collection.description?.toLowerCase().includes(searchTerm)
    );
  }, [collections]);

  const filterCollections = useCallback((filters: CollectionFilter): RealtimeCollection[] => {
    return collections.filter(collection => {
      if (filters.isPublic !== undefined && collection.is_public !== filters.isPublic) {
        return false;
      }

      if (filters.hasCollaborators !== undefined) {
        const hasCollaborators = (collection.collaborators?.length || 0) > 0;
        if (hasCollaborators !== filters.hasCollaborators) {
          return false;
        }
      }

      if (filters.parentId !== undefined && collection.parent_id !== filters.parentId) {
        return false;
      }

      if (filters.excludeEmpty && collection.bookmark_count === 0) {
        return false;
      }

      if (filters.dateRange) {
        const collectionDate = new Date(collection.created_at);
        if (collectionDate < filters.dateRange.from || collectionDate > filters.dateRange.to) {
          return false;
        }
      }

      if (filters.search) {
        const searchResults = searchCollections(filters.search);
        if (!searchResults.find(c => c.id === collection.id)) {
          return false;
        }
      }

      return true;
    });
  }, [collections, searchCollections]);

  // Utility functions
  const getCollection = useCallback((id: string): RealtimeCollection | undefined => {
    return collections.find(c => c.id === id);
  }, [collections]);

  const getCollectionPermissions = useCallback((collectionId: string): CollectionPermissions => {
    const collection = collections.find(c => c.id === collectionId);
    if (!collection) {
      return {
        canEdit: false,
        canDelete: false,
        canShare: false,
        canInvite: false,
        canManageCollaborators: false,
      };
    }

    return collection.permissions || calculatePermissions(collection, user?.id);
  }, [collections, user?.id]);

  const refreshCollections = useCallback(() => {
    setError(null);
  }, []);

  const syncPendingOperations = useCallback(async (): Promise<void> => {
    if (isOffline || queuedOperations === 0) {
      return;
    }

    try {
      setQueuedOperations(0);
    } catch (error) {
      console.error('Failed to sync pending collection operations:', error);
    }
  }, [isOffline, queuedOperations]);

  // Context value
  const value: RealtimeCollectionContextType = {
    // State
    collections,
    isLoading,
    isConnected,
    connectionState,
    error: error || realtimeError,
    syncStatus,
    
    // Operations
    createCollection,
    updateCollection,
    deleteCollection,
    duplicateCollection,
    
    // Hierarchy
    moveCollection,
    getCollectionTree,
    getCollectionPath,
    
    // Collaboration
    shareCollection,
    inviteCollaborator,
    updateCollaboratorRole,
    removeCollaborator,
    joinCollection,
    leaveCollection,
    
    // Real-time features
    getCollectionCollaborators,
    subscribeToCollectionActivity,
    getCollectionActivity,
    
    // Search and filtering
    searchCollections,
    filterCollections,
    
    // Utilities
    getCollection,
    getCollectionPermissions,
    refreshCollections,
    
    // Optimistic updates
    pendingOperations: pendingUpdates,
    
    // Offline support
    isOffline,
    queuedOperations,
    syncPendingOperations,
  };

  return (
    <RealtimeCollectionContext.Provider value={value}>
      {children}
    </RealtimeCollectionContext.Provider>
  );
};

export const useRealtimeCollections = () => {
  const context = useContext(RealtimeCollectionContext);
  if (context === undefined) {
    throw new Error('useRealtimeCollections must be used within a RealtimeCollectionProvider');
  }
  return context;
};

// Helper function to calculate permissions
function calculatePermissions(
  collection: RealtimeCollection,
  userId?: string
): CollectionPermissions {
  const isOwner = collection.user_id === userId;
  const collaborator = collection.collaborators?.find(c => c.userId === userId);
  const role = collaborator?.role;

  if (isOwner) {
    return {
      canEdit: true,
      canDelete: true,
      canShare: true,
      canInvite: true,
      canManageCollaborators: true,
    };
  }

  if (role === 'editor') {
    return {
      canEdit: true,
      canDelete: false,
      canShare: true,
      canInvite: false,
      canManageCollaborators: false,
    };
  }

  if (role === 'viewer') {
    return {
      canEdit: false,
      canDelete: false,
      canShare: false,
      canInvite: false,
      canManageCollaborators: false,
    };
  }

  // No access
  return {
    canEdit: false,
    canDelete: false,
    canShare: false,
    canInvite: false,
    canManageCollaborators: false,
  };
}

// Export types
export type {
  RealtimeCollectionContextType,
  CollectionCollaborator,
  CollectionPermissions,
  CollectionSharingSettings,
  CollectionTreeNode,
  CollectionActivity,
  CollectionFilter,
  CollectionOperation,
};