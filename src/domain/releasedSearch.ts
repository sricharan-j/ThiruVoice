import { createSearch } from './ranking'
import { published } from './release'

export const { search: releasedSearch } = createSearch(published.map(({ guide, theme }) => ({
  id: guide.goal, guideId: guide.id, verseId: guide.verseId, group: theme,
  label: guide.title, phrases: guide.examples, goals: [guide.title],
  aliases: guide.aliases, reviewStatus: guide.reviewStatus,
})), [])
