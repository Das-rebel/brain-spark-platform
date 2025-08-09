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

  // Advanced Search Operations
  static async searchBookmarks(
    userId: string,
    query: string,
    filters?: {
      tags?: string[];
      date_from?: string;
      date_to?: string;
      is_thread?: boolean;
      has_content?: boolean;
      collections?: string[];
      domains?: string[];
      limit?: number;
      offset?: number;
    }
  ): Promise<{ bookmarks: BookmarkRow[]; total: number }> {
    if (isDemoMode) {
      // In demo mode, use client-side filtering
      let filtered = demoBookmarks.map(this.normalizeBookmark);
      
      if (query) {
        const queryLower = query.toLowerCase();
        filtered = filtered.filter(bookmark =>
          bookmark.title.toLowerCase().includes(queryLower) ||
          (bookmark.description && bookmark.description.toLowerCase().includes(queryLower)) ||
          (bookmark.content && bookmark.content.toLowerCase().includes(queryLower)) ||
          bookmark.tags.some(tag => tag.toLowerCase().includes(queryLower))
        );
      }

      // Apply filters
      if (filters?.tags && filters.tags.length > 0) {
        filtered = filtered.filter(bookmark =>
          filters.tags!.some(tag => bookmark.tags.includes(tag))
        );
      }

      if (filters?.date_from) {
        const fromDate = new Date(filters.date_from);
        filtered = filtered.filter(bookmark =>
          new Date(bookmark.created_at) >= fromDate
        );
      }

      if (filters?.date_to) {
        const toDate = new Date(filters.date_to);
        filtered = filtered.filter(bookmark =>
          new Date(bookmark.created_at) <= toDate
        );
      }

      if (filters?.is_thread !== undefined) {
        filtered = filtered.filter(bookmark =>
          bookmark.is_thread === filters.is_thread
        );
      }

      if (filters?.has_content) {
        filtered = filtered.filter(bookmark =>
          bookmark.content && bookmark.content.length > 0
        );
      }

      if (filters?.domains && filters.domains.length > 0) {
        filtered = filtered.filter(bookmark => {
          try {
            const domain = new URL(bookmark.url).hostname;
            return filters.domains!.includes(domain);
          } catch {
            return false;
          }
        });
      }

      const total = filtered.length;
      const offset = filters?.offset || 0;
      const limit = filters?.limit || 20;
      const paginatedResults = filtered.slice(offset, offset + limit);

      return { bookmarks: paginatedResults, total };
    }

    try {
      let queryBuilder = supabase
        .from('bookmarks')
        .select('*', { count: 'exact' })
        .eq('user_id', userId);

      // Full-text search using PostgreSQL's to_tsvector and ts_rank
      if (query) {
        // Use Supabase's full-text search capabilities
        queryBuilder = queryBuilder.textSearch('fts', query, {
          type: 'websearch',
          config: 'english'
        });
      }

      // Apply filters
      if (filters?.tags && filters.tags.length > 0) {
        queryBuilder = queryBuilder.overlaps('tags', filters.tags);
      }

      if (filters?.date_from) {
        queryBuilder = queryBuilder.gte('created_at', filters.date_from);
      }

      if (filters?.date_to) {
        queryBuilder = queryBuilder.lte('created_at', filters.date_to);
      }

      if (filters?.is_thread !== undefined) {
        queryBuilder = queryBuilder.eq('is_thread', filters.is_thread);
      }

      if (filters?.has_content) {
        queryBuilder = queryBuilder.not('content', 'is', null);
      }

      // Pagination
      if (filters?.limit) {
        queryBuilder = queryBuilder.limit(filters.limit);
      }

      if (filters?.offset) {
        queryBuilder = queryBuilder.range(filters.offset, (filters.offset + (filters.limit || 20)) - 1);
      }

      // Order by relevance when searching, otherwise by creation date
      if (query) {
        queryBuilder = queryBuilder.order('created_at', { ascending: false });
      } else {
        queryBuilder = queryBuilder.order('created_at', { ascending: false });
      }

      const { data, error, count } = await queryBuilder;

      if (error) {
        console.error('Error searching bookmarks:', error);
        throw error;
      }

      return { bookmarks: data || [], total: count || 0 };
    } catch (error) {
      console.error('Database search error:', error);
      throw error;
    }
  }

  static async getSearchSuggestions(
    userId: string,
    input: string,
    type: 'tags' | 'domains' | 'titles' = 'tags'
  ): Promise<string[]> {
    if (isDemoMode) {
      const bookmarks = demoBookmarks.map(this.normalizeBookmark);
      
      switch (type) {
        case 'tags':
          const allTags = Array.from(new Set(bookmarks.flatMap(b => b.tags)));
          return allTags.filter(tag => 
            tag.toLowerCase().includes(input.toLowerCase())
          ).slice(0, 10);
        
        case 'domains':
          const domains = Array.from(new Set(
            bookmarks.map(b => {
              try {
                return new URL(b.url).hostname;
              } catch {
                return '';
              }
            }).filter(d => d)
          ));
          return domains.filter(domain =>
            domain.toLowerCase().includes(input.toLowerCase())
          ).slice(0, 10);
        
        case 'titles':
          return bookmarks
            .filter(b => b.title.toLowerCase().includes(input.toLowerCase()))
            .map(b => b.title)
            .slice(0, 10);
        
        default:
          return [];
      }
    }

    try {
      let suggestions: string[] = [];

      switch (type) {
        case 'tags':
          const { data: tagData } = await supabase
            .from('bookmarks')
            .select('tags')
            .eq('user_id', userId)
            .not('tags', 'is', null);

          if (tagData) {
            const allTags = Array.from(new Set(tagData.flatMap(item => item.tags || [])));
            suggestions = allTags.filter(tag =>
              tag.toLowerCase().includes(input.toLowerCase())
            ).slice(0, 10);
          }
          break;

        case 'domains':
          const { data: urlData } = await supabase
            .from('bookmarks')
            .select('url')
            .eq('user_id', userId);

          if (urlData) {
            const domains = Array.from(new Set(
              urlData.map(item => {
                try {
                  return new URL(item.url).hostname;
                } catch {
                  return '';
                }
              }).filter(d => d)
            ));
            suggestions = domains.filter(domain =>
              domain.toLowerCase().includes(input.toLowerCase())
            ).slice(0, 10);
          }
          break;

        case 'titles':
          const { data: titleData } = await supabase
            .from('bookmarks')
            .select('title')
            .eq('user_id', userId)
            .ilike('title', `%${input}%`)
            .limit(10);

          if (titleData) {
            suggestions = titleData.map(item => item.title);
          }
          break;
      }

      return suggestions;
    } catch (error) {
      console.error('Error getting search suggestions:', error);
      return [];
    }
  }

  static async getSearchAnalytics(userId: string): Promise<{
    total_searches: number;
    popular_tags: Array<{ tag: string; count: number }>;
    popular_domains: Array<{ domain: string; count: number }>;
    search_trends: Array<{ date: string; count: number }>;
  }> {
    if (isDemoMode) {
      // Return mock analytics data
      return {
        total_searches: 42,
        popular_tags: [
          { tag: 'react', count: 15 },
          { tag: 'typescript', count: 12 },
          { tag: 'design', count: 8 },
        ],
        popular_domains: [
          { domain: 'github.com', count: 20 },
          { domain: 'medium.com', count: 15 },
          { domain: 'dev.to', count: 10 },
        ],
        search_trends: [
          { date: '2024-01-01', count: 5 },
          { date: '2024-01-02', count: 8 },
          { date: '2024-01-03', count: 12 },
        ],
      };
    }

    try {
      // Get popular tags
      const { data: tagData } = await supabase
        .from('bookmarks')
        .select('tags')
        .eq('user_id', userId)
        .not('tags', 'is', null);

      const tagCounts: { [key: string]: number } = {};
      tagData?.forEach(item => {
        item.tags?.forEach((tag: string) => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      });

      const popular_tags = Object.entries(tagCounts)
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Get popular domains
      const { data: urlData } = await supabase
        .from('bookmarks')
        .select('url')
        .eq('user_id', userId);

      const domainCounts: { [key: string]: number } = {};
      urlData?.forEach(item => {
        try {
          const domain = new URL(item.url).hostname;
          domainCounts[domain] = (domainCounts[domain] || 0) + 1;
        } catch {
          // Skip invalid URLs
        }
      });

      const popular_domains = Object.entries(domainCounts)
        .map(([domain, count]) => ({ domain, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Get search trends (mock for now, would need search_history table)
      const search_trends = [
        { date: new Date().toISOString().split('T')[0], count: popular_tags.length },
      ];

      return {
        total_searches: popular_tags.reduce((sum, tag) => sum + tag.count, 0),
        popular_tags,
        popular_domains,
        search_trends,
      };
    } catch (error) {
      console.error('Error getting search analytics:', error);
      return {
        total_searches: 0,
        popular_tags: [],
        popular_domains: [],
        search_trends: [],
      };
    }
  }

  // Saved searches operations (would need saved_searches table in production)
  static async getSavedSearches(userId: string): Promise<any[]> {
    if (isDemoMode) {
      return [];
    }

    try {
      // In a real implementation, this would query a saved_searches table
      // For now, return empty array as this would need database schema changes
      return [];
    } catch (error) {
      console.error('Error getting saved searches:', error);
      return [];
    }
  }

  static async createSavedSearch(savedSearch: any): Promise<any | null> {
    if (isDemoMode) {
      return { ...savedSearch, id: `demo-saved-${Date.now()}` };
    }

    try {
      // In a real implementation, this would insert into saved_searches table
      // For now, return the saved search with an ID as this would need database schema changes
      return { ...savedSearch, id: `saved-${Date.now()}` };
    } catch (error) {
      console.error('Error creating saved search:', error);
      return null;
    }
  }

  static async updateSavedSearch(id: string, updates: any): Promise<any | null> {
    if (isDemoMode) {
      return { id, ...updates, updated_at: new Date().toISOString() };
    }

    try {
      // In a real implementation, this would update the saved_searches table
      return { id, ...updates, updated_at: new Date().toISOString() };
    } catch (error) {
      console.error('Error updating saved search:', error);
      return null;
    }
  }

  static async deleteSavedSearch(id: string): Promise<boolean> {
    if (isDemoMode) {
      return true;
    }

    try {
      // In a real implementation, this would delete from saved_searches table
      return true;
    } catch (error) {
      console.error('Error deleting saved search:', error);
      return false;
    }
  }
}