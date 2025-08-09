/* Brain Spark Knowledge Management Platform - Pagination Utilities */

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
  pageSize: number;
  offset: number;
  limit: number;
}

export interface PaginationValidation {
  isValid: boolean;
  errors: string[];
}

export interface PaginationConfig {
  defaultPageSize: number;
  maxPageSize: number;
  minPageSize: number;
}

export class PaginationError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'PaginationError';
  }
}

export const DEFAULT_PAGINATION_CONFIG: PaginationConfig = {
  defaultPageSize: 20,
  maxPageSize: 100,
  minPageSize: 1,
};

/**
 * Calculate pagination metadata from current state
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
  pageSize: number
): PaginationRequest {
  return {
    page,
    pageSize,
    offset: (page - 1) * pageSize,
    limit: pageSize,
  };
}

/**
 * Validate pagination parameters
 */
export function validatePaginationParams(
  page: number,
  pageSize: number
): PaginationValidation {
  const errors: string[] = [];

  if (page < 1) {
    errors.push('Page number must be greater than 0');
  }

  if (pageSize < DEFAULT_PAGINATION_CONFIG.minPageSize) {
    errors.push(`Page size must be at least ${DEFAULT_PAGINATION_CONFIG.minPageSize}`);
  }

  if (pageSize > DEFAULT_PAGINATION_CONFIG.maxPageSize) {
    errors.push(`Page size cannot exceed ${DEFAULT_PAGINATION_CONFIG.maxPageSize}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Retry wrapper for pagination operations
 */
export async function withPaginationRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxRetries) {
        throw lastError;
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }

  throw lastError!;
}
