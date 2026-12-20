import drafts from '../../data/guides/drafts.json'
import type { Goal, GuideId } from './contracts'
import { choices, guides } from './guides'
import { philosophy, vocabulary } from './vocabulary'

export interface Topic {
  id: Goal
  verseId: number
  label: string
  group: string
  guideId?: GuideId
  phrases: readonly string[]
  goals: readonly string[]
  aliases: readonly string[]
  reviewStatus: 'unreviewed' | 'reviewed'
}

const pilot: Record<GuideId, [string, string[], string[]]> = {
  '305-pause': ['anger', ['cool down', 'stay calm', 'avoid snapping', 'கோபத்தை எப்படி அடக்குவது'], ['about to send something harsh']],
  '151-dignity': ['ridicule', ['set a boundary', 'decide what to say', 'look weak'], ['made fun of me', 'laughed at me']],
  '129-repair': ['regret', ['apologise', 'apologize', 'make it right', 'make amends'], ['thappa pesiten', 'i insulted', 'snapped at', 'already said something hurtful']],
  '151-repeat': ['ridicule', [], ['keeps teasing', 'keeps mocking']],
}

const primary = Object.values(guides).map((guide): Topic => {
  const [group, goals, phrases] = pilot[guide.id]!
  return {
    id: guide.goal, verseId: guide.verseId, group, guideId: guide.id,
    label: choices.find((choice) => choice.id === guide.goal)?.label ?? guide.title,
    reviewStatus: guide.reviewStatus, goals, aliases: guide.aliases,
    phrases: [...guide.examples, ...phrases],
  }
})

// Reuse only retrieval metadata. Draft prose isn't bilingual and isn't a reviewed answer.
const related = drafts.flatMap((draft): Topic[] => {
  const phrases = Object.values(draft.examples)
  const existing = primary.find((topic) => topic.verseId === draft.verseId)
  if (existing) {
    existing.phrases = [...existing.phrases, ...phrases]
    return []
  }
  return [{
    id: `topic-${draft.id}`, verseId: draft.verseId, group: draft.theme, label: draft.goal,
    phrases, goals: [draft.goal], aliases: draft.aliases, reviewStatus: 'unreviewed',
  }]
})

const expanded = [...primary, ...related].map((topic) => {
  const extra = vocabulary[topic.verseId]
  if (!extra || topic.id === 'repeated-ridicule') return topic
  return {
    ...topic, aliases: [...topic.aliases, ...extra.aliases],
    phrases: [...topic.phrases, ...extra.phrases], goals: [...topic.goals, ...extra.goals ?? []],
  }
})

export const topics: Topic[] = [...expanded]
for (const entry of philosophy) {
  const existing = topics.find((topic) => topic.verseId === entry.verseId)
  if (existing) {
    existing.aliases = [...existing.aliases, ...entry.aliases]
    existing.phrases = [...existing.phrases, ...entry.phrases]
  } else {
    topics.push({ ...entry, id: `topic-${entry.group}-${entry.verseId}`, goals: entry.goals ?? [], reviewStatus: 'unreviewed' })
  }
}
