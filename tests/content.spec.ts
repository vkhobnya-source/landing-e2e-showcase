import { expect, test } from '../src/fixtures/test'
import {
  BOOK_DEMO_PATH,
  CASE_STUDIES,
  DEMO_URL,
  EDC_H1,
  EDC_PATH,
  EXPECTED_DESCRIPTION,
  EXPECTED_EDC_TITLE,
  HERO_COPY,
  SITE_ORIGIN,
  SOLUTIONS,
  SOLUTION_LINKS,
  STATS,
  TIERS,
} from '../src/support/constants'

test.describe('EDC landing page content', { tag: ['@content', '@regression'] }, () => {
  test(
    'loads with expected document metadata, hero value proposition, stats, and primary CTA',
    { tag: '@smoke' },
    async ({ pm }) => {
      const response = await pm.gotoEdc()
      const edc = pm.onEdcPage()

      expect(response?.status()).toBe(200)
      await expect(pm.page).toHaveURL(`${SITE_ORIGIN}${EDC_PATH}`)
      await expect(pm.page).toHaveTitle(EXPECTED_EDC_TITLE)
      await expect(pm.page.locator('html')).toHaveAttribute('lang', 'en-US')
      await expect(pm.page.locator('meta[name="viewport"]')).toHaveAttribute(
        'content',
        'width=device-width, initial-scale=1',
      )
      await expect(pm.page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        EXPECTED_DESCRIPTION,
      )
      await expect(pm.page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /index, follow/,
      )
      await expect(pm.page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${SITE_ORIGIN}${EDC_PATH}`,
      )

      await expect(edc.h1).toHaveText(EDC_H1)
      await expect(edc.hero).toContainText(HERO_COPY.valueProposition)
      await expect(edc.hero).toContainText(HERO_COPY.socialProof)
      await expect(
        edc.hero.getByRole('link', { name: 'Book Demo', exact: true }),
      ).toHaveAttribute('href', DEMO_URL)

      for (const stat of STATS) {
        await expect(pm.page.getByText(stat.value, { exact: true })).toBeVisible()
        await expect(pm.page.getByText(stat.label, { exact: true })).toBeVisible()
      }
    },
  )

  test('presents the EDC, reporting, study-building, and tier sections', async ({ pm }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()

    const edcSection = edc.sectionByHeading('EDC')
    await expect(edcSection).toContainText(
      'validated, cloud-based Clinical Data Management System (CDMS)',
    )
    await expect(edcSection).toContainText(
      '21 CFR Part 11, HIPAA, ICH E6(R3) GCP, GDPR, and ISO 27001',
    )
    await expect(edcSection).toContainText('web-based portal or mobile EDC app')

    const reportingSection = edc.sectionByHeading('Reporting and Analytics')
    await expect(reportingSection).toContainText('over 40 different visualization options')
    await expect(reportingSection).toContainText('operational data reports')
    await expect(reportingSection).toContainText('CRF performance metrics')

    const workflowSection = edc.sectionByHeading('Building your first study in Aster EDC')
    for (const step of ['Create:', 'Automate:', 'Standardize:', 'Save & Reuse:']) {
      await expect(workflowSection).toContainText(step)
    }

    const tierSection = edc.sectionByHeading('Choose the right EDC tier for your study')
    await expect(tierSection).toContainText(
      'global hosting, validated Build/UAT/Production environments',
    )
    for (const tier of TIERS) {
      await expect(tierSection).toContainText(new RegExp(tier.number, 'i'))
      await expect(
        tierSection.getByRole('heading', { name: tier.name, exact: true }),
      ).toBeVisible()
      await expect(tierSection).toContainText(tier.detail)
    }
  })

  test('lists solutions, customer case studies, compliance badges, and closing CTA', async ({
    pm,
  }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()

    const solutionsSection = edc.sectionByHeading('Aster EDC Solutions')
    for (const solution of SOLUTIONS) {
      await expect(
        solutionsSection.getByRole('heading', { name: solution, exact: true }),
      ).toBeVisible()
    }
    const solutionLinks = solutionsSection.getByRole('link', { name: /Learn More/i })
    await expect(solutionLinks).toHaveCount(SOLUTION_LINKS.length)
    expect(
      await solutionLinks.evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    ).toEqual([...SOLUTION_LINKS])

    const testimonialsSection = edc.sectionByHeading('Customer Testimonials')
    for (const study of CASE_STUDIES) {
      await expect(
        testimonialsSection.getByRole('heading', { name: study.title, exact: true }),
      ).toBeVisible()
    }
    const caseStudyLinks = testimonialsSection
      .locator('a')
      .filter({ hasText: 'Case study' })
    await expect(caseStudyLinks).toHaveCount(CASE_STUDIES.length)
    expect(
      await caseStudyLinks.evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    ).toEqual(CASE_STUDIES.map((study) => study.href))

    await edc.expectComplianceBadges()

    const closingCta = edc.sectionByHeading('Book a Demo')
    await expect(closingCta).toContainText(
      'Start your journey with Aster EDC today – scale for tomorrow’s novel therapies.',
    )
    await expect(
      closingCta.getByRole('link', { name: 'Book a Demo', exact: true }),
    ).toHaveAttribute('href', BOOK_DEMO_PATH)
  })
})
