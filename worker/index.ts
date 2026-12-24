import { askBody, askTimeoutMs, health, selection, type AskResponse } from '../src/domain/api'
import { approved, release, type Approval } from '../src/domain/release'
import { mock, type Provider } from './provider'
import { explain, workersAI, type Binding } from './generation'

interface Env {
  AI?: Binding
  GENERATION_MODEL?: string
  PERSONALISATION_PROVIDER?: string
  ASK_LIMIT: { limit(input: { key: string }): Promise<{ success: boolean }> }
}

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
function reply(body: AskResponse, status = 200, extra = {}) {
  return Response.json(body, { status, headers: { ...headers, ...extra } })
}

const maxBytes = 4096
async function read(request: Request, signal: AbortSignal) {
  const reader = request.body?.getReader()
  if (!reader) return null
  const bytes = new Uint8Array(maxBytes)
  let size = 0
  const cancel = () => { void reader.cancel().catch(() => {}) }
  signal.addEventListener('abort', cancel, { once: true })
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (size + value.length > maxBytes) {
        cancel()
        return 'oversize'
      }
      bytes.set(value, size)
      size += value.length
    }
    return askBody.safeParse(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, size)))).data
  } catch {
    return null
  } finally {
    signal.removeEventListener('abort', cancel)
    reader.releaseLock()
  }
}

export function createWorker(catalog: readonly Approval[], provider: Provider, timeoutMs?: number) {
  return {
    async fetch(request: Request, env: Env): Promise<Response> {
      const url = new URL(request.url)
      const origin = request.headers.get('Origin')
      const isHealth = url.pathname === '/api/health'
      if (url.search || (!isHealth && url.pathname !== '/api/ask')) {
        return reply({ kind: 'error', code: 'path' }, 404)
      }
      const method = isHealth ? 'GET' : 'POST'
      if (request.method !== method) return reply({ kind: 'error', code: 'method' }, 405, { Allow: method })
      if (((origin !== null || !isHealth) && origin !== url.origin) || request.headers.get('Sec-Fetch-Site') === 'cross-site') {
        return reply({ kind: 'error', code: 'origin' }, 403)
      }
      const mode = env.PERSONALISATION_PROVIDER === 'mock' ? 'mock' : 'off'
      if (isHealth) return Response.json(health.parse({ ok: true, provider: mode }), { headers })
      if (request.headers.get('Content-Type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json' ||
          request.headers.has('Content-Encoding')) return reply({ kind: 'error', code: 'media' }, 415)
      if (Number(request.headers.get('Content-Length')) > maxBytes) return reply({ kind: 'error', code: 'size' }, 413)

      const controller = new AbortController()
      const signal = controller.signal
      const abort = () => controller.abort()
      const revision = request.headers.get('X-Explain-Revision')
      const deadlineMs = revision ? askTimeoutMs.explanation : askTimeoutMs.suggestion
      const timer = setTimeout(abort, timeoutMs ?? deadlineMs)
      request.signal.addEventListener('abort', abort, { once: true })
      const deadline = new Promise<Response>((resolve) => {
        signal.addEventListener('abort', () => resolve(reply({ kind: 'local', reason: 'timeout' }, 504)), { once: true })
      })
      async function processAsk() {
        signal.throwIfAborted()
        const key = request.headers.get('CF-Connecting-IP') || 'local'
        const limit = await env.ASK_LIMIT.limit({ key })
        signal.throwIfAborted()
        if (!limit.success) return reply({ kind: 'error', code: 'limited' }, 429, { 'Retry-After': '60' })
        const input = await read(request, signal)
        signal.throwIfAborted()
        if (input === 'oversize') return reply({ kind: 'error', code: 'size' }, 413)
        if (!input) return reply({ kind: 'error', code: 'invalid' }, 400)
        const guide = approved(catalog, input.guideId, input.goal)
        if (!guide) return reply({ kind: 'error', code: 'guide' }, 422)
        if (revision !== null) {
          if (!revision || guide.context?.revision !== revision) return reply({ kind: 'error', code: 'guide' }, 422)
          const model = env.GENERATION_MODEL
          if (!env.AI || (model !== 'gemma' && model !== 'seaLion')) return reply({ kind: 'local', reason: 'disabled' })
          const content = await explain(input, guide, workersAI(env.AI, model), signal)
          return content ? reply({ kind: 'generated', revision, content })
            : reply({ kind: 'local', reason: 'unavailable' }, 502)
        }
        if (mode === 'off') return reply({ kind: 'local', reason: 'disabled' })
        const ids = guide.suggestions.map((s) => s.id)
        const choice = selection.safeParse(await provider.select(input, ids, signal))
        if (!choice.success || !guide.suggestions.some((s) => s.id === choice.data.suggestionId)) {
          return reply({ kind: 'local', reason: 'unavailable' }, 502)
        }
        return reply({ kind: 'suggestion', suggestionId: choice.data.suggestionId })
      }
      try {
        if (request.signal.aborted) abort()
        return await Promise.race([deadline, processAsk()])
      } catch {
        return reply({ kind: 'local', reason: 'unavailable' }, 503)
      } finally {
        clearTimeout(timer)
        request.signal.removeEventListener('abort', abort)
      }
    },
  }
}

export default createWorker(release, mock)
