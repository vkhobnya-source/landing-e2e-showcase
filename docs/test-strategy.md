# Test Strategy – Landing Page E2E Showcase

**Target:** bundled demo landing page (`demo-site/`, default `http://127.0.0.1:4173`)  
**Related:** [Traceability Matrix](traceability-matrix.md) · [Automation Standards](automation-standards.md)

---

## 1. Objectives

Provide a maintainable, parallel-safe Playwright + TypeScript regression suite that protects the landing page's:

- discoverability and metadata (HTTP 200, title, description, canonical, robots, H1);
- value proposition, statistics, product sections, study workflow, tiers, solutions, customer proof, compliance badges, and closing CTA;
- navigation (primary links, Products/About Us submenus, footer destinations, brand home link) and Book a Demo conversion paths;
- interactive behaviour (native FAQ disclosure widgets, mobile menu, cookie consent banner and customization dialog);
- state isolation (fresh browser context vs `storageState` consent continuity);
- link integrity (all internal destinations respond with HTML 200);
- mobile responsiveness (no horizontal overflow, key content and menu usable on Pixel 7 emulation).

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
| Diagnostics | Uncaught page errors fail tests; console/network evidence attached on failure; trace/screenshot/video retained |

### Out of scope / not applicable

- **Authentication and RBAC:** the demo is a public marketing page without login, roles, or protected routes. Browser-context and cookie/session-state isolation are covered instead.
- **Successful demo submission / CRM lead creation:** the demo form intentionally has no submit handler; only field contract, native validation, and "no same-origin write request on empty submit" are automated.
- **External link availability:** external destinations are verified by href contract only.
- **Visual regression, accessibility audit, mobile Safari:** the PR gate is Chromium desktop and Pixel 7 emulation; nightly CI adds Firefox and WebKit desktop projects. Visual snapshots, axe/accessibility audits, and mobile WebKit remain backlog items.

## 3. Risk-based priorities

- **P0 – Smoke (6 tests):** page loads with correct metadata/hero/stats/CTA; FAQ expand/collapse; primary nav + submenus; hero CTA reaches booking page; cookie Accept persists; mobile menu opens/closes. These form the fast release gate.
- **P1 – Regression (remaining 12):** detailed section content, solutions/testimonials/compliance/closing CTA, footer links, brand link, internal link statuses, form field/empty validation, Reject/Customize cookie flows, context isolation, mobile layout.
- **P2 – Future:** accessibility (axe/keyboard), visual regression, mobile WebKit, CMS copy change monitoring.

## 4. Environment and data

- **Environment:** bundled demo site started automatically by Playwright `webServer`; `E2E_BASE_URL` can point the suite at an externally hosted copy of the same demo site. Default projects are `chromium` (Desktop Chrome, 1440×900) and `mobile-chrome` (Pixel 7 device with touch, runs `mobile.spec.ts` only). `E2E_BROWSERS=all` adds `firefox` (Desktop Firefox) and `webkit` (Desktop Safari) desktop projects; desktop projects ignore mobile specs.
- **Test data:** no accounts, no uploaded files, no personal data, no external network calls. All expected copy/routes live in `src/support/constants.ts`. Each test owns a fresh browser context; tests are fully parallel.
- **Hydration contract:** the demo site delays script hydration until the first pointer interaction. Tests perform a neutral pointer move after `load` and wait for `body` to drop `site-nojs` before interacting, so menus/cookie consent are deterministic.
- **Cookie banner:** appears only after scripts hydrate. Normal tests use the `consentGuard` locator handler to accept it; cookie tests use `consentMode: 'manual'`.

## 5. Execution and CI

- Local: `npm run typecheck`, `npm run lint`, `npm run test:e2e` (or tagged subsets).
- CI: typecheck + lint + `@smoke` job; non-smoke sharded E2E job (2 shards, 2 workers, 1 retry); merged HTML report job. Push/PR runs the default projects (`chromium` + `mobile-chrome`); nightly schedule and `workflow_dispatch` set `E2E_BROWSERS=all`, install Firefox/WebKit, and run the 50-test cross-browser matrix.
- Artifacts: HTML/JSON reports, blob reports, failure screenshots/videos/traces, `browser-diagnostics.json`.

## 6. Entry / exit criteria

**Entry:** dependencies installed, Chromium available.

**Exit (green):**
- Typecheck and lint clean.
- All 6 smoke tests and all 18 regression tests pass, or failures are triaged as site regression, environment, or test issue with evidence attached.
- No uncaught page errors.

## 7. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Copy/layout changes | Content assertions fail | Centralize contracts in `constants.ts`; failures indicate intentional review of changed copy/layout |
| Delayed hydration | Flaky timing on first interaction | Wait for the `site-nojs` hydration contract in `PageManager` |
| Cookie banner blocks actions | Click interception | Locator handler auto-accepts in normal tests; manual mode + hydration wait in cookie tests |
| Shared mutable state across tests | Order dependence/flakes | Fresh context per test; isolated contexts/`storageState` test; `fullyParallel: true` |
| Accidental lead submission | Fake lead data pollution | Never fill valid lead data; test empty invalid submit only and assert no same-origin write |

## 8. Future roadmap

1. Accessibility scan (axe) and keyboard/focus checks (submenu/modal focus management).
2. Mobile WebKit (iPhone) project and additional mobile viewports on a scheduled pipeline.
3. HTTP contract checks (robots, sitemap, redirects, 404, security headers).
4. TestRail/ReportPortal integration keyed by local `MC-*` IDs.
5. Visual snapshots of key sections.
