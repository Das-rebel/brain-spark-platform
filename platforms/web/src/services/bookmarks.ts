/**
 * Advanced Bookmark Management Service
 * Comprehensive bookmark operations with AI integration, real-time sync, and advanced features
 */

import { DatabaseService } from './database';
import { realtimeService } from './realtime';
import { aiService } from './ai/AIService';
import type {
  Bookmark,
  CreateBookmarkData,
  UpdateBookmarkData,
  BookmarkFilters,
  BookmarkStats,
  PaginatedResult,
  DatabaseError,
  BookmarkCollection
} from '../types/database';

// Advanced bookmark types for enhanced functionality
export interface BookmarkProgress {
  bookmarkId: string;
  userId: string;
  readingProgress: number;
  timeSpent: number;
  lastPosition: string | null;
  notes: string[];
  highlights: BookmarkHighlight[];
  createdAt: string;
  updatedAt: string;
}

export interface BookmarkHighlight {
  id: string;
  text: string;
  position: string;
  color: string;
  note?: string;
  createdAt: string;
}

export interface BookmarkAnalytics {
  bookmarkId: string;
  views: number;
  timeSpent: number;
  completionRate: number;
  shareCount: number;
  lastAccessed: string;
  accessHistory: AccessEvent[];
}

export interface AccessEvent {
  timestamp: string;
  duration: number;
  device: string;
  location?: string;
}

export interface BulkOperation {
  operationType: 'update' | 'delete' | 'move' | 'tag' | 'categorize';
  bookmarkIds: string[];
  data?: any;
  progress?: {
    total: number;
    completed: number;
    errors: string[];
  };
}

export interface BookmarkValidation {
  isValid: boolean;
  issues: ValidationIssue[];
  suggestions: string[];
}

export interface ValidationIssue {
  type: 'broken_link' | 'duplicate' | 'missing_metadata' | 'low_quality';
  severity: 'low' | 'medium' | 'high';
  description: string;
  autoFixable: boolean;
}

export interface SmartCollection {
  id: string;
  name: string;
  rules: CollectionRule[];
  autoUpdate: boolean;
  matchedBookmarks: number;
}

export interface CollectionRule {
  field: keyof Bookmark;
  operator: 'contains' | 'equals' | 'starts_with' | 'ends_with' | 'matches_regex';
  value: string;
  caseSensitive?: boolean;
}

export interface DuplicateGroup {
  originalBookmark: Bookmark;
  duplicates: Bookmark[];
  similarity: number;
  suggestedAction: 'merge' | 'keep_separate' | 'archive_duplicates';
}

/**
 * Enhanced Bookmark Service with advanced operations and AI integration
 */
export class BookmarkService {
  private progressCache = new Map<string, BookmarkProgress>();
  private analyticsCache = new Map<string, BookmarkAnalytics>();
  private bulkOperations = new Map<string, BulkOperation>();

  constructor() {
    this.initializeRealtimeSync();
  }

  // =====================================================
  // CORE BOOKMARK OPERATIONS
  // =====================================================

  /**
   * Create a new bookmark with enhanced metadata and AI analysis
   */
  async createBookmark(
    bookmarkData: CreateBookmarkData,
    options: {
      analyzeContent?: boolean;
      extractMetadata?: boolean;
      detectDuplicates?: boolean;
      generateTags?: boolean;
      categorize?: boolean;
    } = {}
  ): Promise<Bookmark> {
    const {
      analyzeContent = true,
      extractMetadata = true,
      detectDuplicates = true,
      generateTags = true,
      categorize = true
    } = options;

    try {
      // Create the bookmark first
      const bookmark = await DatabaseService.createBookmark(bookmarkData);

      // Perform asynchronous enhancements in parallel
      const enhancements = await Promise.allSettled([
        analyzeContent ? this.enhanceWithAIAnalysis(bookmark) : null,
        extractMetadata ? this.extractAndUpdateMetadata(bookmark) : null,
        detectDuplicates ? this.checkForDuplicates(bookmark) : null,
        generateTags && bookmark.user_id ? aiService.suggestTags(bookmark, [], bookmark.user_id) : null,
        categorize && bookmark.user_id ? aiService.categorizeBookmark(bookmark, [], bookmark.user_id) : null,
      ]);

      // Apply successful enhancements
      const updates: UpdateBookmarkData = {};
      let hasUpdates = false;

      // Process AI analysis results
      if (enhancements[0].status === 'fulfilled' && enhancements[0].value) {
        const analysis = enhancements[0].value;
        updates.content = analysis.content || updates.content;
        updates.word_count = analysis.wordCount || updates.word_count;
        updates.reading_time_minutes = analysis.readingTime || updates.reading_time_minutes;
        hasUpdates = true;
      }

      // Process metadata extraction
      if (enhancements[1].status === 'fulfilled' && enhancements[1].value) {
        const metadata = enhancements[1].value;
        updates.description = metadata.description || updates.description;
        updates.image_url = metadata.imageUrl || updates.image_url;
        updates.favicon_url = metadata.faviconUrl || updates.favicon_url;
        updates.author_name = metadata.author || updates.author_name;
        updates.published_at = metadata.publishedAt || updates.published_at;
        hasUpdates = true;
      }

      // Process AI-generated tags
      if (enhancements[3].status === 'fulfilled' && enhancements[3].value) {
        const suggestedTags = enhancements[3].value;
        const highConfidenceTags = suggestedTags
          .filter(tag => tag.confidence > 0.7)
          .map(tag => tag.tag);
        
        if (highConfidenceTags.length > 0) {
          updates.tags = [...(bookmark.tags || []), ...highConfidenceTags];
          hasUpdates = true;
        }
      }

      // Apply updates if any
      let finalBookmark = bookmark;
      if (hasUpdates) {
        finalBookmark = await DatabaseService.updateBookmark(bookmark.id, updates);
      }

      // Emit real-time event
      this.emitBookmarkEvent('bookmark_created', finalBookmark);

      // Handle duplicate detection
      if (enhancements[2].status === 'fulfilled' && enhancements[2].value) {
        const duplicates = enhancements[2].value;
        if (duplicates.length > 0) {
          this.emitBookmarkEvent('duplicates_detected', { bookmark: finalBookmark, duplicates });
        }
      }

      return finalBookmark;
    } catch (error) {
      console.error('Error creating bookmark:', error);
      throw error;
    }
  }

  /**
   * Update bookmark with optimistic updates and conflict resolution
   */
  async updateBookmark(
    bookmarkId: string,
    updates: UpdateBookmarkData,
    options: {
      optimistic?: boolean;
      reanalyze?: boolean;
      userId?: string;
    } = {}
  ): Promise<Bookmark> {
    const { optimistic = true, reanalyze = false, userId } = options;

    try {
      // Perform optimistic update if enabled
      if (optimistic) {
        const original = await DatabaseService.getBookmark(bookmarkId);
        if (original) {
          const optimisticUpdate = { ...original, ...updates, updated_at: new Date().toISOString() };
          this.emitBookmarkEvent('bookmark_updated_optimistic', optimisticUpdate);
        }
      }

      // Perform actual update
      const updatedBookmark = await DatabaseService.updateBookmark(bookmarkId, updates);

      // Re-analyze if content changed and requested
      if (reanalyze && (updates.content || updates.url) && userId) {
        this.enhanceWithAIAnalysis(updatedBookmark).catch(error => {
          console.error('Error re-analyzing bookmark:', error);
        });
      }

      // Emit real-time event
      this.emitBookmarkEvent('bookmark_updated', updatedBookmark);

      return updatedBookmark;
    } catch (error) {
      console.error('Error updating bookmark:', error);
      throw error;
    }
  }

  /**
   * Delete bookmark with cleanup
   */
  async deleteBookmark(bookmarkId: string): Promise<void> {
    try {
      // Get bookmark for cleanup
      const bookmark = await DatabaseService.getBookmark(bookmarkId);
      if (!bookmark) {
        throw new Error('Bookmark not found');
      }

      // Cleanup related data
      await Promise.allSettled([
        this.cleanupBookmarkProgress(bookmarkId),
        this.cleanupBookmarkAnalytics(bookmarkId),
        this.removeFromSmartCollections(bookmarkId),
      ]);

      // Delete the bookmark
      await DatabaseService.deleteBookmark(bookmarkId);

      // Emit real-time event
      this.emitBookmarkEvent('bookmark_deleted', { id: bookmarkId });
    } catch (error) {
      console.error('Error deleting bookmark:', error);
      throw error;
    }
  }

  /**
   * Get bookmarks with advanced filtering and sorting
   */
  async getBookmarks(
    userId: string,
    filters: BookmarkFilters & {
      sortBy?: keyof Bookmark;
      sortOrder?: 'asc' | 'desc';
      includeAnalytics?: boolean;
      includeProgress?: boolean;
    } = {},
    page: number = 1,
    limit: number = 25
  ): Promise<PaginatedResult<Bookmark & { analytics?: BookmarkAnalytics; progress?: BookmarkProgress }>> {
    try {
      const { includeAnalytics, includeProgress, ...dbFilters } = filters;
      
      // Get bookmarks from database
      const result = await DatabaseService.getBookmarks(userId, dbFilters, page, limit);

      // Enhance with additional data if requested
      if (includeAnalytics || includeProgress) {
        const enhancedData = await Promise.all(
          result.data.map(async (bookmark) => {
            const enhanced = { ...bookmark } as any;
            
            if (includeAnalytics) {
              enhanced.analytics = await this.getBookmarkAnalytics(bookmark.id);
            }
            
            if (includeProgress) {
              enhanced.progress = await this.getBookmarkProgress(bookmark.id, userId);
            }
            
            return enhanced;
          })
        );

        result.data = enhancedData;
      }

      return result;
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
      throw error;
    }
  }

  // =====================================================
  // READING PROGRESS AND ANALYTICS
  // =====================================================

  /**
   * Update reading progress for a bookmark
   */
  async updateReadingProgress(
    bookmarkId: string,
    userId: string,
    progress: Partial<BookmarkProgress>
  ): Promise<BookmarkProgress> {
    try {
      const existing = await this.getBookmarkProgress(bookmarkId, userId);
      const updated: BookmarkProgress = {
        bookmarkId,
        userId,
        readingProgress: progress.readingProgress ?? existing?.readingProgress ?? 0,
        timeSpent: (existing?.timeSpent ?? 0) + (progress.timeSpent ?? 0),
        lastPosition: progress.lastPosition ?? existing?.lastPosition ?? null,
        notes: progress.notes ?? existing?.notes ?? [],
        highlights: progress.highlights ?? existing?.highlights ?? [],
        createdAt: existing?.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Cache the progress
      this.progressCache.set(`${bookmarkId}_${userId}`, updated);

      // Update bookmark read status based on progress
      if (updated.readingProgress >= 100) {
        await this.updateBookmark(bookmarkId, { 
          read_status: 'completed',
          last_accessed_at: new Date().toISOString()
        });
      } else if (updated.readingProgress > 0) {
        await this.updateBookmark(bookmarkId, { 
          read_status: 'reading',
          reading_progress: updated.readingProgress,
          last_accessed_at: new Date().toISOString()
        });
      }

      // Emit real-time event
      this.emitBookmarkEvent('reading_progress_updated', updated);

      return updated;
    } catch (error) {
      console.error('Error updating reading progress:', error);
      throw error;
    }
  }

  /**
   * Get reading progress for a bookmark
   */
  async getBookmarkProgress(bookmarkId: string, userId: string): Promise<BookmarkProgress | null> {
    const cacheKey = `${bookmarkId}_${userId}`;
    
    // Check cache first
    if (this.progressCache.has(cacheKey)) {
      return this.progressCache.get(cacheKey) || null;
    }

    try {
      // In a real implementation, this would query the database
      // For now, we'll simulate with cache
      return null;
    } catch (error) {
      console.error('Error fetching bookmark progress:', error);
      return null;
    }
  }

  /**
   * Get bookmark analytics
   */
  async getBookmarkAnalytics(bookmarkId: string): Promise<BookmarkAnalytics | null> {
    // Check cache first
    if (this.analyticsCache.has(bookmarkId)) {
      return this.analyticsCache.get(bookmarkId) || null;
    }

    try {
      // In a real implementation, this would query the analytics database
      // For now, we'll simulate basic analytics
      const analytics: BookmarkAnalytics = {
        bookmarkId,
        views: Math.floor(Math.random() * 100),
        timeSpent: Math.floor(Math.random() * 3600),
        completionRate: Math.random() * 100,
        shareCount: Math.floor(Math.random() * 10),
        lastAccessed: new Date().toISOString(),
        accessHistory: [],
      };

      this.analyticsCache.set(bookmarkId, analytics);
      return analytics;
    } catch (error) {
      console.error('Error fetching bookmark analytics:', error);
      return null;
    }
  }

  // =====================================================
  // BULK OPERATIONS
  // =====================================================

  /**
   * Perform bulk operations on bookmarks
   */
  async performBulkOperation(
    operationType: BulkOperation['operationType'],
    bookmarkIds: string[],
    data: any = {},
    onProgress?: (completed: number, total: number, errors: string[]) => void
  ): Promise<BulkOperation> {
    const operationId = `bulk_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const operation: BulkOperation = {
      operationType,
      bookmarkIds,
      data,
      progress: {
        total: bookmarkIds.length,
        completed: 0,
        errors: [],
      },
    };

    this.bulkOperations.set(operationId, operation);

    try {
      // Process bookmarks in batches to avoid overwhelming the system
      const batchSize = 10;
      for (let i = 0; i < bookmarkIds.length; i += batchSize) {
        const batch = bookmarkIds.slice(i, i + batchSize);
        
        await Promise.allSettled(
          batch.map(async (bookmarkId) => {
            try {
              switch (operationType) {
                case 'update':
                  await this.updateBookmark(bookmarkId, data);
                  break;
                case 'delete':
                  await this.deleteBookmark(bookmarkId);
                  break;
                case 'move':
                  await this.updateBookmark(bookmarkId, { collection_id: data.collectionId });
                  break;
                case 'tag':
                  const bookmark = await DatabaseService.getBookmark(bookmarkId);
                  if (bookmark) {
                    const newTags = [...(bookmark.tags || []), ...data.tags];
                    await this.updateBookmark(bookmarkId, { tags: newTags });
                  }
                  break;
                case 'categorize':
                  if (data.userId) {
                    const bookmark = await DatabaseService.getBookmark(bookmarkId);
                    if (bookmark) {
                      const category = await aiService.categorizeBookmark(bookmark, [], data.userId);
                      await this.updateBookmark(bookmarkId, { 
                        metadata: { ...bookmark.metadata, aiCategory: category.category }
                      });
                    }
                  }
                  break;
              }
              
              operation.progress!.completed++;
            } catch (error) {
              operation.progress!.errors.push(`${bookmarkId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
          })
        );

        // Report progress
        onProgress?.(operation.progress!.completed, operation.progress!.total, operation.progress!.errors);

        // Small delay between batches
        if (i + batchSize < bookmarkIds.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      // Emit completion event
      this.emitBookmarkEvent('bulk_operation_completed', operation);

      return operation;
    } catch (error) {
      console.error('Error performing bulk operation:', error);
      throw error;
    }
  }

  /**
   * Get bulk operation status
   */
  getBulkOperationStatus(operationId: string): BulkOperation | null {
    return this.bulkOperations.get(operationId) || null;
  }

  // =====================================================
  // VALIDATION AND HEALTH CHECKS
  // =====================================================

  /**
   * Validate bookmark and check for issues
   */
  async validateBookmark(bookmarkId: string): Promise<BookmarkValidation> {
    try {
      const bookmark = await DatabaseService.getBookmark(bookmarkId);
      if (!bookmark) {
        return {
          isValid: false,
          issues: [{ type: 'missing_metadata', severity: 'high', description: 'Bookmark not found', autoFixable: false }],
          suggestions: ['Bookmark may have been deleted'],
        };
      }

      const issues: ValidationIssue[] = [];
      const suggestions: string[] = [];

      // Check for broken links
      try {
        const response = await fetch(bookmark.url, { method: 'HEAD' });
        if (!response.ok) {
          issues.push({
            type: 'broken_link',
            severity: 'high',
            description: `URL returns ${response.status}: ${response.statusText}`,
            autoFixable: false,
          });
          suggestions.push('Consider updating the URL or archiving the bookmark');
        }
      } catch (error) {
        issues.push({
          type: 'broken_link',
          severity: 'high',
          description: 'URL is not accessible',
          autoFixable: false,
        });
      }

      // Check for missing metadata
      if (!bookmark.title || bookmark.title.trim().length === 0) {
        issues.push({
          type: 'missing_metadata',
          severity: 'medium',
          description: 'Missing or empty title',
          autoFixable: true,
        });
        suggestions.push('Extract title from URL or page content');
      }

      if (!bookmark.description) {
        issues.push({
          type: 'missing_metadata',
          severity: 'low',
          description: 'Missing description',
          autoFixable: true,
        });
        suggestions.push('Generate description from page content');
      }

      return {
        isValid: issues.length === 0,
        issues,
        suggestions,
      };
    } catch (error) {
      console.error('Error validating bookmark:', error);
      return {
        isValid: false,
        issues: [{ type: 'missing_metadata', severity: 'high', description: 'Validation failed', autoFixable: false }],
        suggestions: ['Try validating again later'],
      };
    }
  }

  /**
   * Check for duplicate bookmarks
   */
  async checkForDuplicates(bookmark: Bookmark): Promise<DuplicateGroup[]> {
    try {
      // Get user's bookmarks for comparison
      const userBookmarks = await DatabaseService.getBookmarks(
        bookmark.user_id,
        { is_archived: false },
        1,
        1000 // Get a reasonable number for duplicate detection
      );

      const candidates = userBookmarks.data.filter(b => b.id !== bookmark.id);
      
      if (candidates.length === 0) {
        return [];
      }

      // Use AI service for duplicate detection
      const duplicates = await aiService.detectDuplicates(bookmark, candidates, bookmark.user_id);
      
      if (duplicates.length === 0) {
        return [];
      }

      // Group duplicates by similarity
      const groups: DuplicateGroup[] = [];
      const processed = new Set<string>();

      for (const duplicate of duplicates) {
        if (processed.has(duplicate.duplicateId)) {
          continue;
        }

        const duplicateBookmark = candidates.find(c => c.id === duplicate.duplicateId);
        if (!duplicateBookmark) {
          continue;
        }

        const group: DuplicateGroup = {
          originalBookmark: bookmark,
          duplicates: [duplicateBookmark],
          similarity: duplicate.similarity,
          suggestedAction: duplicate.suggestedAction as DuplicateGroup['suggestedAction'],
        };

        groups.push(group);
        processed.add(duplicate.duplicateId);
      }

      return groups;
    } catch (error) {
      console.error('Error checking for duplicates:', error);
      return [];
    }
  }

  // =====================================================
  // PRIVATE METHODS
  // =====================================================

  private async initializeRealtimeSync(): Promise<void> {
    // Subscribe to bookmark changes for real-time updates
    realtimeService.subscribe(
      'bookmarks',
      (payload, eventType) => {
        if (eventType === 'INSERT') {
          this.emitBookmarkEvent('bookmark_created', payload.new);
        } else if (eventType === 'UPDATE') {
          this.emitBookmarkEvent('bookmark_updated', payload.new);
        } else if (eventType === 'DELETE') {
          this.emitBookmarkEvent('bookmark_deleted', { id: payload.old.id });
        }
      }
    );
  }

  private async enhanceWithAIAnalysis(bookmark: Bookmark): Promise<any> {
    if (!bookmark.content && !bookmark.description) {
      return null;
    }

    try {
      // This would integrate with a content analysis service
      // For now, we'll return a simulated response
      return {
        content: bookmark.content || bookmark.description,
        wordCount: bookmark.word_count || Math.floor(Math.random() * 1000) + 100,
        readingTime: bookmark.reading_time_minutes || Math.floor(Math.random() * 10) + 1,
      };
    } catch (error) {
      console.error('Error enhancing with AI analysis:', error);
      return null;
    }
  }

  private async extractAndUpdateMetadata(bookmark: Bookmark): Promise<any> {
    try {
      // This would integrate with a web scraping service
      // For now, we'll return simulated metadata
      return {
        description: `Auto-generated description for ${bookmark.title}`,
        imageUrl: null,
        faviconUrl: `${new URL(bookmark.url).origin}/favicon.ico`,
        author: null,
        publishedAt: null,
      };
    } catch (error) {
      console.error('Error extracting metadata:', error);
      return null;
    }
  }

  private async cleanupBookmarkProgress(bookmarkId: string): Promise<void> {
    // Remove from cache
    const keys = Array.from(this.progressCache.keys()).filter(key => key.startsWith(bookmarkId));
    keys.forEach(key => this.progressCache.delete(key));
    
    // In a real implementation, this would also clean up the database
  }

  private async cleanupBookmarkAnalytics(bookmarkId: string): Promise<void> {
    // Remove from cache
    this.analyticsCache.delete(bookmarkId);
    
    // In a real implementation, this would also clean up the analytics database
  }

  private async removeFromSmartCollections(bookmarkId: string): Promise<void> {
    // In a real implementation, this would remove the bookmark from any smart collections
    // that might include it based on rules
  }

  private emitBookmarkEvent(eventType: string, data: any): void {
    // Emit events through the realtime service
    try {
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent(`bookmark:${eventType}`, { detail: data }));
      }
    } catch (error) {
      console.error('Error emitting bookmark event:', error);
    }
  }
}

// Export singleton instance
export const bookmarkService = new BookmarkService();
export default BookmarkService;