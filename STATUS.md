# ThiruVoice · Local search pilot

The development pilot now ranks scenario guides locally using phrase, goal and
alias evidence. Direct numbers and literal Tamil lines are resolved first.
Production still serves only original verses because no guides have completed
human review. The wider 24-guide draft set remains excluded.

## Try the pilot

Run `npm ci`, then `npm run dev`. Try “I am not angry, just embarrassed”,
“naan thappa pesiten”, “avan enna kalaichan” and “கோபத்தை எப்படி அடக்குவது?”.
An unrelated question should return no match. Clear session to remove the
in-memory conversation. Saved verse IDs remain until removed separately.

## Verification

On Windows with Node 24, npm ci succeeded. All 31 unit and data tests and
13 Chromium tests passed, including a typed English → Tamil → Tanglish conversation.
Build, strict typecheck, book validation, production checks and git diff --check passed.

In ask.ts, a five-point gap now allows clarification when anger and ridicule
both match. Try “My friend mocked me and I am angry” and choose a goal.
The production audit caught three pilot IDs in the bundle. Moving the pilot
lookup inside the development branch removed them. Tests also check negation,
distinct evidence, changing goals after anger and the original record for 599.
Matching still depends on known phrases and handles only simple English negation.

## Previous milestone

## ThiruVoice · Milestone 3

The browser can look up all 1,330 Tamil Kurals by number. The [data report](data/REPORT.md) contains sources, rights findings, a JSON example, the comparison method and reproduction steps. No online inference, database, deployment or Milestone 4 matching was added.

## Local demo

Run `npm ci` and `npm run dev`. Open http://localhost:5173/. Enter **குறள் 1330**, save it, reload and open **Saved**. Ask **Kural #599** to inspect a reading sourced from Tamil Wikisource. Numbers 1–1330 work through the same async `ask()` contract.

In development, choose **A hurtful joke** and **Find a Kural**. Choose **I need to cool down first** for 305, then **Say it in Tanglish** and **I already said something hurtful** for 129. The original three-verse pilot remains a development demo. Production uses book-opening number examples in the same layout and serves only the Tamil originals. Unreviewed situations have no public recommendations.

## Changes and boundaries

- `scripts/`, `package.json`, the npm lockfile and `tsconfig.json` add the pinned TypeScript importer, Zod checks, integrity checks and tests. `npm run data:import` needs GitHub access. `npm run data:check` and ordinary builds use local files.
- [verses.json](data/verses.json) has 133 chapters of ten verses across three books. [References](data/reference/chapters.json) and [variants](data/reference/variants.json) preserve revision links and readings. No English translations or Tamil commentaries were cleared for redistribution. License and change notice are in `public/licenses/`.
- 1,230 source pairs matched Tamil Wikisource exactly. Of 100 differences, 27 concern spacing, 15 punctuation and 58 text. Eight unassigned characters and one repeated fragment led to nine explicitly sourced substitutions. All variants and 49 differing chapter titles remain available for human review.
- [24 editable drafts](data/guides/drafts.json) cover eight proposed themes with 72 multilingual queries and 48 follow-up links. There are **zero human-approved guides**. Follow the [review checklist](data/guides/REVIEW.md) per guide. Do not count drafts as released coverage.
- `src/domain/`, `src/state/useConversation.ts`, `src/App.tsx` and the Home, Saved and Reading components support verse-only results. The book loads as a separate same-origin asset on first use and is indexed by number. This keeps it out of the initial JavaScript and lets future retrieval return stable IDs. Questions stay in memory. Only explicitly saved IDs persist. The approved artwork, fonts and CSS remain unchanged.

## Checks

- Clean npm install passed with zero reported vulnerabilities. Repeated imports produced identical SHA-256 hashes. Strict typechecking, offline data validation, production build and license copy checks passed.
- `npm test` passed 18 tests, including all 1,330 lookups, invalid data and draft validation. `npm run test:e2e` passed 12 Chromium scenarios in `tests/`. Install the browser once with `npx playwright install chromium`.
- Initial type errors from the wider verse ID range were fixed with checked lookups. The first build bundled pilot prose and the book. After separating the data, `npm run test:production` passed draft exclusion, a failed download and retry, caching, source links and no-match checks. Run it after `npm run build`.
- Human literary and guidance reviews are pending. Automated comparisons establish traceability and consistency only.

## Earlier frontend checks

- Inspected home, clarification and Tamil result screenshots at 360×800, 390×844, 768×1024 and 1440×900. Fixed a momentary contrast issue when switching from the dark home screen to the paper reading screen. Checked browser zoom at 200% with zero horizontal overflow on home, clarification, result and saved screens. Sampled text contrast ratios were 5.27:1 or higher.
- Physical mobile keyboards, native Tamil IMEs and assistive technology were outside this browser pass. The automated checks used composition events and a shortened viewport to exercise those paths.

## Future enhancement

- Natural bird wing-flapping animation for the homepage birds. Keep the reduced-motion fallback.
