import { useEffect, useState } from 'react'
import { ArrowRight, Bookmark, X } from 'lucide-react'
import type { VerseId } from '../domain/contracts'
import { loadBook, verseById } from '../domain/verses'

export function Saved({ ids, pending, onRead, onRemove, onHome }: {
  ids: readonly VerseId[]
  pending: boolean
  onRead: (id: VerseId) => void
  onRemove: (id: VerseId) => void
  onHome: () => void
}) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    // A saved number can still be opened or removed if the preview fails to load.
    if (ids.length) void loadBook().then(() => setReady(true), () => setReady(false))
  }, [ids.length])

  return (
    <>
      {ids.length === 0 ? (
        <div className="saved-empty">
          <Bookmark aria-hidden="true" size={24} />
          <p>Save a couplet to come back to it here.</p>
          <button type="button" className="button-primary" onClick={onHome}>Find a Kural <ArrowRight size={17} /></button>
        </div>
      ) : (
        <ul className="saved-list">
          {ids.map((id) => (
            <li key={id} className="saved-row">
              <button type="button" className="saved-read" data-return-focus={`saved-${id}`} onClick={() => onRead(id)} disabled={pending}>
                <span className="overline">Kural {id}</span>
                {ready && <span lang="ta">{verseById(id).line1}</span>}
              </button>
              <button type="button" className="text-button remove-button" aria-label={`Remove Kural ${id}`} onClick={(event) => {
                const row = event.currentTarget.closest('li')
                const next = row?.nextElementSibling ?? row?.previousElementSibling
                const focusTarget = next?.querySelector<HTMLButtonElement>('.saved-read') ?? document.querySelector<HTMLElement>('[data-page-title]')
                onRemove(id)
                focusTarget?.focus()
              }}>
                <X size={16} aria-hidden="true" /> Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
