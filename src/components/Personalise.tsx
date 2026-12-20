import { useEffect, useRef, useState } from 'react'
import { ask } from '../domain/ask'
import type { Guide, ReplyLanguage, Result } from '../domain/contracts'
import { approved, release } from '../domain/release'
import type { Generated } from '../domain/generated'

interface Props {
  answer: Extract<Result, { mode: 'local' }>
  guide: Guide
  text: string
  language: ReplyLanguage
}

export function Personalise({ answer, guide, text, language }: Props) {
  const active = useRef<AbortController | null>(null)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [generated, setGenerated] = useState<Generated>()
  useEffect(() => () => active.current?.abort(), [])
  if (!text || guide.reviewStatus !== 'reviewed' || guide.id !== answer.guideId ||
      approved(release, guide.id, guide.goal)?.verseId !== answer.verseId) return null

  const context = approved(release, guide.id, guide.goal)?.context
  async function send(explain?: true) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setPending(true)
    setMessage('')
    setGenerated(undefined)
    try {
      const result = await ask({
        text, replyLanguage: language,
        online: { consent: true, explain, signal: controller.signal, answer, goal: guide.goal },
      })
      if (!controller.signal.aborted) {
        if (result.kind === 'answer' && result.mode === 'local' && result.generated) {
          setGenerated(result.generated)
          return
        }
        setMessage(result.kind === 'answer' && result.mode === 'local' && result.personalisation
          ? 'Suggested next step — ' + result.personalisation : 'Online help is unavailable. Your local guide is still here.')
      }
    } finally {
      active.current = null
      setPending(false)
    }
  }

  return (
    <section className="answer-notes">
      <p id="online-notice">Send this question, guide ID, goal and language to ThiruVoice once for a suggested next step. No chat history is sent.</p>
      <button type="button" className="text-button" aria-describedby="online-notice" disabled={pending} onClick={() => send()}>
        Personalise online
      </button>
      {context && (
        <div>
          <p id="ai-notice">This separate option sends the same details to ThiruVoice and shares your question and reviewed context with Cloudflare Workers AI once. AI guidance can be wrong and has not been reviewed.</p>
          <button type="button" className="text-button" aria-describedby="ai-notice" disabled={pending} onClick={() => send(true)}>
            Ask AI for an explanation
          </button>
        </div>
      )}
      {generated && (
        <section aria-live="polite">
          <h2 className="overline">AI-generated explanation</h2><p lang={language}>{generated.explanation}</p>
          <h2 className="overline">AI-generated advice</h2><p lang={language}>{generated.advice}</p>
          <h2 className="overline">AI-generated follow-up</h2><p lang={language}>{generated.followUp}</p>
        </section>
      )}
      <p role="status">{pending ? 'Checking online…' : message}</p>
    </section>
  )
}
