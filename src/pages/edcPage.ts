import { expect, type Locator, type Page } from '@playwright/test'
import { COMPLIANCE_BADGE_ALTS, FAQS } from '../support/constants'
import { CookieConsentComponent } from './components/cookieConsentComponent'
import { HeaderComponent } from './components/headerComponent'

export class EdcPage {
  readonly page: Page
  readonly header: HeaderComponent
  readonly cookies: CookieConsentComponent
  readonly main: Locator
  readonly footer: Locator
  readonly hero: Locator
  readonly h1: Locator
  readonly faqItems: Locator

  constructor(page: Page) {
    this.page = page
    this.header = new HeaderComponent(page)
    this.cookies = new CookieConsentComponent(page)
    this.main = page.locator('main')
    this.footer = page.locator('footer')
    this.hero = page.locator('main .site-hero')
    this.h1 = page.getByRole('heading', { level: 1 })
    this.faqItems = this.faqSection.locator('details')
  }

  async expectLoaded(): Promise<void> {
    await expect(this.h1).toBeVisible()
    await expect(this.main).toBeVisible()
  }

  heading(name: string): Locator {
    return this.page.getByRole('heading', { name, exact: true }).first()
  }

  /**
   * Page sections are layout blocks without landmark roles; scope by their
   * visible H2 heading and the shared `site-section` class.
   */
  sectionByHeading(name: string): Locator {
    return this.page
      .locator('.site-section')
      .filter({ has: this.page.getByRole('heading', { name, exact: true }) })
      .first()
  }

  get faqSection(): Locator {
    return this.sectionByHeading('Frequently Asked Questions (FAQ)')
  }

  get tiersSection(): Locator {
    return this.sectionByHeading('Choose the right EDC tier for your study')
  }

  get solutionsSection(): Locator {
    return this.sectionByHeading('Aster EDC Solutions')
  }

  get testimonialsSection(): Locator {
    return this.sectionByHeading('Customer Testimonials')
  }

  get complianceSection(): Locator {
    return this.sectionByHeading('Global security and compliance')
  }

  get footerNavigation(): Locator {
    return this.footer.getByRole('navigation', { name: 'Footer', exact: true })
  }

  faqItem(question: string): Locator {
    return this.faqItems.filter({
      has: this.page.locator('summary', { hasText: question }),
    })
  }

  faqAnswer(question: string): Locator {
    return this.faqItem(question).locator('p').first()
  }

  async expectAllFaqCollapsed(): Promise<void> {
    await expect(this.faqItems).toHaveCount(FAQS.length)
    for (const faq of FAQS) {
      const item = this.faqItem(faq.question)
      await expect(item.locator('summary')).toHaveText(faq.question)
      await expect(item).toHaveJSProperty('open', false)
      await expect(this.faqAnswer(faq.question)).toBeHidden()
    }
  }

  async expectFaqState(question: string, open: boolean): Promise<void> {
    const item = this.faqItem(question)
    await expect(item).toHaveJSProperty('open', open)
    if (open) {
      await expect(this.faqAnswer(question)).toBeVisible()
    } else {
      await expect(this.faqAnswer(question)).toBeHidden()
    }
  }

  async toggleFaq(question: string): Promise<void> {
    await this.faqItem(question).locator('summary').click()
  }

  async expectComplianceBadges(): Promise<void> {
    const section = this.complianceSection
    await expect(section).toContainText('Global security and compliance')
    const badges = section.getByRole('img')
    await expect(badges).toHaveCount(COMPLIANCE_BADGE_ALTS.length)
    for (const alt of COMPLIANCE_BADGE_ALTS) {
      await expect(section.getByRole('img', { name: alt, exact: true })).toBeVisible()
    }
  }
}
