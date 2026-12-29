import { expect, type Page, type Response } from '@playwright/test'
import { BOOK_DEMO_PATH, EDC_PATH } from '../support/constants'
import { BookDemoPage } from './bookDemoPage'
import { EdcPage } from './edcPage'

export class PageManager {
  readonly page: Page
  private readonly edcPage: EdcPage
  private readonly bookDemoPage: BookDemoPage

  constructor(page: Page) {
    this.page = page
    this.edcPage = new EdcPage(page)
    this.bookDemoPage = new BookDemoPage(page)
  }

  async goto(path: string): Promise<Response | null> {
    const response = await this.page.goto(path, { waitUntil: 'load' })
    await this.waitForFonts()
    await this.waitForInteractiveScripts()
    return response
  }

  async gotoEdc(): Promise<Response | null> {
    const response = await this.goto(EDC_PATH)
    await this.edcPage.expectLoaded()
    return response
  }

  async gotoBookDemo(): Promise<Response | null> {
    const response = await this.goto(BOOK_DEMO_PATH)
    await this.bookDemoPage.expectLoaded()
    return response
  }

  async reloadInteractive(): Promise<Response | null> {
    const response = await this.page.reload({ waitUntil: 'load' })
    await this.waitForFonts()
    await this.waitForInteractiveScripts()
    return response
  }

  /**
   * The demo bundles its webfont to keep layout and screenshots stable across
   * platforms; wait until the font is ready before interacting or capturing.
   */
  private async waitForFonts(): Promise<void> {
    await this.page.evaluate(async () => {
      await document.fonts.ready
    })
  }

  /**
   * The demo site intentionally delays script hydration until the first user
   * interaction, similar to deferred script loaders in production sites.
   * Move the pointer over a neutral area and wait until the loader drops the
   * `site-nojs` class so menus and cookie consent start from a deterministic state.
   */
  private async waitForInteractiveScripts(): Promise<void> {
    await this.page.mouse.move(5, 5)
    await this.page.mouse.move(20, 20)
    await expect(
      this.page.locator('body'),
      'Site scripts should initialise after the first pointer interaction',
    ).not.toHaveClass(/\bsite-nojs\b/, { timeout: 20_000 })
  }

  onEdcPage(): EdcPage {
    return this.edcPage
  }

  onBookDemoPage(): BookDemoPage {
    return this.bookDemoPage
  }
}
