import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Bookmark, ChevronDown, Globe, LockKeyhole } from 'lucide-react'
import { SevenStrokes } from './components/Brand'
import { Composer } from './components/Composer'
import { Personalise } from './components/Personalise'
import { localPrototype } from './domain/ask'
import { Home } from './components/Home'
import { Answer, ChoiceList, ReadingFrame } from './components/Reading'
import { Saved } from './components/Saved'
import type { ActionId, FollowUp, ReplyLanguage } from './domain/contracts'
import { guides } from './domain/guides'
import { published, releasedGuide } from './domain/release'
import { verseById } from './domain/verses'
import { useConversation } from './state/useConversation'
import { useSaved } from './state/useSaved'

type ReadingPosition = { scroll: number; focus?: string }

export function App() {
  const [language, setLanguage] = useState<ReplyLanguage>('en')
  const conversation = useConversation(language)
  const { screen, pending, failed, pageId, canGoBack, setDraft, clear, back, openSaved, submit, retry } = conversation
  const { ids, storageAvailable, toggle } = useSaved()
  const main = useRef<HTMLElement>(null)
  const previousPage = useRef(pageId)
  const positions = useRef(new Map<number, ReadingPosition>())
  const retryButton = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if (previousPage.current === pageId) return
    const position = pageId < previousPage.current ? positions.current.get(pageId) : undefined
    previousPage.current = pageId
    const focus = position?.focus && Array.from(document.querySelectorAll<HTMLElement>('[data-return-focus]'))
      .find((element) => element.dataset.returnFocus === position.focus)
    const heading = main.current?.querySelector<HTMLElement>('[data-page-title]')
    const destination = focus || heading
    destination?.focus({ preventScroll: true })
    window.scrollTo(0, position?.scroll ?? 0)
  }, [pageId])

  useEffect(() => {
    if (failed && !pending) retryButton.current?.focus()
  }, [failed, pending])

  function rememberPosition() {
    const origin = document.activeElement?.closest<HTMLElement>('[data-return-focus]')
    positions.current.set(pageId, { scroll: window.scrollY, focus: origin?.dataset.returnFocus })
  }

  function startLookup(text: string, action?: ActionId) {
    if (pending || (!text.trim() && !action)) return
    rememberPosition()
    submit(text, action)
  }

  function clearSession() {
    positions.current.clear()
    clear()
  }

  function choose(choice: FollowUp) {
    const text = screen.kind === 'conversation' && screen.result.kind === 'clarify' ? screen.question : choice.label
    startLookup(text, choice.id)
  }

  const answer = screen.kind === 'conversation' && screen.result.kind === 'answer' ? screen.result : undefined
  const guide = answer?.guideId ? (import.meta.env.DEV ? guides[answer.guideId] : releasedGuide(answer.guideId)) : undefined
  const title = screen.kind === 'saved' ? 'Saved Kurals' : answer ? guide?.title ?? `Kural ${answer.verseId}`
    : screen.kind === 'conversation' && screen.result.kind === 'clarify' ? 'What would help right now?'
      : 'I couldn’t match that yet.'
  const feedback = failed && (
    <div className="lookup-error">
      <p>That lookup didn’t finish.</p>
      <button type="button" className="text-button" ref={retryButton} aria-disabled={pending} onClick={retry}>
        {pending ? 'Looking up…' : 'Try again'}
      </button>
    </div>
  )

  return (
    <div className={screen.kind === 'home' ? 'site home' : 'site'}>
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault()
        main.current?.focus()
      }}>Skip to content</a>
      <header className="site-header shell">
        <button className="brand" type="button" onClick={clearSession} aria-label="ThiruVoice home">
          <span className="brand-mark"><SevenStrokes /></span>
          <span className="brand-text"><strong>ThiruVoice</strong></span>
        </button>
        <nav className="site-nav" aria-label="Reading preferences">
          <label className="language-control">
            <Globe size={20} aria-hidden="true" />
            <span className="sr-only">Explanation language</span>
            <select lang={language} value={language} onChange={(event) => setLanguage(event.target.value === 'ta' ? 'ta' : 'en')}>
              <option value="en">English</option>
              <option value="ta" lang="ta">தமிழ்</option>
            </select>
            <ChevronDown className="language-chevron" size={17} aria-hidden="true" />
          </label>
          <button type="button" className="text-button saved-nav" data-return-focus="saved-nav" aria-current={screen.kind === 'saved' ? 'page' : undefined} onClick={() => {
            if (screen.kind === 'saved') return
            rememberPosition()
            openSaved()
          }}>
            <Bookmark size={20} aria-hidden="true" /> Saved{ids.length > 0 && <span className="save-count">{ids.length}</span>}
          </button>
        </nav>
      </header>
      {localPrototype && (
        <p className="shell py-2 text-center text-sm">
          <strong>Local prototype</strong> · Draft guidance matched on this device · No live AI
        </p>
      )}
      <div role="status" aria-label="Lookup status" className="sr-only">
        {pending ? 'Looking up a Kural…' : failed ? 'That lookup didn’t finish.' : ''}
      </div>
      <main id="main-content" tabIndex={-1} ref={main} className="shell" key={pageId} aria-busy={pending}>
        {screen.kind === 'home' ? (
          <Home draft={screen.draft} pending={pending} onChange={setDraft} onSubmit={startLookup} onRead={() => startLookup('', 'read-305')} feedback={feedback} />
        ) : (
          <ReadingFrame title={title} onBack={canGoBack ? back : clearSession} onClear={clearSession} question={screen.kind === 'conversation' ? screen.question : undefined}>
            {screen.kind === 'saved' && (
              <>
                <Saved ids={ids} pending={pending} onRead={(id) => startLookup('', `read-${id}`)} onRemove={toggle} onHome={clearSession} />
                {pending && <p className="storage-note" aria-hidden="true">Looking up a Kural…</p>}
              </>
            )}
            {screen.kind === 'conversation' && (
              <>
                {answer ? (
                  <>
                    <Answer
                      guide={guide} verse={verseById(answer.verseId)}
                      language={language} saved={ids.includes(answer.verseId)}
                      onSave={() => toggle(answer.verseId)}
                      onChoose={choose} pending={pending}
                    />
                    {!localPrototype && guide && answer.mode === 'local' && (
                      <Personalise key={language} guide={guide} answer={answer} text={screen.question} language={language} />
                    )}
                  </>
                ) : (
                  <>
                    <p className="reading-intro">
                      {screen.result.kind === 'clarify'
                        ? 'Choose the part you want to deal with first.'
                        : localPrototype
                          ? 'I don’t have a reliable local match for that yet. Try describing what happened in more detail or enter a Kural number from 1 to 1,330.'
                        : import.meta.env.DEV || published.length > 0
                          ? 'Try one of these, describe the situation another way or enter a Kural number from 1 to 1,330.'
                          : 'Situation guidance is awaiting review. Enter a Kural number from 1 to 1,330 to read the original Tamil.'}
                    </p>
                    {'choices' in screen.result && (!localPrototype || screen.result.kind === 'clarify') &&
                      <ChoiceList choices={screen.result.choices} onChoose={choose} pending={pending} />}
                  </>
                )}
                <Composer draft={screen.draft} onChange={setDraft} onSubmit={startLookup} followUp pending={pending} />
              </>
            )}
            {feedback}
            {!storageAvailable && <p className="storage-note" role="status">Saved verses are available for this visit only.</p>}
          </ReadingFrame>
        )}
      </main>
      <footer className="site-footer shell">
        <span className="footer-edition">ThiruVoice <span aria-hidden="true">/</span> 1,330 Kurals · {import.meta.env.DEV ? 'Draft guidance' : 'Tamil text'}</span>
        <span className="footer-privacy"><LockKeyhole size={14} aria-hidden="true" /> Questions stay in this tab unless you opt in.</span>
      </footer>
    </div>
  )
}
