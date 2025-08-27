import { useState, useCallback, useMemo, useEffect } from 'react';
import { 
  calculatePaginationMetadata,
  createPaginationRequest,
  validatePaginationParams,
  DEFAULT_PAGINATION_CONFIG,
  PaginationError,
  withPaginationRetry
} from '../lib/pagination';
import type { 
  PaginationMetadata, 
  PaginationRequest
} from '../lib/pagination';

export interface UsePaginationOptions {
  initialPage?: number;
  initialPageSize?: number;
  maxRetries?: number;
  retryDelay?: number;
}

export interface UsePaginationReturn<T> {
  // State
  currentPage: number;
  pageSize: number;
  data: T[];
  metadata: PaginationMetadata;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  nextPage: () => void;
  previousPage: () => void;
  refresh: () => Promise<void>;
  reset: () => void;
  
  // Utilities
  paginationRequest: PaginationRequest;
  canGoNext: boolean;
  canGoPrevious: boolean;
}

export interface PaginationDataSource<T> {
  (request: PaginationRequest): Promise<{
    data: T[];
    totalItems: number;
  }>;
}

/**
 * Custom hook for managing pagination state and data fetching
 */
export function usePagination<T>(
  dataSource: PaginationDataSource<T>,
  options: UsePaginationOptions = {}
): UsePaginationReturn<T> {
  const {
    initialPage = 1,
    initialPageSize = DEFAULT_PAGINATION_CONFIG.defaultPageSize,
    maxRetries = 3,
    retryDelay = 1000,
  } = options;

  // State
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [data, setData] = useState<T[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Memoized values
  const paginationRequest = useMemo(() => 
    createPaginationRequest(currentPage, pageSize), 
    [currentPage, pageSize]
  );

  const metadata = useMemo(() => 
    calculatePaginationMetadata(currentPage, pageSize, totalItems),
    [currentPage, pageSize, totalItems]
  );

  const canGoNext = metadata.hasNext;
  const canGoPrevious = metadata.hasPrevious;

  // Data fetching function
  const fetchData = useCallback(async (page: number, size: number) => {
    // Validate parameters
    const validation = validatePaginationParams(page, size);
    if (!validation.isValid) {
      throw new PaginationError(
        validation.errors.join(', '),
        'INVALID_PAGE',
        { page, size, errors: validation.errors }
      );
    }

    setIsLoading(true);
    setError(null);

    try {
      const request = createPaginationRequest(page, size);
      
      const result = await withPaginationRetry(
        () => dataSource(request),
        maxRetries,
        retryDelay
      );

      setData(result.data);
      setTotalItems(result.totalItems);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data';
      setError(errorMessage);
      console.error('Pagination fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [dataSource, maxRetries, retryDelay]);

  // Actions
  const setPage = useCallback((page: number) => {
    if (page !== currentPage && page >= 1 && page <= metadata.totalPages) {
      setCurrentPage(page);
    }
  }, [currentPage, metadata.totalPages]);

  const setPageSizeAndFetch = useCallback((size: number) => {
    if (size !== pageSize && size > 0) {
      setPageSize(size);
      // Reset to first page when changing page size
      setCurrentPage(1);
    }
  }, [pageSize]);

  const nextPage = useCallback(() => {
    if (canGoNext) {
      setPage(currentPage + 1);
    }
  }, [canGoNext, currentPage, setPage]);

  const previousPage = useCallback(() => {
    if (canGoPrevious) {
      setPage(currentPage - 1);
    }
  }, [canGoPrevious, currentPage, setPage]);

  const refresh = useCallback(async () => {
    await fetchData(currentPage, pageSize);
  }, [fetchData, currentPage, pageSize]);

  const reset = useCallback(() => {
    setCurrentPage(initialPage);
    setPageSize(initialPageSize);
    setData([]);
    setTotalItems(0);
    setError(null);
  }, [initialPage, initialPageSize]);

  // Effect to fetch data when page or page size changes
  useEffect(() => {
    fetchData(currentPage, pageSize);
  }, [currentPage, pageSize, fetchData]);

  return {
    // State
    currentPage,
    pageSize,
    data,
    metadata,
    isLoading,
    error,
    
    // Actions
    setPage,
    setPageSize: setPageSizeAndFetch,
    nextPage,
    previousPage,
    refresh,
    reset,
    
    // Utilities
    paginationRequest,
    canGoNext,
    canGoPrevious,
  };
}

/**
 * Hook for client-side pagination (when all data is available)
 */
export function useClientPagination<T>(
  allData: T[],
  options: Omit<UsePaginationOptions, 'maxRetries' | 'retryDelay'> = {}
): Omit<UsePaginationReturn<T>, 'refresh' | 'isLoading' | 'error'> {
  const {
    initialPage = 1,
    initialPageSize = DEFAULT_PAGINATION_CONFIG.defaultPageSize,
  } = options;

  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = allData.length;
  
  const metadata = useMemo(() => 
    calculatePaginationMetadata(currentPage, pageSize, totalItems),
    [currentPage, pageSize, totalItems]
  );

  const data = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return allData.slice(startIndex, endIndex);
  }, [allData, currentPage, pageSize]);

  const paginationRequest = useMemo(() => 
    createPaginationRequest(currentPage, pageSize), 
    [currentPage, pageSize]
  );

  const canGoNext = metadata.hasNext;
  const canGoPrevious = metadata.hasPrevious;

  const setPage = useCallback((page: number) => {
    if (page !== currentPage && page >= 1 && page <= metadata.totalPages) {
      setCurrentPage(page);
    }
  }, [currentPage, metadata.totalPages]);

  const setPageSizeAndReset = useCallback((size: number) => {
    if (size !== pageSize && size > 0) {
      setPageSize(size);
      setCurrentPage(1); // Reset to first page
    }
  }, [pageSize]);

  const nextPage = useCallback(() => {
    if (canGoNext) {
      setPage(currentPage + 1);
    }
  }, [canGoNext, currentPage, setPage]);

  const previousPage = useCallback(() => {
    if (canGoPrevious) {
      setPage(currentPage - 1);
    }
  }, [canGoPrevious, currentPage, setPage]);

  const reset = useCallback(() => {
    setCurrentPage(initialPage);
    setPageSize(initialPageSize);
  }, [initialPage, initialPageSize]);

  return {
    // State
    currentPage,
    pageSize,
    data,
    metadata,
    
    // Actions
    setPage,
    setPageSize: setPageSizeAndReset,
    nextPage,
    previousPage,
    reset,
    
    // Utilities
    paginationRequest,
    canGoNext,
    canGoPrevious,
  };
}