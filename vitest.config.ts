import { defineConfig } from 'vitest/config';

// Unit tests only; the browser tests in tests/e2e run with Playwright.
export default defineConfig({
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
});
