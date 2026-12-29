import {
  test as base,
  expect,
  type BrowserContext,
  type Locator,
  type Page,
} from '@playwright/test'
import { PageManager } from '../pages/pageManager'

export type ConsentMode = 'dismiss' | 'manual'
type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>

interface BrowserDiagnostics {
  pageErrors: string[]
  consoleErrors: string[]
  failedRequests: string[]
}

interface IsolatedSession {
  context: BrowserContext
  page: Page
  pm: PageManager
}

interface TestOptions {
  /**
   * `dismiss` accepts the cookie banner before first interaction so it never
   * blocks unrelated flows. `manual` leaves it for cookie-consent tests.
   */
  consentMode: ConsentMode
}

interface TestFixtures {
  pm: PageManager
  diagnostics: BrowserDiagnostics
  newSession: (options?: { storageState?: StorageState }) => Promise<IsolatedSession>
}

interface AutoFixtures {
  consentGuard: void
}

export const test = base.extend<TestOptions & TestFixtures & AutoFixtures>({
  consentMode: ['dismiss', { option: true }],

  pm: async ({ page }, use) => {
    await use(new PageManager(page))
  },

  consentGuard: [
    async ({ page, consentMode }, use) => {
      if (consentMode === 'dismiss') {
        const accept = page.locator('#cookie-consent-bar .cookie-accept-btn')
        await page.addLocatorHandler(accept, async (button: Locator) => {
          await button.click()
        })
      }
      await use()
    },
    { auto: true },
  ],

  /**
   * Creates an additional isolated browser context with its own PageManager.
   * All contexts are closed during fixture teardown, including on failure.
   */
  newSession: async ({ browser }, use) => {
    const contexts: BrowserContext[] = []
    await use(async (options) => {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        storageState: options?.storageState,
      })
      contexts.push(context)
      const page = await context.newPage()
      return { context, page, pm: new PageManager(page) }
    })
    await Promise.all(contexts.map((context) => context.close()))
  },

  /**
   * Collects page diagnostics and attaches them on failure. Uncaught page
   * errors fail the test; console errors and failed requests are recorded as
   * evidence only so third-party noise does not cause false failures.
   */
  diagnostics: [
    async ({ page }, use, testInfo) => {
      const diagnostics: BrowserDiagnostics = {
        pageErrors: [],
        consoleErrors: [],
        failedRequests: [],
      }

      page.on('pageerror', (error) => {
        diagnostics.pageErrors.push(error.message)
      })
      page.on('console', (message) => {
        if (message.type() === 'error') {
          diagnostics.consoleErrors.push(message.text())
        }
      })
      page.on('requestfailed', (request) => {
        diagnostics.failedRequests.push(
          `${request.method()} ${request.url()} — ${request.failure()?.errorText ?? 'unknown error'}`,
        )
      })

      await use(diagnostics)

      const hasEvidence =
        diagnostics.pageErrors.length > 0 ||
        diagnostics.consoleErrors.length > 0 ||
        diagnostics.failedRequests.length > 0
      if (
        hasEvidence &&
        (testInfo.status !== testInfo.expectedStatus || diagnostics.pageErrors.length > 0)
      ) {
        await testInfo.attach('browser-diagnostics.json', {
          body: JSON.stringify(diagnostics, null, 2),
          contentType: 'application/json',
        })
      }

      expect(
        diagnostics.pageErrors,
        'Uncaught page errors should not occur during a test',
      ).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
