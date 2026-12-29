import { expect, test } from '../src/fixtures/test'
import {
  BOOK_DEMO_PATH,
  DEMO_URL,
  EDC_PATH,
  FOOTER_LINKS,
  SITE_ORIGIN,
} from '../src/support/constants'

test.describe('EDC navigation and links', { tag: ['@navigation', '@regression'] }, () => {
  test(
    'exposes primary navigation and expands and collapses the Products and About Us submenus',
    { tag: '@smoke' },
    async ({ pm }) => {
      await pm.gotoEdc()
      const header = pm.onEdcPage().header

      await header.expectPrimaryNavigation()

      await header.expectSubmenuCollapsed('Products')
      await header.toggleSubmenu('Products')
      await header.expectSubmenuExpanded('Products')
      await header.expectLink('EDC and CDMS', EDC_PATH)
      await header.expectLink('Patient Engagement (ePRO, eConsent, & DCT)', '/patient-engagement/')
      await header.expectLink('Medical Device & MedTech', '/medical-device-edc/')
      await header.expectLink(
        'Novel Therapeutics (Psilocybin, MDMA, Cannabis)',
        '/novel-therapeutics/',
      )
      await header.toggleSubmenu('Products')
      await header.expectSubmenuCollapsed('Products')

      await header.expectSubmenuCollapsed('About Us')
      await header.toggleSubmenu('About Us')
      await header.expectSubmenuExpanded('About Us')
      await header.expectLink('About Aster EDC', '/company/')
      await header.expectLink('Resources', '/resources/')
      await header.toggleSubmenu('About Us')
      await header.expectSubmenuCollapsed('About Us')
    },
  )

  test('links every Book Demo CTA to the booking page', async ({ pm }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()

    await expect(
      edc.header.mainNavigation.getByRole('link', { name: 'Book a Demo', exact: true }),
    ).toHaveAttribute('href', BOOK_DEMO_PATH)

    const mainCtas = edc.main.getByRole('link', { name: 'Book Demo', exact: true })
    await expect(mainCtas).toHaveCount(3)
    for (const cta of await mainCtas.all()) {
      await expect(cta).toHaveAttribute('href', DEMO_URL)
    }
  })

  test('exposes footer product, company, social, and legal links', async ({ pm }) => {
    await pm.gotoEdc()
    const footer = pm.onEdcPage().footer

    for (const link of FOOTER_LINKS) {
      const item = footer.getByRole('link', { name: link.name, exact: true })
      await expect(item, `Footer link "${link.name}" should be visible`).toBeVisible()
      await expect(item, `Footer link "${link.name}" should have the expected href`).toHaveAttribute(
        'href',
        link.href,
      )
    }
    await expect(footer.getByRole('link', { name: 'Aster Research Group', exact: true })).toHaveAttribute(
      'href',
      'https://example.org/',
    )
    await expect(footer).toContainText(/©\s*\d{4}\s+Aster EDC, Inc\. All Rights Reserved\./)
  })

  test('provides a canonical home link from the brand logo', async ({ pm }) => {
    await pm.gotoEdc()
    await expect(pm.onEdcPage().header.brandLink).toHaveAttribute('href', `${SITE_ORIGIN}/`)
  })
})
