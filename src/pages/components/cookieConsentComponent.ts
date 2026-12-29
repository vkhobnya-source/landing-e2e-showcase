import { expect, type Locator, type Page } from '@playwright/test'
import { SITE_ORIGIN } from '../../support/constants'

/**
 * The demo site's cookie consent widget uses plugin-style ids and classes
 * rather than semantic buttons, so the component treats them as its DOM contract.
 */
export class CookieConsentComponent {
  readonly banner: Locator
  readonly policyLink: Locator
  readonly customizeButton: Locator
  readonly rejectButton: Locator
  readonly acceptButton: Locator
  readonly settingsDialog: Locator
  readonly closeSettingsButton: Locator
  readonly saveSettingsButton: Locator
  readonly necessaryCheckbox: Locator
  readonly functionalCheckbox: Locator
  readonly analyticsCheckbox: Locator

  constructor(page: Page) {
    this.banner = page.locator('#cookie-consent-bar')
    this.policyLink = this.banner.locator('#cookie-policy-link')
    this.customizeButton = this.banner.locator('.cookie-customize-btn')
    this.rejectButton = this.banner.locator('.cookie-reject-btn')
    this.acceptButton = this.banner.locator('.cookie-accept-btn')
    this.settingsDialog = page.locator('#cookie-settings-dialog')
    this.closeSettingsButton = this.settingsDialog.locator('#cookie-dialog-close')
    this.saveSettingsButton = this.settingsDialog.locator('.cookie-save-btn')
    this.necessaryCheckbox = this.settingsDialog.locator('#cookie-checkbox-necessary')
    this.functionalCheckbox = this.settingsDialog.locator('#cookie-checkbox-functional')
    this.analyticsCheckbox = this.settingsDialog.locator('#cookie-checkbox-analytics')
  }

  async expectBannerVisible(): Promise<void> {
    await expect(this.banner).toBeVisible()
    await expect(this.banner).toContainText('Aster EDC uses cookies on our website')
    await expect(this.policyLink).toHaveAttribute(
      'href',
      `${SITE_ORIGIN}/cookie-policy/`,
    )
    await expect(this.customizeButton).toBeVisible()
    await expect(this.rejectButton).toBeVisible()
    await expect(this.acceptButton).toBeVisible()
  }

  async expectBannerHiddenAfterHydration(): Promise<void> {
    await expect(this.banner).toBeHidden()
  }

  async accept(): Promise<void> {
    await this.acceptButton.click()
    await expect(this.banner).toBeHidden()
  }

  async reject(): Promise<void> {
    await this.rejectButton.click()
    await expect(this.banner).toBeHidden()
  }

  async openSettings(): Promise<void> {
    await this.customizeButton.click()
    await expect(this.settingsDialog).toBeVisible()
    await expect(this.settingsDialog).toContainText('Privacy Overview')
  }

  async expectDefaultCategories(): Promise<void> {
    await expect(this.necessaryCheckbox).toBeChecked()
    await expect(this.functionalCheckbox).not.toBeChecked()
    await expect(this.analyticsCheckbox).not.toBeChecked()
  }

  async closeSettings(): Promise<void> {
    await this.closeSettingsButton.click()
    await expect(this.settingsDialog).toBeHidden()
  }

  async saveSettings(): Promise<void> {
    await this.saveSettingsButton.click()
    await expect(this.settingsDialog).toBeHidden()
    await expect(this.banner).toBeHidden()
  }
}
