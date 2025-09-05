import { supabase, isDemoMode } from '../lib/supabase';
// Demo data fallback for when Supabase is not configured
const demoUser = {
    id: 'demo-user-id',
    email: 'demo@brainspark.com',
    display_name: 'Demo User',
    avatar_url: null,
    github_username: null,
    google_id: null,
    subscription_tier: 'free',
    preferences: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
};
const demoBookmarks = [
    {
        id: 'demo-bookmark-1',
        user_id: 'demo-user-id',
        collection_id: null,
        url: 'https://example.com/article1',
        title: 'How to Build Knowledge Management Systems',
        description: 'A comprehensive guide to building effective knowledge management systems.',
        content: null,
        excerpt: 'Learn the fundamentals of organizing and managing knowledge...',
        metadata: {},
        tags: ['knowledge-management', 'productivity'],
        source_platform: 'web',
        platform_id: null,
        author_name: 'John Smith',
        author_url: null,
        published_at: null,
        scraped_at: null,
        last_accessed_at: null,
        is_archived: false,
        is_favorite: true,
        is_private: false,
        read_status: 'unread',
        reading_progress: 0,
        reading_time_minutes: 5,
        word_count: 1200,
        image_url: null,
        favicon_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: 'demo-bookmark-2',
        user_id: 'demo-user-id',
        collection_id: 'demo-collection-1',
        url: 'https://example.com/tutorial',
        title: 'Advanced TypeScript Patterns',
        description: 'Master advanced TypeScript patterns and techniques.',
        content: null,
        excerpt: 'Explore sophisticated TypeScript patterns that will enhance your development...',
        metadata: {},
        tags: ['typescript', 'programming', 'tutorial'],
        source_platform: 'web',
        platform_id: null,
        author_name: 'Jane Doe',
        author_url: null,
        published_at: null,
        scraped_at: null,
        last_accessed_at: null,
        is_archived: false,
        is_favorite: false,
        is_private: false,
        read_status: 'reading',
        reading_progress: 45,
        reading_time_minutes: 8,
        word_count: 2000,
        image_url: null,
        favicon_url: null,
        created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        updated_at: new Date(Date.now() - 86400000).toISOString(),
    },
];
const demoCollections = [
    {
        id: 'demo-collection-1',
        user_id: 'demo-user-id',
        name: 'Learning Resources',
        description: 'Curated learning resources for professional development',
        is_public: false,
        is_collaborative: false,
        color: '#6366f1',
        icon: '📚',
        sort_order: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: 'demo-collection-2',
        user_id: 'demo-user-id',
        name: 'Development Tools',
        description: 'Essential tools and resources for developers',
        is_public: true,
        is_collaborative: false,
        color: '#10b981',
        icon: '🛠️',
        sort_order: 1,
        created_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        updated_at: new Date(Date.now() - 172800000).toISOString(),
    },
];
/**
 * Comprehensive Database Service for Brain Spark Platform
 * Provides complete CRUD operations for all entities
 */
export class DatabaseService {
    // =====================================================
    // USER MANAGEMENT
    // =====================================================
    /**
     * Get user by ID
     */
    static async getUser(userId) {
        if (isDemoMode) {
            return userId === demoUser.id ? demoUser : null;
        }
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', userId)
                .single();
            if (error && error.code !== 'PGRST116') { // Not found is OK
                throw error;
            }
            return data || null;
        }
        catch (error) {
            console.error('Error fetching user:', error);
            throw this.createDatabaseError('USER_FETCH_ERROR', 'Failed to fetch user', error);
        }
    }
    /**
     * Create or update user profile
     */
    static async upsertUser(userData) {
        if (isDemoMode) {
            return { ...demoUser, ...userData };
        }
        try {
            const { data, error } = await supabase
                .from('users')
                .upsert(userData, { onConflict: 'id' })
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        catch (error) {
            console.error('Error upserting user:', error);
            throw this.createDatabaseError('USER_UPSERT_ERROR', 'Failed to create/update user', error);
        }
    }
    /**
     * Update user data
     */
    static async updateUser(userId, updates) {
        if (isDemoMode) {
            return { ...demoUser, ...updates, updated_at: new Date().toISOString() };
        }
        try {
            const { data, error } = await supabase
                .from('users')
                .update(updates)
                .eq('id', userId)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        catch (error) {
            console.error('Error updating user:', error);
            throw this.createDatabaseError('USER_UPDATE_ERROR', 'Failed to update user', error);
        }
    }
    /**
     * Get user profile
     */
    static async getUserProfile(userId) {
        if (isDemoMode) {
            return {
                user_id: userId,
                bio: null,
                website_url: null,
                location: null,
                timezone: 'UTC',
                language: 'en',
                theme: 'light',
                email_notifications: true,
                push_notifications: true,
                marketing_emails: false,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };
        }
        try {
            const { data, error } = await supabase
                .from('user_profiles')
                .select('*')
                .eq('user_id', userId)
                .single();
            if (error && error.code !== 'PGRST116') {
                throw error;
            }
            return data || null;
        }
        catch (error) {
            console.error('Error fetching user profile:', error);
            throw this.createDatabaseError('PROFILE_FETCH_ERROR', 'Failed to fetch user profile', error);
        }
    }
    /**
     * Create or update user profile
     */
    static async upsertUserProfile(profileData) {
        if (isDemoMode) {
            return {
                user_id: profileData.user_id,
                bio: profileData.bio || null,
                website_url: profileData.website_url || null,
                location: profileData.location || null,
                timezone: profileData.timezone || 'UTC',
                language: profileData.language || 'en',
                theme: profileData.theme || 'light',
                email_notifications: profileData.email_notifications ?? true,
                push_notifications: profileData.push_notifications ?? true,
                marketing_emails: profileData.marketing_emails ?? false,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };
        }
        try {
            const { data, error } = await supabase
                .from('user_profiles')
                .upsert(profileData, { onConflict: 'user_id' })
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        catch (error) {
            console.error('Error upserting user profile:', error);
            throw this.createDatabaseError('PROFILE_UPSERT_ERROR', 'Failed to create/update profile', error);
        }
    }
    /**
     * Get user preferences
     */
    static async getUserPreferences(userId) {
        if (isDemoMode) {
            return {
                user_id: userId,
                dashboard_layout: {},
                bookmark_view: 'grid',
                items_per_page: 25,
                auto_save_enabled: true,
                keyboard_shortcuts_enabled: true,
                ai_suggestions_enabled: true,
                collaboration_enabled: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };
        }
        try {
            const { data, error } = await supabase
                .from('user_preferences')
                .select('*')
                .eq('user_id', userId)
                .single();
            if (error && error.code !== 'PGRST116') {
                throw error;
            }
            return data || null;
        }
        catch (error) {
            console.error('Error fetching user preferences:', error);
            throw this.createDatabaseError('PREFERENCES_FETCH_ERROR', 'Failed to fetch preferences', error);
        }
    }
    /**
     * Update user preferences
     */
    static async updateUserPreferences(userId, updates) {
        if (isDemoMode) {
            const existing = await this.getUserPreferences(userId);
            return {
                ...existing,
                ...updates,
                updated_at: new Date().toISOString(),
            };
        }
        try {
            const { data, error } = await supabase
                .from('user_preferences')
                .upsert({ user_id: userId, ...updates }, { onConflict: 'user_id' })
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        catch (error) {
            console.error('Error updating user preferences:', error);
            throw this.createDatabaseError('PREFERENCES_UPDATE_ERROR', 'Failed to update preferences', error);
        }
    }
    // =====================================================
    // BOOKMARK COLLECTIONS
    // =====================================================
    /**
     * Get user's bookmark collections
     */
    static async getBookmarkCollections(userId) {
        if (isDemoMode) {
            return demoCollections.filter(collection => collection.user_id === userId);
        }
        try {
            const { data, error } = await supabase
                .from('bookmark_collections')
                .select('*')
                .eq('user_id', userId)
                .order('sort_order', { ascending: true });
            if (error)
                throw error;
            return data || [];
        }
        catch (error) {
            console.error('Error fetching bookmark collections:', error);
            throw this.createDatabaseError('COLLECTIONS_FETCH_ERROR', 'Failed to fetch collections', error);
        }
    }
    /**
     * Create a new bookmark collection
     */
    static async createBookmarkCollection(collectionData) {
        if (isDemoMode) {
            const newCollection = {
                id: `demo-collection-${Date.now()}`,
                ...collectionData,
                is_public: collectionData.is_public ?? false,
                is_collaborative: collectionData.is_collaborative ?? false,
                color: collectionData.color ?? '#6366f1',
                icon: collectionData.icon ?? '📁',
                sort_order: collectionData.sort_order ?? 0,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };
            return newCollection;
        }
        try {
            const { data, error } = await supabase
                .from('bookmark_collections')
                .insert(collectionData)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        catch (error) {
            console.error('Error creating bookmark collection:', error);
            throw this.createDatabaseError('COLLECTION_CREATE_ERROR', 'Failed to create collection', error);
        }
    }
    /**
     * Update a bookmark collection
     */
    static async updateBookmarkCollection(collectionId, updates) {
        if (isDemoMode) {
            const existing = demoCollections.find(c => c.id === collectionId);
            if (!existing) {
                throw this.createDatabaseError('COLLECTION_NOT_FOUND', 'Collection not found');
            }
            return { ...existing, ...updates, updated_at: new Date().toISOString() };
        }
        try {
            const { data, error } = await supabase
                .from('bookmark_collections')
                .update(updates)
                .eq('id', collectionId)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        catch (error) {
            console.error('Error updating bookmark collection:', error);
            throw this.createDatabaseError('COLLECTION_UPDATE_ERROR', 'Failed to update collection', error);
        }
    }
    /**
     * Delete a bookmark collection
     */
    static async deleteBookmarkCollection(collectionId) {
        if (isDemoMode) {
            return; // In demo mode, just simulate deletion
        }
        try {
            const { error } = await supabase
                .from('bookmark_collections')
                .delete()
                .eq('id', collectionId);
            if (error)
                throw error;
        }
        catch (error) {
            console.error('Error deleting bookmark collection:', error);
            throw this.createDatabaseError('COLLECTION_DELETE_ERROR', 'Failed to delete collection', error);
        }
    }
    // =====================================================
    // BOOKMARKS
    // =====================================================
    /**
     * Get bookmarks with optional filtering and pagination
     */
    static async getBookmarks(userId, filters = {}, page = 1, limit = 25) {
        if (isDemoMode) {
            let filtered = demoBookmarks.filter(bookmark => bookmark.user_id === userId);
            // Apply filters
            if (filters.collection_id) {
                filtered = filtered.filter(b => b.collection_id === filters.collection_id);
            }
            if (filters.is_favorite !== undefined) {
                filtered = filtered.filter(b => b.is_favorite === filters.is_favorite);
            }
            if (filters.is_archived !== undefined) {
                filtered = filtered.filter(b => b.is_archived === filters.is_archived);
            }
            if (filters.read_status) {
                filtered = filtered.filter(b => b.read_status === filters.read_status);
            }
            if (filters.tags && filters.tags.length > 0) {
                filtered = filtered.filter(b => filters.tags.some(tag => b.tags.includes(tag)));
            }
            if (filters.search_query) {
                const query = filters.search_query.toLowerCase();
                filtered = filtered.filter(b => b.title.toLowerCase().includes(query) ||
                    (b.description && b.description.toLowerCase().includes(query)) ||
                    (b.content && b.content.toLowerCase().includes(query)));
            }
            const startIndex = (page - 1) * limit;
            const endIndex = startIndex + limit;
            const paginatedData = filtered.slice(startIndex, endIndex);
            return {
                data: paginatedData,
                count: paginatedData.length,
                page,
                limit,
                total_pages: Math.ceil(filtered.length / limit),
            };
        }
        try {
            let query = supabase
                .from('bookmarks')
                .select('*', { count: 'exact' })
                .eq('user_id', userId);
            // Apply filters
            if (filters.collection_id) {
                query = query.eq('collection_id', filters.collection_id);
            }
            if (filters.is_favorite !== undefined) {
                query = query.eq('is_favorite', filters.is_favorite);
            }
            if (filters.is_archived !== undefined) {
                query = query.eq('is_archived', filters.is_archived);
            }
            if (filters.read_status) {
                query = query.eq('read_status', filters.read_status);
            }
            if (filters.source_platform) {
                query = query.eq('source_platform', filters.source_platform);
            }
            if (filters.tags && filters.tags.length > 0) {
                query = query.overlaps('tags', filters.tags);
            }
            if (filters.created_after) {
                query = query.gte('created_at', filters.created_after);
            }
            if (filters.created_before) {
                query = query.lte('created_at', filters.created_before);
            }
            if (filters.search_query) {
                query = query.textSearch('title', filters.search_query);
            }
            // Apply pagination and ordering
            const startIndex = (page - 1) * limit;
            query = query
                .order('created_at', { ascending: false })
                .range(startIndex, startIndex + limit - 1);
            const { data, error, count } = await query;
            if (error)
                throw error;
            return {
                data: data || [],
                count: data?.length || 0,
                page,
                limit,
                total_pages: Math.ceil((count || 0) / limit),
            };
        }
        catch (error) {
            console.error('Error fetching bookmarks:', error);
            throw this.createDatabaseError('BOOKMARKS_FETCH_ERROR', 'Failed to fetch bookmarks', error);
        }
    }
    /**
     * Get a single bookmark by ID
     */
    static async getBookmark(bookmarkId) {
        if (isDemoMode) {
            return demoBookmarks.find(b => b.id === bookmarkId) || null;
        }
        try {
            const { data, error } = await supabase
                .from('bookmarks')
                .select('*')
                .eq('id', bookmarkId)
                .single();
            if (error && error.code !== 'PGRST116') {
                throw error;
            }
            return data || null;
        }
        catch (error) {
            console.error('Error fetching bookmark:', error);
            throw this.createDatabaseError('BOOKMARK_FETCH_ERROR', 'Failed to fetch bookmark', error);
        }
    }
    /**
     * Create a new bookmark
     */
    static async createBookmark(bookmarkData) {
        if (isDemoMode) {
            const newBookmark = {
                id: `demo-bookmark-${Date.now()}`,
                ...bookmarkData,
                description: bookmarkData.description || null,
                content: bookmarkData.content || null,
                excerpt: bookmarkData.excerpt || null,
                metadata: bookmarkData.metadata || {},
                tags: bookmarkData.tags || [],
                source_platform: bookmarkData.source_platform || null,
                platform_id: bookmarkData.platform_id || null,
                author_name: bookmarkData.author_name || null,
                author_url: bookmarkData.author_url || null,
                published_at: bookmarkData.published_at || null,
                scraped_at: bookmarkData.scraped_at || null,
                last_accessed_at: null,
                is_archived: false,
                is_favorite: false,
                is_private: bookmarkData.is_private ?? false,
                read_status: 'unread',
                reading_progress: 0,
                reading_time_minutes: bookmarkData.reading_time_minutes || null,
                word_count: bookmarkData.word_count || null,
                image_url: bookmarkData.image_url || null,
                favicon_url: bookmarkData.favicon_url || null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };
            return newBookmark;
        }
        try {
            const { data, error } = await supabase
                .from('bookmarks')
                .insert(bookmarkData)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        catch (error) {
            console.error('Error creating bookmark:', error);
            throw this.createDatabaseError('BOOKMARK_CREATE_ERROR', 'Failed to create bookmark', error);
        }
    }
    /**
     * Update a bookmark
     */
    static async updateBookmark(bookmarkId, updates) {
        if (isDemoMode) {
            const existing = demoBookmarks.find(b => b.id === bookmarkId);
            if (!existing) {
                throw this.createDatabaseError('BOOKMARK_NOT_FOUND', 'Bookmark not found');
            }
            return { ...existing, ...updates, updated_at: new Date().toISOString() };
        }
        try {
            const { data, error } = await supabase
                .from('bookmarks')
                .update(updates)
                .eq('id', bookmarkId)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        catch (error) {
            console.error('Error updating bookmark:', error);
            throw this.createDatabaseError('BOOKMARK_UPDATE_ERROR', 'Failed to update bookmark', error);
        }
    }
    /**
     * Delete a bookmark
     */
    static async deleteBookmark(bookmarkId) {
        if (isDemoMode) {
            return; // In demo mode, just simulate deletion
        }
        try {
            const { error } = await supabase
                .from('bookmarks')
                .delete()
                .eq('id', bookmarkId);
            if (error)
                throw error;
        }
        catch (error) {
            console.error('Error deleting bookmark:', error);
            throw this.createDatabaseError('BOOKMARK_DELETE_ERROR', 'Failed to delete bookmark', error);
        }
    }
    /**
     * Get bookmark statistics for a user
     */
    static async getBookmarkStats(userId) {
        if (isDemoMode) {
            const userBookmarks = demoBookmarks.filter(b => b.user_id === userId);
            return {
                total_bookmarks: userBookmarks.length,
                favorite_bookmarks: userBookmarks.filter(b => b.is_favorite).length,
                archived_bookmarks: userBookmarks.filter(b => b.is_archived).length,
                unread_bookmarks: userBookmarks.filter(b => b.read_status === 'unread').length,
                collections_count: demoCollections.filter(c => c.user_id === userId).length,
                tags_count: new Set(userBookmarks.flatMap(b => b.tags)).size,
            };
        }
        try {
            const { data, error } = await supabase.rpc('get_user_bookmark_stats', {
                user_uuid: userId,
            });
            if (error)
                throw error;
            return data;
        }
        catch (error) {
            console.error('Error fetching bookmark stats:', error);
            throw this.createDatabaseError('STATS_FETCH_ERROR', 'Failed to fetch bookmark statistics', error);
        }
    }
    /**
     * Search bookmarks using full-text search
     */
    static async searchBookmarks(userId, query, limit = 50, offset = 0) {
        if (isDemoMode) {
            const userBookmarks = demoBookmarks.filter(b => b.user_id === userId);
            const searchTerm = query.toLowerCase();
            const filtered = userBookmarks
                .filter(b => b.title.toLowerCase().includes(searchTerm) ||
                (b.description && b.description.toLowerCase().includes(searchTerm)) ||
                (b.content && b.content.toLowerCase().includes(searchTerm)))
                .map(b => ({
                id: b.id,
                title: b.title,
                description: b.description,
                url: b.url,
                created_at: b.created_at,
                rank: 1.0, // Demo rank
            }))
                .slice(offset, offset + limit);
            return filtered;
        }
        try {
            const { data, error } = await supabase.rpc('search_user_bookmarks', {
                user_uuid: userId,
                search_query: query,
                limit_count: limit,
                offset_count: offset,
            });
            if (error)
                throw error;
            return data || [];
        }
        catch (error) {
            console.error('Error searching bookmarks:', error);
            throw this.createDatabaseError('SEARCH_ERROR', 'Failed to search bookmarks', error);
        }
    }
    // =====================================================
    // UTILITY METHODS
    // =====================================================
    /**
     * Create a standardized database error
     */
    static createDatabaseError(code, message, details) {
        return {
            code,
            message,
            details,
            hint: this.getErrorHint(code),
        };
    }
    /**
     * Get helpful hints for common errors
     */
    static getErrorHint(code) {
        const hints = {
            USER_NOT_FOUND: 'Ensure the user exists and you have permission to access their data',
            BOOKMARK_NOT_FOUND: 'The bookmark may have been deleted or you may not have access to it',
            COLLECTION_NOT_FOUND: 'The collection may have been deleted or you may not have access to it',
            PERMISSION_DENIED: 'Check your authentication and permissions',
            VALIDATION_ERROR: 'Verify that all required fields are provided and valid',
        };
        return hints[code];
    }
    /**
     * Get the current user ID from the authentication context
     */
    static async getCurrentUserId() {
        if (isDemoMode) {
            return demoUser.id;
        }
        try {
            const { data: { user }, error } = await supabase.auth.getUser();
            if (error || !user)
                return null;
            return user.id;
        }
        catch (error) {
            console.error('Error getting current user ID:', error);
            return null;
        }
    }
    /**
     * Check if the current user has access to a resource
     */
    static async hasAccess(resourceId, resourceType) {
        if (isDemoMode) {
            return true; // In demo mode, allow all access
        }
        const userId = await this.getCurrentUserId();
        if (!userId)
            return false;
        try {
            if (resourceType === 'bookmark') {
                const bookmark = await this.getBookmark(resourceId);
                return bookmark?.user_id === userId || !bookmark?.is_private;
            }
            else if (resourceType === 'collection') {
                const { data, error } = await supabase
                    .from('bookmark_collections')
                    .select('user_id, is_public')
                    .eq('id', resourceId)
                    .single();
                if (error)
                    return false;
                return data.user_id === userId || data.is_public;
            }
            return false;
        }
        catch (error) {
            console.error('Error checking access:', error);
            return false;
        }
    }
}
