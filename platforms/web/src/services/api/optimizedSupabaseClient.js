import { createClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
// Optimized Supabase Client with performance enhancements
class OptimizedSupabaseClient {
    client;
    queryCache = new Map();
    subscriptionCache = new Map();
    connectionPool = [];
    currentConnectionIndex = 0;
    constructor() {
        this.client = createClient(environment.supabase.url, environment.supabase.anonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
            },
            realtime: {
                params: {
                    eventsPerSecond: 10, // Limit real-time events
                },
            },
            db: {
                schema: 'public',
            },
            global: {
                headers: {
                    'x-application-name': 'brain-spark-platform',
                },
            },
        });
        // Initialize connection pool for high-traffic scenarios
        this.initializeConnectionPool();
    }
    initializeConnectionPool() {
        if (environment.production) {
            // Create additional connections for production load balancing
            for (let i = 1; i < 3; i++) {
                this.connectionPool.push(createClient(environment.supabase.url, environment.supabase.anonKey));
            }
        }
    }
    getConnection() {
        if (this.connectionPool.length === 0) {
            return this.client;
        }
        // Round-robin connection selection
        const connection = this.connectionPool[this.currentConnectionIndex];
        this.currentConnectionIndex = (this.currentConnectionIndex + 1) % this.connectionPool.length;
        return connection;
    }
    // Cached query execution with TTL
    async cachedQuery(queryKey, queryFn, ttl = 30000 // 30 seconds default TTL
    ) {
        const cached = this.queryCache.get(queryKey);
        const now = Date.now();
        if (cached && (now - cached.timestamp) < cached.ttl) {
            return cached.data;
        }
        const data = await queryFn();
        this.queryCache.set(queryKey, { data, timestamp: now, ttl });
        return data;
    }
    // Optimized SELECT queries with pagination
    async selectOptimized(table, options = {}) {
        const { select = '*', filters = {}, orderBy, limit = 50, offset = 0, useCache = true, cacheTTL = 30000 } = options;
        const cacheKey = `${table}-${select}-${JSON.stringify(filters)}-${JSON.stringify(orderBy)}-${limit}-${offset}`;
        if (useCache) {
            return this.cachedQuery(cacheKey, async () => {
                let query = this.getConnection().from(table).select(select);
                // Apply filters efficiently
                Object.entries(filters).forEach(([key, value]) => {
                    if (Array.isArray(value)) {
                        query = query.in(key, value);
                    }
                    else if (typeof value === 'string' && value.includes('%')) {
                        query = query.ilike(key, value);
                    }
                    else {
                        query = query.eq(key, value);
                    }
                });
                // Apply ordering
                if (orderBy) {
                    query = query.order(orderBy.column, { ascending: orderBy.ascending ?? true });
                }
                // Apply pagination
                query = query.range(offset, offset + limit - 1);
                const { data, error } = await query;
                if (error)
                    throw error;
                return data;
            }, cacheTTL);
        }
        let query = this.getConnection().from(table).select(select);
        // Apply filters efficiently
        Object.entries(filters).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                query = query.in(key, value);
            }
            else if (typeof value === 'string' && value.includes('%')) {
                query = query.ilike(key, value);
            }
            else {
                query = query.eq(key, value);
            }
        });
        // Apply ordering
        if (orderBy) {
            query = query.order(orderBy.column, { ascending: orderBy.ascending ?? true });
        }
        // Apply pagination
        query = query.range(offset, offset + limit - 1);
        const { data, error } = await query;
        if (error)
            throw error;
        return data;
    }
    // Optimized real-time subscriptions with debouncing
    subscribeToChanges(table, callback, options = {}) {
        const { event = '*', filter, debounceMs = 100 } = options;
        const subscriptionKey = `${table}-${event}-${filter || 'all'}`;
        // Remove existing subscription if any
        if (this.subscriptionCache.has(subscriptionKey)) {
            this.subscriptionCache.get(subscriptionKey).unsubscribe();
        }
        let debounceTimer;
        const subscription = this.client
            .channel(`${table}_changes`)
            .on('postgres_changes', {
            event,
            schema: 'public',
            table,
            filter
        }, (payload) => {
            // Debounce rapid changes
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                callback(payload);
            }, debounceMs);
        })
            .subscribe();
        this.subscriptionCache.set(subscriptionKey, subscription);
        return subscription;
    }
    // Batch operations for better performance
    async batchInsert(table, records, chunkSize = 100) {
        const results = [];
        for (let i = 0; i < records.length; i += chunkSize) {
            const chunk = records.slice(i, i + chunkSize);
            const { data, error } = await this.getConnection()
                .from(table)
                .insert(chunk);
            if (error)
                throw error;
            if (data) {
                results.push(...data);
            }
        }
        return results;
    }
    async batchUpdate(table, updates, chunkSize = 50) {
        const results = [];
        for (let i = 0; i < updates.length; i += chunkSize) {
            const chunk = updates.slice(i, i + chunkSize);
            // Execute updates in parallel for better performance
            const promises = chunk.map(({ id, data }) => this.getConnection()
                .from(table)
                .update(data)
                .eq('id', id)
                .select());
            const chunkResults = await Promise.all(promises);
            results.push(...chunkResults.flat());
        }
        return results;
    }
    // Optimized full-text search
    async searchBookmarks(query, options = {}) {
        const { limit = 20, offset = 0, filters = {} } = options;
        // Use Supabase's built-in full-text search
        let searchQuery = this.getConnection()
            .from('bookmarks')
            .select('*')
            .textSearch('search_vector', query, {
            type: 'websearch',
            config: 'english'
        });
        // Apply additional filters
        Object.entries(filters).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                searchQuery = searchQuery.in(key, value);
            }
            else {
                searchQuery = searchQuery.eq(key, value);
            }
        });
        searchQuery = searchQuery
            .order('search_vector', { ascending: false })
            .range(offset, offset + limit - 1);
        const { data, error } = await searchQuery;
        if (error)
            throw error;
        return data;
    }
    // Connection health monitoring
    async getConnectionHealth() {
        const startTime = Date.now();
        try {
            // Simple health check query
            const { error } = await this.client
                .from('bookmarks')
                .select('count', { count: 'exact', head: true })
                .limit(1);
            const latency = Date.now() - startTime;
            return {
                status: error ? 'unhealthy' : latency > 1000 ? 'degraded' : 'healthy',
                latency,
                lastHealthCheck: new Date()
            };
        }
        catch {
            return {
                status: 'unhealthy',
                latency: Date.now() - startTime,
                lastHealthCheck: new Date()
            };
        }
    }
    // Cleanup method
    cleanup() {
        // Clear cache
        this.queryCache.clear();
        // Unsubscribe from all subscriptions
        this.subscriptionCache.forEach(subscription => {
            subscription.unsubscribe();
        });
        this.subscriptionCache.clear();
    }
    // Get the underlying Supabase client for advanced operations
    getClient() {
        return this.client;
    }
}
// Export singleton instance
export const optimizedSupabaseClient = new OptimizedSupabaseClient();
// Export the class for testing or multiple instances
export default OptimizedSupabaseClient;
