import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, RotateCcw } from 'lucide-react'
import type { FollowUp, Guide, ReplyLanguage, Verse } from '../domain/contracts'
import { SevenStrokes } from './Brand'

export function ReadingFrame({ onBack, onClear, title, question, children }: {
  onBack: () => void
  onClear: () => void
  title: string
  question?: string
  children: ReactNode
}) {
  return (
    <section className="reading enter">
      <div className="reading-nav flex flex-wrap items-center justify-between gap-x-4">
        <button type="button" className="text-button" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> Back</button>
        <button type="button" className="text-button clear-button" onClick={onClear}><RotateCcw size={15} aria-hidden="true" /> Clear session</button>
      </div>
      {question && (
        <div className="question-context">
          <p className="overline">Your question</p>
          <p dir="auto">{question}</p>
        </div>
      )}
      <h1 className="reading-title" tabIndex={-1} data-page-title>{title}</h1>
      {children}
    </section>
  )
}

export function ChoiceList({ choices, onChoose, pending }: {
  choices: readonly FollowUp[]
  onChoose: (choice: FollowUp) => void
  pending: boolean
}) {
  return (
    <ul className="choices">
      {choices.map((choice) => (
        <li key={choice.id}>
          <button className="choice" type="button" data-return-focus={`choice-${choice.id}`} onClick={() => onChoose(choice)} disabled={pending}>
            {choice.label}<ArrowRight size={17} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  )
}

interface AnswerProps {
  verse: Verse
  guide?: Guide
  language: ReplyLanguage
  saved: boolean
  onSave: () => void
  tanglish: boolean
  onTanglishChange: (tanglish: boolean) => void
  onChoose: (choice: FollowUp) => void
  pending: boolean
}

export function Answer({ verse, guide, language, saved, onSave, tanglish, onTanglishChange, onChoose, pending }: AnswerProps) {
  const display = guide?.language.includes(language) ? language : 'en'
  const replyLanguage = tanglish && guide?.nextStep.tanglish ? 'tanglish' : display
  const source = guide ? verse.referenceUrl : verse.sourceUrl
  return (
    <>
      <div className="verse-card">
        <div className="verse-top flex flex-wrap items-center justify-between gap-x-4">
          <p className="verse-label"><span className="overline">Kural {verse.id}</span><span aria-hidden="true"> · </span><span lang="ta">{verse.chapterNameTa}</span></p>
          <button type="button" className="text-button verse-save" aria-pressed={saved} onClick={onSave}>
            <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" /> {saved ? 'Saved' : 'Save verse'}
          </button>
        </div>
        <blockquote className="verse-quote" lang="ta">
          <span>{verse.line1}</span>
          <span>{verse.line2}</span>
        </blockquote>
        <div className="verse-bottom flex items-center justify-between gap-4">
          <a className="text-button" href={source} target="_blank" rel="noreferrer">
            {source === verse.referenceUrl ? 'Tamil Wikisource' : 'Source on GitHub'} <ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
          </a>
          <SevenStrokes />
        </div>
      </div>
      {guide ? (
        <>
          <div className="answer-notes">
            <section>
              <h2 className="overline">Plain meaning</h2>
              {display !== language && <p lang="ta">தமிழ் விளக்கம் இன்னும் மதிப்பாய்வு செய்யப்படவில்லை.</p>}
              <p lang={display}>{guide.meaning[display]}</p>
            </section>
            <section>
              <h2 className="overline">For your situation</h2>
              <p lang={display}>{guide.application[display]}</p>
            </section>
          </div>
          <section className="suggested-reply">
            <h2 className="overline">{guide.reviewStatus === 'reviewed' ? 'A practical step' : 'A line you could use'}</h2>
            <blockquote lang={replyLanguage === 'tanglish' ? 'ta-Latn' : display}>“{guide.nextStep[replyLanguage]}”</blockquote>
            {guide.nextStep.tanglish && <button type="button" className="text-button" aria-pressed={tanglish} onClick={() => onTanglishChange(!tanglish)}>
              {tanglish ? (display === 'ta' ? 'Show in Tamil' : 'Show in English') : 'Say it in Tanglish'}
            </button>}
          </section>
          {guide.followUps.length > 0 && <section className="follow-ups">
            <h2 className="overline">Keep going</h2>
            <ChoiceList choices={guide.followUps} onChoose={onChoose} pending={pending} />
          </section>}
        </>
      ) : (
        <div className="answer-notes">
          <p><span lang="ta">{verse.bookNameTa}</span> · Chapter {verse.chapterId}</p>
          <p lang={language}>{language === 'ta' ? 'இந்தக் குறளுக்கான விளக்கம் இன்னும் மதிப்பாய்வு செய்யப்படவில்லை.' : 'Reviewed guidance is unavailable for this Kural.'}</p>
        </div>
      )}
    </>
  )
}
