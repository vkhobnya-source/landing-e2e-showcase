import { expect, test } from '../src/fixtures/test'
import {
  BOOK_DEMO_PATH,
  DEMO_URL,
  EXPECTED_BOOK_DEMO_TITLE,
  SITE_ORIGIN,
} from '../src/support/constants'

test.describe('Book a Demo journey', { tag: ['@book-demo', '@regression'] }, () => {
  test('navigates from the hero CTA to the demo booking page', { tag: '@smoke' }, async ({ pm }) => {
    await pm.gotoEdc()
    const edc = pm.onEdcPage()

    await edc.hero.getByRole('link', { name: 'Book Demo', exact: true }).click()

    await expect(pm.page).toHaveURL(DEMO_URL)
    await expect(pm.page).toHaveTitle(EXPECTED_BOOK_DEMO_TITLE)
    await pm.onBookDemoPage().expectLoaded()
  })

  test('exposes every required lead field and blocks empty submission', async ({ pm }) => {
    const response = await pm.gotoBookDemo()
    const bookDemo = pm.onBookDemoPage()
    const siteWriteRequests: string[] = []
    pm.page.on('request', (request) => {
      if (request.method() !== 'GET' && request.url().startsWith(`${SITE_ORIGIN}/`)) {
        siteWriteRequests.push(`${request.method()} ${request.url()}`)
      }
    })

    expect(response?.status()).toBe(200)
    await expect(pm.page).toHaveURL(`${SITE_ORIGIN}${BOOK_DEMO_PATH}`)
    await bookDemo.expectRequiredFields()
    await bookDemo.expectEmptyFormIsInvalid()

    await bookDemo.submitButton.click()

    await expect(pm.page).toHaveURL(`${SITE_ORIGIN}${BOOK_DEMO_PATH}`)
    await expect(bookDemo.form).toBeVisible()
    await expect(bookDemo.form).not.toContainText('Thank you for submitting the form.')
    await expect.poll(() => bookDemo.form.locator(':invalid').count()).toBeGreaterThan(0)
    expect(siteWriteRequests, 'Empty required form must not submit lead data').toEqual([])
  })
})
