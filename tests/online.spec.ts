import { expect, test } from '@playwright/test'

// Supply a wholly synthetic guide in this browser only. No real guide is promoted.
test('online selection is one-shot, leaves the local reading visible and recovers on failure', async ({ page }) => {
  const entry = {
    guideId: 'synthetic', verseId: 1, goal: 'synthetic', reviewStatus: 'reviewed',
    context: { revision: 'test-one', en: { anchors: ['pause'], meaning: 'Local meaning' } },
    suggestions: [{ id: 'example', text: { en: 'Synthetic selection', ta: 'சோதனை' } }],
  }
  const guide = {
    ...entry, id: entry.guideId, title: 'Synthetic guide', language: ['en'], meaning: { en: 'Local meaning' },
    application: { en: 'Local application' }, nextStep: { en: 'Local step' }, followUps: [],
  }
  await page.route('**/src/domain/release.ts', (route) => route.fulfill({
    contentType: 'application/javascript',
    body: `export * from '/src/domain/release.ts?original'
      export const release = [${JSON.stringify(entry)}]`,
  }))
  await page.route('**/src/domain/guides.ts', (route) => route.fulfill({
    contentType: 'application/javascript',
    body: `export * from '/src/domain/guides.ts?original'
      import { guides as original } from '/src/domain/guides.ts?original'
      export const guides = { ...original, synthetic: ${JSON.stringify(guide)} }`,
  }))
  await page.route('**/src/domain/ask.ts', (route) => route.fulfill({
    contentType: 'application/javascript',
    body: `import { ask as original } from '/src/domain/ask.ts?original'
      export { localPrototype } from '/src/domain/ask.ts?original'
      import { loadBook } from '/src/domain/verses.ts'
      export async function ask(input) {
        if (input.online) return original(input)
        await loadBook()
        return { kind: 'answer', mode: 'local', verseId: 1, guideId: 'synthetic' }
      }`,
  }))
  let calls = 0
  const generated = {
    explanation: 'A pause can give you time to think.',
    advice: 'Try writing a draft before replying.',
    followUp: 'What would you like them to understand?',
  }
  await page.route('**/api/ask', async (route) => {
    calls++
    expect(route.request().headers().origin).toBe(new URL(page.url()).origin)
    expect(route.request().postDataJSON()).toEqual({
      text: 'Synthetic question', guideId: 'synthetic', goal: 'synthetic', replyLanguage: 'en',
    })
    if (calls === 1) return route.fulfill({ json: { kind: 'suggestion', suggestionId: 'example' } })
    if (calls >= 3) {
      expect(route.request().headers()['x-explain-revision']).toBe('test-one')
      return route.fulfill({ json: {
        kind: 'generated', revision: 'test-one',
        content: calls === 3 ? generated : { ...generated, line1: 'invalid' },
      } })
    }
    expect(route.request().headers()['x-explain-revision']).toBeUndefined()
    return route.abort()
  })
  await page.goto('/')
  await page.getByRole('textbox').fill('Synthetic question')
  await page.getByRole('button', { name: 'Find a Kural' }).click()
  const button = page.getByRole('button', { name: 'Personalise online' })
  await expect(button).toBeVisible()
  expect(calls).toBe(0)
  const original = await page.locator('.verse-quote').textContent()
  await button.click()
  await expect(page.getByText('Synthetic selection')).toBeVisible()
  expect(calls).toBe(1)
  await button.click()
  await expect(page.getByText(/Online help is unavailable/)).toBeVisible()
  await expect(page.getByText('Local meaning')).toBeVisible()
  expect(await page.locator('.verse-quote').textContent()).toBe(original)
  expect(calls).toBe(2)
  const explain = page.getByRole('button', { name: 'Ask AI for an explanation' })
  await explain.click()
  for (const label of ['explanation', 'advice', 'follow-up']) {
    await expect(page.getByRole('heading', { name: 'AI-generated ' + label })).toBeVisible()
  }
  for (const text of Object.values(generated)) await expect(page.getByText(text)).toBeVisible()
  await expect(page.getByText('Local meaning')).toBeVisible()
  expect(await page.locator('.verse-quote').textContent()).toBe(original)
  await explain.click()
  await expect(page.getByText(/Online help is unavailable/)).toBeVisible()
  await expect(page.getByText(generated.explanation)).toHaveCount(0)
  expect(await page.locator('.verse-quote').textContent()).toBe(original)
  expect(calls).toBe(4)
  await page.getByRole('button', { name: 'Clear session' }).click()
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0,0])
})
