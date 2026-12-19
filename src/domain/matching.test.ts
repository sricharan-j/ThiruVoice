import { describe, expect, it } from 'vitest'
import { guides } from './guides'
import { normalize, rankGuides } from './matching'

const candidates = Object.values(guides)

describe('local pilot ranking', () => {
  it.each([
    ['I am not angry, just embarrassed', '151-dignity'],
    ['naan thappa pesiten', '129-repair'],
    ['avan enna kalaichan', '151-dignity'],
    ['கோபத்தை எப்படி அடக்குவது?', '305-pause'],
    ['what if he repeats it?', '151-repeat'],
  ] as const)('ranks %s', (question, id) => {
    const [top] = rankGuides(question, candidates)
    expect(top?.guide.id).toBe(id)
    expect(top?.score).toBeGreaterThan(0)
  })

  it('preserves Tamil marks and normalizes punctuation and case', () => {
    expect(normalize('  KOVAM?!  கோபம்  ')).toBe('kovam கோபம்')
    expect(normalize('கோபம்')).not.toBe(normalize('கபம்'))
  })

  it('ignores negated anger and counts each distinct signal once', () => {
    const rows = rankGuides('I am not angry, just embarrassed, embarrassed', candidates)
    expect(rows[0]).toMatchObject({ score: 6, evidence: ['just embarrassed', 'embarrassed'] })
    expect(rows.find(row => row.guide.id === '305-pause')?.score).toBe(0)
  })

  it('does not match substrings or invent evidence for unrelated questions', () => {
    for (const query of ['I saw a mangrove', 'What is the capital of Japan?']) {
      expect(rankGuides(query, candidates).every((row) => row.score === 0)).toBe(true)
    }
  })

  it('does not let previous context override a new goal', () => {
    expect(rankGuides('naan thappa pesiten', candidates, guides['305-pause'])[0]?.guide.id)
      .toBe('129-repair')
  })
})
