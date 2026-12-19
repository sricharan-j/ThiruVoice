import type { Goal, Guide, GuideId, Result, Request } from './contracts'
import { choices, examples, guides } from './guides'
import { isVerseId, loadBook, verseById } from './verses'

const actions = {
  'cool-down': '305-pause',
  'set-boundary': '151-dignity',
  'make-amends': '129-repair',
  'repeated-ridicule': '151-repeat',
} as const satisfies Record<Goal, GuideId>

const pilotGuides = /* @__PURE__ */ new Map<number, GuideId>([
  [305, '305-pause'], [151, '151-dignity'], [129, '129-repair'],
])

function readVerse(id: number): Result {
  if (!isVerseId(id)) return { kind: 'noMatch', choices: import.meta.env.DEV ? choices : [] }
  if (import.meta.env.DEV) {
    const pilot = pilotGuides.get(id)
    if (pilot) return answer(guides[pilot])
  }
  return { kind: 'answer', mode: 'verse', verseId: id, guideId: null }
}

function normalize(text: string) {
  return text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()
}

function hasPhrase(text: string, phrase: string) {
  return ` ${text} `.includes(` ${normalize(phrase)} `)
}

function answer(guide: Guide, replyStyle?: 'tanglish'): Result {
  return { kind: 'answer', verseId: guide.verseId, guideId: guide.id, mode: 'fixture', replyStyle }
}

function matches(question: string, guide: Guide) {
  return [...guide.examples, ...guide.aliases].some((phrase) => hasPhrase(question, phrase))
}

export async function ask(request: Request): Promise<Result> {
  await loadBook()
  const action = request.selectedAction
  if (action && action.startsWith('read-')) return readVerse(Number(action.slice(5)))

  const number = request.text.trim().match(/^(?:(?:kural|குறள்)\s*)?#?(\d+)$/i)
  if (number) return readVerse(Number(number[1]))
  if (!import.meta.env.DEV) return { kind: 'noMatch', choices: [] }
  if (action && action in actions) return answer(guides[actions[action as Goal]])

  const question = normalize(request.text)
  const [anger, dignity, repair, repeats] = [
    guides['305-pause'], guides['151-dignity'], guides['129-repair'], guides['151-repeat'],
  ]
  for (const id of pilotGuides.keys()) {
    const { line1, line2 } = verseById(id)
    if ([line1, line2, `${line1} ${line2}`].some((line) => normalize(line) === question)) return readVerse(id)
  }

  const previous = Object.values(guides).find(
    (guide) => guide.verseId === request.previousVerseId && guide.goal === request.previousGoal,
  )
  if (previous && /^(?:(?:can you |please )?(?:make (?:it|that)|say (?:it|that)|show (?:it|that)) (?:sound casual )?(?:in )?)?(?:tanglish|casual)(?: please)?$/.test(question)) {
    return answer(previous, 'tanglish')
  }
  if (previous && /^can i apologi[sz]e and still set a boundary$/.test(question)) {
    return answer(dignity)
  }
  if (previous && /^(how do i (?:avoid snapping next time|stay calm)|i m too angry to talk right now)$/.test(question)) {
    return answer(anger)
  }
  if (matches(question, repair)) return answer(repair)
  if (matches(question, repeats) && (previous || matches(question, dignity))) return answer(repeats)
  if (previous && /^(what if (?:he|she|they) (?:does|do) it again)$/.test(question)) return answer(repeats)
  if (question === normalize(choices[1].label)) return answer(dignity)
  const withoutNegation = question.replace(/\bnot (?:really )?(angry|mad|furious)\b/g, '')
  const isAnger = matches(withoutNegation, anger)
  const isHurt = matches(question, dignity)
  if (question === normalize(examples[0].text) || (isAnger && isHurt)) return { kind: 'clarify', choices }
  if (isAnger) return answer(anger)
  if (isHurt) return answer(dignity)
  return { kind: 'noMatch', choices }
}
