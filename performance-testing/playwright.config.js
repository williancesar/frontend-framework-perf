import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './runtime',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, // Run tests serially for accurate performance measurements
  reporter: [
    ['html', { outputFolder: 'reports/playwright' }],
    ['json', { outputFile: 'reports/playwright/results.json' }],
    ['list']
  ],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },

  projects: [
    {
      name: 'nextjs-chromium',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:3000'
      }
    },
    {
      name: 'angular-chromium',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:4200'
      }
    },
    {
      name: 'sveltekit-chromium',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:5000'
      }
    }
  ]
});