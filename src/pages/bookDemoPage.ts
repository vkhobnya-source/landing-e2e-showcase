import { expect, type Locator, type Page } from '@playwright/test'
import { BOOK_DEMO_REQUIRED_FIELDS } from '../support/constants'

export class BookDemoPage {
  readonly page: Page
  readonly heading: Locator
  readonly form: Locator
  readonly submitButton: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', { level: 1, name: 'Book a Demo', exact: true })
    this.form = page.getByRole('form', { name: 'Lead Generation Form', exact: true })
    // Accessible name intentionally matches the visible label (WCAG 2.5.3 Label in Name).
    this.submitButton = this.form.getByRole('button', { name: 'Book a Demo', exact: true })
  }

  field(name: string): Locator {
    return this.form.locator(`[name="${name}"]`)
  }

  async expectLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible()
    await expect(this.form).toBeVisible()
    await expect(this.submitButton).toBeVisible()
    await expect(this.submitButton).toHaveText('Book a Demo')
  }

  async expectRequiredFields(): Promise<void> {
    for (const field of BOOK_DEMO_REQUIRED_FIELDS) {
      const control = this.field(field.name)
      await expect(control, `${field.label} field should be visible`).toBeVisible()
      await expect(control, `${field.label} field should be required`).toHaveAttribute(
        'required',
        'required',
      )
      await expect(control, `${field.label} should be labelled for accessibility`).toHaveAccessibleName(
        new RegExp(field.label, 'i'),
      )
    }
  }

  async expectEmptyFormIsInvalid(): Promise<void> {
    await expect
      .poll(() => this.form.evaluate((form) => (form as HTMLFormElement).checkValidity()))
      .toBe(false)
    await expect(this.form.locator(':invalid')).toHaveCount(BOOK_DEMO_REQUIRED_FIELDS.length)
  }
}
