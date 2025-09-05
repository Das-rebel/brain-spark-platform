// Collection-specific error handling utilities
export class CollectionError extends Error {
    code;
    details;
    constructor(message, code, details) {
        super(message);
        this.code = code;
        this.details = details;
        this.name = 'CollectionError';
    }
}
export const CollectionErrorCodes = {
    COLLECTION_NOT_FOUND: 'COLLECTION_NOT_FOUND',
    COLLECTION_ACCESS_DENIED: 'COLLECTION_ACCESS_DENIED',
    INVALID_COLLECTION_DATA: 'INVALID_COLLECTION_DATA',
    BOOKMARK_NOT_FOUND: 'BOOKMARK_NOT_FOUND',
    BOOKMARK_ALREADY_IN_COLLECTION: 'BOOKMARK_ALREADY_IN_COLLECTION',
    BOOKMARK_NOT_IN_COLLECTION: 'BOOKMARK_NOT_IN_COLLECTION',
    SMART_RULE_INVALID: 'SMART_RULE_INVALID',
    SHARING_PERMISSION_DENIED: 'SHARING_PERMISSION_DENIED',
    COLLECTION_LIMIT_EXCEEDED: 'COLLECTION_LIMIT_EXCEEDED',
    CIRCULAR_DEPENDENCY: 'CIRCULAR_DEPENDENCY',
    DRAG_DROP_FAILED: 'DRAG_DROP_FAILED',
    NETWORK_ERROR: 'NETWORK_ERROR',
    UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};
export const getCollectionErrorInfo = (error) => {
    if (error instanceof CollectionError) {
        return getErrorInfoByCode(error.code, error.message);
    }
    if (error instanceof Error) {
        // Try to infer error type from message
        const message = error.message.toLowerCase();
        if (message.includes('not found')) {
            return getErrorInfoByCode(CollectionErrorCodes.COLLECTION_NOT_FOUND, error.message);
        }
        if (message.includes('permission') || message.includes('access')) {
            return getErrorInfoByCode(CollectionErrorCodes.COLLECTION_ACCESS_DENIED, error.message);
        }
        if (message.includes('network') || message.includes('fetch')) {
            return getErrorInfoByCode(CollectionErrorCodes.NETWORK_ERROR, error.message);
        }
    }
    return getErrorInfoByCode(CollectionErrorCodes.UNKNOWN_ERROR, String(error));
};
const getErrorInfoByCode = (code, message) => {
    const errorMap = {
        [CollectionErrorCodes.COLLECTION_NOT_FOUND]: {
            message,
            userMessage: 'Collection not found. It may have been deleted or you may not have access.',
            recoverable: false,
            retryable: false,
        },
        [CollectionErrorCodes.COLLECTION_ACCESS_DENIED]: {
            message,
            userMessage: 'You do not have permission to access this collection.',
            recoverable: false,
            retryable: false,
        },
        [CollectionErrorCodes.INVALID_COLLECTION_DATA]: {
            message,
            userMessage: 'Invalid collection data. Please check your input and try again.',
            recoverable: true,
            retryable: false,
        },
        [CollectionErrorCodes.BOOKMARK_NOT_FOUND]: {
            message,
            userMessage: 'Bookmark not found. It may have been deleted.',
            recoverable: false,
            retryable: false,
        },
        [CollectionErrorCodes.BOOKMARK_ALREADY_IN_COLLECTION]: {
            message,
            userMessage: 'This bookmark is already in the collection.',
            recoverable: true,
            retryable: false,
        },
        [CollectionErrorCodes.BOOKMARK_NOT_IN_COLLECTION]: {
            message,
            userMessage: 'This bookmark is not in the specified collection.',
            recoverable: true,
            retryable: false,
        },
        [CollectionErrorCodes.SMART_RULE_INVALID]: {
            message,
            userMessage: 'Invalid smart rule configuration. Please check your rule settings.',
            recoverable: true,
            retryable: false,
        },
        [CollectionErrorCodes.SHARING_PERMISSION_DENIED]: {
            message,
            userMessage: 'You do not have permission to share this collection.',
            recoverable: false,
            retryable: false,
        },
        [CollectionErrorCodes.COLLECTION_LIMIT_EXCEEDED]: {
            message,
            userMessage: 'You have reached the maximum number of collections allowed.',
            recoverable: false,
            retryable: false,
        },
        [CollectionErrorCodes.CIRCULAR_DEPENDENCY]: {
            message,
            userMessage: 'Cannot create circular dependency between collections.',
            recoverable: true,
            retryable: false,
        },
        [CollectionErrorCodes.DRAG_DROP_FAILED]: {
            message,
            userMessage: 'Failed to move item. Please try again.',
            recoverable: true,
            retryable: true,
        },
        [CollectionErrorCodes.NETWORK_ERROR]: {
            message,
            userMessage: 'Network error. Please check your connection and try again.',
            recoverable: true,
            retryable: true,
        },
        [CollectionErrorCodes.UNKNOWN_ERROR]: {
            message,
            userMessage: 'An unexpected error occurred. Please try again.',
            recoverable: true,
            retryable: true,
        },
    };
    return {
        code,
        ...errorMap[code],
    };
};
export const createCollectionError = (code, message, details) => {
    const errorInfo = getErrorInfoByCode(code, message || '');
    return new CollectionError(message || errorInfo.userMessage, code, details);
};
// Helper functions for common error scenarios
export const throwNotFound = (resource, id) => {
    throw createCollectionError(CollectionErrorCodes.COLLECTION_NOT_FOUND, `${resource}${id ? ` with ID ${id}` : ''} not found`);
};
export const throwAccessDenied = (action, resource) => {
    throw createCollectionError(CollectionErrorCodes.COLLECTION_ACCESS_DENIED, `Access denied: Cannot ${action} ${resource}`);
};
export const throwInvalidData = (field, reason) => {
    throw createCollectionError(CollectionErrorCodes.INVALID_COLLECTION_DATA, `Invalid ${field}${reason ? `: ${reason}` : ''}`);
};
