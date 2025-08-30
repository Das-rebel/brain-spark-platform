// ***********************************************************
// This example support/e2e.ts is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands';
import '@cypress/snapshot/command';

// Handle uncaught exceptions
Cypress.on('uncaught:exception', (err, runnable) => {
  // Returning false here prevents Cypress from failing the test
  // for certain types of errors that might not be critical
  if (err.message.includes('Network Error')) {
    return false;
  }
  if (err.message.includes('Loading chunk')) {
    return false;
  }
  if (err.message.includes('ResizeObserver loop limit exceeded')) {
    return false;
  }
  // Let other errors fail the test
  return true;
});

// Add context for better test reporting
beforeEach(() => {
  // Clear localStorage and sessionStorage
  cy.window().then((win) => {
    win.localStorage.clear();
    win.sessionStorage.clear();
  });

  // Set up global error handling
  cy.on('fail', (error, runnable) => {
    // Log additional context for debugging
    cy.log('Test failed at:', runnable.title);
    cy.log('Error message:', error.message);
    throw error;
  });
});

// Global test data setup
Cypress.Commands.add('setupTestData', () => {
  cy.window().then((win) => {
    // Mock user authentication
    win.localStorage.setItem('supabase.auth.token', JSON.stringify({
      access_token: 'mock-access-token',
      refresh_token: 'mock-refresh-token',
      user: {
        id: 'test-user-id',
        email: 'test@example.com',
        user_metadata: { name: 'Test User' }
      }
    }));

    // Mock bookmarks data
    const mockBookmarks = [
      {
        id: 'test-bookmark-1',
        title: 'React Testing Guide',
        url: 'https://react.dev/learn/testing',
        description: 'Official React testing documentation',
        tags: ['react', 'testing'],
        created_at: new Date().toISOString(),
      },
      {
        id: 'test-bookmark-2',
        title: 'Cypress Best Practices',
        url: 'https://docs.cypress.io/guides/references/best-practices',
        description: 'Cypress testing best practices',
        tags: ['cypress', 'testing'],
        created_at: new Date().toISOString(),
      }
    ];

    win.localStorage.setItem('brain-spark-bookmarks', JSON.stringify(mockBookmarks));
  });
});

// Visual regression helper
Cypress.Commands.add('matchImageSnapshot', (name, options = {}) => {
  cy.get('body').toMatchImageSnapshot(name, {
    threshold: 0.01,
    thresholdType: 'percent',
    ...options,
  });
});

// Performance testing helper
Cypress.Commands.add('measurePerformance', (action, label) => {
  const startTime = performance.now();

  return cy.wrap(action()).then(() => {
    const endTime = performance.now();
    const duration = endTime - startTime;

    cy.log(`${label}: ${duration.toFixed(2)}ms`);

    // Store performance data for later analysis
    cy.window().then((win) => {
      if (!win.performanceData) {
        win.performanceData = [];
      }
      win.performanceData.push({ label, duration });
    });

    return duration;
  });
});

// Accessibility testing helper
Cypress.Commands.add('checkAccessibility', (options = {}) => {
  cy.injectAxe();

  cy.checkA11y(null, {
    rules: {
      'color-contrast': { enabled: false }, // Disable for now due to design choices
      'image-alt': { enabled: true },
      'button-name': { enabled: true },
      'link-name': { enabled: true },
    },
    ...options,
  });
});

// API mocking helpers
Cypress.Commands.add('mockApiResponse', (method, url, response, status = 200) => {
  cy.intercept(method, url, {
    statusCode: status,
    body: response,
    delay: 100, // Add small delay to simulate real API
  }).as(`${method}-${url}`);
});

// Database reset helper
Cypress.Commands.add('resetDatabase', () => {
  cy.request('POST', '/api/test/reset-database').then((response) => {
    expect(response.status).to.eq(200);
  });
});
