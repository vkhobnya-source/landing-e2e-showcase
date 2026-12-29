import { expect, test } from '../src/fixtures/test'
import { expectNoAccessibilityViolations } from '../src/support/accessibility'

test.describe('Accessibility (axe WCAG 2.1 A/AA)', { tag: ['@a11y', '@regression'] }, () => {
  test(
    'EDC landing page has no automated WCAG 2.1 A/AA violations',
    { tag: '@smoke' },
    async ({ pm }) => {
      await pm.gotoEdc()
      await expectNoAccessibilityViolations(pm.page)
    },
  )

  test('Book a Demo page has no automated WCAG 2.1 A/AA violations', async ({ pm }) => {
    const response = await pm.gotoBookDemo()
    expect(response?.status()).toBe(200)
    await expectNoAccessibilityViolations(pm.page)
  })

  test.describe('with the cookie customization dialog open', () => {
    test.use({ consentMode: 'manual' })

    test('privacy dialog has no automated WCAG 2.1 A/AA violations', async ({ pm }) => {
      await pm.gotoEdc()
      const cookies = pm.onEdcPage().cookies
      await cookies.expectBannerVisible()
      await cookies.openSettings()
      await expect(cookies.settingsDialog).toBeVisible()
      await expectNoAccessibilityViolations(pm.page)
    })
  })
})
