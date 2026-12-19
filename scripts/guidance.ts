import { z } from 'zod'
import { verseId } from './book'

export const themes = [
  'anger', 'ridicule', 'regret', 'broken-trust', 'jealousy', 'exam-failure', 'procrastination', 'friendship',
] as const
const text = z.string().trim().min(1)
const identifier = text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const action = z.strictObject({ id: identifier, label: text })
const draft = z.strictObject({
  id: identifier, theme: z.enum(themes), verseId, goal: text,
  examples: z.strictObject({
    en: text.regex(/[a-z]/i), ta: text.regex(/\p{Script=Tamil}/u).regex(/^[^\p{Cn}\uFFFD]+$/u),
    tanglish: text.regex(/[a-z]/i),
  }),
  aliases: z.array(text), language: z.literal('en'),
  meaning: text, application: text, nextStep: text,
  followUps: z.tuple([action, action]), reviewStatus: z.literal('unreviewed'),
})

export function validateDrafts(input: unknown) {
  const drafts = z.array(draft).parse(input)
  const ids = new Set(drafts.map((row) => row.id))
  if (ids.size !== drafts.length) throw new Error('Repeated guide ID')
  for (const row of drafts) {
    if (new Set(Object.values(row.examples)).size !== 3) throw new Error(`Repeated example in ${row.id}`)
    const [a, b] = row.followUps
    if (a.id === b.id || a.label === b.label ||
      row.followUps.some((link) => link.id === row.id || !ids.has(link.id))) {
      throw new Error(`Invalid follow-ups for ${row.id}`)
    }
  }
  return drafts
}
