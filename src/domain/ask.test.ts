import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import book from '../../data/verses.json'
import { ask } from './ask'
import { examples, guides } from './guides'
import { verseById } from './verses'

beforeAll(() => vi.stubGlobal('fetch', async () => Response.json(book)))
afterAll(() => vi.unstubAllGlobals())

it('resolves every canonical ID through ask without assigning invented guidance', async () => {
  for (let id = 1; id <= 1330; id++) {
    const result = await ask({ text: 'குறள் ' + id, replyLanguage: 'ta' })
    expect(result).toMatchObject({ kind: 'answer', verseId: id })
    expect(verseById(id).id).toBe(id)
    if (![129, 151, 305].includes(id)) expect(result).toMatchObject({ guideId: null, mode: 'verse' })
  }
  expect(() => verseById(1331)).toThrow(RangeError)
})

describe('Milestone 1 fixtures', () => {
  it.each([
    ['குறள் 129', 129],
    ['Kural #151', 151],
    ['305', 305],
    [book[304]!.line1, 305],
    [examples[1].text, 305],
    [examples[2].text, 129],
    ['I am not angry, just embarrassed.', 151],
    ['I’m about to send something harsh.', 305],
    ['naan thappa pesiten', 129],
    ['avan enna kalaichan', 151],
    ['கோபத்தை எப்படி அடக்குவது?', 305],
  ])('matches %s', async (text, verseId) => {
    expect(await ask({ text, replyLanguage: 'en' })).toMatchObject({ kind: 'answer', verseId, mode: 'fixture' })
  })

  it('asks about mixed goals and leaves unrelated or unsupported IDs unresolved', async () => {
    const request = { replyLanguage: 'en' } as const
    expect(await ask({ ...request, text: examples[0].text })).toMatchObject({ kind: 'clarify' })
    expect(await ask({ ...request, text: 'My friend mocked me and I am angry' })).toMatchObject({ kind: 'clarify' })
    for (const text of ['What is the capital of Japan?', '1331', '0', '-2', '1.5', 'I saw a mangrove', 'I need to repeat a physics class']) {
      expect(await ask({ ...request, text })).toMatchObject({ kind: 'noMatch' })
    }
  })

  it('has two operable follow-ups for each guide', async () => {
    for (const guide of Object.values(guides)) {
      expect(new Set(guide.followUps.map(({ id }) => id)).size).toBe(2)
      for (const action of guide.followUps) {
        expect(await ask({ text: action.label, replyLanguage: 'en', selectedAction: action.id }))
          .toMatchObject({ kind: 'answer' })
      }
    }
  })

  it('routes a typed Tanglish follow-up to the previous guide', async () => {
    expect(await ask({
      text: 'Make that sound casual in Tanglish',
      previousVerseId: 151,
      previousGoal: 'repeated-ridicule',
      replyLanguage: 'ta',
    })).toMatchObject({ kind: 'answer', guideId: '151-repeat', replyStyle: 'tanglish' })
  })

  it('routes a repeated incident and respects a new goal', async () => {
    expect(await ask({ text: 'naan thappa pesiten', replyLanguage: 'en', previousVerseId: 305, previousGoal: 'cool-down' }))
      .toMatchObject({ kind: 'answer', guideId: '129-repair' })
    const context = { previousVerseId: 151, previousGoal: 'set-boundary', replyLanguage: 'en' } as const
    expect(await ask({ ...context, text: 'what if he repeats it?' }))
      .toMatchObject({ kind: 'answer', guideId: '151-repeat' })
    expect(await ask({ ...context, text: 'naan thappa pesiten' }))
      .toMatchObject({ kind: 'answer', guideId: '129-repair' })
  })

  it('finds a literal line outside the pilot without inventing guidance', async () => {
    expect(await ask({ text: book[598]!.line1, replyLanguage: 'ta' }))
      .toMatchObject({ kind: 'answer', verseId: 599, mode: 'verse', guideId: null })
    expect(verseById(599)).toEqual(book[598])
  })
})
