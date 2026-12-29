import { devices } from '@playwright/test'
import { expect, test } from '../src/fixtures/test'

test.use({ ...devices['Pixel 7'] })

test.describe('Mobile experience', { tag: ['@mobile', '@regression'] }, () => {
  test('renders the landing page without horizontal overflow and keeps key content visible', async ({
    pm,
  }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()

    await expect(edc.h1).toBeVisible()
    await expect(edc.header.openMenuButton).toBeVisible()
    await expect(edc.hero.getByRole('link', { name: 'Book Demo', exact: true })).toBeVisible()
    for (const heading of [
      'EDC',
      'Choose the right EDC tier for your study',
      'Frequently Asked Questions (FAQ)',
    ]) {
      await expect(edc.heading(heading)).toBeVisible()
    }

    const layout = await pm.page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(layout.scrollWidth, 'Page should not overflow horizontally on mobile').toBeLessThanOrEqual(
      layout.clientWidth,
    )
  })

  test('opens and closes the mobile navigation menu', { tag: '@smoke' }, async ({ pm }) => {
    await pm.gotoEdc()
    const header = pm.onEdcPage().header

    await expect(header.openMenuButton).toBeVisible()
    await header.openMobileMenu()
    await expect(
      header.responsiveContainer.getByRole('link', { name: 'Products', exact: true }),
    ).toBeVisible()
    await expect(
      header.responsiveContainer.getByRole('link', { name: 'Services', exact: true }),
    ).toBeVisible()
    await expect(
      header.responsiveContainer.getByRole('link', { name: 'About Us', exact: true }),
    ).toBeVisible()
    await expect(
      header.responsiveContainer.getByRole('link', { name: 'Book a Demo', exact: true }),
    ).toBeVisible()

    await header.closeMobileMenu()
    await expect(header.responsiveContainer).not.toHaveClass(/is-menu-open/)
  })
})
