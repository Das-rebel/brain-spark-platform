import { optimizedSupabaseClient } from './optimizedSupabaseClient';
// Optimized pagination class
export class OptimizedPagination {
    tableName;
    defaultPageSize;
    maxPageSize;
    cache = new Map();
    cacheTTL = 30000; // 30 seconds
    constructor(tableName, options = {}) {
        this.tableName = tableName;
        this.defaultPageSize = options.defaultPageSize || 20;
        this.maxPageSize = options.maxPageSize || 100;
        this.cacheTTL = options.cacheTTL || 30000;
    }
    // Main pagination method with optimization
    async paginate(options) {
        const startTime = Date.now();
        const { page = 1, pageSize = this.defaultPageSize, sortBy = 'created_at', sortOrder = 'desc', filters = {}, searchQuery } = options;
        // Validate and sanitize inputs
        const sanitizedPage = Math.max(1, page);
        const sanitizedPageSize = Math.min(Math.max(1, pageSize), this.maxPageSize);
        // Create cache key
        const cacheKey = this.generateCacheKey({
            page: sanitizedPage,
            pageSize: sanitizedPageSize,
            sortBy,
            sortOrder,
            filters,
            searchQuery
        });
        // Check cache first
        const cached = this.getFromCache(cacheKey);
        if (cached) {
            return {
                ...cached,
                metadata: {
                    ...cached.metadata,
                    cached: true
                }
            };
        }
        try {
            // Get total count and data in parallel for better performance
            const [totalCount, data] = await Promise.all([
                this.getTotalCount(filters, searchQuery),
                this.getPageData({
                    page: sanitizedPage,
                    pageSize: sanitizedPageSize,
                    sortBy,
                    sortOrder,
                    filters,
                    searchQuery
                })
            ]);
            const totalPages = Math.ceil(totalCount / sanitizedPageSize);
            const response = {
                data,
                pagination: {
                    page: sanitizedPage,
                    pageSize: sanitizedPageSize,
                    total: totalCount,
                    totalPages,
                    hasNext: sanitizedPage < totalPages,
                    hasPrev: sanitizedPage > 1,
                    nextPage: sanitizedPage < totalPages ? sanitizedPage + 1 : undefined,
                    prevPage: sanitizedPage > 1 ? sanitizedPage - 1 : undefined
                },
                metadata: {
                    queryTime: Date.now() - startTime,
                    cached: false,
                    filters
                }
            };
            // Cache the result
            this.setCache(cacheKey, response);
            return response;
        }
        catch (error) {
            console.error('Pagination error:', error);
            throw error;
        }
    }
    // Get total count with optimizations
    async getTotalCount(filters, searchQuery) {
        let query = optimizedSupabaseClient.getClient()
            .from(this.tableName)
            .select('*', { count: 'exact', head: true });
        // Apply filters
        query = this.applyFilters(query, filters);
        // Apply search if provided
        if (searchQuery) {
            query = query.textSearch('search_vector', searchQuery, {
                type: 'websearch',
                config: 'english'
            });
        }
        const { count, error } = await query;
        if (error)
            throw error;
        return count || 0;
    }
    // Get page data with optimizations
    async getPageData(options) {
        const { page, pageSize, sortBy, sortOrder, filters, searchQuery } = options;
        const offset = (page - 1) * pageSize;
        let query = optimizedSupabaseClient.getClient()
            .from(this.tableName)
            .select('*');
        // Apply filters
        query = this.applyFilters(query, filters);
        // Apply search if provided
        if (searchQuery) {
            query = query.textSearch('search_vector', searchQuery, {
                type: 'websearch',
                config: 'english'
            });
        }
        // Apply sorting
        query = query.order(sortBy, { ascending: sortOrder === 'asc' });
        // Apply pagination
        query = query.range(offset, offset + pageSize - 1);
        const { data, error } = await query;
        if (error)
            throw error;
        return data || [];
    }
    // Apply filters to query
    applyFilters(query, filters) {
        Object.entries(filters).forEach(([key, value]) => {
            if (value === null || value === undefined || value === '') {
                return;
            }
            if (Array.isArray(value)) {
                query = query.in(key, value);
            }
            else if (typeof value === 'string' && value.includes('%')) {
                query = query.ilike(key, value);
            }
            else if (key === 'date_from') {
                query = query.gte('created_at', value);
            }
            else if (key === 'date_to') {
                query = query.lte('created_at', value);
            }
            else if (key === 'tags' && Array.isArray(value)) {
                query = query.overlaps('tags', value);
            }
            else {
                query = query.eq(key, value);
            }
        });
        return query;
    }
    // Generate cache key
    generateCacheKey(options) {
        return `${this.tableName}-${JSON.stringify(options)}`;
    }
    // Get from cache
    getFromCache(key) {
        const cached = this.cache.get(key);
        if (!cached)
            return null;
        const now = Date.now();
        if (now - cached.timestamp > this.cacheTTL) {
            this.cache.delete(key);
            return null;
        }
        return cached.data;
    }
    // Set cache
    setCache(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
        // Cleanup old cache entries (keep cache size manageable)
        if (this.cache.size > 100) {
            const oldestKey = this.cache.keys().next().value;
            this.cache.delete(oldestKey);
        }
    }
    // Clear cache
    clearCache() {
        this.cache.clear();
    }
    // Get cache stats
    getCacheStats() {
        return {
            size: this.cache.size,
            entries: Array.from(this.cache.entries()).map(([key, value]) => ({
                key,
                age: Date.now() - value.timestamp,
                dataSize: JSON.stringify(value.data).length
            }))
        };
    }
}
// Specialized bookmark pagination with additional optimizations
export class BookmarkPagination extends OptimizedPagination {
    constructor(options = {}) {
        super('bookmarks', {
            defaultPageSize: 25,
            maxPageSize: 100,
            cacheTTL: 45000, // Slightly longer cache for bookmarks
            ...options
        });
    }
    // Override to add bookmark-specific optimizations
    async paginate(options) {
        // Add intelligent prefetching for common navigation patterns
        const result = await super.paginate(options);
        // Prefetch next page if close to end
        if (result.pagination.hasNext && options.page > result.pagination.totalPages - 2) {
            setTimeout(() => {
                super.paginate({
                    ...options,
                    page: options.page + 1
                });
            }, 100);
        }
        return result;
    }
}
// Infinite scroll pagination for better UX
export class InfiniteScrollPagination extends OptimizedPagination {
    loadedPages = new Set();
    allData = [];
    async loadMore(options) {
        const { reset = false } = options;
        if (reset) {
            this.loadedPages.clear();
            this.allData = [];
        }
        const page = reset ? 1 : Math.max(...this.loadedPages) + 1;
        const result = await this.paginate({
            ...options,
            page,
            pageSize: options.pageSize || 20
        });
        // Track loaded pages and accumulate data
        this.loadedPages.add(page);
        this.allData = reset ? result.data : [...this.allData, ...result.data];
        return {
            data: this.allData,
            hasMore: result.pagination.hasNext,
            total: result.pagination.total
        };
    }
    // Get current loaded data
    getLoadedData() {
        return [...this.allData];
    }
    // Clear loaded data
    clearLoadedData() {
        this.loadedPages.clear();
        this.allData = [];
    }
}
// Export default instances
export const bookmarkPagination = new BookmarkPagination();
export const infiniteScrollPagination = new InfiniteScrollPagination('default');
// Utility functions for pagination
export const createPaginationHook = (tableName) => {
    const pagination = new OptimizedPagination(tableName);
    return {
        paginate: (options) => pagination.paginate(options),
        clearCache: () => pagination.clearCache(),
        getCacheStats: () => pagination.getCacheStats()
    };
};
