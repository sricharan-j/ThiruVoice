import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { createWorker } from '../worker/index'
import { mock } from '../worker/provider'
import { fixture, cases } from '../worker/trial'

const origin = 'http://127.0.0.1'
const delays = [100, 1000, 1800, 2300, 4500, 7500, 9000]
const content = JSON.stringify({
  intent: 'relevant_situation', evidence: 'I am angry',
  explanation: 'A pause lets you think.', advice: 'Put the phone down briefly.', followUp: 'What would help?',
})
async function probe(deadline: number, delay: number) {
  const worker = createWorker([fixture], mock, deadline)
  const request = new Request(origin + '/api/ask', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'X-Explain-Revision': fixture.context!.revision },
    body: JSON.stringify({ text: cases[0][1], guideId: fixture.guideId, goal: fixture.goal, replyLanguage: 'en' }),
  })
  const start = performance.now()
  const response = await worker.fetch(request, {
    GENERATION_MODEL: 'gemma', ASK_LIMIT: { limit: async () => ({ success: true }) },
    AI: { run: async (_, __, { signal }) => {
      await wait(delay, null, { signal })
      return { choices: [{ finish_reason: 'stop', message: { content } }] }
    } },
  })
  const elapsed = Math.round(performance.now() - start)
  assert.equal(response.status, delay > deadline ? 504 : 200)
  return { deadline, delay, elapsed, status: response.status }
}
console.table(await Promise.all([2000, 8000].flatMap((ms) => delays.map((delay) => probe(ms, delay)))))
