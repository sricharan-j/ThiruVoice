import type { Request, Result } from './contracts'
import type { Topic } from './catalog'
import type { FollowUp } from './contracts'
import { normalize } from './lookup'

const synonyms: Record<string, readonly string[]> = {
  angry: ['anger', 'kovam', 'kobam', 'kovama', 'kobama', 'kovathula', 'கோபம்', 'கோபமாக', 'கோபத்தை', 'கோபத்தில்', 'கோபமாகவும்', 'கோபமும்', 'சினம்'],
  kalaichan: ['kalaichaanga', 'kalachan', 'kalaichanga', 'kalachanga', 'kalaikran', 'kalaikuraanga'],
  pesiten: ['pesitten', 'paesiten', 'pesitaen', 'pesittaen'],
  thappa: ['thapa', 'tappa', 'thappaa'],
  poraamai: ['poramai', 'poramaiya', 'poraamaiya', 'பொறாமை', 'பொறாமையும்', 'பொறாமையாக'],
  lonely: ['loneliness', 'thaniya', 'thanimai', 'thania', 'தனிமை', 'தனிமையில்', 'தனிமையாக', 'தனிமையும்', 'தனியாக', 'தனியா'],
  dhrogam: ['drogam', 'thurogam', 'throgam', 'dhroham', 'துரோகம்'],
  sandhosham: ['santhosam', 'santhoshama', 'sandhosama', 'santhosham', 'மகிழ்ச்சியாக', 'மகிழ்ச்சியை'],
  'சுயமரியாதை': ['சுயமரியாதையை', 'சுயமரியாதைக்கு', 'தன்மானத்தை', 'தன்மானம்'],
  'ஒழுக்கம்': ['ஒழுக்கமாக', 'ஒழுக்கத்தை', 'ஒழுக்கத்துடன்', 'olukkam', 'ozhukkam'],
  'பயம்': ['பயத்தால்', 'பயமாக', 'பயமா'],
  'தோல்வி': ['தோல்வியை', 'தோல்விக்கு'],
  fail: ['failed', 'failing'],
  furious: ['livid', 'enraged', 'irate'],
  jealous: ['envious'],
  nervous: ['anxious', 'worried', 'afraid', 'scared', 'terrified'],
  'vaazhkai': ['valkai', 'vazhkai', 'vaalkai', 'vazhkaila'],
  podhum: ['pothum'],
}
const dictionary = new Map(Object.entries(synonyms).flatMap(([key, words]) => words.map((word) => [word, key] as const)))
// Collapse expressive vowel lengthening only for known words. Keep Tamil marks intact.
const variants = new Map([...dictionary, ...Object.keys(synonyms).map((key) => [key, key] as const)]
  .map(([word, key]) => [word.replace(/([aeiou])\1+/g, '$1'), key]))
function canonical(text: string) {
  return normalize(text).split(' ').map((word) =>
    dictionary.get(word) ?? variants.get(word.replace(/([aeiou])\1+/g, '$1')) ?? word).join(' ')
}

function compile(topic: Topic) {
  const rules = new Map<string, number>()
  for (const [weight, phrases] of [[5, topic.phrases], [3, topic.goals], [1, topic.aliases]] as const) {
    for (const phrase of phrases) {
      const key = canonical(phrase)
      if (!rules.has(key)) rules.set(key, weight)
    }
  }
  return [...rules].sort(([a, x], [b, y]) => y - x || b.length - a.length)
}

export function alternative(previous: Topic, seen: readonly number[], catalog: readonly Topic[], preview = false) {
  return catalog.find((topic) => (topic.reviewStatus === 'reviewed' || preview) &&
    topic.group === previous.group && topic.verseId !== previous.verseId && !seen.includes(topic.verseId))
}

export function createSearch(topics: readonly Topic[], choices: readonly FollowUp[]) {
  const index = topics.map((topic) => ({ topic, rules: compile(topic) }))
  const contextOnly = /^(?:what if (?:he|she|they) (?:does|do) it again|(?:what if )?(?:he|she|they) (?:repeats? it|keeps? doing it)|(?:avan )?(?:thirumba|marubadi) (?:panna|pannina|senja) enna|மீண்டும் செய்தால் என்ன|மறுபடியும் செய்தால்)$/
  const continuation = /^(?:what (?:now|next)|then what|and then|what should i do now|now what|அடுத்து என்ன|இப்ப என்ன செய்வது|apram enna|ippo enna panradhu)$/
  const reply = /^(?:what (?:can|should) i say(?: to (?:him|her|them))?|enna solradhu|என்ன சொல்லலாம்)$/
  const more = /^(?:another(?: one| kural| match)?|one more|tell me more|வேறு குறள்|இன்னொரு குறள்|வேற குறள்|innoru kural|vera kural|innonu)(?: please| sollu)?$/

  function rank(text: string, previous?: Topic) {
    const clean = canonical(text)
      .replace(/\b(?:not|never|isn t|no longer|don t feel) (?:(?:really|feeling|so|very|that) )*(?:angry|mad|furious|fuming|embarrassed|jealous|lonely|nervous|poraamai)\b/g, ' ')
      .replace(/\b(?:angry|lonely|poraamai) (?:illa|illai|இல்லை|இல்ல)(?= |$)/g, ' ')
      // Distinguish anticipating failure from reporting a setback.
      .replace(/\b(?:nervous (?:that )?i (?:will|ll|might|could)|nervous (?:about|of)|what if i) fail\b/g, 'fear of failure')
      .replace(/\s+/g, ' ').trim()
    // Wanting calm alone doesn't imply anger. Only short continuations inherit it.
    const calmFollowUp = previous?.group === 'anger' && /^(?:how (?:do|can) i )?(?:stay calm|calm down|cool down)$/.test(clean)
    const conflict = /\b(?:mocked|teased|insulted|argument|arguing)\b/.test(clean) ||
      (import.meta.env?.DEV && /\bmade fun of me\b/.test(clean))
    const follow = continuation.test(clean) || reply.test(clean)
    const repeats = contextOnly.test(clean)
    return index.map(({ topic, rules }) => {
      let remaining = ' ' + clean + ' '
      let score = 0
      let explicit = false
      let wantsCalm = false
      for (const [key, weight] of rules) {
        if (!remaining.includes(' ' + key + ' ')) continue
        if (topic.group === 'anger' && ['stay calm', 'calm down', 'cool down'].includes(key)) {
          wantsCalm = true
          continue
        }
        // Consume the span so a phrase and its nested aliases cannot both score.
        remaining = remaining.replaceAll(' ' + key + ' ', ' | ')
        score += weight
        if (weight === 3) explicit = true
      }
      if (wantsCalm && (score > 0 || conflict || calmFollowUp)) {
        score += 3
        explicit = true
      }
      if (import.meta.env?.DEV && topic.id === 'repeated-ridicule' && repeats) {
        score = previous && ['anger', 'ridicule'].includes(previous.group) ? 5 : 0
      }
      if (import.meta.env?.DEV && previous?.id === 'cool-down' && reply.test(clean) && topic.id === 'set-boundary') score += 3
      if (follow && previous === topic) score += 0.5
      return { topic, score, explicit }
    }).filter(({ score }) => score > 0)
      .sort((a, b) => Number(b.explicit) - Number(a.explicit) || b.score - a.score)
  }

  function ambiguous([first, second]: ReturnType<typeof rank>) {
    return !!(first && second && first.explicit === second.explicit &&
      first.score - second.score <= 1 && first.topic.group !== second.topic.group)
  }

  function answer(topic: Topic, seen: readonly number[] = [], tanglish = false): Result {
    const { verseId, guideId, id } = topic
    const history = [...seen, verseId]
    return guideId
      ? { kind: 'answer', mode: 'local', verseId, guideId, seen: history, replyStyle: tanglish ? 'tanglish' : undefined }
      : { kind: 'answer', mode: 'verse', verseId, guideId: null, goal: id, seen: history }
  }

  function search(request: Request, id?: number): Result {
    const none: Result = { kind: 'noMatch', choices }
    if (id) {
      const pilot = topics.find((topic) => topic.verseId === id && topic.guideId)
      return pilot ? answer(pilot) : { kind: 'answer', mode: 'verse', verseId: id, guideId: null }
    }
    if (request.selectedAction) {
      const selected = topics.find((topic) => topic.id === request.selectedAction)
      return selected ? answer(selected) : none
    }
    const previous = topics.find((topic) => topic.verseId === request.previousVerseId && topic.id === request.previousGoal)
    const question = normalize(request.text)
    if (previous?.guideId && /^(?:(?:can you |please )?(?:make (?:it|that)|say (?:it|that)|show (?:it|that)) (?:sound casual )?(?:in )?)?(?:tanglish|casual)(?: please| la sollu| la sollunga)?$/.test(question)) {
      return answer(previous, request.seen?.slice(0, -1), true)
    }
    if (previous && more.test(question)) {
      const seen = request.seen ?? [previous.verseId]
      const next = alternative(previous, seen, topics, import.meta.env?.DEV)
      return next ? answer(next, seen) : none
    }
    const ranking = rank(question, previous)
    const [first, second] = ranking
    if (!first) return none
    if (second && ambiguous(ranking)) {
      return { kind: 'clarify', choices: [first, second].map(({ topic }) => ({ id: topic.id, label: topic.label })) }
    }
    return answer(first.topic, first.topic === previous && (continuation.test(question) || reply.test(question))
      ? request.seen?.slice(0, -1) : [])
  }
  return { rank, ambiguous, search }
}
