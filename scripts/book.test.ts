import { describe, expect, it } from 'vitest'
import raw from '../data/verses.json'
import drafts from '../data/guides/drafts.json'
import { readHierarchy, readOriginals, validateBook } from './book'
import { byId, differences, verifyReferences } from './reference'
import { themes, validateDrafts } from './guidance'

describe('pinned book', () => {
  it('checks both source numbering and chapter ranges before joining', () => {
    const kural = raw.map((v) => ({ Number: v.id, Line1: v.line1, Line2: v.line2 }))
    kural[80]!.Number = 82
    expect(() => readOriginals({ kural })).toThrow(/Expected Kural 81/)
    const detail = [1, 2, 3].map((number) => {
      const rows = raw.filter((v) => v.bookId === number && v.id % 10 === 1)
      const chapters = rows.map((v) => ({
        name: v.chapterNameTa, number: v.chapterId, start: v.id, end: v.id + 9,
      }))
      return { number, name: rows[0]!.bookNameTa, chapterGroup: { detail: [{ chapters: { detail: chapters } }] } }
    })
    const hierarchy = [{ section: { detail } }]
    expect(readHierarchy(hierarchy)).toHaveLength(133)
    detail[1]!.chapterGroup.detail[0]!.chapters.detail[0]!.start = 380
    expect(() => readHierarchy(hierarchy)).toThrow(/range for chapter 39/)
  })

  it('checks the independent witness and explicitly attributed substitutions', () => {
    const rows = validateBook(raw)
    verifyReferences(rows)
    expect(differences.filter((d) => d.policy === 'use-wikisource')).toHaveLength(9)
    for (const id of [1, 129, 151, 305, 380, 381, 1080]) expect(byId.has(id)).toBe(false)
    expect(byId.get(1081)?.kind).toBe('spacing')
    expect(byId.get(1330)?.kind).toBe('punctuation')
    expect(rows[304]!.line1).toBe('தன்னைத்தான் காக்கின் சினங்காக்க காவாக்கால்')
    expect(rows[304]!.line2).toBe('தன்னையே கொல்லுஞ் சினம்.')
    rows[304]!.line1 += ' அ'
    expect(() => verifyReferences(rows)).toThrow(/pinned edition/)
  })

  it('rejects omissions, repeated text, shifted metadata, invalid Tamil and unexpected prose', () => {
    expect(() => validateBook(raw.slice(1))).toThrow()
    for (const change of [
      { id: 2 }, { chapterId: 2 }, { chapterNameTa: 'வெகுளாமை' }, { bookId: 2 },
      { line1: raw[1]!.line1, line2: raw[1]!.line2 }, { line1: '' }, { sourceUrl: '' },
      { line1: 'அ\u0ba7' }, { line1: 'அ\ufffd' }, { line1: '்அ' }, { line2: 'அ\u200b' },
      { Translation: 'unverified' },
    ]) {
      expect(() => validateBook([{ ...raw[0], ...change }, ...raw.slice(1)])).toThrow()
    }
  })
})

describe('unreviewed guidance', () => {
  it('covers eight themes with distinct, traceable examples and destinations', () => {
    const guides = validateDrafts(drafts)
    for (const theme of themes) {
      const ids = guides.filter((g) => g.theme === theme).map((g) => g.verseId)
      expect(new Set(ids).size).toBe(3)
    }
    for (const guide of guides) {
      expect(raw[guide.verseId - 1]?.id).toBe(guide.verseId)
      expect(byId.has(guide.verseId)).toBe(false)
      expect(new Set(Object.values(guide.examples)).size).toBe(3)
    }
  })

  it('rejects unearned approval, broken links and repeated actions', () => {
    const first = drafts[0]!
    const action = first.followUps[0]!
    for (const change of [
      { reviewStatus: 'approved' }, { id: drafts[1]!.id }, { verseId: 1331 },
      { followUps: [action, action] }, { followUps: [action, { id: 'missing', label: 'Read' }] },
      { examples: { ...first.examples, ta: 'missing' } },
    ]) {
      expect(() => validateDrafts([{ ...first, ...change }, ...drafts.slice(1)])).toThrow()
    }
  })
})
