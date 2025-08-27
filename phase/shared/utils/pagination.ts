/**
 * Shared pagination utilities and configuration for Brain Spark Platform
 * Used across Web, Android, and iOS platforms
 */

export interface PaginationConfig {
  defaultPageSize: number;
  maxPageSize: number;
  pageSizeOptions: number[];
  maxPages: number;
}

export interface PaginationMetadata {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  startIndex: number;
  endIndex: number;
}

export interface PaginationRequest {
  page: number;
  limit: number;
  offset?: number;
}

export interface PaginationResponse<T> {
  data: T[];
  metadata: PaginationMetadata;
  success: boolean;
  error?: string;
}

// Default pagination configuration
export const DEFAULT_PAGINATION_CONFIG: PaginationConfig = {
  defaultPageSize: 20,
  maxPageSize: 100,
  pageSizeOptions: [10, 20, 50, 100],
  maxPages: 1000, // For safety with large datasets
};

/**
 * Calculate pagination metadata from basic parameters
 */
export function calculatePaginationMetadata(
  currentPage: number,
  pageSize: number,
  totalItems: number
): PaginationMetadata {
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize - 1, totalItems - 1);
  
  return {
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    hasNext: currentPage < totalPages,
    hasPrevious: currentPage > 1,
    startIndex,
    endIndex,
  };
}

/**
 * Create a pagination request object
 */
export function createPaginationRequest(
  page: number,
  limit: number
): PaginationRequest {
  const offset = (page - 1) * limit;
  
  return {
    page: Math.max(1, page),
    limit: Math.min(limit, DEFAULT_PAGINATION_CONFIG.maxPageSize),
    offset: Math.max(0, offset),
  };
}

/**
 * Validate pagination parameters
 */
export function validatePaginationParams(
  page: number,
  limit: number,
  config: PaginationConfig = DEFAULT_PAGINATION_CONFIG
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (page < 1) {
    errors.push('Page number must be greater than 0');
  }
  
  if (limit < 1) {
    errors.push('Page size must be greater than 0');
  }
  
  if (limit > config.maxPageSize) {
    errors.push(`Page size cannot exceed ${config.maxPageSize}`);
  }
  
  if (page > config.maxPages) {
    errors.push(`Page number cannot exceed ${config.maxPages}`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Generate page number array for pagination controls
 */
export function generatePageNumbers(
  currentPage: number,
  totalPages: number,
  maxVisiblePages: number = 7
): (number | 'ellipsis')[] {
  if (totalPages <= maxVisiblePages) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  
  const half = Math.floor(maxVisiblePages / 2);
  let startPage = Math.max(1, currentPage - half);
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
  
  // Adjust if we're near the end
  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }
  
  const pages: (number | 'ellipsis')[] = [];
  
  // Always show first page
  if (startPage > 1) {
    pages.push(1);
    if (startPage > 2) {
      pages.push('ellipsis');
    }
  }
  
  // Add visible pages
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }
  
  // Always show last page
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      pages.push('ellipsis');
    }
    pages.push(totalPages);
  }
  
  return pages;
}

/**
 * Calculate offset for database queries
 */
export function calculateOffset(page: number, limit: number): number {
  return (Math.max(1, page) - 1) * limit;
}

/**
 * Format pagination info text (e.g., "Showing 1-20 of 150 items")
 */
export function formatPaginationInfo(metadata: PaginationMetadata): string {
  const { startIndex, endIndex, totalItems } = metadata;
  
  if (totalItems === 0) {
    return 'No items found';
  }
  
  if (totalItems === 1) {
    return '1 item';
  }
  
  return `Showing ${startIndex + 1}-${endIndex + 1} of ${totalItems} items`;
}

/**
 * Platform-specific pagination adapters
 */
export const PaginationAdapters = {
  web: {
    /**
     * Convert to react-paginate format
     */
    toReactPaginate: (metadata: PaginationMetadata) => ({
      pageCount: metadata.totalPages,
      marginPagesDisplayed: 1,
      pageRangeDisplayed: 5,
      previousLabel: '‹ Previous',
      nextLabel: 'Next ›',
      breakLabel: '...',
      containerClassName: 'pagination',
      activeClassName: 'active',
      disabledClassName: 'disabled',
    }),
  },
  
  android: {
    /**
     * Convert to Android Paging 3 format
     */
    toPagingConfig: (config: PaginationConfig) => ({
      pageSize: config.defaultPageSize,
      prefetchDistance: config.defaultPageSize / 2,
      enablePlaceholders: true,
      initialLoadSize: config.defaultPageSize * 2,
      maxSize: config.maxPageSize * 3,
    }),
  },
  
  ios: {
    /**
     * Convert to iOS pagination format
     */
    toTableViewConfig: (config: PaginationConfig) => ({
      pageSize: config.defaultPageSize,
      prefetchThreshold: 5,
      batchSize: Math.min(config.defaultPageSize, 50),
      enableInfiniteScroll: true,
    }),
  },
} as const;

/**
 * Error handling utilities for pagination
 */
export class PaginationError extends Error {
  constructor(
    message: string,
    public code: 'INVALID_PAGE' | 'INVALID_LIMIT' | 'FETCH_FAILED' | 'TIMEOUT',
    public metadata?: Record<string, any>
  ) {
    super(message);
    this.name = 'PaginationError';
  }
}

/**
 * Retry mechanism for failed pagination requests
 */
export async function withPaginationRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, attempt)));
      }
    }
  }
  
  throw new PaginationError(
    `Failed after ${maxRetries} attempts: ${lastError.message}`,
    'FETCH_FAILED',
    { originalError: lastError, attempts: maxRetries }
  );
}