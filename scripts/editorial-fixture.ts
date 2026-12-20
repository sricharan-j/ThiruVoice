// Synthetic source for isolated checks only. The real review ledger is never written.
import { prepare } from './editorial'
const ids = ['test-pause', 'test-reply', 'test-wait']
export const drafts = ids.map((id, i) => ({
  id, theme: 'anger', verseId: [305,304,306][i]!, goal: ['Pause first','Consider a reply','Wait a moment'][i]!,
  examples: { en: ['A fictional pause request','A fictional reply request','A fictional wait request'][i]!,
    ta: ['சோதனை இடைவேளை','சோதனை பதில்','சோதனை நேரம்'][i]!, tanglish: 'test ' + id },
  aliases: [], language: 'en', meaning: 'Synthetic meaning for ' + id, application: 'Synthetic application for ' + id,
  nextStep: 'Synthetic step for ' + id, reviewStatus: 'unreviewed',
  followUps: ids.filter((other) => other !== id).map((other) => ({ id: other, label: 'Open ' + other })),
}))
export const staff = {
  reviewers: ['reader-a','reader-b','reader-c','writer'],
  guides: {
    'test-pause': { authors: ['writer'], tamil: { meaning: 'சோதனை விளக்கம்', application: 'சோதனை பயன்பாடு', nextStep: 'சோதனை செயல்' },
      anchors: { en: ['pause'], ta: ['கோபம்'] } },
    'test-reply': { authors: ['writer'] },
    'test-wait': { authors: ['writer'] },
  },
}
export const synthetic = prepare(drafts, staff)
export function decision(reviewer: string, index = 0, action = 'approve') {
  const item = synthetic.candidates[index]!
  return { reviewer, guideId: item.draft.id, revision: item.revision, decision: action,
    reason: 'Test-only decision', independent: true, date: '2026-12-20T00:00:00.000Z' }
}
