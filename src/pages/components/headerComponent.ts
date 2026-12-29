import { expect, type Locator, type Page } from '@playwright/test'
import { BOOK_DEMO_PATH, EDC_PATH, SITE_ORIGIN } from '../../support/constants'

const MAIN_NAV_LINKS = [
  { name: 'Products', href: EDC_PATH },
  { name: 'Services', href: '/services/' },
  { name: 'About Us', href: '/company/' },
  { name: 'Book a Demo', href: BOOK_DEMO_PATH },
] as const

export class HeaderComponent {
  readonly root: Locator
  readonly mainNavigation: Locator
  readonly brandLink: Locator
  readonly openMenuButton: Locator
  readonly closeMenuButton: Locator
  readonly responsiveContainer: Locator

  constructor(page: Page) {
    this.root = page.locator('header')
    this.mainNavigation = this.root.getByRole('navigation', { name: 'Main', exact: true })
    this.brandLink = this.root.getByRole('link', { name: 'Aster EDC logo', exact: true })
    this.openMenuButton = this.root.getByRole('button', { name: 'Open menu', exact: true })
    this.closeMenuButton = this.root.getByRole('button', { name: 'Close menu', exact: true })
    this.responsiveContainer = page.locator('.site-nav-responsive-container')
  }

  private submenuToggle(name: 'Products' | 'About Us'): Locator {
    return this.root.getByRole('button', { name: `${name} submenu`, exact: true })
  }

  async expectPrimaryNavigation(): Promise<void> {
    await expect(this.mainNavigation).toBeVisible()
    await expect(this.brandLink).toHaveAttribute('href', `${SITE_ORIGIN}/`)
    for (const link of MAIN_NAV_LINKS) {
      const item = this.mainNavigation.getByRole('link', { name: link.name, exact: true })
      await expect(item).toBeVisible()
      await expect(item).toHaveAttribute('href', link.href)
    }
  }

  async toggleSubmenu(name: 'Products' | 'About Us'): Promise<void> {
    await this.submenuToggle(name).click()
  }

  async expectSubmenuExpanded(name: 'Products' | 'About Us'): Promise<void> {
    await expect(this.submenuToggle(name)).toHaveAttribute('aria-expanded', 'true')
  }

  async expectSubmenuCollapsed(name: 'Products' | 'About Us'): Promise<void> {
    await expect(this.submenuToggle(name)).toHaveAttribute('aria-expanded', 'false')
  }

  async expectLink(name: string, href: string): Promise<void> {
    const link = this.root.getByRole('link', { name, exact: true })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', href)
  }

  async openMobileMenu(): Promise<void> {
    await this.openMenuButton.tap()
    await expect(this.responsiveContainer).toHaveClass(/is-menu-open/)
    await expect(this.closeMenuButton).toBeVisible()
  }

  async closeMobileMenu(): Promise<void> {
    await this.closeMenuButton.tap()
    await expect(this.responsiveContainer).not.toHaveClass(/is-menu-open/)
    await expect(this.openMenuButton).toBeVisible()
  }
}
