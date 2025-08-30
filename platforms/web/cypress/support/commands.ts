// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

/// <reference types="cypress" />

// Custom commands for Brain Spark testing

declare global {
  namespace Cypress {
    interface Chainable {
      setupTestData(): Chainable<void>;
      matchImageSnapshot(name: string, options?: any): Chainable<void>;
      measurePerformance(action: () => void, label: string): Chainable<number>;
      checkAccessibility(options?: any): Chainable<void>;
      mockApiResponse(method: string, url: string, response: any, status?: number): Chainable<void>;
      resetDatabase(): Chainable<void>;
      login(email?: string, password?: string): Chainable<void>;
      createBookmark(bookmark: any): Chainable<void>;
      searchBookmarks(query: string): Chainable<void>;
      verifyBookmarkExists(title: string): Chainable<void>;
      verifyPageLoadTime(maxTime?: number): Chainable<void>;
    }
  }
}

// User authentication
Cypress.Commands.add('login', (email = 'test@example.com', password = 'password123') => {
  cy.session([email, password], () => {
    cy.visit('/login');
    cy.get('[data-testid="email-input"]').type(email);
    cy.get('[data-testid="password-input"]').type(password);
    cy.get('[data-testid="login-button"]').click();
    cy.url().should('not.include', '/login');
  });
});

// Bookmark management
Cypress.Commands.add('createBookmark', (bookmark) => {
  cy.visit('/bookmarks');
  cy.get('[data-testid="add-bookmark-button"]').click();
  cy.get('[data-testid="bookmark-title"]').type(bookmark.title);
  cy.get('[data-testid="bookmark-url"]').type(bookmark.url);
  if (bookmark.description) {
    cy.get('[data-testid="bookmark-description"]').type(bookmark.description);
  }
  if (bookmark.tags) {
    cy.get('[data-testid="bookmark-tags"]').type(bookmark.tags.join(', '));
  }
  cy.get('[data-testid="save-bookmark"]').click();
  cy.get('[data-testid="bookmark-list"]').should('contain', bookmark.title);
});

// Search functionality
Cypress.Commands.add('searchBookmarks', (query) => {
  cy.get('[data-testid="search-input"]').clear().type(query);
  cy.get('[data-testid="search-button"]').click();
  cy.get('[data-testid="search-results"]').should('be.visible');
});

// Verification helpers
Cypress.Commands.add('verifyBookmarkExists', (title) => {
  cy.get('[data-testid="bookmark-list"]').should('contain', title);
});

Cypress.Commands.add('verifyPageLoadTime', (maxTime = 3000) => {
  cy.window().then((win) => {
    const loadTime = win.performance.timing.loadEventEnd - win.performance.timing.navigationStart;
    expect(loadTime).to.be.lessThan(maxTime);
  });
});

// Advanced testing commands
Cypress.Commands.add('testResponsiveDesign', () => {
  const viewports = [
    { name: 'mobile', width: 375, height: 667 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1280, height: 720 },
    { name: 'large-desktop', width: 1920, height: 1080 }
  ];

  viewports.forEach((viewport) => {
    cy.viewport(viewport.width, viewport.height);
    cy.log(`Testing ${viewport.name} viewport (${viewport.width}x${viewport.height})`);

    // Test navigation visibility
    cy.get('[data-testid="navigation"]').should('be.visible');

    // Test content layout
    cy.get('[data-testid="main-content"]').should('be.visible');

    // Test responsiveness
    if (viewport.name === 'mobile') {
      cy.get('[data-testid="mobile-menu"]').should('be.visible');
    }
  });
});

Cypress.Commands.add('testAccessibility', () => {
  cy.injectAxe();
  cy.checkA11y(null, {
    rules: {
      'color-contrast': { enabled: false },
      'image-alt': { enabled: true },
      'button-name': { enabled: true },
      'link-name': { enabled: true },
    },
  });
});

Cypress.Commands.add('testPerformanceMetrics', () => {
  cy.window().then((win) => {
    const perfData = win.performance.timing;
    const loadTime = perfData.loadEventEnd - perfData.navigationStart;
    const domReady = perfData.domContentLoadedEventEnd - perfData.navigationStart;

    cy.log(`Page Load Time: ${loadTime}ms`);
    cy.log(`DOM Ready Time: ${domReady}ms`);

    // Assert performance thresholds
    expect(loadTime).to.be.lessThan(3000); // 3 seconds
    expect(domReady).to.be.lessThan(1500); // 1.5 seconds
  });
});

Cypress.Commands.add('testAIInteractions', () => {
  // Test AI-powered features
  cy.get('[data-testid="ai-chat-input"]').type('Help me organize my bookmarks');
  cy.get('[data-testid="ai-chat-submit"]').click();
  cy.get('[data-testid="ai-response"]').should('be.visible');
  cy.get('[data-testid="ai-response"]').should('contain', 'organize');
});

Cypress.Commands.add('testOfflineMode', () => {
  // Test PWA offline functionality
  cy.window().then((win) => {
    // Simulate going offline
    win.dispatchEvent(new Event('offline'));
  });

  cy.get('[data-testid="offline-indicator"]').should('be.visible');
  cy.get('[data-testid="offline-message"]').should('contain', 'offline');

  // Test that critical features still work offline
  cy.get('[data-testid="cached-bookmarks"]').should('be.visible');
});
