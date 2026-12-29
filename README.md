# Landing Page E2E Showcase — Playwright + TypeScript

[![Playwright E2E](https://github.com/vkhobnya-source/landing-e2e-showcase/actions/workflows/playwright.yml/badge.svg)](https://github.com/vkhobnya-source/landing-e2e-showcase/actions/workflows/playwright.yml)

A maintainable, parallel-safe Playwright + TypeScript E2E framework for a marketing landing page, demonstrated against a bundled demo site (`demo-site/`).

The suite verifies user-visible content, navigation, FAQ behaviour, calls to action, the safe validation path of the demo booking form, cookie consent, context/session isolation, internal link integrity, and mobile navigation.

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
| `npm run test:e2e` | Run all 18 tests in the default projects (Chromium desktop + mobile-chrome) |
| `npm run test:e2e:smoke` | Run the 6 critical-path `@smoke` tests |
| `npm run test:e2e:regression` | Run all `@regression` tests (includes smoke subset) |
| `npm run test:e2e:mobile` | Run the `mobile-chrome` Pixel 7 project tests |
| `npm run test:e2e:links` | Run the internal link integrity test |
| `npm run report` | Open the local Playwright HTML report |

Environment options:

- `E2E_HEADED=1` – run headed locally to watch interactions.
- `E2E_BASE_URL` – point the suite at an externally hosted copy of the same demo site (disables the bundled `webServer`, defaults to `http://127.0.0.1:4173`).
- `E2E_BROWSERS=all` – add the `firefox` and `webkit` desktop projects (50 tests across 4 projects; used by nightly CI). Default is `chromium` + `mobile-chrome` (18 tests).
- `CI=1` – enables CI reporters, one retry, two workers, and `forbidOnly`.

## Project structure

```
landing-e2e-showcase/
  demo-site/
    server.mjs                  # dependency-free demo landing page (the system under test)
    styles.css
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
  tests/
    content.spec.ts             # metadata, hero, sections, solutions, testimonials, compliance
    faq.spec.ts                 # collapsed by default; independent expand/collapse
    navigation.spec.ts          # primary nav, submenus, CTAs, footer, brand link
    links.spec.ts               # every internal link destination returns HTML 200
    book-demo.spec.ts           # CTA navigation; form fields and empty validation (no submission)
    cookie-consent.spec.ts      # accept/reject/customize, persistence, context isolation
    mobile.spec.ts              # mobile-chrome project: no horizontal overflow; mobile menu open/close
  docs/
    test-strategy.md
    automation-standards.md
    traceability-matrix.md
```

## The demo site

`demo-site/server.mjs` is a zero-dependency Node HTTP server that renders a realistic marketing landing page with:

- a header with primary navigation and Products / About Us submenus;
- hero, content sections, tiers, solutions, testimonials, compliance badges, FAQ (`<details>`), and closing CTA;
- a demo booking form with seven labelled required fields;
- a cookie consent banner with Accept / Reject / Customize, a privacy dialog, and persistence via cookies;
- responsive mobile layout with an open/close menu overlay;
- **delayed script hydration**: menus and cookie consent initialise only after the first pointer interaction, mirroring real-world deferred script loaders.

Tests never touch third-party sites or real lead data; the demo site is fully owned by this repository.

## Framework design

- **Page objects and components** expose locators and intent-revealing methods (`gotoEdc`, `toggleFaq`, `expectAllFaqCollapsed`, `openMobileMenu`). Tests import `test`/`expect` from `src/fixtures/test.ts`, never directly from `@playwright/test`.
- **`pm` fixture** returns a `PageManager` and owns navigation. Navigation waits for the page `load` event, performs a neutral pointer move, and waits for the demo site's delayed scripts to finish loading (`body` no longer has `site-nojs`). Without this hydration guard, menu toggles and cookie consent are unreliable on first interaction.
- **`consentGuard` auto fixture** registers a Playwright locator handler that accepts the cookie banner before another action if it appears. Cookie tests opt into `test.use({ consentMode: 'manual' })` so they can assert the real banner, Reject/Customize/Accept behaviour, and persistence.
- **`diagnostics` auto fixture** records uncaught page errors, console errors, and failed requests. Uncaught page errors fail tests; evidence is attached as `browser-diagnostics.json` on failure. Console/network noise is recorded as evidence only.
- **`newSession` fixture** creates isolated browser contexts with their own `PageManager` and closes them in teardown, including for `storageState` reuse and fresh-context isolation tests.
- **Projects and browser scope:** `chromium` runs the 16 desktop tests, `mobile-chrome` (Pixel 7 device, touch) runs `mobile.spec.ts`; desktop projects ignore mobile specs and the mobile project only matches them. `E2E_BROWSERS=all` adds `firefox` and `webkit` desktop projects without duplicating mobile coverage.
- **Safety:** tests never fill or submit the booking form with valid lead data. The form test verifies required fields, native invalid state, that empty submission stays on the page with the form intact, and that no same-origin non-GET request is sent.

## Coverage summary

- **Smoke (6 per default run):** 5 desktop smoke tests on Chromium plus the mobile menu test on `mobile-chrome` — metadata/hero/stats/CTA, FAQ expand/collapse, primary nav + submenus, hero CTA navigation to booking page, cookie accept persistence, mobile menu open/close.
- **Regression (18 per default run):** 16 desktop tests on Chromium + 2 mobile tests on `mobile-chrome` — all smoke plus core sections, tiers, solutions, case studies, compliance badges, footer links, internal link status checks, form field/empty validation, reject/customize cookie flows, context isolation/`storageState`, mobile layout, brand/home link.
- **Cross-browser (nightly):** the same 16 desktop tests run on Firefox and WebKit in addition to Chromium (50 tests across 4 projects).
- Full requirement → manual case → test mapping is in [docs/traceability-matrix.md](docs/traceability-matrix.md).

## Reports and failure evidence

- Local: list reporter + HTML report (`playwright-report/index.html`), trace/screenshot/video retained on failure under `test-results/`.
- CI: `line`, HTML, JSON reporters, blob reports sharded across two workers, then merged into one HTML report artifact.
- Inspect a failed trace with `npx playwright show-trace <path-to-trace.zip>`.

## CI

`.github/workflows/playwright.yml` runs on push to `main`, pull requests, a nightly schedule, and manual `workflow_dispatch`:

1. `smoke` – typecheck, lint, and the `@smoke` suite.
2. `e2e` – all non-smoke tests split across two shards.
3. `report` – merges shard blob reports into one HTML report artifact.

Push/PR gates run the default projects (`chromium` + `mobile-chrome`). Scheduled and manual runs set `E2E_BROWSERS=all`, install Firefox/WebKit engines, and execute the full cross-browser matrix (50 tests across 4 projects).

## Intentionally out of scope

- **Authentication/RBAC:** the demo is a public marketing page with no login or roles.
- **Real demo/lead submission:** not implemented by the demo site; only field contract, native validation, and "no same-origin write request on empty submit" are verified.
- **External destination availability:** external hosts (e.g. LinkedIn) are contracted by href but not status-checked; only internal destinations are checked for HTTP 200.
- **Visual/accessibility audit and mobile Safari:** PR gate is Chromium desktop plus Pixel 7 emulation, and nightly adds Firefox/WebKit desktop; mobile WebKit (iPhone), visual regression, and axe scans are planned follow-ups.

See [docs/test-strategy.md](docs/test-strategy.md) and [docs/automation-standards.md](docs/automation-standards.md).
