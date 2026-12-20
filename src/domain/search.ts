import { createSearch } from './ranking'
import { topics } from './catalog'
import { choices } from './guides'

export { alternative } from './ranking'
export const { rank, ambiguous, search } = createSearch(topics, choices)
