import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import drafts from '../../data/guides/drafts.json'
import book from '../../data/verses.json'
import { ask } from './ask'
import { topics } from './catalog'
import { rank } from './search'
import { normalize } from './lookup'
import { philosophy } from './vocabulary'

beforeAll(() => vi.stubGlobal('fetch', async () => Response.json(book)))
afterAll(() => vi.unstubAllGlobals())

const query = (text: string) => ask({ text, replyLanguage: 'en' })

it('validates draft associations, stable IDs and each of the 72 indexed examples', async () => {
  expect(new Set(topics.map((topic) => topic.id)).size).toBe(topics.length)
  for (const topic of topics) {
    expect(topic.reviewStatus).toBe('unreviewed')
    expect(book[topic.verseId - 1]?.id).toBe(topic.verseId)
  }
  for (const draft of drafts) {
    for (const text of Object.values(draft.examples)) {
      expect(await query(text)).toMatchObject({ kind: 'answer', verseId: draft.verseId })
    }
  }
})

it('checks all philosophical search examples without creating new interpretations', async () => {
  for (const topic of philosophy) {
    for (const text of topic.phrases) {
      expect(await query(text)).toMatchObject({ kind: 'answer', verseId: topic.verseId, guideId: null })
    }
  }
})

it.each([
  ['I need a purpose in life', 80],
  ['என் சுயமரியாதை', 963],
  ['I feel left out at school', 786],
  ['How do I stick to a routine?', 131],
  ['I feel betrayed by him', 505],
  ['How can I show love?', 72],
  ['Fail aagidumo nu worried', 611],
  ['முடிவு எடுக்க முடியல', 467],
  ['நான் முன்னேற என்ன செய்யலாம்?', 396],
  ['How to be happy?', 39],
  ['மனநிறைவு வேண்டும்', 369],
  ['naaan THAPAA paesiten!!', 129],
  ['kobaam illa, அவமானம்', 151],
  ['எனக்கு கோபம் இல்லை, just lonely', 786],
])('matches development paraphrase %#', async (text, verseId) => {
  expect(await query(text)).toMatchObject({ kind: 'answer', verseId })
})

it('keeps the topic and excludes previously seen alternatives, even after a short follow-up', async () => {
  const previous = { replyLanguage: 'en', previousVerseId: 80, previousGoal: 'topic-purpose-80' } as const
  expect(await ask({ ...previous, text: 'innoru kural' })).toMatchObject({ verseId: 231, seen: [80, 231] })
  const next = { ...previous, previousVerseId: 231, previousGoal: 'topic-purpose-231', seen: [80, 231] } as const
  expect(await ask({ ...next, text: 'அடுத்து என்ன?' })).toMatchObject({ verseId: 231, seen: [80, 231] })
  expect(await ask({ ...next, text: 'one more' })).toMatchObject({ kind: 'noMatch' })
  expect(await ask({ ...next, text: 'he repeats it' })).toMatchObject({ kind: 'noMatch' })
  expect(await ask({ ...next, text: 'how to be happy' })).toMatchObject({ verseId: 39, seen: [39] })
  expect(await ask({ ...previous, text: '305' })).toMatchObject({ verseId: 305 })
})

it('can select both sides of a mixed question without re-ranking the original text', async () => {
  const text = 'Feeling lonely and angry'
  const result = await query(text)
  expect(result.kind).toBe('clarify')
  if (result.kind !== 'clarify') throw Error('Expected two choices')
  expect(result.choices).toHaveLength(2)
  for (const choice of result.choices) {
    const topic = topics.find((topic) => topic.id === choice.id)!
    expect(await ask({ text, replyLanguage: 'ta', selectedAction: choice.id })).toMatchObject({ verseId: topic.verseId })
  }
})

it('preserves Tamil vowel distinctions and refuses ambiguous literal fragments', async () => {
  expect(normalize('கோபம்')).not.toEqual(normalize('கொபம்'))
  const pairs = new Map<string, number>()
  for (const verse of book) {
    const tokens = normalize(verse.line1).split(' ')
    const text = tokens.slice(0, 2).join(' ')
    if (pairs.has(text)) {
      expect(await query(text)).toMatchObject({ kind: 'noMatch' })
      return
    }
    pairs.set(text, verse.id)
  }
  throw Error('Expected a shared two-word excerpt')
})

it('avoids incorrect prior influence and maps a switch from pausing to a reply', async () => {
  const prior = { replyLanguage: 'en', previousGoal: 'cool-down', previousVerseId: 305 } as const
  expect(await ask({ ...prior, text: 'enna solradhu?' })).toMatchObject({ guideId: '151-dignity' })
  expect(await ask({ ...prior, text: 'Tanglish la sollu' })).toMatchObject({ replyStyle: 'tanglish' })
  expect(await ask({ ...prior, text: 'avan thirumba panna enna?' })).toMatchObject({ guideId: '151-repeat' })
  expect(await ask({ ...prior, previousVerseId: 129, text: 'now what?' })).toMatchObject({ kind: 'noMatch' })
  expect(rank('not really angry')).toEqual([])
})
