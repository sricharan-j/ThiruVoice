import { expect, it, vi } from 'vitest'
import { createWorker } from './index'
import { mock } from './provider'
import { models } from './generation'
import trial, { cases, fixture } from './trial'
import book from '../data/verses.json'

const origin = 'http://127.0.0.1:8790'
const ASK_LIMIT = { limit: async () => ({ success: true }) }
const en = {
  explanation: 'A pause can help you notice anger before it shapes your reply.',
  advice: 'Put the phone down briefly and choose your words.',
  followUp: 'What do you want your friend to understand?',
}
const ta = {
  explanation: 'கோபத்தில் பதில் சொன்னால் உனக்கும் வருத்தம் வரலாம்.',
  advice: 'சிறிது நேரம் கழித்து அமைதியாகப் பேசலாம்.',
  followUp: 'நண்பரிடம் என்ன சொல்ல விரும்புகிறாய்?',
}
function completion(content: unknown) {
  return { choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(content) } }] }
}
function request(revision = fixture.context!.revision) {
  return new Request(origin + '/api/ask', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Explain-Revision': revision },
    body: JSON.stringify({ guideId: fixture.guideId, goal: fixture.goal, text: cases[0][1], replyLanguage: 'en' }),
  })
}
const app = createWorker([fixture], mock)

it('the separate trial refuses caller text before the binding is invoked', async () => {
  const run = vi.fn()
  const res = await trial.fetch(new Request(origin + '/trial/gemma/0', {
    method: 'POST', headers: { Origin: origin, 'X-Synthetic-Trial': 'once' }, body: 'not a fixed case',
  }), { ASK_LIMIT, AI: { run } })
  expect(res.status).toBe(403)
  expect(run).not.toHaveBeenCalled()
})

it('rejects an original line from a different verse in otherwise valid Tamil advice', async () => {
  const response = await trial.fetch(new Request(origin + '/trial/gemma/1', {
    method: 'POST', headers: { Origin: origin, 'X-Synthetic-Trial': 'once' },
  }), { ASK_LIMIT, AI: { run: async () => completion({ ...ta, advice: book[128]!.line1 }) } })
  expect(response.status).toBe(502)
})

for (const model of ['gemma', 'seaLion'] as const) {
  it.each(cases.map((_, i) => i))('exercises ' + model + ' with fixed case %i and simulated outputs', async (i) => {
    const [language, question] = cases[i]!
    const content = i >= 4 ? {} : language === 'en' ? en : ta
    const run = vi.fn(async (_model: string, _payload: Record<string, unknown>) => completion(content))
    const response = await trial.fetch(new Request(origin + '/trial/' + model + '/' + i, {
      method: 'POST', headers: { Origin: origin, 'X-Synthetic-Trial': 'once' },
    }), { ASK_LIMIT, AI: { run } })
    const [name, payload] = run.mock.calls[0]!
    expect(name).toBe(models[model])
    expect(payload.chat_template_kwargs).toEqual(model === 'gemma' ? { enable_thinking: false } : undefined)
    expect(response.headers.get('X-Trial-Completion')).toBe(i >= 4 ? 'abstained' : 'candidate')
    expect(response.headers.get('X-Estimated-Neurons')).toBeNull()
    const messages = payload.messages as { role: string; content: string }[]
    expect(messages).toHaveLength(2)
    const system = messages[0]!.content
    expect(system).toContain(book[304]!.line1)
    expect(system).toContain(book[304]!.line2)
    expect(system).toContain(fixture.context![language].meaning)
    expect(system).not.toContain(question)
    expect(system).not.toContain(book[304]!.sourceUrl)
    expect(JSON.parse(messages[1]!.content)).toEqual({ question })
    expect(await response.json()).toEqual(i >= 4 ? { kind: 'local', reason: 'unavailable' }
      : { kind: 'generated', content, revision: fixture.context!.revision })
  })
}

it.each([
  { ...en, verseId: 305 }, { ...en, source: 'fake' }, { ...en, advice: 'Kural 305 says this.' },
  { ...en, advice: 'See https://example.test' }, { ...en, advice: book[304]!.line2 },
  { ...en, advice: '<script>bad</script>' }, { ...en, explanation: 'Nothing relevant to discuss.' },
  { ...en, advice: 'a'.repeat(281) }, { ...en, followUp: 'No question here.' },
  { ...en, advice: cases[0][1] }, ta,
])('discards unsafe or ungrounded content %#', async (content) => {
  const res = await app.fetch(request(), { ASK_LIMIT, GENERATION_MODEL: 'gemma', AI: { run: async () => completion(content) } })
  expect(res.status).toBe(502)
  expect(await res.json()).toEqual({ kind: 'local', reason: 'unavailable' })
})

it.each([['gemma', '11.8183'], ['seaLion', '36.9248']])('measures %s without counting invalid output as abstention', async (model, estimate) => {
  const response = await trial.fetch(new Request(origin + '/trial/' + model + '/4', {
    method: 'POST', headers: { Origin: origin, 'X-Synthetic-Trial': 'once' },
  }), { ASK_LIMIT, AI: { run: async () => ({
    choices: [{ finish_reason: 'length', message: { content: '{}' } }],
    usage: { prompt_tokens: 1000, completion_tokens: 100 },
  }) } })
  expect(response.status).toBe(502)
  expect(response.headers.get('X-Trial-Completion')).toBe('invalid')
  expect(response.headers.get('X-Estimated-Neurons')).toBe(estimate)
  expect(response.headers.get('X-Binding-Ms')).toMatch(/^\d+$/)
})

it('does not invoke AI without a matching release, explicit model, binding and rate allowance', async () => {
  const run = vi.fn()
  const env = { ASK_LIMIT, GENERATION_MODEL: 'gemma', AI: { run } }
  expect((await app.fetch(request('stale'), env)).status).toBe(422)
  expect((await app.fetch(request(), { ...env, ASK_LIMIT: { limit: async () => ({ success: false }) } })).status).toBe(429)
  for (const disabled of [{ ...env, GENERATION_MODEL: 'off' }, { ...env, AI: undefined }]) {
    expect(await (await app.fetch(request(), disabled)).json()).toEqual({ kind: 'local', reason: 'disabled' })
  }
  expect(run).not.toHaveBeenCalled()
})

it('handles truncated JSON, quota errors and a hung model without retries', async () => {
  for (const run of [
    async () => ({ choices: [{ finish_reason: 'length', message: { content: JSON.stringify(en) } }] }),
    async () => ({ choices: [{ finish_reason: 'stop', message: { content: '{' } }] }),
    async () => { throw Error('quota') },
    async () => new Promise<never>(() => {}),
  ]) {
    const invoked = vi.fn(run)
    const res = await createWorker([fixture], mock, 50).fetch(request(),
      { ASK_LIMIT, GENERATION_MODEL: 'gemma', AI: { run: invoked } })
    expect([502,503,504]).toContain(res.status)
    expect((await res.json() as {kind: string}).kind).toBe('local')
    expect(invoked).toHaveBeenCalledTimes(1)
  }
})
