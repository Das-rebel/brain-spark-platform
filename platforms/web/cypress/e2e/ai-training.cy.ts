describe('AI Training Interface', () => {
  beforeEach(() => {
    // Setup test data and intercept API calls
    cy.setupTestData();
    cy.login();

    // Mock AI service responses
    cy.mockApiResponse('POST', '**/api/ai/train', {
      success: true,
      sessionId: 'test-session-1',
      estimatedTime: 15
    });

    cy.mockApiResponse('GET', '**/api/ai/status/test-session-1', {
      status: 'training',
      progress: 75,
      metrics: {
        accuracy: 0.85,
        loss: 0.15,
        epoch: 8,
        totalEpochs: 10
      }
    });

    cy.visit('/ai-training');
  });

  it('should load AI Training Interface with pink rocket design', () => {
    cy.contains('🚀 AI Training Interface').should('be.visible');
    cy.contains('Train and optimize your AI models').should('be.visible');
    cy.get('[data-testid="ai-status"]').should('contain', 'Online');

    // Verify pink rocket styling
    cy.get('[data-testid="rocket-icon"]').should('have.css', 'background')
      .and('include', 'pink');
  });

  it('should display training sessions with correct information', () => {
    cy.get('[data-testid="training-session"]').should('have.length', 3);

    cy.get('[data-testid="session-1"]').within(() => {
      cy.contains('Content Classification Model').should('be.visible');
      cy.contains('🚀 Start Training').should('be.visible');
      cy.contains('IDLE').should('be.visible');
    });
  });

  it('should start training session when button is clicked', () => {
    cy.get('[data-testid="session-1"] [data-testid="start-training"]').click();

    // Verify training starts
    cy.get('[data-testid="session-1"]').within(() => {
      cy.contains('TRAINING...').should('be.visible');
      cy.get('[data-testid="progress-bar"]').should('be.visible');
    });

    // Verify rocket animation
    cy.get('[data-testid="rocket-icon"]').should('have.class', 'animate-bounce');
  });

  it('should show training progress and metrics', () => {
    cy.get('[data-testid="session-1"] [data-testid="start-training"]').click();

    // Wait for progress updates
    cy.wait(1000);

    cy.get('[data-testid="session-1"]').within(() => {
      cy.get('[data-testid="epoch-info"]').should('be.visible');
      cy.get('[data-testid="accuracy-info"]').should('be.visible');
      cy.get('[data-testid="loss-info"]').should('be.visible');
      cy.get('[data-testid="eta-info"]').should('be.visible');
    });
  });

  it('should complete training and show results', () => {
    cy.get('[data-testid="session-1"] [data-testid="start-training"]').click();

    // Fast-forward time or mock completion
    cy.mockApiResponse('GET', '**/api/ai/status/test-session-1', {
      status: 'completed',
      progress: 100,
      metrics: {
        accuracy: 0.92,
        loss: 0.08,
        epoch: 10,
        totalEpochs: 10
      }
    });

    cy.reload();

    cy.get('[data-testid="session-1"]').within(() => {
      cy.contains('✅ Retrain Model').should('be.visible');
      cy.contains('COMPLETED').should('be.visible');
    });

    // Verify rocket completion animation
    cy.get('[data-testid="rocket-icon"]').should('have.class', 'animate-pulse');
  });

  it('should display training statistics', () => {
    cy.get('[data-testid="total-sessions"]').should('be.visible');
    cy.get('[data-testid="completed-sessions"]').should('be.visible');
    cy.get('[data-testid="avg-accuracy"]').should('be.visible');
    cy.get('[data-testid="total-training-time"]').should('be.visible');
  });

  it('should handle custom training sessions', () => {
    cy.get('[data-testid="custom-training-section"]').should('be.visible');

    cy.get('[data-testid="custom-prompt"]').type('Optimize bookmark recommendations for productivity');
    cy.get('[data-testid="start-custom-training"]').click();

    cy.get('[data-testid="custom-training-result"]').should('be.visible');
  });

  it('should prevent multiple concurrent trainings', () => {
    // Start first training
    cy.get('[data-testid="session-1"] [data-testid="start-training"]').click();

    // Verify other training buttons are disabled
    cy.get('[data-testid="session-2"] [data-testid="start-training"]').should('be.disabled');
    cy.get('[data-testid="session-3"] [data-testid="start-training"]').should('be.disabled');
  });

  it('should handle offline AI status', () => {
    cy.mockApiResponse('GET', '**/api/ai/status', {
      status: 'offline',
      message: 'AI service temporarily unavailable'
    });

    cy.reload();

    cy.get('[data-testid="ai-status"]').should('contain', 'Offline');
    cy.get('[data-testid="offline-message"]').should('be.visible');
  });

  it('should maintain visual consistency with Figma design', () => {
    // Visual regression test
    cy.matchImageSnapshot('ai-training-interface');

    // Test responsive design
    cy.viewport(375, 667); // Mobile
    cy.matchImageSnapshot('ai-training-interface-mobile');

    cy.viewport(1280, 720); // Desktop
    cy.matchImageSnapshot('ai-training-interface-desktop');
  });

  it('should be accessible', () => {
    cy.checkAccessibility();

    // Test keyboard navigation
    cy.get('[data-testid="session-1"]').focus();
    cy.get('[data-testid="session-1"]').should('have.focus');

    cy.realPress('Tab');
    cy.get('[data-testid="start-training"]').should('have.focus');
  });

  it('should load within performance thresholds', () => {
    cy.verifyPageLoadTime(3000); // 3 seconds max

    // Test individual component load times
    cy.measurePerformance(() => {
      cy.get('[data-testid="training-session"]').should('be.visible');
    }, 'Training sessions load time');
  });
});
