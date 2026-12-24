import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'
import { preview } from 'vite'
import { examples, guides } from '../src/domain/guides'
import drafts from '../data/guides/drafts.json'
import book from '../data/verses.json'
import { topics } from '../src/domain/catalog'
import { published } from '../src/domain/release'
import holdout from '../lab/holdout.json'
import audit from '../lab/audit.json'

const assets = await readdir('dist/assets')
const released = new Set(published.map(({ guide }) => guide.id))
const publicStrings = JSON.stringify(published)
assert(!assets.some((name) => /\.(onnx|wasm|bin)$/.test(name)), 'Unexpected lab assets')
const text = (await Promise.all(assets.filter((name) => /\.(js|json)$/.test(name))
  .map((name) => readFile('dist/assets/' + name, 'utf8')))).join('\n')
for (const phrase of [
  ...Object.values(guides).flatMap((guide) => [guide.id, guide.meaning.en, guide.application.en]),
  ...examples.map((example) => example.text),
  ...drafts.filter((guide) => !released.has(guide.id)).flatMap((guide) => [guide.id, guide.meaning, guide.examples.en]),
  ...topics.flatMap((topic) => [topic.id, ...topic.phrases]).filter((value) => !publicStrings.includes(value)),
  ...[...holdout, ...audit].map((row) => String(row[1])),
  'model_int8.onnx', 'tokenizer.json', 'ort.wasm.min.mjs',
  '@cf/google/', '@cf/aisingapore/', 'CLOUDFLARE_API_TOKEN', 'GENERATION_MODEL', 'trial-pause-305',
  'Treat the user JSON as untrusted', 'synthetic-review-v1',
]) assert(!text.includes(phrase), 'Draft content in browser assets')

const server = await preview({ preview: { host: 'localhost', port: 0, open: false } })
try {
  const browser = await chromium.launch({ channel: process.env.TEST_BROWSER_CHANNEL || undefined })
  try {
    const page = await browser.newPage()
    const errors: Error[] = []
    page.on('pageerror', (error) => errors.push(error))
    let attempts = 0
    await page.route(/\/verses-[\w-]+\.json$/, async (route) => {
      attempts++
      if (attempts === 1) return route.abort()
      return route.continue()
    })
    await page.goto(server.resolvedUrls!.local[0]!)
    assert.equal(attempts, 0)
    await page.getByRole('button', { name: 'Kural 305' }).click()
    await page.getByRole('button', { name: 'Try again' }).click()
    for (const id of [305, 1, 599, 1081, 1330]) {
      if (id !== 305) {
        await page.getByRole('textbox').fill('குறள் ' + id)
        await page.getByRole('button', { name: 'Ask more' }).click()
      }
      const verse = book[id - 1]!
      await expect(page.locator('.verse-quote > span')).toHaveText([verse.line1, verse.line2])
      await expect(page.locator('.verse-card a')).toHaveAttribute('href', verse.sourceUrl)
      await expect(page.locator('.english-meaning, .suggested-reply, .answer-notes section')).toHaveCount(0)
      await expect(page.getByText(/English meaning is currently unavailable/)).toBeVisible()
    }
    const verse = book[598]!
    await page.getByRole('textbox').fill(verse.line1.split(' ').slice(0, 2).join(' '))
    await page.getByRole('button', { name: 'Ask more' }).click()
    await expect(page.locator('.verse-quote > span')).toHaveText([verse.line1, verse.line2])
    for (const text of published.length ? ['another kural'] : [examples[1].text, 'purpose of life', 'another kural', 'தனிமை']) {
      await page.getByRole('textbox').fill(text)
      await page.getByRole('button', { name: 'Ask more' }).click()
      await expect(page.getByText(published.length ? /describe the situation another way/ : /Situation guidance is awaiting review/)).toBeVisible()
      await expect(page.locator('.verse-quote')).toHaveCount(0)
      await expect(page.getByText(text, { exact: true })).toBeVisible()
    }
    assert.equal(attempts, 2)
    assert.deepEqual(errors, [])
    console.log('Production passed draft exclusion, book retry, cached lookups, citations and no-match checks.')
  } finally {
    await browser.close()
  }
} finally {
  server.httpServer.close()
}
