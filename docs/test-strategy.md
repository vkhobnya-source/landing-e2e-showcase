# Test Strategy – Landing Page E2E Showcase

**Target:** bundled demo landing page (`demo-site/`, default `http://127.0.0.1:4173`)  
**Related:** [Traceability Matrix](traceability-matrix.md) · [Automation Standards](automation-standards.md)

---

## 1. Objectives

Provide a maintainable, parallel-safe Playwright + TypeScript regression suite that protects the landing page's:

- discoverability and metadata (HTTP 200, title, description, canonical, robots, H1, Open Graph tags);
- value proposition, statistics, product sections, study workflow, tiers, solutions, customer proof, compliance badges, and closing CTA;
- navigation (primary links, Products/About Us submenus, footer destinations, brand home link) and Book a Demo conversion paths;
- interactive behaviour (native FAQ disclosure widgets, mobile menu, cookie consent banner and customization dialog);
- state isolation (fresh browser context vs `storageState` consent continuity);
- link integrity (all internal destinations respond with HTML 200);
- mobile responsiveness (no horizontal overflow, key content and menu usable on Pixel 7 emulation);
- accessibility (automated axe WCAG 2.1 A/AA scans of the landing page, booking page, and open privacy dialog) and keyboard/focus behaviour (submenu and cookie dialog focus management);
- HTTP-level contracts (robots.txt, sitemap.xml, canonical trailing-slash redirects, 404 noindex page, security headers/CSP, Open Graph metadata, method handling).

## 2. Scope and applicability

### In scope

| Area | Requirements / approach |
|---|---|
| Page delivery & metadata | Status 200, URL, title, meta description/robots/viewport, canonical, `lang`, H1 |
| Content contracts | Hero copy, stats, section headings/keywords, tier details, solutions, case studies, compliance badges, closing CTA |
| Navigation | Primary nav links/hrefs, submenu toggles and links, footer links/copyright, brand link, CTA hrefs |
| FAQ | 4 native `<details>/<summary>` items, collapsed initially, independent expand/collapse |
| Demo booking | CTA navigation to `/book-a-demo/`, required fields, accessibility labels, empty-form validation; **no lead submission** |
| Cookie consent | Banner controls, Accept/Reject persistence across reload, Customize dialog categories/close/save, fresh-context isolation, `storageState` continuity |
| Link integrity | Unique internal links on the EDC page all return HTTP 200 with HTML content type |
| Mobile | Pixel 7 emulation: no horizontal overflow, key sections/CTA visible, menu open/close |
| Accessibility (automated) | axe-core WCAG 2.1 A/AA scan with zero violations on the EDC landing page (`@smoke`), Book a Demo page, and open cookie customization dialog |
| Keyboard & focus | Enter/Tab/Escape on the Products submenu with focus returning to the toggle; cookie dialog moves focus in, traps Tab/Shift+Tab, and restores focus to Customize on Escape |
| HTTP contract | `robots.txt` crawl policy + sitemap reference; `sitemap.xml` canonical URLs and destination 200s; HTML `404` with `noindex, nofollow`; `301` trailing-slash redirects preserving query; security headers/CSP hash on HTML, static, robots, and error responses; Open Graph/canonical metadata; `405` + `Allow` and `HEAD` support |
| Diagnostics | Uncaught page errors fail tests; console/network evidence attached on failure; trace/screenshot/video retained |

### Out of scope / not applicable

- **Authentication and RBAC:** the demo is a public marketing page without login, roles, or protected routes. Browser-context and cookie/session-state isolation are covered instead.
- **Successful demo submission / CRM lead creation:** the demo form intentionally has no submit handler; only field contract, native validation, and "no same-origin write request on empty submit" are automated.
- **External link availability:** external destinations are verified by href contract only.
- **Real hosting/TLS/CDN headers:** HSTS, TLS termination, CDN caching, and WAF rules belong to the hosting platform; HTTP contract tests verify the application server responses.
- **Manual accessibility audit, visual regression, mobile Safari:** automated axe WCAG 2.1 A/AA scans cover three key states, but manual screen-reader testing, a full manual WCAG audit, visual snapshots, and mobile WebKit (iPhone) are backlog items. The PR gate is Chromium desktop and Pixel 7 emulation; nightly CI adds Firefox and WebKit desktop projects.

## 3. Risk-based priorities

- **P0 – Smoke (7 tests):** page loads with correct metadata/hero/stats/CTA; FAQ expand/collapse; primary nav + submenus; hero CTA reaches booking page; cookie Accept persists; axe scan of the landing page; mobile menu opens/closes. These form the fast release gate.
- **P1 – Regression (remaining 23 tests):** detailed section content, solutions/testimonials/compliance/closing CTA, footer links, brand link, internal link statuses, form field/empty validation, Reject/Customize cookie flows, context isolation, mobile layout, axe scans of the booking page and open privacy dialog, keyboard/focus behaviour of the submenu and dialog, and 7 HTTP contract tests.
- **P2 – Future:** visual regression, mobile WebKit, manual screen-reader audit, CMS copy change monitoring.

## 4. Environment and data

- **Environment:** bundled demo site started automatically by Playwright `webServer`; `E2E_BASE_URL` can point the suite at an externally hosted copy of the same demo site. Default projects are `chromium` (Desktop Chrome, 1440×900) and `mobile-chrome` (Pixel 7 device with touch, runs `mobile.spec.ts` only). `E2E_BROWSERS=all` adds `firefox` (Desktop Firefox) and `webkit` (Desktop Safari) desktop projects; desktop projects ignore mobile specs. The browser-independent `http-contract.spec.ts` runs only in `chromium` (ignored by Firefox/WebKit).
- **Test data:** no accounts, no uploaded files, no personal data, no external network calls. All expected copy/routes live in `src/support/constants.ts`. Each test owns a fresh browser context (HTTP contract tests use the `request` fixture); tests are fully parallel.
- **Hydration contract:** the demo site delays script hydration until the first pointer interaction. Tests perform a neutral pointer move after `load` and wait for `body` to drop `site-nojs` before interacting, so menus/cookie consent are deterministic.
- **Cookie banner:** appears only after scripts hydrate. Normal tests use the `consentGuard` locator handler to accept it; cookie tests use `consentMode: 'manual'`.

## 5. Execution and CI

- Local: `npm run typecheck`, `npm run lint`, `npm run test:e2e` (or tagged subsets, e.g. `npm run test:e2e:a11y`, `npm run test:e2e:http`, `npm run test:e2e:smoke`).
- CI: typecheck + lint + `@smoke` job; non-smoke sharded E2E job (2 shards, 2 workers, 1 retry); merged HTML report job. Push/PR runs the default projects (`chromium` + `mobile-chrome`, 30 tests); nightly schedule and `workflow_dispatch` set `E2E_BROWSERS=all`, install Firefox/WebKit, and run the 72-test matrix (71 pass + 1 documented WebKit keyboard skip).
- Artifacts: HTML/JSON reports, blob reports, failure screenshots/videos/traces, `browser-diagnostics.json`.

## 6. Entry / exit criteria

**Entry:** dependencies installed, Chromium available.

**Exit (green):**
- Typecheck and lint clean.
- All 7 smoke tests and all 30 tests in the default projects pass (cross-browser nightly: 72 tests, 71 pass + 1 documented WebKit Tab-to-link skip), or failures are triaged as site regression, environment, or test issue with evidence attached.
- No uncaught page errors.

## 7. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Copy/layout changes | Content assertions fail | Centralize contracts in `constants.ts`; failures indicate intentional review of changed copy/layout |
| Delayed hydration | Flaky timing on first interaction | Wait for the `site-nojs` hydration contract in `PageManager` |
| Cookie banner blocks actions | Click interception | Locator handler auto-accepts in normal tests; manual mode + hydration wait in cookie tests |
| Shared mutable state across tests | Order dependence/flakes | Fresh context per test; isolated contexts/`storageState` test; `fullyParallel: true` |
| Accidental lead submission | Fake lead data pollution | Never fill valid lead data; test empty invalid submit only and assert no same-origin write |
| Accessibility regression (labels, names, contrast, ARIA state) | WCAG failures shipped to production | axe WCAG 2.1 A/AA scan in the smoke and regression suite; the scan caught and fixed a label-in-name mismatch on the submit button |
| WebKit keyboard differences | False failure or blind spot on Safari | Documented skip for plain-Tab-to-link without Full Keyboard Access; dialog focus-trap test runs in WebKit |
| SEO/HTTP contract drift (redirects, metadata, headers, CSP) | Broken crawl/indexing or weakened security headers | `http-contract.spec.ts` asserts robots, sitemap, 404 noindex, 301s, security/CSP headers, OG metadata, 405/HEAD on every run |

## 8. Future roadmap

1. Manual screen-reader check and broader manual WCAG audit beyond automated rules.
2. Mobile WebKit (iPhone) project and additional mobile viewports on a scheduled pipeline.
3. Visual snapshots of key sections.
4. TestRail/ReportPortal integration keyed by local `MC-*` IDs.
5. CMS copy-change monitoring.
