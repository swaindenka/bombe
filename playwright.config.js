// Tarayıcı testleri: npm run e2e  (ilk seferde: npx playwright install chromium)
import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

export default defineConfig({
  testDir: 'e2e',
  timeout: 40_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}`, locale: 'tr-TR', actionTimeout: 8000, trace: process.env.CI ? 'on-first-retry' : 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: { command: 'node e2e/server.js', env: { PORT: String(PORT) }, url: `http://localhost:${PORT}/health`, reuseExistingServer: false },
});
