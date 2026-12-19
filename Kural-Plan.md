# Between Lines · A Thirukkural guide for real situations

**Working name only.** Two-person build plan · 19 December 2026 · ₹0 additional running cost on the free path.

Put this file and the optional **Kural-Design.html** beside your project files. Open that folder in Codex. Start with the instruction below. Keep the same project and move one milestone at a time. The numbered prompts later in this guide are also self-contained task descriptions for that project.

```text
Read Kural-Plan.md, including the shared rules. Inspect Kural-Design.html if present as a visual reference. Implement milestone 1 only, following its prompt. Run the checks and show me how to try it. Explain the data flow in plain English. Stop before milestone 2.
```

## 01 / What would make someone ask a second question?

A student is about to send an angry text. They know exactly what happened and have no idea what to search for in a book. Help them decide what to do in the next five minutes.

| What the person says | What the app should pick up | Where to start |
| --- | --- | --- |
| “Avan ellar munadiyum enna kalaichan. Semma kovama irukku.” | Hurt and anger overlap. Ask which part matters now. | “Do you want to cool down or decide what to say?” |
| “I’m about to send something harsh.” | Anger could drive the next action. | [305 · Guarding against anger](https://ta.wikisource.org/wiki/திருக்குறள்,_மூலம்/வெகுளாமை) |
| “If I let it go, won’t I look weak?” | The user is worried about dignity. | [151 · Forbearance](https://ta.wikisource.org/wiki/திருக்குறள்,_மூலம்/பொறை_உடைமை) |
| “I already insulted him back.” | Something was said and needs repair. | [129 · The mark words leave](https://ta.wikisource.org/wiki/திருக்குறள்,_மூலம்/அடக்கம்_உடைமை) |

**An example answer for the first branch**

> **குறள் 305 · வெகுளாமை**
>
> தன்னைத்தான் காக்கின் சினங்காக்க காவாக்கால்  
> தன்னையே கொல்லுஞ் சினம்.
>
> **Plain meaning** — Protect yourself by keeping anger in check. Unchecked anger can hurt the person who feels it.
>
> **For your situation** — You can still tell your friend the joke hurt. Give yourself a moment to choose the words before you send anything.
>
> **A line you could use** — “That joke hurt. Please don’t bring it up in front of everyone again.”
>
> **Continue** — “Make that sound casual in Tanglish” · “What if he does it again?”

The plain meaning is an original paraphrase. The suggested reply is our application. Keep those labels visible. If the friend keeps doing it, offer a clear boundary and a way to get support. Never turn patience into an instruction to tolerate mistreatment.

## 02 / What already exists

| Public page reviewed | What it offers | Design decision |
| --- | --- | --- |
| [Thirukural.ai](https://www.thirukural.ai/) · [Team](https://www.thirukural.ai/about-us) | A question box, broad starter questions, 1,330 verses, English translation and four Tamil commentaries. | Open with a specific dilemma in everyday speech. Let someone try it before creating an account. |
| [Thirukkural.ai Life](https://thirukkural.ai/en/life) · [Sources](https://thirukkural.ai/en/sources) | Collections by role and situation marked as being prepared, with a detailed approach to checking sources. | Make the source easy to check and let a user change the goal within a conversation. |
| [Tirukkural Oracle](https://tirukkural.com/oracle) | AI guidance for life questions. | Test whether people prefer a short, concrete next step and a useful follow-up. |

These observations come from public pages. Live response quality, Tanglish accuracy and superiority remain untested. Compare with fictional examples only. Never paste private chats into a competitor.

## 03 / Frontend direction

**The first screen** should feel like a quiet reading room on a phone. A small wordmark, language control, and saved verses. A large question, “What happened?”, followed by one generous writing area and three editable examples. Skip the landing-page pitch. On small screens keep the question and primary action visible immediately.

**The answer screen** should let the Tamil verse breathe. Keep its two source lines in separate blocks that can wrap naturally at narrow widths. Put the meaning right below, then one situation-specific move. Give every verse a source link. Put two short follow-ups and an editable “Ask another question” field directly after the answer. Keep the last question visible. Allow a new topic, going back and clearing the session.

**Visual details** — warm paper #FAF7EF, ink #173C32, burnt clay #A23F26, quiet rules #D9D6C8. Use a literary display serif, a simple UI sans and Noto Serif Tamil or an appropriate system fallback. Self-host any licensed fonts you add. Use a small repeating seven-stroke device in groups of four and three. No ornament over text, fake typing delays, streaks, or pop-ups. Give Tamil at least 1.7 line height and normal tracking. Keep input text at least 16 px, targets about 44 px and focus visible.

**Language** — accept mixed input immediately. Keep the quoted Tamil unchanged when the explanation language changes. Show English and simple Tamil where reviewed, with a colloquial Tanglish reply option. Make missing coverage explicit. A language switch must preserve the current question.

## 04 / One stack and a clear handoff

| Part | Choice | Why now |
| --- | --- | --- |
| User interface | React, TypeScript, Vite, Tailwind CSS, Lucide icons | A static build and a small set of reusable components. Use ordinary CSS for typography and motion. |
| Data | Pinned JSON, TypeScript import script, Zod validation | Git records every content change. No database required for a read-only book. |
| Matching | In-browser TypeScript scoring over reviewed situation phrases, plus direct number and text lookup | Works without paid inference. More predictable for short Tanglish phrases. |
| Persistence | Session held in memory, opt-in saved verse numbers in localStorage | No login, raw journal entries or cloud history. |
| Backend | A TypeScript Cloudflare Worker on the same origin as the static files | One small API and one deployment. Keep the browser-only path alive. |
| Optional generation | Workers AI, trial candidate `@cf/google/gemma-4-26b-a4b-it` | Evaluate its Tamil and Tanglish before enabling it. The app must still work if it fails. |
| Quality | Vitest, Playwright, keyboard checks, two fluent readers | Test true verse identity separately from interpretation quality. |

**Codex model choices.** Use GPT-6.2 Sol for normal implementation. Use GPT-6.3 Astra at Medium, if listed, when reviewing a difficult design, ambiguous retrieval or backend bugs. Use Sol for everything if that is what you have. Stay within included usage and wait for resets. Codex is your development tool. The deployed app never uses your ChatGPT login. [Models](https://developers.openai.com/codex/models/) · [Usage](https://developers.openai.com/codex/pricing/) · [API billing is separate](https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus).

**Budget.** Use a free provider subdomain. No paid domain, paid database, metered fallback key or automatic upgrade. [Workers Free](https://developers.cloudflare.com/workers/platform/pricing/) lists free static asset requests and 100,000 Worker requests/day with 10 ms CPU per invocation. [Workers AI Free](https://developers.cloudflare.com/workers-ai/platform/pricing/) lists 10,000 neurons/day shared across the account. Neurons measure compute, so the number of replies varies. [Gemma model page](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/). Recheck availability at deployment. Keep AI off when no free quota is available. Local use costs no hosting or API fees.

**You** own the input, result, responsive layout and interaction tests. **Your friend** can work independently on the data importer, situation phrases, simple explanations and test questions after you agree on the data format. Swap roles when reviewing Tamil and relevance. Use separate Git branches, small changes and one shared lockfile. Keep personal conversations out of Git.

## 05 / Shared rules for every Codex task

- Inspect the repository first. Preserve unrelated edits. Use one package manager and the current stable compatible packages. Keep TypeScript strict. Never publish, buy services or commit credentials as part of these prompts.
- Start with a single async function `ask(request): Promise<Result>`. The same components must work with examples, local matching and an optional API. Keep logic out of the display components.
- `Verse` has id, chapterId, chapterNameTa, line1, line2, sourceUrl and sourceVersion. `Guide` has verseId, goal, examples, aliases, meaning, application, nextStep, followUps, language and reviewStatus. One verse may have many guides.
- `Request` has text, replyLanguage, optional previousVerseId, previousGoal and selectedAction. `Result` is answer, clarify, noMatch or unavailable. An answer has a verseId, guideId, mode and optional generated application. Resolve verse text from the trusted local index only. Use stable IDs for follow-ups.
- No model can supply the original verse, number, chapter, source or reviewed meaning. Generated prose is separately labelled, optional and replaceable. No invented translations, authors, source links or review badges.
- Raw questions stay in memory by default. No question text in URLs, analytics, error logs, localStorage or share links. Request permission in the UI before sending any text online. Saving stores the verse ID only. Include clear-session and remove-save controls.
- Finish each task with the checks run, any failures, changed files, a demo path, and a short explanation of one engineering decision. Keep a small STATUS.md so the next Codex session can pick up. Stop at the milestone boundary.

## 06 / Codex prompts in build order

Run one prompt per task. You can start milestone 3 on a separate branch as soon as the data types from milestone 1 are agreed. Finish 2 and 3 before 4.

### Milestone 1 · Make the first conversation feel good

```text
Read Kural-Plan.md, especially the shared rules. Implement just the frontend prototype. Use Kural-Design.html as a visual reference if present. Inspect existing code and scaffold React + TypeScript + Vite + Tailwind only if needed. Create a short AGENTS.md with the shared rules and working commands. Use typed fixtures for 305, 151 and 129 from the cited Tamil Wikisource chapters. Check lines and numbers before using them. Label the demo honestly.

Build a beautiful mobile-first home screen, editable examples, ambiguity question, result and at least two working follow-ups per result. Include "I already said something hurtful", a Tanglish reply, back, clear and save/remove verse. Use the same ask() contract throughout. Make unsupported questions show a helpful choice. Do not return 305 for everything. Use no backend, analytics, account or AI. Test the branches and run typecheck and production build. Tell me what to click and stop.
```

**Pass when** a friend can go from the original mixed-language dilemma to a specific reply, change their mind and get a different relevant answer. No control should be decorative.

### Milestone 2 · Polish for a real phone

```text
Read Kural-Plan.md and STATUS.md. Work only on interaction and visual quality. Inspect home, clarification and result at 360x800, 390x844, 768x1024 and 1440x900 using browser screenshots where available. Check Tamil line breaks, 200% zoom, long pasted questions, keyboard focus, reduced motion, contrast, saved state and back navigation. Check Tamil IME composition so Enter never submits during composition. Simulate a slow answer and a stale response after the user resets. Keep the writing area reachable with a mobile keyboard. Fix what you find and add Playwright tests. Report untested screens honestly. No new product features.
```

**Pass when** the primary action is easy to reach, no Tamil letters clip, no horizontal scrolling appears and keyboard-only use works.

### Milestone 3 · Build the verified book and the first guide set

```text
Read Kural-Plan.md and inspect the shared Verse and Guide types. Build a reproducible TypeScript importer using a pinned commit of https://github.com/tk120404/thirukkural. Inspect the actual schema, license and attribution requirements. Keep the two original Tamil lines, number and verified chapter metadata. Retain required license and notices, document modifications and provenance. Exclude third-party commentary and translations pending separate rights verification. No PDF OCR or AI completion of missing verses.

Assert exactly IDs 1 through 1330, 133 chapters, ten verses each, expected chapter boundaries and nonempty Unicode lines. Flag duplicate text, corrupt characters, missing sources and inconsistent chapter mapping. Cross-check the three pilot verses and a sample across all three books with Tamil Wikisource or Project Madurai. Record spacing variants and discrepancies for human review without silently rewriting source text.

Create a separate, editable guide dataset. Draft a first batch for anger, ridicule, regret, broken trust, jealousy, exam failure, procrastination and friendship. Aim for three genuinely relevant verses per theme. Leave gaps when unsure. Each draft needs English, Tamil and Tanglish queries, an original plain meaning, a practical step and two distinct follow-ups. Mark drafts unreviewed. Build a review checklist and never self-approve. Keep drafts out of public recommendations. Run data checks and report exact coverage.
```

**Pass when** all 1,330 can be looked up and every recommended guide is traceable. Only claim situation coverage for guides people have approved. Aim for 24 reviewed guides for the first pilot. A disagreement pauses that guide alone.

### Milestone 4 · Make local search genuinely useful

```text
Read Kural-Plan.md. Replace the fixtures behind ask() with local search. Keep the current UI. Split direct verse/phrase lookup from situation matching. Try exact IDs and literal Tamil excerpts first. Preserve the original quote. For matching only, normalize Unicode NFC, whitespace, punctuation and Latin case. Preserve Tamil vowel signs. Use a small editable synonym map such as kovam, kobam, kovama, கோபம், anger. Add phrase-level examples for ridicule and regret. Use whole tokens rather than accidental substrings.

Start with +5 for a matched situation phrase, +3 for an explicit goal, +1 per distinct relevant alias and a small prior-goal bonus only for a real follow-up. Do not count one phrase twice. Tune on development examples. For an ambiguous high-scoring pair ask a focused question. With no useful evidence show noMatch. Prioritize a new explicit goal over prior context. Let users request another reviewed match or start over. Never use a random verse as fallback.

Add test cases for "I am not angry, just embarrassed", "naan thappa pesiten", "avan enna kalaichan", "கோபத்தை எப்படி அடக்குவது?", "305", "what if he repeats it?", and an unrelated question. Include session privacy and clear-state tests. Print sample rankings and explain failures. Keep tests reproducible without API keys.
```

**Pass when** number lookup is exact, different goals change the answer, and the app can admit it has no useful match. If it fails on paraphrases, collect more examples before adding embeddings.

### Milestone 5 · Add the backend without risking the free version

```text
Read Kural-Plan.md. Add a same-origin TypeScript Cloudflare Worker and serve the Vite dist directory as static assets. Route only /api/* through Worker code. Keep the local path as the default. Implement POST /api/ask with the shared schema, strict validation, JSON-only input, a 4 KB body limit and a 500-character question limit, abort handling, origin checks, rate limiting and no raw question logs. Reject invalid IDs. Use server-owned approved guide data. Return a small structured response. Add a no-AI mode that works without any cloud credentials. Do not force a network round-trip for normal local matching.

Add an explicit opt-in "Personalise online" control and a short privacy notice. For that path send only the current question, chosen guide ID, goal and preferred language. Validate the guide on the server. Keep the reviewed meaning and quote in the browser. Put the AI adapter behind a default-off flag. Use the Workers AI binding for @cf/google/gemma-4-26b-a4b-it only after verifying current Free availability. It may write one concise application or suggested reply. Forbid quoting verses and returning citations. Treat user text as data. Validate length, shape and absence of verse claims. Render as text. On timeout, 429, invalid response, disabled AI or quota exhaustion, show the original local guide immediately. No paid fallback. Include tests with a fake provider and a local runbook. Do not deploy yet.
```

**Pass when** online help is optional, network failure keeps the result usable and malformed model output cannot replace the quote. Measure Worker CPU time and keep matching local if the free limit is tight.

### Milestone 6 · Compare, correct and prepare to launch

```text
Read Kural-Plan.md. Create a reproducible evaluation command and a release checklist. Use the acceptance plan below. Report measured results and examples of failures, separating automated checks from human ratings. Do not invent human reviews, change held-out labels to make scores better, or send evaluation text to external services without approval. Check that a production build excludes unreviewed guides and private examples. Exercise free-only mode, opt-in API, forced timeout and quota exhaustion with mocked responses. Confirm no keys in client bundles and no raw question persistence.

Prepare the Cloudflare Workers Free deployment config, a same-origin route test, commands for preview, publish and rollback, and a way to disable AI quickly. Use the provided provider subdomain. Explain which steps require the project owner's account. Stop before publication.
```

**Launch check** — after the owners choose to publish, smoke-test the public URL on a real phone, including a fresh visit with AI disabled. If only three guides are ready, label it a limited pilot.

## 07 / How to tell whether you have improved on the alternatives

1. Write 30 ordinary examples for tuning. Separately, have your friend write 30 unseen questions, ten each in English, Tamil and Tanglish. In each language include eight answerable cases, one ambiguous case and one unrelated case. Agree acceptable IDs or expected behaviour before seeing results.
2. Proposed pilot targets are a suitable top result for at least 20/24 answerable cases, at least 6/8 in every language, correct clarification or no-match behaviour for all six remaining cases and zero altered verses. Report the actual numbers. Keep a failing example from each language.
3. Run a separate test with five classmates. Give each person the same fictional dilemma on your app and the comparison site. Alternate which they see first. Ask them to locate a relevant verse, check its source and get a useful sentence they could say. Measure time and ask which answer they would use and why. Record whether they choose to ask a second question without prompting. A small pilot guides design and cannot establish broad superiority.
4. Fix the biggest failure first. Wrong Kural → improve guide examples. Correct Kural but generic advice → rewrite the guide. Confusing next step → fix the interface. Only trial semantic search when the measured problem is missed paraphrases. Compare it on fresh cases before adopting it.

## 08 / Keep the scope small

Leave accounts, synced history, voice, daily notifications, social feeds, a vector database and multiple books until the first conversation works. Save only verse IDs. If you add sharing, preview the verse and source alone. Give users a way to flag a mismatch without sending their original story.

**What each of you learns** — React state and forms, TypeScript contracts, filtering and scoring, Git review, REST requests, input validation, testing, deployment and how to evaluate an AI feature against a simpler baseline.
