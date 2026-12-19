import { useId, useRef, type Ref } from 'react'
import { ArrowRight, LockKeyhole } from 'lucide-react'

interface ComposerProps {
  draft: string
  onChange: (draft: string) => void
  onSubmit: (text: string) => void
  pending: boolean
  followUp?: boolean
  inputRef?: Ref<HTMLTextAreaElement>
}

export function Composer({ draft, onChange, onSubmit, pending, followUp, inputRef }: ComposerProps) {
  const inputId = useId()
  const composing = useRef(false)
  return (
    <form className="composer" onSubmit={(event) => {
      event.preventDefault()
      if (!composing.current && !pending) onSubmit(draft)
    }}>
      <label className={followUp ? undefined : 'sr-only'} htmlFor={inputId}>
        {followUp ? 'Ask another question' : 'Tell us what happened'}
      </label>
      <textarea
        ref={inputRef}
        id={inputId}
        data-return-focus="question"
        placeholder={followUp ? 'What’s on your mind now?' : 'Tell it in your own words…'}
        rows={followUp ? 2 : 3}
        maxLength={500}
        required
        autoComplete="off"
        spellCheck={false}
        value={draft}
        onChange={(event) => onChange(event.target.value)}
        onCompositionStart={() => { composing.current = true }}
        onCompositionEnd={() => { composing.current = false }}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || !event.ctrlKey && !event.metaKey) return
          if (composing.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
          event.preventDefault()
          event.currentTarget.form?.requestSubmit()
        }}
      />
      <div className="composer-controls">
        <span className="input-languages">
          <LockKeyhole size={followUp ? 14 : 18} aria-hidden="true" />
          {followUp ? <>English · <span lang="ta">தமிழ்</span> · Tanglish</> : 'Private'}
        </span>
        <button type="submit" className="button-primary" data-return-focus="submit" disabled={pending || !draft.trim()}>
          {pending ? 'Looking up…' : followUp ? 'Ask more' : 'Find a Kural'}
          <ArrowRight size={followUp ? 17 : 23} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
