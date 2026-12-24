import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import book from '../../data/verses.json'
import { ask } from './ask'
import { examples, guides } from './guides'
import { verseById } from './verses'
import { alternative, rank } from './search'
import { topics } from './catalog'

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

describe('Local search', () => {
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
    expect(await ask({ text, replyLanguage: 'en' })).toMatchObject({ kind: 'answer', verseId, mode: 'local' })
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
})

it('looks up original Tamil across the entire book including decomposed and cross-line excerpts', async () => {
  for (const verse of book) {
    const text = (verse.line1 + '\n' + verse.line2).normalize('NFD')
    expect(await ask({ text, replyLanguage: 'ta' })).toMatchObject({ kind: 'answer', verseId: verse.id })
    expect(verseById(verse.id)).toEqual(verse)
  }
  for (const text of ['பரியது, கூர்ங்கோட்டது', 'யானை\n வெரூஉம்']) {
    expect(await ask({ text, replyLanguage: 'ta' })).toMatchObject({ verseId: 599 })
  }
})

it('counts distinct, nonoverlapping signals and ignores incidental substrings', () => {
  expect(rank('KOBAM kovama கோபம்')[0]?.score).toBe(1)
  expect(rank('naan thappa pesiten')[0]?.score).toBe(5)
  expect(rank('stay calm')).toEqual([])
  expect(rank('my wifi signal is weak')).toEqual([])
  expect(rank('angerless coworker')).toEqual([])
})

it('does not treat general stress as anger, even after a heated exchange', async () => {
  const prior = { previousVerseId: 305, previousGoal: 'cool-down' } as const
  for (const text of [
    'I feel nervous about an upcoming exam. How can I stay calm?',
    'I am not really angry, just anxious. How do I calm down?',
    'How can I cool down before my interview?',
  ]) {
    for (const context of [{}, prior]) {
      expect(await ask({ ...context, text, replyLanguage: 'en' })).toMatchObject({ kind: 'noMatch' })
    }
  }
  expect(await ask({ ...prior, text: 'How can I stay calm?', replyLanguage: 'en' })).toMatchObject({ verseId: 305 })
})

it.each([
  ['I am livid. How can I calm down?', 305],
  ['I am no longer furious, just lonely.', 786],
  ['I am anxious that I might fail my exam.', 611],
  ['I failed my exam.', 619],
  ['I feel envious of my friend.', 163],
])('recognises English emotional cues in %s', async (text, verseId) => {
  expect(await ask({ text, replyLanguage: 'en' })).toMatchObject({ kind: 'answer', verseId })
})

it('only carries context for real follow-ups and respects new goals', async () => {
  const prior = { replyLanguage: 'en', previousVerseId: 151, previousGoal: 'set-boundary' } as const
  const text = 'what if he repeats it?'
  expect(await ask({ ...prior, text })).toMatchObject({ guideId: '151-repeat' })
  expect(await ask({ text, replyLanguage: 'en' })).toMatchObject({ kind: 'noMatch' })
  expect(await ask({ ...prior, text: 'now what?' })).toMatchObject({ guideId: '151-dignity' })
  expect(await ask({ ...prior, text: 'I was mocked but need to cool down' })).toMatchObject({ verseId: 305 })
  expect(await ask({ ...prior, text: 'Who won the race?' })).toMatchObject({ kind: 'noMatch' })
  expect(await ask({ ...prior, text: 'another kural' })).toMatchObject({ verseId: 156, guideId: null })
  expect(alternative(topics[0]!, [], topics)).toBeUndefined()
})
