export type ReplyLanguage = 'en' | 'ta'
export type VerseId = number
export type Goal = 'cool-down' | 'set-boundary' | 'make-amends' | 'repeated-ridicule'
export type ActionId = Goal | `read-${VerseId}`
export type GuideId = '305-pause' | '151-dignity' | '129-repair' | '151-repeat'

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
  followUps: readonly [FollowUp, FollowUp]
  language: readonly ReplyLanguage[]
  reviewStatus: 'unreviewed' | 'reviewed'
}

export interface Request {
  text: string
  replyLanguage: ReplyLanguage
  previousVerseId?: VerseId
  previousGoal?: Goal
  selectedAction?: ActionId
}

export type Result =
  | { kind: 'answer'; mode: 'verse'; verseId: VerseId; guideId: null }
  | {
      kind: 'answer'
      verseId: VerseId
      guideId: GuideId
      mode: 'fixture'
      replyStyle?: 'tanglish'
      generatedApplication?: string
    }
  | { kind: 'clarify'; choices: readonly FollowUp[] }
  | { kind: 'noMatch'; choices: readonly FollowUp[] }
  | { kind: 'unavailable' }
