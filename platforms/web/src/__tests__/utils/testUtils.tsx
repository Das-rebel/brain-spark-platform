import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Test-specific QueryClient configuration
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
    logger: {
      log: console.log,
      warn: console.warn,
      error: () => {}, // Suppress errors in tests
    },
  });

// Custom render function with providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  route?: string;
}

const customRender = (
  ui: ReactElement,
  { route = '/', ...options }: CustomRenderOptions = {}
) => {
  const queryClient = createTestQueryClient();

  const AllTheProviders: React.FC<{ children: React.ReactNode }> = ({
    children,
  }) => {
    return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>{children}</BrowserRouter>
      </QueryClientProvider>
    );
  };

  return render(ui, { wrapper: AllTheProviders, ...options });
};

// Re-export everything from testing library
export * from '@testing-library/react';
export { customRender as render };

// Database test utilities
export class DatabaseTestUtils {
  static async setupTestData() {
    // Mock setup for database tests
    return {
      userId: 'test-user-id',
      bookmarks: [
        {
          id: 'test-bookmark-1',
          title: 'Test Bookmark 1',
          url: 'https://example.com/test1',
          description: 'Test description 1',
          tags: ['test', 'bookmark'],
          created_at: new Date().toISOString(),
          user_id: 'test-user-id',
        },
      ],
    };
  }

  static async cleanupTestData() {
    // Mock cleanup for database tests
    return true;
  }

  static async resetDatabase() {
    // Mock database reset
    return true;
  }
}

// Mock data generators
export const createMockBookmark = (overrides = {}) => ({
  id: `mock-bookmark-${Date.now()}`,
  title: 'Mock Bookmark',
  url: 'https://example.com/mock',
  description: 'Mock bookmark description',
  tags: ['mock', 'test'],
  created_at: new Date().toISOString(),
  user_id: 'mock-user-id',
  isRead: false,
  isFavorite: false,
  ...overrides,
});

export const createMockUser = (overrides = {}) => ({
  id: 'mock-user-id',
  email: 'test@example.com',
  name: 'Test User',
  avatar_url: null,
  created_at: new Date().toISOString(),
  ...overrides,
});

// Async utilities
export const waitForNextTick = () => new Promise(resolve => setTimeout(resolve, 0));

export const waitForMs = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Form testing utilities
export const fillFormField = (field: HTMLElement, value: string) => {
  fireEvent.change(field, { target: { value } });
};

export const submitForm = (form: HTMLElement) => {
  fireEvent.submit(form);
};

// API response mocks
export const mockApiResponse = <T>(data: T, status = 200) => ({
  data,
  status,
  statusText: status === 200 ? 'OK' : 'Error',
});

export const mockApiError = (message: string, status = 500) => ({
  error: { message },
  status,
  statusText: 'Internal Server Error',
});

// Local storage mock
export const mockLocalStorage = () => {
  const store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      Object.keys(store).forEach(key => delete store[key]);
    },
  };
};

// Performance testing utilities
export const measurePerformance = async <T>(
  fn: () => Promise<T> | T,
  label: string
): Promise<{ result: T; duration: number }> => {
  const start = performance.now();
  const result = await fn();
  const duration = performance.now() - start;

  console.log(`${label}: ${duration.toFixed(2)}ms`);
  return { result, duration };
};

// Accessibility testing utilities
export const checkAccessibility = (container: HTMLElement) => {
  // Basic accessibility checks
  const images = container.querySelectorAll('img');
  const hasAltText = Array.from(images).every(img => img.alt);

  const buttons = container.querySelectorAll('button');
  const hasAriaLabels = Array.from(buttons).every(button =>
    button.ariaLabel || button.textContent?.trim()
  );

  const inputs = container.querySelectorAll('input');
  const hasLabels = Array.from(inputs).every(input => {
    const id = input.id;
    return id && container.querySelector(`label[for="${id}"]`);
  });

  return {
    hasAltText,
    hasAriaLabels,
    hasLabels,
    score: (hasAltText && hasAriaLabels && hasLabels) ? 100 : 0,
  };
};
