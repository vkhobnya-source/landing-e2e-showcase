# Automation Standards and Review Checklist

**Applies to:** `tests/**`, `src/**`, `playwright.config.ts`, CI workflow, and any new test code  
**Related:** [Test Strategy](test-strategy.md) · [Traceability Matrix](traceability-matrix.md)

---

## 1. File and naming conventions

```
demo-site/
  server.mjs                     # dependency-free demo landing page (system under test)
  styles.css
src/
  fixtures/test.ts               # shared Playwright fixtures and options
  support/constants.ts           # expected copy, routes, FAQ, tiers, links, badges
  support/accessibility.ts       # axe-core WCAG 2.1 A/AA assertion helper
  pages/
    pageManager.ts               # navigation and page-object entry point
    edcPage.ts                   # landing page content, FAQ, compliance, sections
    bookDemoPage.ts              # booking form contract
    components/headerComponent.ts
    components/cookieConsentComponent.ts
tests/
  <feature>.spec.ts              # content, faq, navigation, links, book-demo, cookie-consent, mobile, accessibility, keyboard, http-contract, visual
  visual.spec.ts-snapshots/      # approved baselines: *-chromium-linux.png (CI) and *-chromium-win32.png (local Windows)
docs/
  test-strategy.md
  automation-standards.md
  traceability-matrix.md
```

- Spec files: `<feature>.spec.ts`.
- Page objects/components: `<Feature>Page` / `<Feature>Component`; methods are verbs (`gotoEdc`, `toggleFaq`, `openMobileMenu`); assertion helpers start with `expectXxx` (`expectAllFaqCollapsed`, `expectRequiredFields`, `expectNoAccessibilityViolations`).
- Test titles describe observable behaviour, not implementation details.
- Tests import `test` and `expect` from `src/fixtures/test.ts`, never directly from `@playwright/test` (only `devices` may be imported from `@playwright/test` in `playwright.config.ts`).
- Expected strings and routes live in `src/support/constants.ts`; avoid duplicating magic strings across tests. Demo site templates mirror those contracts.
- Visual baseline files follow Playwright's default platform naming and are committed for both Linux and Windows.

## 2. Tags and suite membership

Every test belongs to `@regression` on its enclosing `test.describe`. Smoke tests add `@smoke` on the individual test. Feature tags: `@content`, `@faq`, `@navigation`, `@links`, `@book-demo`, `@cookies`, `@mobile`, `@a11y`, `@keyboard`, `@http`, `@visual`.

Current smoke subset (7, keep ≤ 10–12):
1. content – loads with expected document metadata, hero value proposition, stats, and primary CTA
2. faq – expands and collapses FAQ answers independently with native disclosure controls
3. navigation – exposes primary navigation and expands and collapses the Products and About Us submenus
4. book-demo – navigates from the hero CTA to the demo booking page
5. cookies – accepts cookies, hides the banner, and persists consent across reload
6. accessibility – EDC landing page has no automated WCAG 2.1 A/AA violations
7. mobile – opens and closes the mobile navigation menu

## 3. Locators and waits

Priority order:

1. Role + accessible name: `getByRole('link', { name: 'Book a Demo', exact: true })`, `getByRole('heading', { level: 1 })`.
2. Label / text contract for labelled controls: form fields via `form.locator('[name="..."]')` + `toHaveAccessibleName` in booking-form assertions.
3. Stable structural containers when there is no accessible role:
   - `.site-section` layout blocks filtered by their H2 heading (exposed as `EdcPage` getters such as `tiersSection`, `solutionsSection`, `testimonialsSection`);
   - `.site-hero`;
   - cookie consent widget ids/classes (`#cookie-consent-bar`, `#cookie-settings-dialog`, `.cookie-accept-btn`, etc.);
   - `body.site-nojs` as the hydration contract in `PageManager`;
   - `.site-nav-responsive-container` for mobile overlay state.
4. Avoid XPath, nth-child chains, and index selection across unrelated elements.

Rules:
- No `page.waitForTimeout(...)`, no `waitForLoadState('networkidle')`, no arbitrary timeout increases.
- Use web-first assertions (`toBeVisible`, `toHaveText`, `toContainText`, `toHaveAttribute`, `toHaveCount`, `toHaveJSProperty`, `toBeHidden`, `toBeChecked`, `toBeFocused`, `toHaveScreenshot`) and `expect.poll` only for composite checks (cookie presence, form validity).
- Avoid branching/conditionals in tests. Unpredictable cookie overlays are handled centrally by `consentGuard`; cookie-specific and visual tests opt out via `consentMode: 'manual'` option.
- Assert business outcomes: visible copy, hrefs, open/collapsed state, URL/title, persisted cookies, HTTP 200/HTML, no same-origin write on invalid submit, zero axe violations, focus position after keyboard actions, response status/headers, pixel matches against approved baselines.
- Accessibility checks use `expectNoAccessibilityViolations(page)` from `src/support/accessibility.ts` (axe tags `wcag2a, wcag2aa, wcag21a, wcag21aa`); do not assert raw axe JSON directly in specs.
- A browser-specific skip must be narrow, carry an explicit reason string, and be documented in the traceability matrix (currently one WebKit skip for Tab-to-link navigation).
- HTTP contract tests use Playwright's `request` fixture against `baseURL` (`SITE_ORIGIN`), assert status, content type, headers, and body contracts, and are intentionally excluded from the Firefox/WebKit projects (`testIgnore`) because they are browser-independent.
- Visual tests capture POM locators/sections, never ad-hoc CSS chains; use the shared `SCREENSHOT_OPTIONS` (`animations: 'disabled'`, `caret: 'hide'`, `maxDiffPixelRatio: 0.01`), accept the cookie banner before capturing, and avoid dynamic content (e.g. footer copyright year — capture the footer navigation grid instead). Static checks (`expectAllFaqCollapsed`, `expectComplianceBadges`, `expectRequiredFields`) run before the capture to guarantee a deterministic state. The demo loads its own Inter webfont rather than relying on `system-ui`, and `PageManager` waits for `document.fonts.ready` before interacting, so screenshots do not depend on host font fallbacks.

## 4. Page objects, components, and fixtures

- Page objects encapsulate locators and user actions; assertions inside page objects are named `expectXxx` so `playwright/expect-expect` recognizes them.
- `PageManager` owns navigation:
  - `goto(path)` → waits `load`, moves pointer to trigger delayed hydration, waits for `body:not(.site-nojs)`.
  - `gotoEdc()` / `gotoBookDemo()` → goto + `expectLoaded`.
  - `reloadInteractive()` → reload + hydration wait (used to verify cookie persistence meaningfully).
- Fixtures (`src/fixtures/test.ts`):
  - `pm`: ready-to-use `PageManager`; no hidden navigation.
  - `consentMode`: option `'dismiss'` (default) or `'manual'`.
  - `consentGuard`: auto fixture; when mode is `dismiss`, registers `page.addLocatorHandler` for the cookie Accept control.
  - `newSession({ storageState? })`: creates an isolated browser context + page + `PageManager`, auto-closed in teardown.
  - `diagnostics`: auto fixture collecting page errors, console errors, failed requests; attaches JSON on failure; fails on uncaught page errors only.
- Prefer fixtures/POM over `test.beforeEach`; do not construct page objects inside ordinary tests (the fixture `newSession` exists for extra contexts).
- Browser-independent HTTP contract specs (`http-contract.spec.ts`) do not use `pm`; they use the built-in `request` fixture and constants for expected URLs/metadata.

## 5. Safety, isolation, and test data

- No real or fake lead data is entered into the demo form. Never click submit with a valid form.
- Tests are fully parallel; each test gets a fresh browser context. Do not use `test.describe.configure({ mode: 'serial' })`.
- For multi-context/session tests, use `newSession` (auto-closed) or explicit context management in `try/finally`.
- Do not write `storageState` files to the repository; generate in-test and pass in memory.
- Keep external link status checks out of the suite; internal link status checks and HTTP contract checks use Playwright's `request` fixture.
- HTTP contract checks must not depend on browser-specific behaviour; if a check needs rendering (e.g. meta tags injected by JS), keep it in a browser spec instead.
- Commit visual baselines for both `linux` and `win32` when UI changes are intentional; never leave `*-actual.png`, `*-expected.png`, or `*-diff.png` files in the repository (they stay under ignored `test-results/`).

## 6. Debugging and failure handling

1. Read the failing assertion and attached `browser-diagnostics.json`.
2. Open the local HTML report (`npm run report`) or trace (`npx playwright show-trace ...`), inspect DOM/screenshot/video/network.
3. For visual failures, compare `*-expected.png`, `*-actual.png`, and `*-diff.png` from `test-results/`; fix the regression or regenerate baselines intentionally (`npm run test:e2e:visual:update` for Windows, Docker command from README for Linux) and review the image diff.
4. Reproduce with `npx playwright test <file> --grep "<title>" --repeat-each=3 --workers=1` to distinguish determinism/flake.
5. Classify as site regression, test bug, environment, or third-party issue. Do not mask with sleeps or blind timeouts.
6. Update `src/support/constants.ts`, the demo site, and POM together, and update traceability and docs in the same change.
7. Quarantine only with owner, reason, expiry ≤ 10 working days.

## 7. Traceability

- Every test maps to a `REQ-*` row and `MC-*` manual case in `docs/traceability-matrix.md`.
- Update the matrix whenever a test is added, renamed, retagged, or removed, or when requirements change.
- Record intentional gaps with owner/plan rather than leaving blanks.

## 8. Pull request / review checklist

**Scope and design**
- [ ] Change maps to a traceability requirement/manual case.
- [ ] Test placed at the right layer; no duplicated coverage without reason.
- [ ] Tags and smoke membership are correct; smoke stays small.

**Reliability and maintainability**
- [ ] Uses `pm`/fixtures/components; expected values centralized in `constants.ts`.
- [ ] Locators follow priority order; exceptions documented in code comments.
- [ ] No fixed sleeps, `networkidle`, conditionals in tests, or arbitrary timeouts.
- [ ] Assertions verify visible/business outcomes (content, href, state, cookies, HTTP status/headers, no lead write, focus/axe results, visual snapshot).
- [ ] Accessibility/keyboard changes use the shared axe helper, assert focus position explicitly, and document any browser-specific skip with a reason.
- [ ] Accessible name matches visible label for interactive controls (WCAG 2.5.3 Label in Name).
- [ ] HTTP contract changes assert status, content type, and headers with relative or normalized URLs (not environment-specific absolute hosts unless the contract requires it).
- [ ] Visual changes use deterministic states (banner accepted, no animations/carets, no dynamic dates) and include reviewed baseline images for linux and win32.
- [ ] Test is parallel-safe and isolated; no shared accounts/files/state.
- [ ] No real lead data or destructive external actions.
- [ ] Strict typecheck and lint pass; no `any`/unused code.

**Validation and traceability**
- [ ] `npm run typecheck`, `npm run lint`, `npm run test:e2e` pass locally (and `E2E_BROWSERS=all` when touching cross-browser or keyboard behaviour).
- [ ] `npm run test:e2e:visual` passes for the current platform; Linux baselines regenerated via the pinned Docker image when snapshots change.
- [ ] Traceability matrix/docs updated if coverage changes.
- [ ] Failure diagnostics/artifacts preserved.
- [ ] CI green; flaky retries investigated, not ignored.
