import { expect, it, vi } from 'vitest'
import { predict } from '../lab/bench'
import { ask } from '../src/domain/ask'
import { topics } from '../src/domain/catalog'
import { normalize } from '../src/domain/lookup'
import book from '../data/verses.json'
import holdout from '../lab/holdout.json'
import audit from '../lab/audit.json'
import dev from '../lab/development.json'

it('keeps the 90 benchmark inputs separate and checks keyword decisions against ask()', async () => {
  vi.stubGlobal('fetch', async () => Response.json(book))
  try {
    const known = new Set([...dev.map((row) => String(row[1])),
      ...topics.flatMap((topic) => [...topic.aliases, ...topic.goals, ...topic.phrases])].map(normalize))
    const rows = [...holdout, ...audit]
    expect(rows).toHaveLength(90)
    for (const language of ['en', 'ta', 'tanglish']) {
      const subset = rows.filter(([lang]) => lang === language)
      expect(subset.filter((row) => Array.isArray(row[2]))).toHaveLength(24)
      for (const behavior of ['clarify', 'noMatch']) expect(subset.filter((row) => row[2] === behavior)).toHaveLength(3)
    }
    for (const [, question] of rows) {
      const text = String(question)
      expect(known.has(normalize(text))).toBe(false)
      known.add(normalize(text))
      const actual = await ask({ text, replyLanguage: 'en' })
      const prediction = await predict('keyword', text, 0, 0)
      expect(prediction.result).toBe(actual.kind === 'answer' ? actual.verseId : actual.kind)
    }
  } finally {
    vi.unstubAllGlobals()
  }
})
