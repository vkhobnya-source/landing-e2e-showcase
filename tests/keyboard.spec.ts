import { expect, test } from '../src/fixtures/test'

test.describe('Keyboard and focus behaviour', { tag: ['@keyboard', '@a11y', '@regression'] }, () => {
  test('operates the Products submenu with Enter and Tab, and closes it with Escape', async ({
    pm,
    browserName,
  }) => {
    // Safari/WebKit skips links during plain Tab navigation unless the OS-level
    // Full Keyboard Access setting is enabled; the behavior cannot be emulated here.
    // eslint-disable-next-line playwright/no-skipped-test -- single documented WebKit platform skip
    test.skip(
      browserName === 'webkit',
      'WebKit does not move Tab focus to links without Full Keyboard Access enabled',
    )

    await pm.gotoEdc()
    const header = pm.onEdcPage().header
    const toggle = header.submenuToggle('Products')
    const firstLink = header.mainNavigation.getByRole('link', {
      name: 'EDC and CDMS',
      exact: true,
    })

    await toggle.focus()
    await pm.page.keyboard.press('Enter')
    await header.expectSubmenuExpanded('Products')
    await expect(firstLink).toBeVisible()

    await pm.page.keyboard.press('Tab')
    await expect(firstLink).toBeFocused()

    await pm.page.keyboard.press('Escape')
    await header.expectSubmenuCollapsed('Products')
    await expect(firstLink).toBeHidden()
    await expect(toggle).toBeFocused()
  })

  test.describe('with the cookie customization dialog', () => {
    test.use({ consentMode: 'manual' })

    test('moves focus into the dialog, traps Tab, and restores focus on Escape', async ({ pm }) => {
      await pm.gotoEdc()
      const cookies = pm.onEdcPage().cookies

      await cookies.expectBannerVisible()
      await cookies.customizeButton.focus()
      await pm.page.keyboard.press('Enter')
      await expect(cookies.settingsDialog).toBeVisible()
      await expect(cookies.functionalCheckbox).toBeFocused()

      await pm.page.keyboard.press('Tab')
      await expect(cookies.analyticsCheckbox).toBeFocused()
      await pm.page.keyboard.press('Tab')
      await expect(cookies.closeSettingsButton).toBeFocused()
      await pm.page.keyboard.press('Tab')
      await expect(cookies.saveSettingsButton).toBeFocused()
      await pm.page.keyboard.press('Tab')
      await expect(cookies.functionalCheckbox).toBeFocused()
      await pm.page.keyboard.press('Shift+Tab')
      await expect(cookies.saveSettingsButton).toBeFocused()

      await pm.page.keyboard.press('Escape')
      await expect(cookies.settingsDialog).toBeHidden()
      await expect(cookies.customizeButton).toBeFocused()
      await expect(cookies.banner).toBeVisible()
    })
  })
})
