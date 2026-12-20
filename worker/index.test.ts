import { describe, expect, it, vi } from 'vitest'
import worker, { createWorker } from './index'
import { mock } from './provider'
import { askResponse } from '../src/domain/api'
import type { Approval } from '../src/domain/release'

const origin = 'https://example.test'
const body = { text: 'synthetic-private', guideId: 'test-guide', goal: 'test-goal', replyLanguage: 'ta' }
const fixture: Approval = {
  guideId: body.guideId, goal: body.goal, verseId: 1, reviewStatus: 'reviewed',
  suggestions: [{ id: 'test-option', text: { en: 'Test', ta: 'சோதனை' } }],
}
const env = { PERSONALISATION_PROVIDER: 'mock', ASK_LIMIT: { limit: async () => ({ success: true }) } }
function request(value: unknown = body, overrides: Record<string, string> = {}, signal?: AbortSignal) {
  return new Request(origin + '/api/ask', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...overrides },
    body: typeof value === 'string' ? value : JSON.stringify(value), signal,
  })
}
const app = createWorker([fixture], mock)
describe('API boundaries', () => {
  it.each([
    [400, '{'], [400, null], [400, { ...body, text: ' ' }], [400, { ...body, text: 'x'.repeat(501) }],
    [400, { ...body, history: [] }], [400, { ...body, verseId: 305 }], [400, { ...body, replyLanguage: 'fr' }],
    [422, { ...body, guideId: 'unknown' }], [422, { ...body, goal: 'wrong' }],
    [413, 'அ'.repeat(1400)],
  ] as const)('rejects invalid payload %#', async (status, input) => {
    const result = await app.fetch(request(input), env)
    expect(result.status).toBe(status)
    expect(askResponse.parse(await result.json()).kind).toBe('error')
  })
  it('blocks drafts, cross-origin, non-JSON, excess size, rates and incorrect methods', async () => {
    expect((await worker.fetch(request(), env)).status).toBe(422)
    expect((await app.fetch(request(body, { Origin: origin + '.other' }), env)).status).toBe(403)
    expect((await app.fetch(request(body, { 'Content-Type': 'text/plain' }), env)).status).toBe(415)
    expect((await app.fetch(request(body, { 'Content-Length': '4097' }), env)).status).toBe(413)
    expect((await app.fetch(new Request(origin + '/api/ask'), env)).status).toBe(405)
    const limited = await app.fetch(request(), { ASK_LIMIT: { limit: async () => ({ success: false }) } })
    expect(limited.status).toBe(429)
    expect(limited.headers.get('Retry-After')).toBe('60')
  })
  it('is disabled by default and returns only approved IDs with mock enabled', async () => {
    const off = await app.fetch(request(), { ASK_LIMIT: env.ASK_LIMIT })
    expect(await off.json()).toEqual({ kind: 'local', reason: 'disabled' })
    const ok = await app.fetch(request({ ...body, text: 'அ'.repeat(500) }), env)
    expect(ok.headers.get('Cache-Control')).toBe('no-store')
    expect(await ok.json()).toEqual({ kind: 'suggestion', suggestionId: 'test-option' })
  })
  it('rejects extra verse fields, unknown IDs and provider failures without echoing inputs', async () => {
    for (const select of [
      async () => ({ suggestionId: 'test-option', line1: 'invalid' }),
      async () => ({ suggestionId: 'unknown' }),
      async () => { throw Error(body.text) },
    ]) {
      const response = await createWorker([fixture], { select }).fetch(request(), env)
      expect([502,503]).toContain(response.status)
      expect(await response.json()).toEqual({ kind: 'local', reason: 'unavailable' })
    }
  })
  it('bounds even an uncooperative provider and propagates cancellation', async () => {
    const select = vi.fn((_input, _ids, _signal: AbortSignal) => new Promise<never>(() => {}))
    const slow = createWorker([fixture], { select }, 25)
    expect((await slow.fetch(request(), env)).status).toBe(504)
    expect(select.mock.calls[0]?.[2].aborted).toBe(true)
    const controller = new AbortController()
    controller.abort()
    expect((await slow.fetch(request(body, {}, controller.signal), env)).status).toBe(504)
    expect(select).toHaveBeenCalledTimes(1)
  })
})
