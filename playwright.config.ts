import { defineConfig } from '@playwright/test'
const external = process.env.TEST_URL
export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 60000,
  expect: { timeout: 10000 },
  use: {
    baseURL: external || 'http://127.0.0.1:4173' + (process.env.VITE_BASE || '/'),
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
    screenshot: 'only-on-failure',
  },
  webServer: external
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
        port: 4173,
        reuseExistingServer: false,
      },
})
