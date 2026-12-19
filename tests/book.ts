import rows from '../data/verses.json' with { type: 'json' }

export function verseById(id: number) {
  return rows[id - 1]!
}
