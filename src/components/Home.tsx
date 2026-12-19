import { useRef, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { examples } from '../domain/guides'
import { Composer } from './Composer'

interface HomeProps {
  draft: string
  pending: boolean
  onChange: (draft: string) => void
  onSubmit: (text: string) => void
  onRead: () => void
  feedback: ReactNode
}

export function Home({ draft, pending, onChange, onSubmit, onRead, feedback }: HomeProps) {
  const input = useRef<HTMLTextAreaElement>(null)
  const prompts = import.meta.env.DEV ? examples : [1, 381, 1081].map((id) => ({
    label: `Kural ${id}`, text: `Kural ${id}`,
  }))

  return (
    <section className="home-layout" aria-labelledby="home-title">
      <div className="landscape" aria-hidden="true">
        <div className="birds"><i /><i /><i /></div>
      </div>
      <div className="home-writing enter">
        <h1 id="home-title" tabIndex={-1} data-page-title>What <em>happened?</em></h1>
        <Composer draft={draft} onChange={onChange} onSubmit={onSubmit} pending={pending} inputRef={input} />
        {feedback}
        <div className="examples" role="group" aria-label={import.meta.env.DEV ? 'Try a situation' : 'Read a Kural'}>
          {prompts.map(({ text, label }) => (
            <button key={label} type="button" className="example" onClick={() => {
              onChange(text)
              input.current?.focus()
            }}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="featured-link" data-return-focus="featured" onClick={onRead} disabled={pending}>
        Kural 305 <ArrowUpRight size={18} aria-hidden="true" />
      </button>
    </section>
  )
}
