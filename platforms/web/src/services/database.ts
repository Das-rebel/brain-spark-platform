import { supabase, isDemoMode } from '../lib/supabase';
import type { 
  BookmarkRow, 
  BookmarkInsert, 
  BookmarkUpdate,
  CollectionRow,
  CollectionInsert,
  CollectionUpdate,
  ProfileRow,
  ProfileInsert,
  ProfileUpdate
} from '../types/database';
import type { Bookmark, Collection } from '../types';

// Demo data fallback for when Supabase is not configured
import { demoBookmarks, demoCollections } from '../data/demoData';

export class DatabaseService {
  // Helper to convert app types to database types
  private static normalizeBookmark = (bookmark: Bookmark): BookmarkRow => ({
    ...bookmark,
    description: bookmark.description ?? null,
    thumbnail_url: bookmark.thumbnail_url ?? null,
    content: bookmark.content ?? null,
    thread_id: bookmark.thread_id ?? null,
  });

  private static normalizeCollection = (collection: Collection): CollectionRow => ({
    ...collection,
    description: collection.description ?? null,
  });

  // Bookmark CRUD operations
  static async getBookmarks(userId?: string): Promise<BookmarkRow[]> {
    if (isDemoMode) {
      return demoBookmarks.map(this.normalizeBookmark);
    }

    try {
      const query = supabase
        .from('bookmarks')
        .select('*')
        .order('created_at', { ascending: false });

      if (userId) {
        query.eq('user_id', userId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching bookmarks:', error);
        return demoBookmarks.map(this.normalizeBookmark); // Fallback to demo data
      }

      return data || [];
    } catch (error) {
      console.error('Database error:', error);
      return demoBookmarks.map(this.normalizeBookmark); // Fallback to demo data
    }
  }

  static async getBookmark(id: string): Promise<BookmarkRow | null> {
    if (isDemoMode) {
      const bookmark = demoBookmarks.find(b => b.id === id);
      return bookmark ? this.normalizeBookmark(bookmark) : null;
    }

    try {
      const { data, error } = await supabase
        .from('bookmarks')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error fetching bookmark:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  static async createBookmark(bookmark: BookmarkInsert): Promise<BookmarkRow | null> {
    if (isDemoMode) {
      const newBookmark: BookmarkRow = {
        id: `demo-${Date.now()}`,
        user_id: bookmark.user_id,
        url: bookmark.url,
        title: bookmark.title,
        description: bookmark.description ?? null,
        tags: bookmark.tags ?? [],
        thumbnail_url: bookmark.thumbnail_url ?? null,
        content: bookmark.content ?? null,
        is_thread: bookmark.is_thread ?? false,
        thread_id: bookmark.thread_id ?? null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      // In demo mode, we can't persist, but we can return the created bookmark
      return newBookmark;
    }

    try {
      const { data, error } = await supabase
        .from('bookmarks')
        .insert(bookmark)
        .select()
        .single();

      if (error) {
        console.error('Error creating bookmark:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  static async updateBookmark(id: string, updates: BookmarkUpdate): Promise<BookmarkRow | null> {
    if (isDemoMode) {
      // In demo mode, we can't persist updates
      const existingBookmark = demoBookmarks.find(b => b.id === id);
      if (!existingBookmark) return null;
      
      return this.normalizeBookmark({
        ...existingBookmark,
        ...updates,
        updated_at: new Date().toISOString(),
      });
    }

    try {
      const { data, error } = await supabase
        .from('bookmarks')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating bookmark:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  static async deleteBookmark(id: string): Promise<boolean> {
    if (isDemoMode) {
      // In demo mode, we can't persist deletions
      return demoBookmarks.some(b => b.id === id);
    }

    try {
      const { error } = await supabase
        .from('bookmarks')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting bookmark:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Database error:', error);
      return false;
    }
  }

  // Collection CRUD operations
  static async getCollections(userId?: string): Promise<CollectionRow[]> {
    if (isDemoMode) {
      return demoCollections.map(this.normalizeCollection);
    }

    try {
      const query = supabase
        .from('collections')
        .select('*')
        .order('created_at', { ascending: false });

      if (userId) {
        query.eq('user_id', userId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching collections:', error);
        return demoCollections.map(this.normalizeCollection); // Fallback to demo data
      }

      return data || [];
    } catch (error) {
      console.error('Database error:', error);
      return demoCollections.map(this.normalizeCollection); // Fallback to demo data
    }
  }

  static async getCollection(id: string): Promise<CollectionRow | null> {
    if (isDemoMode) {
      const collection = demoCollections.find(c => c.id === id);
      return collection ? this.normalizeCollection(collection) : null;
    }

    try {
      const { data, error } = await supabase
        .from('collections')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error fetching collection:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  static async createCollection(collection: CollectionInsert): Promise<CollectionRow | null> {
    if (isDemoMode) {
      const newCollection: CollectionRow = {
        id: `demo-collection-${Date.now()}`,
        user_id: collection.user_id,
        name: collection.name,
        description: collection.description ?? null,
        is_public: collection.is_public ?? false,
        bookmark_ids: collection.bookmark_ids ?? [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      return newCollection;
    }

    try {
      const { data, error } = await supabase
        .from('collections')
        .insert(collection)
        .select()
        .single();

      if (error) {
        console.error('Error creating collection:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  static async updateCollection(id: string, updates: CollectionUpdate): Promise<CollectionRow | null> {
    if (isDemoMode) {
      const existingCollection = demoCollections.find(c => c.id === id);
      if (!existingCollection) return null;
      
      return this.normalizeCollection({
        ...existingCollection,
        ...updates,
        updated_at: new Date().toISOString(),
      });
    }

    try {
      const { data, error } = await supabase
        .from('collections')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating collection:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  static async deleteCollection(id: string): Promise<boolean> {
    if (isDemoMode) {
      return demoCollections.some(c => c.id === id);
    }

    try {
      const { error } = await supabase
        .from('collections')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting collection:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Database error:', error);
      return false;
    }
  }

  // Profile operations
  static async getProfile(userId: string): Promise<ProfileRow | null> {
    if (isDemoMode) {
      return {
        id: userId,
        email: 'demo@example.com',
        name: 'Demo User',
        avatar_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  static async createProfile(profile: ProfileInsert): Promise<ProfileRow | null> {
    if (isDemoMode) {
      return {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        avatar_url: profile.avatar_url || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .insert(profile)
        .select()
        .single();

      if (error) {
        console.error('Error creating profile:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  static async updateProfile(userId: string, updates: ProfileUpdate): Promise<ProfileRow | null> {
    if (isDemoMode) {
      return {
        id: userId,
        email: updates.email || 'demo@example.com',
        name: updates.name || 'Demo User',
        avatar_url: updates.avatar_url || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select()
        .single();

      if (error) {
        console.error('Error updating profile:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Database error:', error);
      return null;
    }
  }

  // Real-time subscriptions
  static subscribeToBookmarks(
    userId: string,
    callback: (payload: any) => void
  ) {
    if (isDemoMode) {
      // In demo mode, no real-time updates
      return { unsubscribe: () => {} };
    }

    const channel = supabase
      .channel('bookmarks-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();

    return {
      unsubscribe: () => {
        supabase.removeChannel(channel);
      },
    };
  }

  static subscribeToCollections(
    userId: string,
    callback: (payload: any) => void
  ) {
    if (isDemoMode) {
      // In demo mode, no real-time updates
      return { unsubscribe: () => {} };
    }

    const channel = supabase
      .channel('collections-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'collections',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();

    return {
      unsubscribe: () => {
        supabase.removeChannel(channel);
      },
    };
  }
}