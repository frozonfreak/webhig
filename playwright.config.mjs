import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './examples/audit-fixtures/browser',
  outputDir: './dist/browser-fixtures',
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
