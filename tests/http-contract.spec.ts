import { expect, test } from '../src/fixtures/test'
import {
  BOOK_DEMO_PATH,
  DEMO_URL,
  EDC_PATH,
  EXPECTED_DESCRIPTION,
  EXPECTED_EDC_TITLE,
  SITE_ORIGIN,
} from '../src/support/constants'

test.describe('HTTP contract', { tag: ['@http', '@regression'] }, () => {
  test('serves robots.txt with crawl policy and sitemap reference', async ({ request }) => {
    const response = await request.get('/robots.txt')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('text/plain')

    const body = await response.text()
    expect(body).toContain('User-agent: *')
    expect(body).toContain('Allow: /')
    expect(body).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)
  })

  test('serves sitemap.xml with canonical pages that all respond with HTML 200', async ({
    request,
  }) => {
    const response = await request.get('/sitemap.xml')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('application/xml')

    const xml = await response.text()
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')

    const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
    expect(locations).toEqual([`${SITE_ORIGIN}${EDC_PATH}`, DEMO_URL])

    for (const location of locations) {
      const page = await request.get(location)
      expect.soft(page.status(), `${location} should respond with HTTP 200`).toBe(200)
      expect
        .soft(page.headers()['content-type'], `${location} should return HTML`)
        .toContain('text/html')
    }
  })

  test('returns an HTML 404 page that asks crawlers not to index it', async ({ request }) => {
    const response = await request.get('/this-page-does-not-exist/')
    expect(response.status()).toBe(404)
    expect(response.headers()['content-type']).toContain('text/html')

    const body = await response.text()
    expect(body).toContain('<title>Page not found | Aster EDC</title>')
    expect(body).toContain('<h1>Page not found</h1>')
    expect(body).toMatch(/<meta name="robots" content="noindex, nofollow">/)
  })

  test('redirects extensionless page URLs to their canonical trailing-slash form', async ({
    request,
  }) => {
    const cases = [
      { from: '/electronic-data-capture', to: `${SITE_ORIGIN}${EDC_PATH}` },
      { from: '/book-a-demo?source=nav', to: `${DEMO_URL}?source=nav` },
      { from: '/company', to: `${SITE_ORIGIN}/company/` },
    ]

    for (const { from, to } of cases) {
      const redirect = await request.get(from, { maxRedirects: 0 })
      expect(redirect.status(), `${from} should redirect permanently`).toBe(301)
      const location = new URL(redirect.headers()['location'] ?? '', SITE_ORIGIN).href
      expect(location, `${from} should redirect to its canonical URL`).toBe(to)
      expect(redirect.headers()['content-security-policy']).toContain("default-src 'self'")
    }

    const followed = await request.get('/electronic-data-capture')
    expect(followed.status()).toBe(200)
    expect(followed.url()).toBe(`${SITE_ORIGIN}${EDC_PATH}`)
  })

  test('sends security headers on HTML, static, robots, and error responses', async ({
    request,
  }) => {
    const paths = [EDC_PATH, BOOK_DEMO_PATH, '/assets/styles.css', '/robots.txt', '/missing-page/']

    for (const path of paths) {
      const response = await request.get(path)
      const headers = response.headers()

      expect.soft(headers['x-content-type-options'], path).toBe('nosniff')
      expect.soft(headers['x-frame-options'], path).toBe('DENY')
      expect.soft(headers['referrer-policy'], path).toBe('strict-origin-when-cross-origin')
      expect.soft(headers['permissions-policy'], path).toContain('geolocation=()')

      const csp = headers['content-security-policy'] ?? ''
      expect.soft(csp, path).toContain("default-src 'self'")
      expect.soft(csp, path).toMatch(/script-src 'sha256-[A-Za-z0-9+/=]+'/)
      expect.soft(csp, path).toContain("object-src 'none'")
      expect.soft(csp, path).toContain("frame-ancestors 'none'")
    }
  })

  test('exposes Open Graph and canonical metadata for the EDC landing page', async ({
    request,
  }) => {
    const response = await request.get(EDC_PATH)
    expect(response.status()).toBe(200)

    const html = await response.text()
    expect(html).toContain(`<link rel="canonical" href="${SITE_ORIGIN}${EDC_PATH}">`)
    expect(html).toContain('<meta property="og:type" content="website">')
    expect(html).toContain('<meta property="og:site_name" content="Aster EDC">')
    expect(html).toContain(`<meta property="og:title" content="${EXPECTED_EDC_TITLE}">`)
    expect(html).toContain(`<meta property="og:description" content="${EXPECTED_DESCRIPTION}">`)
    expect(html).toContain(`<meta property="og:url" content="${SITE_ORIGIN}${EDC_PATH}">`)
    expect(html).toContain('<meta name="twitter:card" content="summary">')
  })

  test('rejects unsupported methods with 405 and Allow header, and supports HEAD', async ({
    request,
  }) => {
    const post = await request.post(DEMO_URL)
    expect(post.status()).toBe(405)
    expect(post.headers()['allow']).toBe('GET, HEAD')

    const head = await request.head(`${SITE_ORIGIN}${EDC_PATH}`)
    expect(head.status()).toBe(200)
    expect(head.headers()['content-type']).toContain('text/html')
    expect(head.headers()['content-security-policy']).toContain("default-src 'self'")
    expect(await head.body()).toHaveLength(0)
  })
})
