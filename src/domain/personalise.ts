import { askBody, askResponse, askTimeoutMs } from './api'
import type { Request, Result } from './contracts'
import { approved, release } from './release'
import { grounded } from './generated'
import { verseById } from './verses'

export async function personalise(request: Request, online: NonNullable<Request['online']>): Promise<Result> {
  const { answer, goal, signal } = online
  const entry = approved(release, answer.guideId, goal)
  if (!online.consent || signal.aborted || entry?.verseId !== answer.verseId) return answer
  const context = entry.context
  if (online.explain && !context?.revision) return answer
  const body = askBody.safeParse({
    text: request.text, guideId: entry.guideId, goal, replyLanguage: request.replyLanguage,
  })
  if (!body.success) return answer
  const controller = new AbortController()
  const abort = () => controller.abort()
  signal.addEventListener('abort', abort, { once: true })
  const deadlineMs = online.explain ? askTimeoutMs.explanation : askTimeoutMs.suggestion
  const timer = setTimeout(abort, deadlineMs + askTimeoutMs.transport)
  try {
    const headers = new Headers({ 'Content-Type': 'application/json' })
    if (online.explain && context) headers.set('X-Explain-Revision', context.revision)
    const response = await fetch('/api/ask', {
      method: 'POST', headers, body: JSON.stringify(body.data),
      credentials: 'omit', redirect: 'error', cache: 'no-store', referrerPolicy: 'origin',
      signal: controller.signal,
    })
    if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'application/json') return answer
    const result = askResponse.safeParse(await response.json()).data
    if (controller.signal.aborted) return answer
    if (online.explain) {
      if (!context || result?.kind !== 'generated' || result.revision !== context.revision) return answer
      const verse = verseById(entry.verseId)
      return grounded(result.content, request.replyLanguage, context[request.replyLanguage].anchors,
        request.text, [verse.line1, verse.line2, context[request.replyLanguage].meaning])
        ? { ...answer, generated: result.content } : answer
    }
    if (result?.kind !== 'suggestion') return answer
    const selected = entry.suggestions.find((item) => item.id === result.suggestionId)
    return selected ? { ...answer, personalisation: selected.text[request.replyLanguage] } : answer
  } catch {
    return answer
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', abort)
  }
}
