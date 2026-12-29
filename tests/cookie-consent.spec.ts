import { expect, test } from '../src/fixtures/test'

test.describe('Cookie consent and session state', { tag: ['@cookies', '@regression'] }, () => {
  test.use({ consentMode: 'manual' })

  test(
    'accepts cookies, hides the banner, and persists consent across reload',
    { tag: '@smoke' },
    async ({ pm, context }) => {
      await pm.gotoEdc()
      const cookies = pm.onEdcPage().cookies

      await cookies.expectBannerVisible()
      await cookies.accept()
      await expect(cookies.banner).toBeHidden()
      await expect
        .poll(async () => (await context.cookies()).some((cookie) => cookie.name === 'site_consent'))
        .toBe(true)

      const response = await pm.reloadInteractive()
      expect(response?.status()).toBe(200)
      await cookies.expectBannerHiddenAfterHydration()
    },
  )

  test('rejects all non-essential cookies and persists the rejection', async ({ pm, context }) => {
    await pm.gotoEdc()
    const cookies = pm.onEdcPage().cookies

    await cookies.expectBannerVisible()
    await cookies.reject()
    await expect(cookies.banner).toBeHidden()
    await expect
      .poll(async () =>
        (await context.cookies()).some((cookie) => cookie.name === 'site_cookie_policy_viewed'),
      )
      .toBe(true)

    await pm.reloadInteractive()
    await cookies.expectBannerHiddenAfterHydration()
  })

  test('opens the customization dialog, exposes categories, and saves preferences', async ({
    pm,
    context,
  }) => {
    await pm.gotoEdc()
    const cookies = pm.onEdcPage().cookies

    await cookies.expectBannerVisible()
    await cookies.openSettings()
    await cookies.expectDefaultCategories()
    await cookies.closeSettings()
    await expect(cookies.banner).toBeVisible()

    await cookies.openSettings()
    await cookies.saveSettings()
    await expect
      .poll(async () => (await context.cookies()).some((cookie) => cookie.name === 'site_consent'))
      .toBe(true)

    await pm.reloadInteractive()
    await cookies.expectBannerHiddenAfterHydration()
  })

  test('isolates consent per browser context and restores it from storageState', async ({
    pm,
    context,
    newSession,
  }) => {
    await pm.gotoEdc()
    const primaryCookies = pm.onEdcPage().cookies

    await primaryCookies.expectBannerVisible()
    await primaryCookies.accept()
    const storageState = await context.storageState()

    const fresh = await newSession()
    await fresh.pm.gotoEdc()
    await fresh.pm.onEdcPage().cookies.expectBannerVisible()

    const restored = await newSession({ storageState })
    await restored.pm.gotoEdc()
    await restored.pm.onEdcPage().cookies.expectBannerHiddenAfterHydration()
  })
})
