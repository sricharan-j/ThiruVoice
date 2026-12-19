import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'
import { preview } from 'vite'
import { examples, guides } from '../src/domain/guides'
import drafts from '../data/guides/drafts.json'
import book from '../data/verses.json'

const assets = await readdir('dist/assets')
const text = (await Promise.all(assets.filter((name) => /\.(js|json)$/.test(name))
  .map((name) => readFile('dist/assets/' + name, 'utf8')))).join('\n')
for (const phrase of [
  ...Object.values(guides).flatMap((guide) => [guide.id, guide.meaning.en, guide.application.en]),
  ...examples.map((example) => example.text),
  ...drafts.flatMap((guide) => [guide.id, guide.meaning, guide.examples.en]),
]) assert(!text.includes(phrase), 'Draft content in browser assets')

const server = await preview({ preview: { host: 'localhost', port: 0, open: false } })
try {
  const browser = await chromium.launch()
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
      await expect(page.getByText('Plain meaning')).toHaveCount(0)
    }
    await page.getByRole('textbox').fill(examples[1].text)
    await page.getByRole('button', { name: 'Ask more' }).click()
    await expect(page.getByText(/Situation guidance is awaiting review/)).toBeVisible()
    assert.equal(attempts, 2)
    assert.deepEqual(errors, [])
    console.log('Production passed draft exclusion, book retry, cached lookups, citations and no-match checks.')
  } finally {
    await browser.close()
  }
} finally {
  server.httpServer.close()
}
