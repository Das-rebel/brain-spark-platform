/* Brain Spark Knowledge Management Platform - Pagination Utilities */
export class PaginationError extends Error {
    code;
    details;
    constructor(message, code, details) {
        super(message);
        this.code = code;
        this.details = details;
        this.name = 'PaginationError';
    }
}
export const DEFAULT_PAGINATION_CONFIG = {
    defaultPageSize: 20,
    maxPageSize: 100,
    minPageSize: 1,
};
/**
 * Calculate pagination metadata from current state
 */
export function calculatePaginationMetadata(currentPage, pageSize, totalItems) {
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
export function createPaginationRequest(page, pageSize) {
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
export function validatePaginationParams(page, pageSize) {
    const errors = [];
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
export async function withPaginationRetry(operation, maxRetries = 3, delay = 1000) {
    let lastError;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await operation();
        }
        catch (error) {
            lastError = error;
            if (attempt === maxRetries) {
                throw lastError;
            }
            // Wait before retrying
            await new Promise(resolve => setTimeout(resolve, delay * attempt));
        }
    }
    throw lastError;
}
