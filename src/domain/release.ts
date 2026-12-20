import type { Bilingual, Guide } from './contracts'
import manifest from '../../data/guides/release.json'

export interface Approval {
  // A new revision is required whenever grounding or the verse association changes.
  readonly context?: { revision: string } & Record<'en' | 'ta', {
    meaning: string; application: string; anchors: readonly string[]
  }>
  readonly guideId: string
  readonly goal: string
  readonly verseId: number
  readonly reviewStatus: 'reviewed'
  readonly suggestions: readonly { id: string; text: Bilingual }[]
}

export interface Published {
  revision: string
  theme: string
  guide: Guide
  online?: Approval
}

// The build verifies every byte of the parsed manifest against the review ledger.
// Both bundles use the same snapshot, without loading reviewers or pending guides.
export function loadRelease(input: unknown): readonly Published[] {
  try {
    const { schema, version, entries } = input as { schema: number; version: string; entries: Published[] }
    const hash = /^[a-f0-9]{64}$/
    if (schema !== 1 || !hash.test(version) || !Array.isArray(entries)) return []
    const ids = new Set(entries.map(({ guide }) => guide.id))
    const goals = new Set(entries.map(({ guide }) => guide.goal))
    if (ids.size !== entries.length || goals.size !== entries.length) return []
    for (const { guide, revision, online } of entries) {
      if (!hash.test(revision) || guide.reviewStatus !== 'reviewed' || guide.goal !== 'topic-' + guide.id ||
          !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(guide.id) || !guide.language.includes('en') ||
          !Array.isArray(guide.aliases) || !Array.isArray(guide.examples) ||
          ![...guide.examples, ...guide.aliases, guide.title].every((s) => typeof s === 'string' && s.trim()) ||
          (guide.language.includes('ta') && (!guide.meaning.ta || !guide.application.ta || !guide.nextStep.ta)) ||
          !Number.isInteger(guide.verseId) || guide.verseId < 1 || guide.verseId > 1330 ||
          !guide.meaning.en || !guide.application.en || !guide.nextStep.en || !guide.examples.length ||
          guide.followUps.some((link) => !goals.has(link.id as Guide['goal']))) return []
      if (online && (!guide.language.includes('ta') || !approved([online], guide.id, guide.goal) ||
          online.verseId !== guide.verseId || (online.context && (online.context.revision !== revision ||
            guide.language.some((lang) => online.context![lang].meaning !== guide.meaning[lang] ||
              online.context![lang].application !== guide.application[lang]))))) return []
    }
    return entries
  } catch { return [] }
}
export const published = loadRelease(manifest)
export const release: readonly Approval[] = published.flatMap(({ online }) => online ? [online] : [])
export const releasedGuide = (id: string) => published.find(({ guide }) => guide.id === id)?.guide

export function approved(catalog: readonly Approval[], guideId: string, goal: string) {
  return catalog.find((entry) => entry.reviewStatus === 'reviewed' && entry.guideId === guideId &&
    entry.goal === goal && Number.isInteger(entry.verseId) && entry.verseId >= 1 && entry.verseId <= 1330 &&
    entry.suggestions.length > 0)
}
