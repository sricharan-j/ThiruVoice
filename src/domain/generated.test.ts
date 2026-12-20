import { expect, it } from 'vitest'
import { generated, grounded } from './generated'

const sample = { explanation: 'A stranger offered diverse views.', advice: 'Take a breath.', followUp: 'How did that feel?' }
it('requires whole anchors and preserves word boundaries', () => {
  expect(grounded(sample, 'en', ['anger'], '', [])).toBe(false)
  expect(grounded(sample, 'en', ['stranger'], '', [])).toBe(true)
  expect(grounded(sample, 'en', ['offered diverse'], '', [])).toBe(true)
  expect(grounded(sample, 'en', ['offereddiverse'], '', [])).toBe(false)
  expect(grounded({ ...sample, explanation: 'ANGER, again.' }, 'en', ['anger'], '', [])).toBe(true)
})
it('accepts diverse but blocks a standalone verse claim', () => {
  expect(generated.safeParse(sample).success).toBe(true)
  for (const advice of ['This Verse says so.', 'The verses, again.', 'குறளில் உள்ளது'])
    expect(generated.safeParse({ ...sample, advice }).success).toBe(false)
})
it('preserves Tamil vowel length and accepts canonically equivalent spellings', () => {
  const ta = { explanation: 'கோபம் வருகிறது'.normalize('NFD'), advice: 'அமைதியாக இரு', followUp: 'என்ன செய்வாய்?' }
  expect(grounded(ta, 'ta', ['கோபம்'], '', [])).toBe(true)
  expect(grounded(ta, 'ta', ['கொபம்', 'கோப'], '', [])).toBe(false)
})
