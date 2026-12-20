import { expect, test, type Page } from '@playwright/test'
import { examples, guides } from '../src/domain/guides'
import { verseById } from './book'

function deferred() {
  let finish!: () => void
  const promise = new Promise<void>((resolve) => { finish = resolve })
  return { finish, promise }
}

// Replace only the dev server's ask module, so production needs no timing or error switches.
async function interceptAsk(page: Page, beforeLookup: () => Promise<boolean> | boolean) {
  await page.exposeFunction('beforeLookup', beforeLookup)
  await page.route(/\/src\/domain\/ask\.ts(?:\?t=\d+)?$/, (route) => route.fulfill({
    contentType: 'application/javascript',
    body: `
      import { ask as actualAsk } from '/src/domain/ask.ts?original'
      export async function ask(request) {
        if (await window.beforeLookup()) throw new Error('Simulated lookup failure')
        const result = await actualAsk(request)
        performance.mark('test-lookup-finished')
        return result
      }
    `,
  }))
}

test('slow answer announces loading, blocks repeat submission, and stays cleared after reset', async ({ page }) => {
  const release = deferred()
  const started = deferred()
  let calls = 0
  await interceptAsk(page, async () => {
    calls++
    if (calls === 1) {
      started.finish()
      await release.promise
    }
    return false
  })
  await page.goto('/')
  const question = page.getByRole('textbox', { name: 'Tell us what happened' })
  await question.fill('305')
  await question.press('Control+Enter')
  await started.promise
  await expect(page.getByRole('status', { name: 'Lookup status' })).toHaveText('Looking up a Kural…')
  await expect(page.getByRole('button', { name: 'Looking up…' })).toBeDisabled()
  await question.press('Control+Enter')
  await page.getByRole('button', { name: 'ThiruVoice home' }).click()
  await expect(question).toHaveValue('')
  await question.fill('129')
  await question.press('Control+Enter')
  await expect(page.getByRole('heading', { name: 'After harsh words' })).toBeVisible()
  release.finish()
  await expect.poll(() => page.evaluate(() => performance.getEntriesByName('test-lookup-finished').length)).toBe(2)
  await expect(page.getByRole('status', { name: 'Lookup status' })).toBeEmpty()
  await expect(page.getByRole('heading', { name: 'After harsh words' })).toBeVisible()
  expect(calls).toBe(2)
})

test('retry keeps the selected follow-up and Back restores reading focus and Tamil reply', async ({ page }) => {
  let calls = 0
  await interceptAsk(page, () => ++calls === 2)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Kural 305' }).click()
  await page.getByLabel('Explanation language').selectOption('ta')
  const draft = page.getByRole('textbox', { name: 'Ask another question' })
  await draft.fill('Leave this draft here')
  const choice = page.getByRole('button', { name: 'I already said something hurtful.' })
  await choice.click()
  await expect(page.getByRole('heading', { name: 'Before you reply' })).toBeVisible()
  const retry = page.getByRole('button', { name: 'Try again', exact: true })
  await expect(retry).toBeFocused()
  await expect(draft).toHaveValue('Leave this draft here')
  await retry.press('Enter')
  await expect(page.getByRole('heading', { name: 'After harsh words' })).toBeFocused()
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(choice).toBeFocused()
  await expect(choice).toBeInViewport()
  await expect(draft).toHaveValue('Leave this draft here')
  await expect(page.getByText(guides['305-pause'].nextStep.ta, { exact: false })).toBeVisible()
})

test('Tamil composition never submits on Enter and committed text can submit by keyboard', async ({ page }) => {
  await page.goto('/')
  const input = page.getByRole('textbox')
  await input.fill(examples[1].text)
  await input.dispatchEvent('compositionstart', { data: 'கோ' })
  await input.press('Enter')
  await input.press('Control+Enter')
  await expect(page.getByRole('heading', { name: 'What happened?' })).toBeVisible()
  await input.dispatchEvent('compositionend', { data: 'கோ' })
  await input.dispatchEvent('keydown', { key: 'Enter', ctrlKey: true, isComposing: true })
  await input.dispatchEvent('keydown', { key: 'Enter', ctrlKey: true, keyCode: 229 })
  await expect(page.getByRole('heading', { name: 'What happened?' })).toBeVisible()
  await input.press('Control+Enter')
  await expect(page.getByRole('heading', { name: 'Before you reply' })).toBeFocused()
  await expect(page.locator('.verse-quote > span')).toHaveText([verseById(305).line1, verseById(305).line2])
})

test('long Tamil input and reading controls fit at 320 CSS pixels with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 450 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.birds')).toHaveCSS('animation-name', 'none')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  const input = page.getByRole('textbox')
  await input.focus()
  await page.keyboard.insertText('தமிழ்'.repeat(150))
  const question = await input.inputValue()
  expect(question.length).toBe(500)
  await input.press('Control+Enter')
  await expect(page.getByText(question, { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.getByRole('button', { name: 'I need to cool down first.' }).click()
  await page.getByLabel('Explanation language').selectOption('ta')
  await expect(page.getByText(guides['305-pause'].meaning.ta)).toBeVisible()
  await expect(page.locator('.verse-quote')).toHaveCSS('letter-spacing', 'normal')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const followUp = page.getByRole('textbox', { name: 'Ask another question' })
  await followUp.scrollIntoViewIfNeeded()
  await page.setViewportSize({ width: 320, height: 310 })
  await followUp.fill('151')
  await expect(followUp).toBeInViewport()
  await followUp.press('Tab')
  await expect(page.getByRole('button', { name: 'Ask more' })).toBeFocused()
  await expect(page.getByRole('button', { name: 'Ask more' })).toBeInViewport()
})

test('bilingual readings fit phone, tablet and desktop widths', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Kural 305' }).click()
  for (const [width, height] of [[320, 568], [360, 800], [390, 844], [768, 1024], [1440, 900]] as const) {
    await page.setViewportSize({ width, height })
    for (const language of ['en', 'ta'] as const) {
      await page.getByLabel('Explanation language').selectOption(language)
      await expect(page.getByText(guides['305-pause'].meaning[language])).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      await expect(page.locator('.verse-save')).toBeVisible()
      await expect(page.locator('.verse-quote > span')).toHaveCount(2)
      expect(await page.locator('.verse-card, .choice, .suggested-reply').evaluateAll(
        nodes => nodes.every(node => node.scrollWidth <= node.clientWidth),
      )).toBe(true)
    }
  }
})
