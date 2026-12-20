import { expect, it } from 'vitest'
import { compileRelease, prepare, validateVote } from './editorial'
import { synthetic, decision, staff, drafts } from './editorial-fixture'
import { loadRelease } from '../src/domain/release'

const votes = [decision('reader-a'), decision('reader-b')]
it('requires two registered independent non-authors and an exact revision', () => {
  expect(compileRelease(synthetic, votes.slice(0,1)).entries).toEqual([])
  for (const bad of [votes[0], decision('writer'), decision('outsider'), { ...votes[1], independent: false }]) {
    expect(() => compileRelease(synthetic, [votes[0], bad])).toThrow()
  }
  const changed = prepare(drafts.map((d) => ({ ...d, meaning: 'Changed content' })), staff)
  expect(compileRelease(changed, votes).entries).toEqual([])
  expect(() => validateVote(changed, [], votes[0])).toThrow()
  expect(() => prepare([{ ...drafts[0], generated: 'never admit' }, ...drafts.slice(1)], staff)).toThrow()
})
it('blocks a disputed revision only, removes unreleased links and rejects malformed releases', () => {
  const two = [...votes, decision('reader-a',1), decision('reader-b',1)]
  const full = compileRelease(synthetic, two)
  expect(full).toEqual(compileRelease(synthetic, [...two].reverse()))
  expect(loadRelease(full)[0]!.guide.followUps).toHaveLength(1)
  for (const action of ['reject','correct']) {
    const partial = compileRelease(synthetic, [...two, decision('reader-c',1,action)])
    expect(partial.version).not.toBe(full.version)
    expect(partial.entries).toHaveLength(1)
    expect(partial.entries[0]!.guide.followUps).toEqual([])
  }
  expect(loadRelease({ ...full, schema: 2 })).toEqual([])
  const forged = structuredClone(full)
  forged.entries[0]!.guide.meaning.ta = 'மாற்றம்'
  expect(loadRelease(forged)).toEqual([])
  expect(loadRelease({ ...full, entries: [full.entries[0]] })).toEqual([])
  expect(loadRelease({ ...full, entries: [...full.entries, full.entries[0]] })).toEqual([])
  expect(JSON.stringify(full)).not.toMatch(/reader-a|Test-only decision|test-wait/)
})
