import { ambiguous, rank } from '../src/domain/search'
import { topics } from '../src/domain/catalog'
import { encoder } from './encoder'

export type Mode = 'keyword' | 'semantic' | 'hybrid'
export interface Prediction {
  result: number | 'clarify' | 'noMatch'
  top: number[]
}

const examples = topics.flatMap((topic) =>
  [...new Set([...topic.phrases, ...topic.goals, ...topic.aliases])].map((text) => ({ id: topic.verseId, text })))
let encode: Awaited<ReturnType<typeof encoder>>
let vectors: Float32Array

export async function initialize(buildIndex = false) {
  encode = await encoder()
  if (!buildIndex) {
    vectors = new Float32Array(await (await fetch('/index.bin')).arrayBuffer())
    if (vectors.length !== examples.length * 384) throw Error('Bad index')
    return
  }
  vectors = new Float32Array(examples.length * 384)
  for (const [i, example] of examples.entries()) vectors.set(await encode(example.text), i * 384)
  return Array.from(vectors)
}

async function nearest(text: string) {
  const vector = await encode(text)
  const best = new Map<number, number>()
  for (const [i, { id }] of examples.entries()) {
    let score = 0
    for (let j = 0; j < vector.length; j++) score += vectors[i * 384 + j]! * vector[j]!
    best.set(id, Math.max(score, best.get(id) ?? -1))
  }
  return [...best.entries()].sort((a, b) => b[1] - a[1])
}

function semantic(scores: [number, number][], floor: number, gap: number): Prediction {
  const [id, value] = scores[0]!
  return {
    result: value < floor ? 'noMatch' : value - scores[1]![1] < gap ? 'clarify' : id,
    top: scores.slice(0, 3).map(([id]) => id),
  }
}

export type Expected = number[] | 'clarify' | 'noMatch'
export function correct(actual: Prediction['result'], expected: Expected) {
  return Array.isArray(expected) ? typeof actual === 'number' && expected.includes(actual) : actual === expected
}

// All thresholds are selected on development examples alone. Penalize false answers
// on unrelated questions. Resolve ties in favour of the higher rejection threshold.
export async function calibrate(dev: [string, string, Expected][]) {
  const rows = []
  for (const [, text, expected] of dev) rows.push({ scores: await nearest(text), expected })
  let best = { floor: 0, gap: 0, utility: -Infinity }
  for (const floor of [0.94, 0.92, 0.90, 0.88, 0.86, 0.84, 0.82, 0.80, 0.78]) {
    for (const gap of [0, 0.003, 0.006, 0.01, 0.015]) {
      let utility = 0
      for (const { scores, expected } of rows) {
        const { result } = semantic(scores, floor, gap)
        if (correct(result, expected)) utility++
        else if (expected === 'noMatch' && typeof result === 'number') utility -= 2
      }
      if (utility > best.utility) best = { floor, gap, utility }
    }
  }
  return best
}

export async function predict(mode: Mode, text: string, floor: number, gap: number): Promise<Prediction> {
  if (mode !== 'semantic') {
    const ranked = rank(text)
    if (ranked.length || mode === 'keyword') {
      const top = [...new Set(ranked.map(({ topic }) => topic.verseId))].slice(0, 3)
      return { result: ambiguous(ranked) ? 'clarify' : top[0] ?? 'noMatch', top }
    }
  }
  return semantic(await nearest(text), floor, gap)
}
