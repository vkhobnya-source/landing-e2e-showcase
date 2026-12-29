import { expect, test } from '../src/fixtures/test'

test.describe('Internal link integrity', { tag: ['@links', '@regression'] }, () => {
  test('every internal link destination on the EDC page responds with HTML 200', async ({
    pm,
    request,
  }) => {
    await pm.gotoEdc()

    const rawDestinations = await pm.page.locator('a[href]').evaluateAll((links) =>
      links
        .map((link) => link.getAttribute('href') ?? '')
        .filter(
          (href) => href && !href.startsWith('#') && !/^(mailto:|tel:|javascript:)/i.test(href),
        )
        .map((href) => new URL(href, window.location.origin))
        .filter((url) => url.hostname === window.location.hostname)
        .map((url) => `${url.pathname}${url.search}`),
    )
    const destinations = [...new Set(rawDestinations)]
    expect(
      destinations.length,
      'Expected a meaningful set of internal destinations',
    ).toBeGreaterThan(15)

    const results = await Promise.all(
      destinations.map(async (path) => ({
        path,
        response: await request.get(path, { maxRedirects: 5 }),
      })),
    )
    for (const { path, response } of results) {
      expect.soft(response.status(), `${path} should respond with HTTP 200`).toBe(200)
      expect
        .soft(response.headers()['content-type'], `${path} should return HTML`)
        .toContain('text/html')
    }
  })
})
