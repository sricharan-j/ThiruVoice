import { createHash } from 'node:crypto'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { z } from 'zod'
import { validateDrafts } from './guidance'
import book from '../data/verses.json'
import type { Published } from '../src/domain/release'

const slug = z.string().max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const text = z.string().trim().min(1).max(1500)
const tamil = text.regex(/\p{Script=Tamil}/u)
const unique = z.array(slug).refine((ids) => new Set(ids).size === ids.length)
const supplement = z.strictObject({
  authors: unique.refine((ids) => ids.length > 0),
  tamil: z.strictObject({ meaning: tamil, application: tamil, nextStep: tamil }).optional(),
  tanglish: text.optional(),
  anchors: z.strictObject({ en: z.array(text).min(1), ta: z.array(tamil).min(1) }).optional(),
})
const config = z.strictObject({ reviewers: unique, guides: z.record(slug, supplement) })
export const ballot = z.strictObject({
  guideId: slug, revision: z.string().regex(/^[a-f0-9]{64}$/), reviewer: slug,
  decision: z.enum(['approve', 'reject', 'correct']), reason: text,
  independent: z.literal(true),
})
const record = ballot.extend({ date: z.iso.datetime() })
type Vote = z.infer<typeof record>
export function digest(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex')
}

export function prepare(input: unknown, staff: unknown) {
  const drafts = validateDrafts(input)
  const editors = config.parse(staff)
  for (const key of Object.keys(editors.guides)) {
    if (!drafts.some((draft) => draft.id === key)) throw Error('Unknown guide in editorial configuration')
  }
  const candidates = drafts.map((draft) => {
    slug.parse(draft.id)
    if (draft.id.startsWith('trial-') || draft.id.startsWith('synthetic-')) throw Error('Reserved trial ID')
    const verse = book[draft.verseId - 1]!
    const extra = Object.hasOwn(editors.guides, draft.id) ? editors.guides[draft.id] : undefined
    if (extra?.anchors && !extra.tamil) throw Error('Anchors require reviewed bilingual material')
    const revision = digest({ format: 1, draft, extra, verse })
    return { draft, extra, verse, revision }
  })
  return { candidates, reviewers: editors.reviewers }
}
type Queue = ReturnType<typeof prepare>

export function validateVote(queue: Queue, previous: Vote[], input: unknown) {
  const vote = record.parse(input)
  const row = queue.candidates.find((row) => row.draft.id === vote.guideId && row.revision === vote.revision)
  if (!row) throw Error('Revision changed. Reload before submitting.')
  if (!queue.reviewers.includes(vote.reviewer)) throw Error('Reviewer is not on the roster.')
  if (!row.extra || row.extra.authors.includes(vote.reviewer)) throw Error('Assign authors and use an independent reviewer.')
  if (previous.some((v) => v.guideId === vote.guideId && v.revision === vote.revision && v.reviewer === vote.reviewer)) {
    throw Error('One decision per reviewer per revision.')
  }
  return vote
}

export function compileRelease(queue: Queue, history: unknown) {
  const votes = z.array(record).parse(history)
  const eligible = queue.candidates.filter((item) => {
    const current = votes.filter((v) => v.guideId === item.draft.id && v.revision === item.revision)
    for (const [i, vote] of current.entries()) validateVote(queue, current.slice(0, i), vote)
    return current.length >= 2 && current.every((v) => v.decision === 'approve')
  })
  const entries = eligible.map(({ draft: d, extra, revision }): Published => {
    const ta = extra?.tamil
    const meaning = { en: d.meaning, ta: ta?.meaning ?? '' }
    const application = { en: d.application, ta: ta?.application ?? '' }
    const nextStep = { en: d.nextStep, ta: ta?.nextStep ?? '', tanglish: extra?.tanglish ?? '' }
    const goal = `topic-${d.id}` as const
    return {
      revision, theme: d.theme,
      guide: {
        id: d.id, goal, verseId: d.verseId, title: d.goal, examples: Object.values(d.examples),
        aliases: d.aliases, reviewStatus: 'reviewed', language: ta ? ['en', 'ta'] : ['en'],
        meaning, application, nextStep,
        followUps: d.followUps.filter((link) => eligible.some((other) => other.draft.id === link.id))
          .map((link) => ({ id: `topic-${link.id}` as const, label: link.label })),
      },
      ...(ta ? { online: {
        guideId: d.id, goal, verseId: d.verseId, reviewStatus: 'reviewed' as const,
        suggestions: [{ id: 'step-' + revision, text: { en: d.nextStep, ta: ta.nextStep } }],
        ...(extra?.anchors ? { context: {
          revision,
          en: { meaning: d.meaning, application: d.application, anchors: extra.anchors.en },
          ta: { meaning: ta.meaning, application: ta.application, anchors: extra.anchors.ta },
        } } : {}),
      } } : {}),
    }
  })
  return { schema: 1, version: digest(entries), entries }
}

export const directory = 'data/guides'
const read = async (name: string) => JSON.parse(await readFile(directory + '/' + name + '.json', 'utf8')) as unknown
export async function editorialState() {
  const queue = prepare(await read('drafts'), await read('editors'))
  const votes = z.array(record).parse(await read('reviews'))
  return { queue, votes }
}
export async function save(file: 'reviews' | 'release', data: unknown) {
  const target = directory + '/' + file + '.json'
  const temp = target + '.' + process.pid + '.tmp'
  await writeFile(temp, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' })
  await rename(temp, target)
}
export async function verifyRelease() {
  const { queue, votes } = await editorialState()
  const expected = compileRelease(queue, votes)
  if (digest(await read('release')) !== digest(expected)) throw Error('Release mismatch. Inspect the decisions and run npm run release:prepare.')
  return expected
}
