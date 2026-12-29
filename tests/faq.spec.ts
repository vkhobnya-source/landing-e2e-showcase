import { expect, test } from '../src/fixtures/test'
import { FAQS } from '../src/support/constants'

test.describe('EDC FAQ accordion', { tag: ['@faq', '@regression'] }, () => {
  test('starts with all four FAQ answers collapsed', async ({ pm }) => {
    await pm.gotoEdc()
    await pm.onEdcPage().expectAllFaqCollapsed()
  })

  test(
    'expands and collapses FAQ answers independently with native disclosure controls',
    { tag: '@smoke' },
    async ({ pm }) => {
      await pm.gotoEdc()
      const edc = pm.onEdcPage()
      const first = FAQS[0]
      const second = FAQS[1]

      await edc.toggleFaq(first.question)
      await edc.expectFaqState(first.question, true)
      await expect(edc.faqAnswer(first.question)).toContainText(first.answerSnippet)
      await edc.expectFaqState(second.question, false)

      await edc.toggleFaq(second.question)
      await edc.expectFaqState(second.question, true)
      await edc.expectFaqState(first.question, true)
      await expect(edc.faqAnswer(second.question)).toContainText(second.answerSnippet)

      await edc.toggleFaq(first.question)
      await edc.expectFaqState(first.question, false)
      await edc.expectFaqState(second.question, true)

      await edc.toggleFaq(second.question)
      await edc.expectFaqState(second.question, false)
      await edc.expectAllFaqCollapsed()
    },
  )
})
