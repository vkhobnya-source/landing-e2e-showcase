# Requirements ↔ Manual Cases ↔ Automation Traceability Matrix

**Maintenance:** Update this matrix in the same change that adds, renames, retags, or removes a test, or changes requirements.

## How to read this matrix

- **Requirement ID:** stable local identifier (`REQ-*`) used in planning/reviews.
- **Manual case:** local identifier (`MC-*`) and sync key for future TestRail integration.
- **Automated test:** spec file + exact test title as reported by Playwright.
- **Suite tags:** `@smoke` subset is included in `@regression`; feature tags identify area.
- **Status:** ✅ covered; ⚠️ partial/gap documented; ⏳ planned; N/A not applicable.

## Requirements and automated coverage

| Requirement ID | Requirement / business outcome | Risk | Manual case | Automated test (file › title) | Suite tags | TestRail | Status |
|---|---|---|---|---|---|---|---|
| REQ-CONTENT-001 | The EDC page returns HTTP 200 at its canonical URL with expected title, description, robots, viewport, lang, H1, hero value proposition/social proof, three headline stats, and hero Book Demo CTA href. | P0 | MC-CONTENT-001 | `tests/content.spec.ts` › `loads with expected document metadata, hero value proposition, stats, and primary CTA` | `@content @regression @smoke` | Pending (sync key MC-CONTENT-001) | ✅ |
| REQ-CONTENT-002 | The page explains EDC, reporting/analytics, the first-study workflow, and all three EDC tiers with their key differentiating details. | P0 | MC-CONTENT-002 | `tests/content.spec.ts` › `presents the EDC, reporting, study-building, and tier sections` | `@content @regression` | Pending (sync key MC-CONTENT-002) | ✅ |
| REQ-CONTENT-003 | The page lists all six solutions with three Learn More destinations, four customer case-study cards/links, eight compliance badges, and the closing Book a Demo CTA. | P1 | MC-CONTENT-003 | `tests/content.spec.ts` › `lists solutions, customer case studies, compliance badges, and closing CTA` | `@content @regression` | Pending (sync key MC-CONTENT-003) | ✅ |
| REQ-FAQ-001 | FAQ shows all four questions collapsed on load with native `<details>` state false and answers hidden. | P1 | MC-FAQ-001 | `tests/faq.spec.ts` › `starts with all four FAQ answers collapsed` | `@faq @regression` | Pending (sync key MC-FAQ-001) | ✅ |
| REQ-FAQ-002 | Each FAQ item expands to show its answer and collapses again independently without closing other open items. | P0 | MC-FAQ-002 | `tests/faq.spec.ts` › `expands and collapses FAQ answers independently with native disclosure controls` | `@faq @regression @smoke` | Pending (sync key MC-FAQ-002) | ✅ |
| REQ-NAV-001 | Header exposes Main navigation with Products, Services, About Us, Book a Demo destinations; Products and About Us submenu toggles update `aria-expanded` and reveal expected links. | P0 | MC-NAV-001 | `tests/navigation.spec.ts` › `exposes primary navigation and expands and collapses the Products and About Us submenus` | `@navigation @regression @smoke` | Pending (sync key MC-NAV-001) | ✅ |
| REQ-NAV-002 | Header Book a Demo and all three in-page Book Demo CTAs point to `/book-a-demo/`. | P1 | MC-NAV-002 | `tests/navigation.spec.ts` › `links every Book Demo CTA to the booking page` | `@navigation @regression` | Pending (sync key MC-NAV-002) | ✅ |
| REQ-NAV-003 | Footer exposes product, segment, company, social, and legal links with expected hrefs, partner link, and copyright line. | P1 | MC-NAV-003 | `tests/navigation.spec.ts` › `exposes footer product, company, social, and legal links` | `@navigation @regression` | Pending (sync key MC-NAV-003) | ✅ |
| REQ-NAV-004 | Brand logo link in the header points to the site home page. | P2 | MC-NAV-004 | `tests/navigation.spec.ts` › `provides a canonical home link from the brand logo` | `@navigation @regression` | Pending (sync key MC-NAV-004) | ✅ |
| REQ-LINK-001 | Every unique internal link destination on the EDC page responds with HTTP 200 and HTML content type. | P1 | MC-LINK-001 | `tests/links.spec.ts` › `every internal link destination on the EDC page responds with HTML 200` | `@links @regression` | Pending (sync key MC-LINK-001) | ✅ |
| REQ-DEMO-001 | Activating the hero Book Demo CTA navigates to `/book-a-demo/` with the expected title, H1, and visible booking form. | P0 | MC-DEMO-001 | `tests/book-demo.spec.ts` › `navigates from the hero CTA to the demo booking page` | `@book-demo @regression @smoke` | Pending (sync key MC-DEMO-001) | ✅ |
| REQ-DEMO-002 | Booking form exposes all seven labelled required fields; empty form is invalid, empty submit keeps the user on the page with form visible, no success message, and no same-origin write request. | P1 | MC-DEMO-002 | `tests/book-demo.spec.ts` › `exposes every required lead field and blocks empty submission` | `@book-demo @regression` | Pending (sync key MC-DEMO-002) | ✅ |
| REQ-COOKIE-001 | Cookie banner is visible after hydration with message/policy link and Accept/Reject/Customize controls; Accept hides it, sets consent cookie, and stays hidden after reload. | P0 | MC-COOKIE-001 | `tests/cookie-consent.spec.ts` › `accepts cookies, hides the banner, and persists consent across reload` | `@cookies @regression @smoke` | Pending (sync key MC-COOKIE-001) | ✅ |
| REQ-COOKIE-002 | Reject All hides the banner, records the policy-viewed cookie, and remains hidden after reload. | P1 | MC-COOKIE-002 | `tests/cookie-consent.spec.ts` › `rejects all non-essential cookies and persists the rejection` | `@cookies @regression` | Pending (sync key MC-COOKIE-002) | ✅ |
| REQ-COOKIE-003 | Customize Cookies opens the Privacy Overview dialog with Necessary checked and optional categories unchecked; closing keeps banner visible; Save & Accept hides dialog/banner, sets consent, and persists after reload. | P1 | MC-COOKIE-003 | `tests/cookie-consent.spec.ts` › `opens the customization dialog, exposes categories, and saves preferences` | `@cookies @regression` | Pending (sync key MC-COOKIE-003) | ✅ |
| REQ-SESSION-001 | Consent is isolated in a fresh browser context (banner shown again) and carried into a new context via saved `storageState` (banner stays hidden after hydration). | P1 | MC-SESSION-001 | `tests/cookie-consent.spec.ts` › `isolates consent per browser context and restores it from storageState` | `@cookies @regression` | Pending (sync key MC-SESSION-001) | ✅ |
| REQ-MOBILE-001 | On Pixel 7 mobile viewport the page has no horizontal overflow and keeps H1, hero CTA, key section headings, and menu trigger visible. | P1 | MC-MOBILE-001 | `tests/mobile.spec.ts` › `renders the landing page without horizontal overflow and keeps key content visible` | `@mobile @regression` | Pending (sync key MC-MOBILE-001) | ✅ |
| REQ-MOBILE-002 | Mobile Open menu opens responsive navigation overlay (`is-menu-open`), shows Products/Services/About Us/Book a Demo links, and Close menu closes the overlay. | P0 | MC-MOBILE-002 | `tests/mobile.spec.ts` › `opens and closes the mobile navigation menu` | `@mobile @regression @smoke` | Pending (sync key MC-MOBILE-002) | ✅ |
| REQ-A11Y-001 | EDC landing page has no automated WCAG 2.1 A/AA violations (axe-core: wcag2a, wcag2aa, wcag21a, wcag21aa). | P0 | MC-A11Y-001 | `tests/accessibility.spec.ts` › `EDC landing page has no automated WCAG 2.1 A/AA violations` | `@a11y @regression @smoke` | Pending (sync key MC-A11Y-001) | ✅ |
| REQ-A11Y-002 | Book a Demo page loads with HTTP 200 and has no automated WCAG 2.1 A/AA violations (including Label in Name on the submit button). | P1 | MC-A11Y-002 | `tests/accessibility.spec.ts` › `Book a Demo page has no automated WCAG 2.1 A/AA violations` | `@a11y @regression` | Pending (sync key MC-A11Y-002) | ✅ |
| REQ-A11Y-003 | Open cookie customization dialog (Privacy Overview) has no automated WCAG 2.1 A/AA violations. | P1 | MC-A11Y-003 | `tests/accessibility.spec.ts` › `privacy dialog has no automated WCAG 2.1 A/AA violations` | `@a11y @regression` | Pending (sync key MC-A11Y-003) | ✅ |
| REQ-KBD-001 | Products submenu can be opened with Enter, focus moves to the first submenu link with Tab, and Escape closes the submenu and returns focus to the toggle. WebKit skip: plain Tab does not move focus to links without OS Full Keyboard Access. | P1 | MC-KBD-001 | `tests/keyboard.spec.ts` › `operates the Products submenu with Enter and Tab, and closes it with Escape` | `@keyboard @a11y @regression` | Pending (sync key MC-KBD-001) | ✅ (WebKit documented skip) |
| REQ-KBD-002 | Cookie dialog set focus inside the dialog on open, traps Tab/Shift+Tab cycling, closes on Escape, and restores focus to Customize with the banner still visible. | P1 | MC-KBD-002 | `tests/keyboard.spec.ts` › `moves focus into the dialog, traps Tab, and restores focus on Escape` | `@keyboard @a11y @regression` | Pending (sync key MC-KBD-002) | ✅ |

## Documented gaps and not-applicable areas

| Area | Status / rationale | Plan / owner |
|---|---|---|
| Authentication, login, roles, RBAC | **N/A** – public marketing page with no authenticated areas or role model; browser-context/cookie state isolation covered instead | No action unless an authenticated portal is added |
| Successful demo/lead submission | ⚠️ Gap – demo site has no submit-processing backend; validated contract and empty-submit safety covered | Add a sandbox endpoint + fake fixtures if lead capture becomes in scope |
| External link uptime | ⚠️ Gap – href contract only; third-party availability outside control | Planned scheduled external link monitor if required |
| Cross-browser (Firefox/WebKit desktop) | ✅ Covered nightly – same 21 desktop tests run on Chromium, Firefox, and WebKit (`E2E_BROWSERS=all`, 65 tests across 4 projects; 64 pass + 1 documented WebKit keyboard skip); PR gate stays Chromium + Pixel 7 for speed | Monitor nightly results; add mobile WebKit (iPhone) if needed |
| Accessibility audit (axe/keyboard focus) | ✅ Automated axe WCAG 2.1 A/AA scans on landing, booking page, and open privacy dialog plus keyboard/focus tests for submenu and dialog (found and fixed the submit button label-in-name mismatch). Manual screen-reader testing and broader manual WCAG audit remain | Manual screen-reader pass before a formal accessibility statement; keep axe in the smoke/regression gate |
| Visual regression | ⚠️ Gap – functional/content assertions only | Planned after stable baseline |
| TestRail / ReportPortal integration | ⚠️ Gap – local `MC-*` sync keys; reports are Playwright artifacts only | Pending integration |

## Traceability maintenance checklist

- [ ] Each new/changed requirement has a `REQ-*` row and `MC-*` manual case.
- [ ] Each automated test appears under the requirement it proves with exact title.
- [ ] Tags match the spec files.
- [ ] Gaps are recorded with owner/plan, not omitted.
- [ ] Removed/renamed tests are updated here in the same change.
- [ ] TestRail/ReportPortal keys updated when integration exists.
