import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { once } from 'node:events'
import { chromium, expect } from '@playwright/test'
import { build, preview } from 'vite'
import { compileRelease, type editorialState } from './editorial'
import { synthetic } from './editorial-fixture'
import { reviewServer } from './review-server'
import { loadRelease } from '../src/domain/release'
import { createWorker } from '../worker/index'
import { mock } from '../worker/provider'
import book from '../data/verses.json'

const browser = await chromium.launch({ channel: process.env.TEST_BROWSER_CHANNEL || undefined })
try {
  const page = await browser.newPage()
  const state: Awaited<ReturnType<typeof editorialState>> = { queue: synthetic, votes: [] }
  for (const reviewer of ['reader-a','reader-b']) {
    const server = reviewServer(reviewer, async () => state, async (votes) => { state.votes = votes })
    try {
      server.listen(0, '127.0.0.1')
      await once(server, 'listening')
      const address = server.address()
      assert(address && typeof address !== 'string')
      await page.goto('http://127.0.0.1:' + address.port)
      await expect(page.getByText(book[304]!.line1)).toBeVisible()
      for (const [i, decision] of ['approve','approve',reviewer === 'reader-a' ? 'reject' : 'correct'].entries()) {
        await page.locator('#pick').selectOption({ index: i })
        await page.locator('#decision').selectOption(decision)
        await page.locator('#reason').fill('Synthetic review note')
        await page.locator('#independent').check()
        await page.getByRole('button').click()
        await expect(page.getByRole('status')).toContainText('Decision saved')
      }
    } finally { server.close() }
  }
  const manifest = compileRelease(synthetic, state.votes)
  assert.equal(manifest.entries.length, 2)
  const outDir = '.cache/release-test'
  await build({ logLevel: 'error', build: { outDir }, plugins: [{
    name: 'isolated-reviewed-data', enforce: 'pre',
    load(id) { if (id.endsWith('/data/guides/release.json')) return JSON.stringify(manifest) },
  }] })
  const service = createWorker(loadRelease(manifest).flatMap(({ online }) => online ? [online] : []), mock)
  const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0, open: false } })
  try {
    let calls = 0
    await page.route('**/api/ask', async (route) => {
      calls++
      const req = route.request()
      const result = await service.fetch(new Request(req.url(), { method: 'POST', headers: req.headers(), body: req.postData() }), {
        ASK_LIMIT: { limit: async () => ({ success: true }) }, PERSONALISATION_PROVIDER: 'mock',
        GENERATION_MODEL: 'gemma', AI: { run: async (_, __, { signal }) => {
          // Replay the observed latency without calling Workers AI.
          await wait(3550, undefined, { signal })
          return { choices: [{ finish_reason: 'stop',
          message: { content: JSON.stringify({ intent: 'relevant_situation', evidence: 'fictional pause',
            explanation: 'A pause gives you time to think.',
            advice: 'Set the phone aside briefly.', followUp: 'What matters most here?' }) } }] }
        } },
      })
      await route.fulfill({ status: result.status, contentType: 'application/json', body: await result.text() })
    })
    await page.goto(server.resolvedUrls!.local[0]!)
    await page.getByRole('textbox').fill('A fictional pause request')
    await page.getByRole('button', { name: 'Find a Kural' }).click()
    await expect(page.getByText('Synthetic meaning for test-pause')).toBeVisible()
    await expect(page.getByText('Open test-wait')).toHaveCount(0)
    assert.equal(calls, 0)
    await page.getByText('Personalise online').click()
    await expect(page.getByText(/Suggested next step/)).toBeVisible()
    await page.getByText('Ask AI for an explanation').click()
    await expect(page.getByText('A pause gives you time to think.')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('.verse-quote > span')).toHaveText([book[304]!.line1, book[304]!.line2])
    await page.getByLabel('Explanation language').selectOption('ta')
    await expect(page.getByText('சோதனை விளக்கம்')).toBeVisible()
    await page.getByText('Open test-reply').click()
    await expect(page.getByText('Synthetic meaning for test-reply')).toBeVisible()
    await expect(page.getByText('Personalise online')).toHaveCount(0)
    await page.getByRole('textbox').fill('A fictional wait request')
    await page.getByRole('button', { name: 'Ask more' }).click()
    await expect(page.locator('.verse-quote')).toHaveCount(0)
    assert.equal(calls, 2)
    console.log('Synthetic reviews, production matching, Worker, AI mock and withheld guide passed.')
  } finally { server.httpServer.close() }
} finally { await browser.close() }
