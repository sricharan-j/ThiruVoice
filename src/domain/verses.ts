import type { Verse, VerseId } from './contracts'

// The checked JSON is a separate, same-origin asset. Never send the lookup text.
let book: readonly Verse[] = []
let loading: Promise<void> | undefined

async function fetchBook() {
  const response = await fetch(new URL('../../data/verses.json', import.meta.url))
  if (!response.ok) throw new Error('Book unavailable')
  const rows: Verse[] = await response.json()
  if (!Array.isArray(rows) || rows.length !== 1330 || rows.some((row, i) => row.id !== i + 1)) {
    throw new Error('Incomplete book')
  }
  book = rows
}

export function loadBook() {
  return loading ??= fetchBook().catch((error) => {
    loading = undefined
    throw error
  })
}

export function isVerseId(value: unknown): value is VerseId {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 1330
}

export function verseById(id: VerseId): Verse {
  const verse = book[id - 1]
  if (!verse) throw new RangeError('Unknown Kural number')
  return verse
}

export function findLiteralVerse(normalized: string, normalize: (text: string) => string): Verse | undefined {
  if (!normalized) return undefined
  return book.find(({ line1, line2 }) => [line1, line2, `${line1} ${line2}`].some((line) => normalize(line) === normalized))
}
