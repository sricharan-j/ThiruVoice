import { createHash } from 'node:crypto'
import { z } from 'zod'
import type { Verse } from '../src/domain/contracts'

export const revision = 'cf3ff6c5a73c23b4092913156830457caab65fd4'
export const repository = 'https://github.com/tk120404/thirukkural'
export const hashes = {
  'thirukkural.json': 'e793099d6f300787329cf22bc0a144292d4af11b9dc3ca9595f1928692f4caee',
  'detail.json': 'ab584e616e01a97d138a99d836a7de7ca1b5ce5a343c5a4c24bc672e1d1a7f2e',
  LICENSE: 'c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4',
}

export function digest(text: string) {
  return createHash('sha256').update(text).digest('hex')
}

const books = [
  { name: 'அறத்துப்பால்', first: 1, last: 38 },
  { name: 'பொருட்பால்', first: 39, last: 108 },
  { name: 'காமத்துப்பால்', first: 109, last: 133 },
]

export const verseId = z.int().min(1).max(1330)
const chapterId = z.int().min(1).max(133)
const tamil = z.string().regex(/^[\p{Script=Tamil}]+(?: [\p{Script=Tamil}]+)*[.?]?$/u)
  .refine((s) => s === s.normalize('NFC') && !/(^| )\p{M}|\p{M}\p{M}|\p{N}/u.test(s),
    'Invalid Tamil combining sequence, digit or normalization')
const chapter = z.object({ name: tamil, number: chapterId, start: verseId, end: verseId })
const group = z.object({ chapters: z.object({ detail: z.array(chapter).min(1) }) })
const book = z.object({
  number: z.int(), name: tamil, chapterGroup: z.object({ detail: z.array(group).min(1) }),
})
const hierarchy = z.tuple([z.object({ section: z.object({ detail: z.array(book).length(3) }) })])
const source = z.object({
  kural: z.array(z.object({ Number: verseId, Line1: z.string().min(1), Line2: z.string().min(1) })).length(1330),
})
const wiki = z.url().regex(/^https:\/\/ta\.wikisource\.org\/w\/index\.php\?oldid=\d+$/)
const entry = z.strictObject({
  id: verseId, chapterId, chapterNameTa: tamil, bookId: z.int().min(1).max(3), bookNameTa: tamil,
  line1: tamil, line2: tamil, sourceUrl: z.url(), sourceVersion: z.string().min(1), referenceUrl: wiki,
})

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

export function readHierarchy(input: unknown) {
  const sections = hierarchy.parse(input)[0].section.detail
  return sections.flatMap((section, index) => {
    const expected = books[index]!
    const chapters = section.chapterGroup.detail.flatMap((item) => item.chapters.detail)
    check(section.name === expected.name && section.number === index + 1 &&
      chapters.length === expected.last - expected.first + 1, `Invalid book ${index + 1}`)
    return chapters.map((item, offset) => {
      const id = expected.first + offset
      check(item.number === id && item.start === id * 10 - 9 && item.end === id * 10,
        `Incorrect numbering or range for chapter ${id}`)
      return { chapterId: id, chapterNameTa: item.name, bookId: section.number, bookNameTa: section.name }
    })
  })
}

export function readOriginals(input: unknown) {
  const { kural } = source.parse(input)
  kural.forEach((row, index) => check(row.Number === index + 1, `Expected Kural ${index + 1}, got ${row.Number}`))
  return kural
}

export function validateBook(input: unknown): Verse[] {
  const rows = z.array(entry).length(1330).parse(input)
  const seen = new Map<string, number>()
  const names = new Map<number, string>()
  rows.forEach((row, index) => {
    const chapter = Math.floor(index / 10) + 1
    const book = books[row.bookId - 1]!
    check(row.id === index + 1, `Missing, duplicate or out-of-order verse at ${index + 1}`)
    check(row.chapterId === chapter && chapter >= book.first && chapter <= book.last &&
      book.name === row.bookNameTa, `Chapter or book mismatch at ${row.id}`)
    check(!names.has(chapter) || names.get(chapter) === row.chapterNameTa, `Chapter name mismatch at ${row.id}`)
    names.set(chapter, row.chapterNameTa)
    const key = (row.line1 + row.line2).replace(/[ .?]/g, '')
    check(!seen.has(key), `Duplicate text at ${row.id} and ${seen.get(key)}`)
    seen.set(key, row.id)
    const upstream = row.sourceVersion === revision &&
      row.sourceUrl.startsWith(`${repository}/blob/${revision}/thirukkural.json#L`)
    const corrected = row.sourceUrl === row.referenceUrl &&
      row.sourceVersion === `Tamil Wikisource revision ${row.referenceUrl.split('=')[1]}`
    check(upstream || corrected, `Invalid source for ${row.id}`)
  })
  return rows
}
