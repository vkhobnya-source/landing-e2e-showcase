# Landing Page E2E Showcase — Playwright + TypeScript

[![Playwright E2E](https://github.com/vkhobnya-source/landing-e2e-showcase/actions/workflows/playwright.yml/badge.svg)](https://github.com/vkhobnya-source/landing-e2e-showcase/actions/workflows/playwright.yml)

A maintainable, parallel-safe Playwright + TypeScript E2E framework for a marketing landing page, demonstrated against a bundled demo site (`demo-site/`).

The suite verifies user-visible content, navigation, FAQ behaviour, calls to action, the safe validation path of the demo booking form, cookie consent, context/session isolation, internal link integrity, mobile navigation, automated accessibility (axe) and keyboard/focus behaviour, HTTP-level contracts (robots.txt, sitemap.xml, canonical redirects, 404 handling, security headers, Open Graph metadata, method handling), and visual regression of key sections.

## Quick start

```bash
npm install
npx playwright install chromium
npm run test:e2e
```

`npm run test:e2e` starts the bundled demo site automatically via the `webServer` block in `playwright.config.ts` (default `http://127.0.0.1:4173`). No live external site is required.

Other scripts:

| Command | Purpose |
|---|---|
| `npm run start:demo` | Start the demo landing page manually on `http://127.0.0.1:4173` |
| `npm run typecheck` | Strict TypeScript check for config, page objects, fixtures, and tests |
| `npm run lint` | ESLint with TypeScript and Playwright rules |
| `npm run test:e2e` | Run all 39 tests in the default projects (Chromium desktop + mobile-chrome) |
| `npm run test:e2e:smoke` | Run the 7 critical-path `@smoke` tests |
| `npm run test:e2e:regression` | Run all `@regression` tests (includes smoke subset) |
| `npm run test:e2e:mobile` | Run the `mobile-chrome` Pixel 7 project tests |
| `npm run test:e2e:links` | Run the internal link integrity test |
| `npm run test:e2e:a11y` | Run axe WCAG 2.1 A/AA scans and keyboard/focus tests |
| `npm run test:e2e:http` | Run the HTTP contract tests (`@http`) |
| `npm run test:e2e:visual` | Run the visual snapshot tests (`@visual`) for the current platform |
| `npm run test:e2e:visual:update` | Regenerate this platform's visual baselines after an intentional UI change |
| `npm run report` | Open the local Playwright HTML report |

Environment options:

- `E2E_HEADED=1` – run headed locally to watch interactions.
- `E2E_BASE_URL` – point the suite at an externally hosted copy of the same demo site (disables the bundled `webServer`, defaults to `http://127.0.0.1:4173`).
- `E2E_BROWSERS=all` – add the `firefox` and `webkit` desktop projects (81 tests across 4 projects, 80 pass + 1 documented WebKit keyboard skip; used by nightly CI). Default is `chromium` + `mobile-chrome` (39 tests).
- `CI=1` – enables CI reporters, one retry, two workers, and `forbidOnly`.

### Visual baselines and platforms

Screenshot comparisons are pixel-sensitive to font rendering. The demo site bundles the open-source Inter webfont (`demo-site/fonts/`, SIL OFL) and loads it via `@font-face`, so text metrics do not depend on whatever `system-ui` resolves to on the host (minimal Linux containers can pick a completely different fallback font). Baselines are still stored per platform using Playwright's default suffix: `*-chromium-linux.png` (CI, rendered in the Playwright Docker image) and `*-chromium-win32.png` (local Windows). Both sets live in `tests/visual.spec.ts-snapshots/` and are committed.

- Local Windows: `npm run test:e2e:visual:update` refreshes the `-win32` baselines.
- Linux (to refresh the CI baselines from Windows/macOS), run the suite in the pinned Playwright Docker image:

```bash
docker run --rm --ipc=host -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.66.1-noble \
  bash -lc "npm ci && npm run test:e2e:visual:update"
```

Keep the image tag in sync with the installed `@playwright/test` version.

## Project structure

```
landing-e2e-showcase/
  demo-site/
    server.mjs                  # dependency-free demo landing page (the system under test)
    styles.css                  # bundled Inter @font-face + page styles
    fonts/                      # Inter latin WOFF2 (400/600/700) + OFL license
  playwright.config.ts          # chromium/mobile-chrome projects (+firefox/webkit with E2E_BROWSERS=all), webServer, traces/media on failure
  eslint.config.js
  tsconfig.json
  src/
    fixtures/test.ts            # pm, consentGuard, newSession, diagnostics
    pages/
      pageManager.ts            # navigation + page object entry point
      edcPage.ts                # landing page sections, FAQ, compliance badges
      bookDemoPage.ts           # booking form contract and required-field checks
      components/headerComponent.ts
      components/cookieConsentComponent.ts
    support/constants.ts        # expected copy, routes, FAQ, tiers, footer links, badges
    support/accessibility.ts    # axe-core WCAG 2.1 A/AA assertion helper
  tests/
    content.spec.ts             # metadata, hero, sections, solutions, testimonials, compliance
    faq.spec.ts                 # collapsed by default; independent expand/collapse
    navigation.spec.ts          # primary nav, submenus, CTAs, footer, brand link
    links.spec.ts               # every internal link destination returns HTML 200
    book-demo.spec.ts           # CTA navigation; form fields and empty validation (no submission)
    cookie-consent.spec.ts      # accept/reject/customize, persistence, context isolation
    mobile.spec.ts              # mobile-chrome project: no horizontal overflow; mobile menu open/close
    accessibility.spec.ts       # axe WCAG 2.1 A/AA scans: landing, booking, open privacy dialog
    keyboard.spec.ts            # submenu Enter/Tab/Escape; dialog focus trap and focus restore
    http-contract.spec.ts       # robots/sitemap/404/redirects/security headers/OG metadata/405+HEAD
    visual.spec.ts              # visual snapshots: hero, key sections, footer, booking form, privacy dialog
    visual.spec.ts-snapshots/   # approved per-platform baselines (*-chromium-linux.png, *-chromium-win32.png)
  docs/
    test-strategy.md
    automation-standards.md
    traceability-matrix.md
```

## The demo site

`demo-site/server.mjs` is a zero-dependency Node HTTP server that renders a realistic marketing landing page with:

- a bundled Inter webfont (`@font-face`, self-hosted with an OFL license) so text rendering is deterministic across platforms;
- a header with primary navigation and Products / About Us submenus;
- hero, content sections, tiers, solutions, testimonials, compliance badges, FAQ (`<details>`), and closing CTA;
- a demo booking form with seven labelled required fields;
- a cookie consent banner with Accept / Reject / Customize, a privacy dialog, and persistence via cookies;
- responsive mobile layout with an open/close menu overlay;
- **delayed script hydration**: menus and cookie consent initialise only after the first pointer interaction, mirroring real-world deferred script loaders;
- production-style HTTP behaviour: `robots.txt`, `sitemap.xml`, canonical trailing-slash `301` redirects (query preserved), an HTML `404` page with `noindex, nofollow`, `405` with `Allow: GET, HEAD` for unsupported methods, Open Graph/Twitter metadata, and security headers (`CSP` with a SHA-256 hash for the inline hydration script, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

Tests never touch third-party sites or real lead data; the demo site is fully owned by this repository.

## Framework design

- **Page objects and components** expose locators and intent-revealing methods (`gotoEdc`, `toggleFaq`, `expectAllFaqCollapsed`, `openMobileMenu`). Tests import `test`/`expect` from `src/fixtures/test.ts`, never directly from `@playwright/test`.
- **`pm` fixture** returns a `PageManager` and owns navigation. Navigation waits for the page `load` event, performs a neutral pointer move, and waits for the demo site's delayed scripts to finish loading (`body` no longer has `site-nojs`). Without this hydration guard, menu toggles and cookie consent are unreliable on first interaction.
- **`consentGuard` auto fixture** registers a Playwright locator handler that accepts the cookie banner before another action if it appears. Cookie tests opt into `test.use({ consentMode: 'manual' })` so they can assert the real banner, Reject/Customize/Accept behaviour, and persistence.
- **`diagnostics` auto fixture** records uncaught page errors, console errors, and failed requests. Uncaught page errors fail tests; evidence is attached as `browser-diagnostics.json` on failure. Console/network noise is recorded as evidence only.
- **`newSession` fixture** creates isolated browser contexts with their own `PageManager` and closes them in teardown, including for `storageState` reuse and fresh-context isolation tests.
- **Projects and browser scope:** `chromium` runs the 37 desktop tests (21 UI + 7 HTTP contract + 9 visual), `mobile-chrome` (Pixel 7 device, touch) runs `mobile.spec.ts`; desktop projects ignore mobile specs and the mobile project only matches them. `E2E_BROWSERS=all` adds `firefox` and `webkit` desktop projects, which run the 21 UI tests each and skip `mobile.spec.ts`, the browser-independent `http-contract.spec.ts`, and the Chromium-baselined `visual.spec.ts`.
- **Safety:** tests never fill or submit the booking form with valid lead data. The form test verifies required fields, native invalid state, that empty submission stays on the page with the form intact, and that no same-origin non-GET request is sent.
- **Accessibility and keyboard:** `@axe-core/playwright` scans the EDC landing page (smoke), Book a Demo page, and the open privacy dialog against WCAG 2.1 A/AA tags; violations are reported as readable `rule: help (nodes)` lines. Keyboard tests cover Enter/Tab/Escape on the Products submenu and Tab-cycling/focus-restore inside the cookie dialog. The axe scan previously caught a real label-in-name defect on the form submit button (`aria-label="Submit"` with visible text `Book a Demo`), which was fixed in both the demo site and the page object. In WebKit, plain Tab skips links unless OS-level Full Keyboard Access is enabled, so the submenu Tab test is explicitly skipped there with a documented reason; the dialog keyboard test runs in all browsers.
- **HTTP contract tests** use Playwright's `request` fixture (no browser page) to verify response-level behaviour: crawl policy and sitemap references, sitemap URL validity and destination status, `noindex` on 404, permanent trailing-slash redirects with query preservation, security headers across HTML/static/robots/error responses, Open Graph metadata, and `405` + `Allow` / `HEAD` method semantics. They need no browser engine, so they live in the `chromium` project only.
- **Visual regression:** 9 `toHaveScreenshot` checks on Chromium desktop cover the hero viewport (header + hero), tiers, solutions, customer testimonials, compliance badges, FAQ (collapsed), footer link grid, Book a Demo form, and the open privacy dialog. Each capture accepts the cookie banner first and uses `animations: 'disabled'`, `caret: 'hide'`, and a 1% pixel-ratio tolerance; the footer copyright year is excluded by capturing the footer navigation only. Rendering is made deterministic with the self-hosted Inter webfont (the page manager waits for `document.fonts.ready`), and baselines are stored per platform (`-linux` for CI, `-win32` for local Windows); failures produce expected/actual/diff images in `test-results/`.

## Coverage summary

- **Smoke (7 per default run):** 6 desktop smoke tests on Chromium (metadata/hero/stats/CTA, FAQ expand/collapse, primary nav + submenus, hero CTA navigation to booking page, cookie accept persistence, axe scan of the landing page) plus the mobile menu test on `mobile-chrome`.
- **Regression (39 per default run):** 37 desktop tests on Chromium (21 UI + 7 HTTP contract + 9 visual) + 2 mobile tests on `mobile-chrome` — all smoke plus core sections, tiers, solutions, case studies, compliance badges, footer links, internal link status checks, form field/empty validation, reject/customize cookie flows, context isolation/`storageState`, mobile layout, brand/home link, axe scans of booking/dialog states, keyboard/focus behaviour, HTTP contracts for robots.txt, sitemap.xml, 404, redirects, security headers, Open Graph metadata, method handling, and visual snapshots of key sections.
- **Cross-browser (nightly):** the same 21 desktop UI tests run on Firefox and WebKit in addition to Chromium; HTTP contract tests and visual snapshots run once in Chromium (81 tests across 4 projects; 80 pass + 1 documented WebKit Tab-to-link skip).
- Full requirement → manual case → test mapping is in [docs/traceability-matrix.md](docs/traceability-matrix.md).

## Reports and failure evidence

- Local: list reporter + HTML report (`playwright-report/index.html`), trace/screenshot/video retained on failure under `test-results/`. Visual failures also write `*-expected.png`, `*-actual.png`, and `*-diff.png` next to the failure evidence.
- CI: `line`, HTML, JSON reporters, blob reports sharded across two workers, then merged into one HTML report artifact.
- Inspect a failed trace with `npx playwright show-trace <path-to-trace.zip>`.

## CI

`.github/workflows/playwright.yml` runs on push to `main`, pull requests, a nightly schedule, and manual `workflow_dispatch`:

1. `smoke` – typecheck, lint, and the `@smoke` suite.
2. `e2e` – all non-smoke tests split across two shards (includes HTTP contract and Linux-baselined visual tests).
3. `report` – merges shard blob reports into one HTML report artifact.

Push/PR gates run the default projects (`chromium` + `mobile-chrome`, 39 tests). Scheduled and manual runs set `E2E_BROWSERS=all`, install Firefox/WebKit engines, and execute the full cross-browser matrix (81 tests across 4 projects, 80 pass + 1 documented WebKit skip).

## Intentionally out of scope

- **Authentication/RBAC:** the demo is a public marketing page with no login or roles.
- **Real demo/lead submission:** not implemented by the demo site; only field contract, native validation, and "no same-origin write request on empty submit" are verified.
- **External destination availability:** external hosts (e.g. LinkedIn) are contracted by href but not status-checked; only internal destinations are checked for HTTP 200.
- **Real hosting/CDN and TLS headers:** HTTP contracts are verified against the bundled demo server; HSTS/TLS termination, CDN caching, and WAF rules depend on the hosting platform.
- **Mobile/cross-browser visual baselines and manual accessibility audit:** automated axe WCAG 2.1 A/AA scans and keyboard/focus tests are in the suite, and visual snapshots cover Chromium desktop with per-platform baselines; manual screen-reader review, mobile visual snapshots, cross-browser visual baselines, and mobile WebKit (iPhone) are planned follow-ups. PR gate is Chromium desktop plus Pixel 7 emulation, and nightly adds Firefox/WebKit desktop. WebKit's plain Tab does not visit links without Full Keyboard Access, so that one submenu assertion is skipped there.

See [docs/test-strategy.md](docs/test-strategy.md) and [docs/automation-standards.md](docs/automation-standards.md).
