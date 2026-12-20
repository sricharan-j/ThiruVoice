import { test, expect } from '@playwright/test'
import { health } from '../src/domain/api'

test('standalone trial is disabled locally and rejects caller input', async ({ request }) => {
  const origin = 'http://127.0.0.1:8790'
  const headers = { Origin: origin, 'X-Synthetic-Trial': 'once' }
  const url = origin + '/trial/gemma/0'
  expect((await request.post(url, { headers, data: 'synthetic' })).status()).toBe(403)
  const result = await request.post(url, { headers })
  expect(result.status()).toBe(200)
  expect(await result.json()).toEqual({ kind: 'local', reason: 'disabled' })
})

test('Wrangler serves the built app and handles the API on the same origin', async ({ page, request, baseURL }) => {
  const status = await request.get('/api/health')
  expect(health.parse(await status.json()).ok).toBe(true)
  const data = { text: 'Synthetic example', guideId: '305-pause', goal: 'cool-down', replyLanguage: 'en' }
  const headers = { Origin: baseURL! }
  expect((await request.post('/api/ask', { data })).status()).toBe(403)
  const rejected = await request.post('/api/ask', { data, headers })
  expect(rejected.status()).toBe(422)
  expect(await rejected.json()).toEqual({ kind: 'error', code: 'guide' })
  const trial = await request.post('/api/ask', {
    headers: { ...headers, 'X-Explain-Revision': 'synthetic-review-v1' },
    data: { ...data, guideId: 'trial-pause-305', goal: 'pause' },
  })
  expect(trial.status()).toBe(422)
  expect((await request.get('/api/unknown')).status()).toBe(404)
  let calls = 0
  await page.route('**/api/**', (route) => { calls++; return route.abort() })
  await page.goto('/')
  await page.getByRole('textbox').fill('305')
  await page.getByRole('button', { name: 'Find a Kural' }).click()
  await expect(page.locator('.verse-quote > span')).toHaveCount(2)
  expect(calls).toBe(0)
})
