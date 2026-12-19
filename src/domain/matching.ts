import type { Guide, GuideId } from './contracts'

// These phrases describe the development pilot. Edit them as examples improve.
const signals: Record<GuideId, { goals: string[]; aliases: string[] }> = {
  '305-pause': {
    goals: ['cool down', 'stay calm', 'control my anger', 'control anger', 'கோபத்தை எப்படி அடக்குவது'],
    aliases: ['angry', 'anger', 'furious', 'mad at', 'kovam', 'kobam', 'kovama', 'kovathula', 'கோபம்', 'கோபமாக', 'கோபத்தை'],
  },
  '151-dignity': {
    goals: ['respond with dignity', 'what to say', 'set a boundary', 'staying quiet makes me look weak'],
    aliases: ['embarrassed', 'mocked', 'insulted', 'teased', 'made fun', 'kalaichan', 'kalaichaanga', 'கிண்டல்', 'அவமானம்'],
  },
  '129-repair': {
    goals: ['make it right', 'apologise', 'apologize', 'say sorry', 'make amends'],
    aliases: ['snapped', 'already insulted', 'thappa pesiten', 'thappu pesiten', 'தப்பா பேசிட்டேன்', 'மன்னிப்பு'],
  },
  '151-repeat': {
    goals: ['keep doing it', 'keeps doing it', 'does it again', 'repeats it', 'handle repeated teasing'],
    aliases: ['keeps teasing', 'keeps mocking', 'repeatedly', 'thirumba thirumba', 'தொடர்ந்து'],
  },
}

const situations: Record<GuideId, string[]> = {
  '305-pause': ['about to send something harsh', 'too angry to talk', 'கோபத்தை எப்படி அடக்குவது'],
  '151-dignity': ['made fun of me', 'mocked me', 'just embarrassed', 'avan enna kalaichan'],
  '129-repair': ['naan thappa pesiten', 'already insulted him back', 'snapped at a friend'],
  '151-repeat': ['what if he repeats it', 'what if they keep doing it', 'keeps making fun of me'],
}

export function normalize(text: string) {
  return text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ')
}

function contains(text: string, phrase: string) {
  const token = normalize(phrase)
  return !!token && ` ${text} `.includes(` ${token} `)
}

export interface Ranking {
  guide: Guide
  score: number
  evidence: string[]
}

export function rankGuides(text: string, candidates: readonly Guide[], previous?: Guide): Ranking[] {
  // Remove explicit English negation before looking for emotion aliases.
  const query = normalize(text).replace(/\bnot (?:really )?(?:angry|mad|furious)\b/g, '')
  const followUp = /^(?:what if (?:he|she|they) (?:does|do) it again|how (?:do|can) i (?:stay calm|avoid snapping next time)|can i apologi[sz]e and still set a boundary|(?:say it in |make that sound casual in )tanglish)$/.test(query.trim())
  return candidates.map((guide) => {
    const used = new Set<string>()
    const evidence: string[] = []
    let score = 0
    function add(phrase: string, weight: number) {
      const key = normalize(phrase)
      if (used.has(key) || !contains(query, phrase)) return
      used.add(key)
      evidence.push(phrase)
      score += weight
    }
    for (const phrase of [...guide.examples, ...situations[guide.id]]) add(phrase, 5)
    for (const phrase of signals[guide.id].goals) add(phrase, 3)
    for (const phrase of signals[guide.id].aliases) add(phrase, 1)
    if (followUp && previous?.id === guide.id && score > 0) score += 1
    return { guide, score, evidence }
  }).sort((a, b) => b.score - a.score || a.guide.id.localeCompare(b.guide.id))
}
