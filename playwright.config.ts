import { defineConfig, devices } from '@playwright/test'

const baseURL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173'
const isCI = !!process.env.CI
const usesExternalTarget = !!process.env.E2E_BASE_URL
const allBrowsers = process.env.E2E_BROWSERS === 'all'

/**
 * Default projects (local and PR gate): Chromium desktop + mobile Chrome.
 * Set `E2E_BROWSERS=all` (nightly CI) to add Firefox and WebKit desktop projects.
 * Mobile specs run only in the `mobile-chrome` project. Browser-independent HTTP
 * contract tests and Chromium-baselined visual snapshots run only in `chromium`.
 */
const chromiumOnlySpecs = [/mobile\.spec\.ts/, /http-contract\.spec\.ts/, /visual\.spec\.ts/]

const crossBrowserProjects = allBrowsers
  ? [
      {
        name: 'firefox',
        use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } },
        testIgnore: chromiumOnlySpecs,
      },
      {
        name: 'webkit',
        use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } },
        testIgnore: chromiumOnlySpecs,
      },
    ]
  : []

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  reporter: isCI
    ? [
        ['line'],
        ['html', { open: 'never' }],
        ['json', { outputFile: 'test-results/results.json' }],
      ]
    : [
        ['list'],
        ['html', { open: 'never' }],
      ],
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    headless: process.env.E2E_HEADED !== '1',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: usesExternalTarget
    ? undefined
    : {
        command: 'node demo-site/server.mjs',
        url: `${baseURL}/electronic-data-capture/`,
        reuseExistingServer: !isCI,
        timeout: 30_000,
      },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
      testIgnore: /mobile\.spec\.ts/,
    },
    ...crossBrowserProjects,
    {
      name: 'mobile-chrome',
      use: {
        ...devices['Pixel 7'],
        browserName: 'chromium',
      },
      testMatch: /mobile\.spec\.ts/,
    },
  ],
})
