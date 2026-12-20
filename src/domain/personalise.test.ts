import { afterEach, expect, it, vi } from 'vitest'
import { ask } from './ask'
import { personalise } from './personalise'
import type { Request } from './contracts'

vi.mock('./release', async (original) => ({
  ...await original<typeof import('./release')>(),
  release: [{
    guideId: 'test-guide', goal: 'test-goal', verseId: 1, reviewStatus: 'reviewed',
    suggestions: [{ id: 'option', text: { en: 'Local test suggestion', ta: 'சோதனை' } }],
  }],
}))

// Synthetic identifiers exist only in this test module.
const online = {
  consent: true, signal: new AbortController().signal, goal: 'test-goal',
  answer: { kind: 'answer', mode: 'local', verseId: 1, guideId: 'test-guide' },
} as unknown as NonNullable<Request['online']>
const input: Request = { text: 'Synthetic question', replyLanguage: 'en', previousVerseId: 2, seen: [2,1], online }
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

it('only sends the current four fields and resolves the returned ID locally', async () => {
  const send = vi.fn(async (_url: string, _params: RequestInit) => Response.json({ kind: 'suggestion', suggestionId: 'option' }))
  vi.stubGlobal('fetch', send)
  expect(await ask(input)).toEqual({ ...online.answer, personalisation: 'Local test suggestion' })
  const [url, params] = send.mock.calls[0]!
  expect(url).toBe('/api/ask')
  expect(JSON.parse(String(params.body))).toEqual({
    text: input.text, guideId: 'test-guide', goal: 'test-goal', replyLanguage: 'en',
  })
})

it('does not send without consent, after cancellation or for a mismatched record', async () => {
  const send = vi.fn()
  vi.stubGlobal('fetch', send)
  for (const override of [{ consent: false }, { signal: AbortSignal.abort() }, { goal: 'other' }]) {
    expect(await personalise(input, { ...online, ...override } as typeof online)).toBe(online.answer)
  }
  expect(send).not.toHaveBeenCalled()
})

it('keeps the original answer for outages, quota, malformed output and unsupported suggestions', async () => {
  for (const fetcher of [
    async () => { throw Error('Offline') },
    async () => new Response(null, { status: 429 }),
    async () => Response.json({ kind: 'local', reason: 'disabled' }),
    async () => Response.json({ kind: 'suggestion', suggestionId: 'other' }),
    async () => Response.json({ kind: 'suggestion', suggestionId: 'option', verseId: 2 }),
    async () => new Response('{', { headers: { 'Content-Type': 'application/json' } }),
  ]) {
    vi.stubGlobal('fetch', fetcher)
    expect(await ask(input)).toBe(online.answer)
  }
})

it('aborts the browser request at the client deadline', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('fetch', (_url: string, { signal }: { signal: AbortSignal }) =>
    new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason))))
  const pending = personalise(input, online)
  await vi.advanceTimersByTimeAsync(3000)
  expect(await pending).toBe(online.answer)
})
