import type { Goal, Guide, GuideId, Result, Request } from './contracts'
import { choices, guides } from './guides'
import { normalize, rankGuides } from './matching'
import { findLiteralVerse, isVerseId, loadBook } from './verses'

const actions: Record<Goal, GuideId> = {
  'cool-down': '305-pause',
  'set-boundary': '151-dignity',
  'make-amends': '129-repair',
  'repeated-ridicule': '151-repeat',
}

const pilot: Partial<Record<number, GuideId>> = { 305: '305-pause', 151: '151-dignity', 129: '129-repair' }

function answer(guide: Guide, replyStyle?: 'tanglish'): Result {
  return { kind: 'answer', verseId: guide.verseId, guideId: guide.id, mode: 'fixture', replyStyle }
}

function readVerse(id: number): Result {
  if (!isVerseId(id)) return { kind: 'noMatch', choices: [] }
  if (import.meta.env.DEV) {
    const fixture = pilot[id]
    if (fixture) return answer(guides[fixture])
  }
  return { kind: 'answer', mode: 'verse', verseId: id, guideId: null }
}

export async function ask(request: Request): Promise<Result> {
  await loadBook()
  const action = request.selectedAction
  if (action?.startsWith('read-')) return readVerse(Number(action.slice(5)))
  const number = request.text.trim().match(/^(?:(?:kural|குறள்)\s*)?#?(\d+)$/i)
  if (number) return readVerse(Number(number[1]))
  const question = normalize(request.text)
  const literal = findLiteralVerse(question, normalize)
  if (literal) return readVerse(literal.id)

  // The public build has no approved situation guides yet.
  if (!import.meta.env.DEV) return { kind: 'noMatch', choices: [] }
  if (action && action in actions) return answer(guides[actions[action as Goal]])

  const previous = Object.values(guides).find(
    (guide) => guide.verseId === request.previousVerseId && guide.goal === request.previousGoal,
  )
  if (previous && /^(?:(?:can you |please )?(?:make (?:it|that)|say (?:it|that)|show (?:it|that)) (?:sound casual )?(?:in )?)?(?:tanglish|casual)(?: please)?$/.test(question)) {
    return answer(previous, 'tanglish')
  }
  if (previous && /^can i apologi[sz]e and still set a boundary$/.test(question)) return answer(guides['151-dignity'])
  if (previous && /^how do i avoid snapping next time$/.test(question)) return answer(guides['305-pause'])

  const ranked = rankGuides(request.text, Object.values(guides), previous)
  const anger = ranked.find((row) => row.guide.id === '305-pause')!
  const dignity = ranked.find((row) => row.guide.id === '151-dignity')!
  const repair = ranked.find((row) => row.guide.id === '129-repair')!
  const repeated = ranked.find((row) => row.guide.id === '151-repeat')!
  // A clear repair or repetition goal takes precedence over general emotions.
  if (repair.score >= 3 && repair.score >= ranked[0]!.score) return answer(repair.guide)
  if (repeated.score >= 3 && repeated.score >= ranked[0]!.score) return answer(repeated.guide)
  if (previous && /^what if (?:he|she|they) (?:does|do) it again$/.test(question)) return answer(repeated.guide)
  // A single situation phrase (+5) can describe the incident without choosing a goal.
  if (anger.score > 0 && dignity.score > 0 && Math.abs(anger.score - dignity.score) <= 5) {
    return { kind: 'clarify', choices }
  }
  if (ranked[0]!.score > 0) return answer(ranked[0]!.guide)
  return { kind: 'noMatch', choices }
}
