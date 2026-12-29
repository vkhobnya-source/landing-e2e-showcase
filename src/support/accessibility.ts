import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

/**
 * Runs an axe-core scan for WCAG 2.1 A/AA rules and fails with a compact,
 * actionable summary when violations are present. Named `expect...` so the
 * Playwright lint rule recognises it as an assertion helper.
 */
export async function expectNoAccessibilityViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  const violations = results.violations.map((violation) => {
    const targets = violation.nodes.map((node) => node.target.join(' ')).join(', ')
    return `${violation.id}: ${violation.help} (${violation.nodes.length} node(s): ${targets})`
  })
  expect(violations, 'Axe should report no WCAG 2.1 A/AA violations').toEqual([])
}
