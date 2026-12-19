import { z } from 'zod'
import type { Verse } from '../src/domain/contracts'
import chapters from '../data/reference/chapters.json'
import variants from '../data/reference/variants.json'
import { digest, verseId } from './book'

const pair = z.tuple([z.string().min(1), z.string().min(1)])
const variantSchema = z.strictObject({
  id: verseId, kind: z.enum(['spacing', 'punctuation', 'text']),
  upstream: pair, reference: pair,
  madurai: z.enum(['both', 'upstream', 'wikisource', 'neither']),
  policy: z.enum(['retain-upstream', 'use-wikisource']),
  reviewStatus: z.literal('unreviewed'),
})
export const differences = z.array(variantSchema).parse(variants)
for (const row of differences) {
  const same = (pattern: RegExp) => row.upstream.join('').replace(pattern, '') ===
    row.reference.join('').replace(pattern, '')
  const kind = same(/\s/g) ? 'spacing' : same(/[\s.,?!;:]/g) ? 'punctuation' : 'text'
  if (row.kind !== kind || JSON.stringify(row.upstream) === JSON.stringify(row.reference)) {
    throw new Error(`Incorrect variant classification at ${row.id}`)
  }
}
export const byId = new Map(differences.map((item) => [item.id, item]))
const replacements = [483, 599, 851, 913, 957, 1117, 1118, 1192, 1321]
if (byId.size !== differences.length || differences.some((item) =>
  replacements.includes(item.id) !== (item.policy === 'use-wikisource')) ||
  replacements.some((id) => !byId.has(id))) throw new Error('Unexpected variant or replacement policy')

export function referenceUrl(chapterId: number) {
  return `https://ta.wikisource.org/w/index.php?oldid=${chapters[chapterId - 1]!.revision}`
}

// Each digest covers the ten numbered pairs transcribed from the recorded revision.
// Reconstruct that reading without duplicating 1,230 identical couplets on disk.
export function verifyReferences(rows: Verse[]) {
  if (chapters.length !== 133) throw new Error('Expected 133 reference chapters')
  const original = rows.map((row) =>
    [row.id, ...(byId.get(row.id)?.upstream ?? [row.line1, row.line2])])
  if (digest(JSON.stringify(original)) !== '5e85703f1ed48a2ab55e6c5fdfe991938243c0af4f93eac3d282d4aabd454a3d') {
    throw new Error('Original couplets differ from the pinned edition')
  }
  for (const [index, ref] of chapters.entries()) {
    const group = rows.slice(index * 10, index * 10 + 10)
    const witness = group.map((row) => {
      if (ref.chapterId !== row.chapterId || ref.chapterNameTa !== row.chapterNameTa ||
        row.referenceUrl !== referenceUrl(row.chapterId)) throw new Error(`Wrong chapter reference at ${row.id}`)
      const variant = byId.get(row.id)
      if ((variant?.policy === 'use-wikisource') !== (row.sourceUrl === row.referenceUrl)) {
        throw new Error(`Wrong source attribution at ${row.id}`)
      }
      const current = [row.line1, row.line2]
      if (!variant) return [row.id, ...current]
      const expected = variant.policy === 'use-wikisource' ? variant.reference : variant.upstream
      if (current[0] !== expected[0] || current[1] !== expected[1]) throw new Error(`Variant mismatch at ${row.id}`)
      return [row.id, ...variant.reference]
    })
    if (digest(JSON.stringify(witness)) !== ref.linesSha256) {
      throw new Error(`Reference text mismatch in chapter ${ref.chapterId}`)
    }
  }
  // Pin all metadata, including the per-verse GitHub line anchors, for offline builds.
  if (digest(JSON.stringify(rows, null, 2) + '\n') !== '9eb58c1815ffb39bb663f1687cab874db56c457d55f055a96f13748ea212f03a') {
    throw new Error('Book differs from the recorded Milestone 3 import')
  }
}
