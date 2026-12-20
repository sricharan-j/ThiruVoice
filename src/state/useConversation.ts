import { useRef, useState } from 'react'
import { ask } from '../domain/ask'
import type { ActionId, ReplyLanguage, Request, Result } from '../domain/contracts'
import { guides } from '../domain/guides'
import { releasedGuide } from '../domain/release'

type Screen =
  | { kind: 'home' | 'saved'; draft: string }
  | { kind: 'conversation'; draft: string; question: string; result: Exclude<Result, { kind: 'unavailable' }>; tanglish: boolean }

const home: Screen = { kind: 'home', draft: '' }

export function useConversation(replyLanguage: ReplyLanguage) {
  const [history, setHistory] = useState<readonly Screen[]>([home])
  const [pending, setPending] = useState(false)
  const [failedRequest, setFailedRequest] = useState<Request>()
  const inFlight = useRef<symbol | undefined>(undefined)
  const screen = history.at(-1) ?? home

  function cancel() {
    inFlight.current = undefined
    setPending(false)
    setFailedRequest(undefined)
  }

  function push(next: Screen) {
    setHistory((current) => [...current, next])
  }

  function clear() {
    cancel()
    setHistory([home])
  }

  function back() {
    cancel()
    setHistory((current) => current.length > 1 ? current.slice(0, -1) : current)
  }

  function openSaved() {
    if (screen.kind === 'saved') return
    cancel()
    push({ kind: 'saved', draft: '' })
  }

  function setDraft(draft: string) {
    setFailedRequest(undefined)
    updateScreen((current) => ({ ...current, draft }))
  }

  function updateScreen(update: (current: Screen) => Screen) {
    setHistory((current) => [...current.slice(0, -1), update(current.at(-1) ?? home)])
  }

  function setTanglish(tanglish: boolean) {
    updateScreen((current) => current.kind === 'conversation' ? { ...current, tanglish } : current)
  }

  async function run(request: Request) {
    if (inFlight.current) return
    const lookup = Symbol()
    inFlight.current = lookup
    setPending(true)

    let result: Result
    try {
      result = await ask(request)
    } catch {
      result = { kind: 'unavailable' }
    }
    if (inFlight.current !== lookup) return
    inFlight.current = undefined
    setPending(false)
    if (result.kind === 'unavailable') {
      setFailedRequest(request)
      return
    }
    setFailedRequest(undefined)
    push({
      kind: 'conversation',
      question: request.text,
      draft: '',
      result,
      tanglish: result.kind === 'answer' && result.mode === 'local' && result.replyStyle === 'tanglish',
    })
  }

  function submit(text: string, selectedAction?: ActionId) {
    const question = text.trim()
    if (!question && !selectedAction) return
    const previous = screen.kind === 'conversation' && screen.result.kind === 'answer' ? screen.result : undefined
    const prior = previous?.guideId ? (import.meta.env.DEV ? guides[previous.guideId] : releasedGuide(previous.guideId)) : undefined
    void run({
      text: question,
      replyLanguage,
      selectedAction,
      previousVerseId: previous?.verseId,
      previousGoal: previous?.mode === 'verse' ? previous.goal : prior?.goal,
      seen: previous?.seen,
    })
  }

  function retry() {
    if (failedRequest) void run({ ...failedRequest, replyLanguage })
  }

  return {
    screen, pending, failed: !!failedRequest, pageId: history.length, canGoBack: history.length > 1,
    setDraft, setTanglish, clear, back, openSaved, submit, retry,
  }
}
