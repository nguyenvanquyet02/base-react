import { defineConfig, devices } from '@playwright/test';

// E2E chạy trên bản build thật (có tách chunk) ở mode `e2e`: backend giả (MSW), không cần
// backend thật
const BASE_URL = 'http://localhost:4174';
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // Mỗi test mở một trình duyệt sạch, có test mở ba tab: máy CI chậm cần nhiều hơn 30 giây
  timeout: 60_000,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI
    ? [
        ['list'],
        ['html', { open: 'never' }],
        ['junit', { outputFile: 'test-results/e2e-junit.xml' }],
      ]
    : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: {
    command: 'pnpm e2e:serve',
    url: BASE_URL,
    // Luôn build lại để không test nhầm bản cũ
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
