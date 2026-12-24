import type { Result, Request } from './contracts'
import { lookup } from './lookup'
import { isVerseId, loadBook } from './verses'

export const localPrototype = import.meta.env.DEV && import.meta.env.MODE === 'prototype'

export async function ask(request: Request): Promise<Result> {
  if (request.online) {
    if (localPrototype) return request.online.answer
    try {
      const { personalise } = await import('./personalise')
      return await personalise(request, request.online)
    } catch {
      return request.online.answer
    }
  }
  await loadBook()
  const action = request.selectedAction
  const id = action?.startsWith('read-')
    ? Number(/^read-(\d+)$/.exec(action)?.[1])
    : lookup(request.text)
  if (id !== undefined && !isVerseId(id)) return { kind: 'noMatch', choices: [] }

  // Development previews are excluded from the release graph.
  if (import.meta.env.DEV) {
    const { search } = await import('./search')
    return search(request, id)
  }
  if (id) return { kind: 'answer', verseId: id, mode: 'verse', guideId: null }
  const { releasedSearch } = await import('./releasedSearch')
  return releasedSearch(request)
}
