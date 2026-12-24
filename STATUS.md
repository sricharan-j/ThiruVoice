# ThiruVoice · Milestone 5D · 20 December 2026

### Cloudflare integration — 24 December 2026

The explanation deadline is now 8 seconds on the Worker and 9 in the browser. Suggestions retain 2 and 3 seconds. A simulated 3550 ms explanation passed the browser and Worker checks with an isolated synthetic approved guide. All 111 unit tests, type and data checks, build and production browser audit passed after removing the pilot goal ID and draft phrase from release assets. The empty review ledger and manifest remain unchanged.

The app and trial share Gemma request settings. The default config stays off. Wrangler parsed the inactive Gemma example. TypeScript, Vite build, 51 focused Worker tests and the browser test using a synthetic release and mock AI passed. Both Wrangler smoke cases reported success, with runner shutdown unconfirmed.

After user-started Wrangler setup, the offline server returned disabled without inference. The isolated trial now exposes GET /trial/ready to check binding presence without inference. With the binding confirmed, one authorized English Gemma case (0) passed validation. HTTP 200, 3550 ms total, 3454 ms binding, 362 input and 110 output tokens, estimated 6.291 neurons. This exceeded the previous app deadlines. One sample cannot establish typical latency or quality. Production has zero approved entries and remains disabled. No deployment.

### English-first matching — 24 December 2026

Prioritize English text interactions across the project. Defer multilingual expansion. Generic requests for calm need supporting context before matching anger. English examples and anger advice no longer depend on the original mixed-language demo or a joke. The prototype hides unrelated choices for unsupported questions. Try “I feel nervous about an upcoming exam. How can I stay calm?” from Home and after Feeling angry. Both returned no match in Chrome. All 24 ask tests passed. Matching uses local rules with limited coverage. No model inference or full evaluation.

### Local prototype — 24 December 2026

Run `npm.cmd run prototype` from this checkout and open http://localhost:5173/. The app labels draft guidance, hides online controls and returns the local answer for any online request. Chrome smoke check passed for “I snapped at a friend. How can I make it right?” (129), Clear session and lookup by number (1330). No API or external page requests observed. Live AI and production were not tested.

### Local backend update — 24 December 2026

Gemma now requires intent and a verbatim question excerpt in one generation pass. The Worker strips both fields before returning guidance. SEA-LION retains its three-field contract. Offline checks passed (104 tests, TypeScript and diff checks). Mock responses verify rejection of the previous untagged answer, but copied text cannot prove relevance. Live override behavior remains unverified. No inference or deployment in this change.

### Historical baseline from 20 December 2026

At that point, offline preparation was complete. Neither default config had AI bindings. Production was off.

- [Comparison and setup](worker/GENERATION.md) cover the official model IDs, synchronous schemas, free limits, paired ordering, scoring and stop conditions. First confirm Workers Free and remaining daily neurons privately in the Cloudflare dashboard. Account access remains unverified. Wait for separate authorization before sending any case.
- Run `npm run trial:plan` without arguments. The offline matrix covers English, Tamil, Tanglish, mixed script and two controls for each model. One verse and six fictional cases per model can only support a smoke test. Relevance, literary accuracy, naturalness, hallucinations, real latency and actual quota use are pending.
- `worker/trial.ts`, `worker/generation.ts`, `worker/generation.test.ts` and `scripts/trial-plan.ts` share completion parsing and add trial-only token estimates, timing and explicit abstention detection. A generic failure cannot earn a correct abstention score. Thinking is disabled for trial Gemma only.
- Offline plan, Chromium setup, 96 Vitest tests, build, type and data checks, production checks, synthetic release and two local Wrangler tests passed. Vite held native dependencies open during npm ci. Restored dependencies with npm install --no-save, then verified a clean offline npm ci separately under the ignored .cache directory.

- All 14 Chromium scenarios passed after refreshing Vite's dependency cache. The earlier online mock failure was a local 504 for stale optimized Zod. No application or test changes were needed. Automatic review blocked cleanup of the temporary clean-install directory under .cache.

## Reading experience · 20 December 2026

English mode shows a single labeled paraphrase above the original when a guide exists.
Tamil mode leads with the couplet and uses available Tamil guidance. English-only
guides retain the Tamil availability notice. Tanglish input still works. Output
controls offer English and Tamil. The release remains empty and production AI is off.

- UI changes cover `src/App.tsx`, `src/components/Reading.tsx`, `src/components/Composer.tsx`, `src/state/useConversation.ts` and `src/styles.css`.
- Updated `tests/conversation.spec.ts`, `tests/reading-experience.spec.ts` and `scripts/production.ts`. Passed 96 unit tests, 16 Chromium scenarios, strict types, data checks, build, production checks, synthetic release, offline trial plan and simulated timing.
- Windows Application Control blocked workerd.exe before the two local Worker smoke tests ran. Checked five viewport sizes and simulated 200% reflow. Physical phones and native keyboard behavior remain unverified.
- Run `npm.cmd run dev` and ask “avan enna kalaichan”. Save the result, type a follow-up, switch to தமிழ் and back, then try 599 for a verse without guidance.

## Earlier editorial work · Milestone 5C

**Local implementation and checks complete.** The current editorial release is empty. All 24 drafts remain unreviewed. No real author assignments, reviewer accounts or decisions were fabricated. No live AI requests, deployment, paid activation or GitHub push.

- Reproduced both validation errors before editing. `src/domain/generated.ts` now matches whole NFC words and consecutive phrases with Unicode letters, marks and numbers. “stranger” no longer supplies “anger”, and “diverse” passes while “verse” is blocked. Tamil vowel length and decomposed Unicode are covered. Reviewers should specify complete inflected anchors.
- [Review and release instructions](data/guides/REVIEW.md) cover `scripts/review*`, `scripts/editorial.ts`, the local ledger and the versioned manifest in `data/guides/`. Run `npm run review` and open http://127.0.0.1:8791/ to inspect all 24 drafts. Assign real authors and distinct reviewers in `editors.json` before recording votes. Local operator identity is trusted, with no remote authentication. Two independent non-author approvals of the same revision are required. A correction or rejection withholds that revision. No model output is promoted automatically.
- Run `npm run release:prepare` to create a local snapshot after review. The build checks it against the ledger. `src/domain/release.ts`, `ranking.ts` and `releasedSearch.ts` separate reviewed matching from development data. The app and Worker share the snapshot. Unreleased destinations are removed. English-only readings display a language notice. Existing artwork and styles are unchanged.
- [Deadline experiment and isolated trial](worker/GENERATION.md) include `npm run trial:timing` and `npm run trial:plan`. The two-second and eight-second Worker limits completed 3/7 and 6/7 artificial delays. Keep the two-second app deadline until real latency is known. The isolated runner permits one fixed case per explicit request. **Wait for authorization before any remote trial.**
- Passed clean npm install, Playwright Chromium setup, strict TypeScript, data and manifest verification, production build and draft exclusion, 94 Vitest tests, 14 browser scenarios and two Wrangler tests. `npm run test:release` passed a separate synthetic build with two review sessions, withheld links, language fallback, the Worker handler and mocked selection and generation. A read-only phone-width check showed 24 records with no overflow. Both local lab commands reproduced 62/90 keyword, 41/90 semantic and 70/90 hybrid decisions. No E5 assets entered production.
- The first production check caught three development action IDs in shared ranking code. They are now development-only. An older synthetic browser fixture omitted its language list and was corrected. Both checks passed on rerun.

## Earlier generation work · Milestone 5B

**Local implementation complete. Live quality evaluation pending.** [Architecture, model pricing, results and exact Cloudflare steps](worker/GENERATION.md). The original selection provider remains independent. Generation is off, with no AI binding, deployment, paid activation or push. No user questions were sent externally. All 24 drafts remain unreviewed and the release is empty. There is no public AI control until approved content is released.

- `worker/generation.ts`, `worker/index.ts` and the shared domain schemas resolve the released guide, goal and revision to a checked Tamil verse and reviewed bilingual context. The model can return only a separately labeled explanation, practical step and question. The browser retains the original, ID, source and meaning. A dedicated consent click is required for each generation. Rate limiting, no-store responses, cancellation and local fallback remain in place. No changes to artwork, styles, E5 or the canonical book.
- `worker/trial.ts` and `wrangler.trial.jsonc` isolate six fixed fictional cases from the app. No login is needed for simulated testing. Run `npm test`, `npm run build`, `npm run test:production`, `npm run test:e2e` and `npm run test:worker`. For a focused demo run `npm run test:e2e -- tests/online.spec.ts` to exercise consent and the three labels with synthetic data.
- Clean npm install, Chromium setup, strict TypeScript, book validation, build, production exclusion checks, 89 Vitest tests, 14 Chromium scenarios and two local Wrangler tests passed. The first trial smoke check rejected a zero-byte stream. The corrected check accepts empty requests and rejects input text.
- The 12 simulated model cases verify integration only. Before any live use, confirm Free account access, evaluate real outputs on the isolated fictional cases with fluent reviewers, and assess latency and quota. Heuristic checks cannot guarantee accurate or safe advice.

## Earlier backend work · Milestone 5A

**Backend foundation complete locally.** See the [architecture report, API examples, commands and 5B recommendations](worker/REPORT.md). Wrangler serves Vite's `dist/` with same-origin `GET /api/health` and `POST /api/ask`. No live AI, cloud account, paid service, database, push or deployment. E5 remains in the lab. The frontend keeps its existing layout and artwork.

- `wrangler.jsonc`, `worker/`, npm and TypeScript configuration add the Worker, a rate limit binding, a replaceable mock provider and a local runtime smoke test. `.env.example` contains a placeholder. Local credentials and runtime files are ignored.
- `src/domain/api.ts`, `release.ts`, `personalise.ts`, `ask.ts`, `contracts.ts`, `src/components/Personalise.tsx` and `App.tsx` prepare one-click consent for eligible guides. Only the current text, guide ID, goal and reply language can be sent. The provider selects a reviewed suggestion ID. The browser owns the original, source, meaning and suggested text. Any failure preserves the local reading.
- **Zero approved guides.** Personalisation is hidden for all current records. The Worker rejects drafts even in mock mode. Next, obtain two independent reviews per record and suggestion, integrate the approved production catalog and test release mismatches before considering any live provider. Cloudflare CPU and actual distributed limits are untested.
- Run `npm ci`, `npx playwright install chromium`, `npm run build` and `npm run dev:worker`. Open http://127.0.0.1:8787/api/health for the default off state and http://127.0.0.1:8787/ for local lookup. Type 305. Stop the server before `npm run test:worker`. Use `npm run dev` for the existing development pilot.

**5A checks passed.** Clean npm install, Chromium installation, 62 Vitest tests, 14 browser scenarios, one Wrangler smoke test, strict typechecking, offline data validation, build and production checks passed. Tests include oversize and malformed requests, provider failure and timeout, cancellation, 429, injected verse fields, consent and offline behavior. The first consent test mixed a synthetic guide into the pilot ranker. Isolating its fixture fixed the test without changing the real catalog.

## Earlier retrieval work · Milestones 4 and 4.5

**Milestone 4 is complete.** It was incomplete at revision `89c957a`. The fixed pilot matcher resolved only 4 of 72 existing draft examples and had no production excerpt search. The new local path resolves all 1,330 IDs and unique multiword Tamil excerpts. Development supports weighted situation search, focused clarification, goal changes, repeat and alternative requests, and no-match recovery.

**Milestone 4.5 evaluation is complete within the available local environment.** Read the [comparison, limitations and Milestone 5 recommendations](lab/REPORT.md) and [recorded results](lab/measurements.json). Keep embeddings isolated. On the same 90 synthetic questions, suitable answers were 47/72 for keyword, 26/72 for semantic and 55/72 for hybrid. Hybrid added eight correct answers and two errors on earlier abstentions, with no Tanglish gain. It required 150.85 MB of lab resources and about 345 MB of WebAssembly memory capacity. The final audit missed the proposed pilot targets.

Production serves original Tamil by direct lookup only. No model, unreviewed situation associations or draft interpretations ship. Independent questions and physical device testing remain pending.

## Local demo

Run `npm ci` and `npm run dev`. Open http://localhost:5173/. Enter **குறள் 1330**, save it, reload and open **Saved**. Ask **Kural #599** to inspect a reading sourced from Tamil Wikisource. Numbers 1–1330 work through the same async `ask()` contract.

Try **பரியது கூர்ங்கோட்டது** for 599. In development, choose **A hurtful joke** and **Find a Kural**. Choose **I need to cool down first** for 305, then type **enna solradhu?** for 151, **what if he repeats it?** for the repeated-ridicule branch and **naan thappa pesiten** for 129. Clear the session. Ask **purpose of life** for 80 and **வேறு குறள்** for 231. Save and reload to check that only opted-in IDs survive.

## Implementation and checks

- `src/domain/ask.ts` and `lookup.ts` separate direct lookup from the development-only `catalog.ts`, `search.ts`, `vocabulary.ts` and pilot guides. Matching normalizes copies and never rewrites the canonical book. The ten requested question families are proposed associations only. `contracts.ts` and `useConversation.ts` carry the last goal and seen IDs in memory. Two pilot messages in `App.tsx` now fit broader questions. Layout, artwork, controls and CSS are unchanged.
- `npm ci`, `npx playwright install chromium`, `npm test` (44 tests), `npm run test:e2e` (13 Chromium scenarios with `npm run dev`), `npm run build` (strict typecheck and offline data validation) and `npm run test:production` passed. The tests cover every ID and complete quote, all 72 indexed examples, app versus benchmark parity, context, privacy, clearing, retry and production exclusions. A TypeScript inference error in the cross-device check was fixed with a typed map.
- `lab/`, `package.json` and `tsconfig.json` add a separate benchmark. Run `npm run lab:keyword` without model files. Optional `npm run lab:setup` downloads pinned model assets and installs lab packages under ignored `.cache/kural-lab/`. Then `npm run lab:compare` runs locally. Two full runs returned identical rankings across desktop and CPU-throttled Pixel 5 emulation. No real phone, human quality scores or independent human test author were available.

## Verified book and review boundaries

The [data report](data/REPORT.md) contains sources, rights findings, a JSON example, the comparison method and reproduction steps.

- `scripts/`, `package.json`, the npm lockfile and `tsconfig.json` add the pinned TypeScript importer, Zod checks, integrity checks and tests. `npm run data:import` needs GitHub access. `npm run data:check` and ordinary builds use local files.
- [verses.json](data/verses.json) has 133 chapters of ten verses across three books. [References](data/reference/chapters.json) and [variants](data/reference/variants.json) preserve revision links and readings. No English translations or Tamil commentaries were cleared for redistribution. License and change notice are in `public/licenses/`.
- 1,230 source pairs matched Tamil Wikisource exactly. Of 100 differences, 27 concern spacing, 15 punctuation and 58 text. Eight unassigned characters and one repeated fragment led to nine explicitly sourced substitutions. All variants and 49 differing chapter titles remain available for human review.
- [24 editable drafts](data/guides/drafts.json) cover eight proposed themes with 72 multilingual queries and 48 follow-up links. There are **zero human-approved guides**. Follow the [review checklist](data/guides/REVIEW.md) per guide. Do not count drafts as released coverage.
- Milestone 3 repeated imports produced identical SHA-256 hashes. This pass used the checked-in book and verified direct lookup and attribution without reimporting or changing source text.

## Earlier frontend checks

- Inspected home, clarification and Tamil result screenshots at 360×800, 390×844, 768×1024 and 1440×900. Fixed a momentary contrast issue when switching from the dark home screen to the paper reading screen. Checked browser zoom at 200% with zero horizontal overflow on home, clarification, result and saved screens. Sampled text contrast ratios were 5.27:1 or higher.
- Physical mobile keyboards, native Tamil IMEs and assistive technology were outside this browser pass. The automated checks used composition events and a shortened viewport to exercise those paths.

## Future enhancement

- Natural bird wing-flapping animation for the homepage birds. Keep the reduced-motion fallback.
