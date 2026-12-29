import { expect, test } from '../src/fixtures/test'

/**
 * The demo site bundles the Inter webfont, so glyph metrics are identical on
 * Linux and Windows. Baselines are still stored per platform (`-linux` /
 * `-win32`) because rasterisation and antialiasing differ between operating
 * systems. The small pixel ratio tolerance absorbs renderer noise without
 * hiding layout or styling changes.
 */
const SCREENSHOT_OPTIONS = {
  animations: 'disabled',
  caret: 'hide',
  maxDiffPixelRatio: 0.01,
} as const

test.describe('Visual regression', { tag: ['@visual', '@regression'] }, () => {
  test.use({ consentMode: 'manual' })

  test('EDC landing header and hero match the approved snapshot', async ({ pm }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()
    await edc.cookies.accept()

    await expect(pm.page).toHaveScreenshot('edc-landing-hero.png', SCREENSHOT_OPTIONS)
  })

  test('EDC tiers section matches the approved snapshot', async ({ pm }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()
    await edc.cookies.accept()

    await expect(edc.tiersSection).toHaveScreenshot('edc-tiers-section.png', SCREENSHOT_OPTIONS)
  })

  test('EDC solutions section matches the approved snapshot', async ({ pm }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()
    await edc.cookies.accept()

    await expect(edc.solutionsSection).toHaveScreenshot(
      'edc-solutions-section.png',
      SCREENSHOT_OPTIONS,
    )
  })

  test('EDC customer testimonials section matches the approved snapshot', async ({ pm }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()
    await edc.cookies.accept()

    await expect(edc.testimonialsSection).toHaveScreenshot(
      'edc-testimonials-section.png',
      SCREENSHOT_OPTIONS,
    )
  })

  test('EDC compliance badges section matches the approved snapshot', async ({ pm }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()
    await edc.cookies.accept()
    await edc.expectComplianceBadges()

    await expect(edc.complianceSection).toHaveScreenshot(
      'edc-compliance-section.png',
      SCREENSHOT_OPTIONS,
    )
  })

  test('EDC FAQ section matches the approved snapshot', async ({ pm }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()
    await edc.cookies.accept()
    await edc.expectAllFaqCollapsed()

    await expect(edc.faqSection).toHaveScreenshot('edc-faq-section.png', SCREENSHOT_OPTIONS)
  })

  test('EDC footer link grid matches the approved snapshot', async ({ pm }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()
    await edc.cookies.accept()

    await expect(edc.footerNavigation).toHaveScreenshot(
      'edc-footer-navigation.png',
      SCREENSHOT_OPTIONS,
    )
  })

  test('Book a Demo form matches the approved snapshot', async ({ pm }) => {
    await pm.gotoBookDemo()
    const bookDemo = pm.onBookDemoPage()
    await pm.onEdcPage().cookies.accept()
    await bookDemo.expectRequiredFields()

    await expect(bookDemo.form).toHaveScreenshot('book-demo-form.png', SCREENSHOT_OPTIONS)
  })

  test('privacy overview dialog matches the approved snapshot', async ({ pm }) => {
    await pm.gotoEdc()
    const cookies = pm.onEdcPage().cookies
    await cookies.expectBannerVisible()
    await cookies.openSettings()

    await expect(cookies.settingsDialog).toHaveScreenshot(
      'cookie-privacy-dialog.png',
      SCREENSHOT_OPTIONS,
    )
  })
})
