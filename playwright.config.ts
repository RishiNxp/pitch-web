import { defineConfig } from '@playwright/test';

const external = process.env.PITCH_URL;
export default defineConfig({
  testDir: './tests',
  workers: 2,
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', channel: process.env.PITCH_BROWSER || undefined } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  timeout: 45000,
  use: {
    baseURL: external || 'http://127.0.0.1:4173/',
    viewport: { width: 1360, height: 850 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
  webServer: external ? undefined : {
    command: 'npx vite preview --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: false,
  },
});
