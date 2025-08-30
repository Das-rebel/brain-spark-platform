import { defineConfig } from 'cypress';

export default defineConfig({
  projectId: 'brain-spark-web',
  viewportWidth: 1280,
  viewportHeight: 720,
  defaultCommandTimeout: 10000,
  requestTimeout: 15000,
  responseTimeout: 15000,

  e2e: {
    baseUrl: 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.ts',
    setupNodeEvents(on, config) {
      // Implement node event listeners here
      on('before:browser:launch', (browser, launchOptions) => {
        // Configure browser launch options
        if (browser.family === 'chromium' && browser.name !== 'electron') {
          launchOptions.args.push('--disable-dev-shm-usage');
          launchOptions.args.push('--disable-background-timer-throttling');
          launchOptions.args.push('--disable-renderer-backgrounding');
          launchOptions.args.push('--disable-features=TranslateUI');
        }
        return launchOptions;
      });

      // Add visual regression plugin
      require('@cypress/snapshot/plugin')(on, config);

      return config;
    },
    experimentalStudio: true,
    experimentalRunAllSpecs: true,
    retries: {
      runMode: 2,
      openMode: 0,
    },
    video: true,
    screenshotOnRunFailure: true,
    trashAssetsBeforeRuns: true,
  },

  component: {
    devServer: {
      framework: 'create-react-app',
      bundler: 'webpack',
    },
    specPattern: 'src/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/component.ts',
  },

  env: {
    API_URL: 'http://localhost:3001',
    SUPABASE_URL: 'http://localhost:54321',
    CYPRESS_COVERAGE: false,
  },
});
