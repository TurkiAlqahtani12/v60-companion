import { defineConfig, devices } from '@playwright/test';

// Browser tests run against the production build (with its service worker), served by `vite preview`.
// Locally they use the installed Chrome; CI installs Playwright's Chromium.
const channel = process.env.CI ? undefined : 'chrome';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { baseURL: 'http://localhost:4173/', trace: 'retain-on-failure', locale: 'en-GB', timezoneId: 'Asia/Riyadh' },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], channel } },
    { name: 'laptop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, channel } },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
