export type ReplyLanguage = 'en' | 'ta'
export type VerseId = number
export type Goal = 'cool-down' | 'set-boundary' | 'make-amends' | 'repeated-ridicule' | `topic-${string}`
export type ActionId = Goal | `read-${VerseId}`
export type GuideId = string

export interface Verse {
  id: VerseId
  chapterId: number
  chapterNameTa: string
  bookId: number
  bookNameTa: string
  line1: string
  line2: string
  sourceUrl: string
  sourceVersion: string
  referenceUrl: string
}

export type Bilingual = Record<ReplyLanguage, string>

export interface FollowUp {
  id: ActionId
  label: string
}

export interface Guide {
  id: GuideId
  verseId: VerseId
  goal: Goal
  title: string
  examples: readonly string[]
  aliases: readonly string[]
  meaning: Bilingual
  application: Bilingual
  nextStep: Bilingual & { tanglish: string }
  followUps: readonly FollowUp[]
  language: readonly ReplyLanguage[]
  reviewStatus: 'unreviewed' | 'reviewed'
}

export interface Request {
  online?: {
    explain?: true
    consent: true
    signal: AbortSignal
    answer: Extract<Result, { mode: 'local' }>
    goal: Goal
  }
  text: string
  replyLanguage: ReplyLanguage
  previousVerseId?: VerseId
  previousGoal?: Goal
  seen?: readonly VerseId[]
  selectedAction?: ActionId
}

export type Result =
  | { kind: 'answer'; mode: 'verse'; verseId: VerseId; guideId: null; goal?: Goal; seen?: readonly VerseId[] }
  | {
      kind: 'answer'
      verseId: VerseId
      guideId: GuideId
      mode: 'local'
      seen?: readonly VerseId[]
      replyStyle?: 'tanglish'
      personalisation?: string
      generated?: import('./generated').Generated
    }
  | { kind: 'clarify'; choices: readonly FollowUp[] }
  | { kind: 'noMatch'; choices: readonly FollowUp[] }
  | { kind: 'unavailable' }
