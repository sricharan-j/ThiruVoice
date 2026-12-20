# ThiruVoice retrieval study

20 December 2026 · Milestones 4 and 4.5 · Local development only

**Keep keyword retrieval and leave embeddings in the lab.** Hybrid answered eight more of 72 answerable questions correctly, including six more in Tamil. It added two wrong answers, made no gains in Tanglish and required about 151 MB of assets. It still missed the proposed quality targets. With zero approved guides, the public build supports direct lookup only.

## What the earlier tests missed

At repository revision `89c957a`, all 18 unit tests passed. The four pilot guides were checked in a fixed order. Text lookup only accepted complete lines or complete verses from three pilot IDs in development. The first line of 1330 and the first two words of 599 both returned no match. A weak Wi-Fi signal triggered 151 through the word “weak”.

I replayed the original development `ask()` against the 24 drafts' three examples each, with the checked book supplied locally. An exact ID counted as correct. English had 2 correct, 1 wrong and 21 misses. Tamil had 2 correct and 22 misses. Tanglish had 24 misses. The new engine resolves all 72 **indexed** examples. This is a regression check of known inputs. The separate evaluation below tests generalization.

On the 90 evaluation questions the original development matcher returned only four nonempty results, on rows 9, 19, 69 and 89. Only row 9 was correct. The other 86 included all nine unrelated questions. Before vocabulary expansion, the Milestone 4 ranker also missed all 48 answerable questions in the first 60. This exposed the gap between finding an indexed phrase and understanding another way of saying it.

## Evaluation design

- [Development](development.json) contains 30 fictional questions. Only this split selects the semantic thresholds. [Holdout](holdout.json) contains 30 everyday cases and 30 broader cases, labeled before measuring the original matcher. The implementer knew these prompts when writing the expanded vocabulary. Shared keywords and constructive bias can inflate this result.
- [Audit](audit.json) adds 30 harder questions written after fixing the vocabulary, rules and model scoring. Its labels were set before running it. No changes to ranking or labels were made after the audit. Report all three blocks separately. The same assistant wrote these synthetic cases. The plan's independently authored, blind human evaluation and two-reader validation remain outstanding.
- Each block contains eight answerable questions, one ambiguous question and one unrelated question **per language**. Tanglish includes script mixing. All methods receive the same 90 strings in the same order. Automated checks reject duplicate normalized questions and exact overlap with development inputs or indexed text. Number and excerpt lookup, selected actions and dialogue state are tested separately.
- **Answer accuracy** counts a returned ID in the prewritten acceptable set. Clarifying or abstaining on an answerable item is a miss. **Behavior accuracy** also credits the expected response kind on the 18 controls. A clarification counts by kind even if the suggestions are poor. **Top three** measures whether the raw shortlist contains an accepted ID, including when an answer is withheld. MRR@3 gives 1, ½, ⅓ or 0 for the first acceptable rank. These are proxies for relevance. They do not rate literary meaning, safety, translation or practical advice.
- The three methods rank the same 38 development topics spanning 37 canonical IDs, including two distinct goals for 151. Some labels allow other suitable IDs outside this small catalog. No model generates a verse or assigns a new ID. A separate test compares all 90 keyword decisions with the development app through `ask()`.

## Results

| Method | Correct behavior / 90 | Suitable answer / 72 | English / 24 | Tamil / 24 | Tanglish / 24 | Clarify / 9 | Reject / 9 | Top three / 72 | MRR@3 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original pilot | 10 | 0 | 0 | 0 | 0 | 1 | 9 | — | — |
| Keyword | 62 | 47 (65.3%) | 15 | 12 | 20 | 7 | 8 | 47 | 0.653 |
| E5 semantic | 41 | 26 (36.1%) | 7 | 14 | 5 | 6 | 9 | 56 | 0.641 |
| Keyword then E5 | 70 | 55 (76.4%) | 17 | 18 | 20 | 7 | 8 | 70 | 0.900 |

| Block | Keyword | Semantic | Hybrid | Correct controls in the same order |
| --- | ---: | ---: | ---: | --- |
| Everyday, rows 1–30 | 15/24 | 5/24 | 17/24 | 5, 6, 5 of 6 |
| Broader questions, rows 31–60 | 21/24 | 13/24 | 22/24 | 6, 5, 6 of 6 |
| Post-freeze audit, rows 61–90 | 11/24 | 8/24 | 16/24 | 4, 4, 4 of 6 |

The plan targets 20/24 suitable answers, at least 6/8 in every language and all six controls. Only the broader block met all three with keyword and hybrid. On the audit, English, Tamil and Tanglish scored 3/8, 3/8, 5/8 with keywords and 4/8, 7/8, 5/8 with hybrid. This gap makes the broader block a poor estimate of readiness.

On the 72 answerable cases, keyword abstained 25 times and gave no incorrect ID. Semantic gave eight incorrect IDs, asked 30 clarifications and abstained eight times. Hybrid gave two incorrect IDs, asked ten clarifications and abstained five times. Across **all** questions the share of emitted answers that were acceptable was 47/50, 26/36 and 55/60 respectively. Check [recorded results](measurements.json) for the ranked IDs and outcomes. Shortlists can be misleading. For instance, semantic asked for clarification on mixed ridicule and anger in case 29 while its top two IDs were 369 and 505.

### Example outcomes and failure analysis

| Case | Keyword | Semantic top candidates → decision | What happened |
| --- | --- | --- | --- |
| 9 · Furious and embarrassed | 305, 151 → clarify | 156, 305, 655 → clarify | Two distinct emotions justify a choice. |
| 14 · Tamil disclosure of a confidence | No match | 505, 293, 151 → 505 | The paraphrase avoids an explicit word for betrayal. Hybrid recovers it. |
| 16 · Tamil exam effort without success | No match | 391, 619, 156 → 391 | The intended effort ID was second. Hybrid confuses this with an application-of-learning problem. |
| 33 · Hundreds of contacts and nobody to talk to | No match | 786, 151, 129 → 786 | Indirect loneliness benefits from E5. |
| 43 · Tamil loneliness in a crowd | No match | 509, 786, 788 → 509 | The inflected form evades the dictionary and hybrid selects a trust topic. |
| 70 · Relationship between speed and distance | 45 | 45, 72, 461 → no match | One broad alias triggers the family topic. The hybrid fallback never runs. |
| 89 · Tanglish irritation and Tamil humiliation | 151 | 157, 963, 72 → 157 | Both miss the need to clarify. |

Hybrid recovered rows 14, 18, 33, 62, 72, 73, 74 and 77. Rows 16 and 43 illustrate the risk of converting abstentions to confident answers. The gain of 11.1 percentage points is worth investigating offline. Even a correct verse ID still needs an independently reviewed application.

## How retrieval works

**Direct lookup** runs first in the app. Strict number forms and unique contiguous excerpts of at least two whole Tamil words search all 1,330 verses. Shared fragments are refused. Matching uses normalized copies with NFC, case folding and punctuation/space handling. All displayed lines and sources come from the trusted book. Every complete quote in decomposed Unicode was checked against its original record, with zero alterations.

**Keywords** use [editable vocabulary](../src/domain/vocabulary.ts), [topic associations](../src/domain/catalog.ts) and [ranking](../src/domain/search.ts). A situation phrase scores 5, a goal 3 and a distinct alias 1. Longer spans of equal weight go first. Consumed spans cannot also earn a nested alias. Explicit goals sort first. Known Latin vowel stretches and selected Tamil inflections converge without dropping vowel signs. Simple negations suppress some emotion signals. Different groups at the same priority within one point prompt two choices. Sample scores were 5 for “naan thappa pesiten”, 3 for “stay calm”, and a 1–1 tie for “kovam, kindal”.

**Continuity** validates the last goal and verse together. A recognized continuation can add 0.5 to that goal. Reply wording, repeated ridicule and Tanglish have specific routes. Another-match requests stay within the topic group and skip seen verse IDs. An unrelated request gets no prior bonus. Back restores the earlier thread and clearing removes it. Generic continuations can redisplay the current answer. The app cannot reason over a long narrative. A new explicit goal starts a new selection. The development preview permits unreviewed alternatives. Production excludes the entire catalog until an approved release exists.

### Proposed associations for two-reader review

| Question family | Candidate IDs | Review focus |
| --- | --- | --- |
| Purpose | 80, 231 | Distinguish care and giving from a single universal answer. |
| Self-respect | 963, 151 | Distinguish dignity from putting up with harm. |
| Loneliness | 786 | Friendship is an indirect association. Check whether it helps. |
| Discipline | 131, 121 | Distinguish conduct and restraint from productivity. |
| Betrayal | 505, 509 | Check trust, disclosure and changed behavior separately. |
| Relationships | 45, 72 | Family and care do not cover every relationship. |
| Fear of failure | 611, 619 | Separate fear before trying from effort after a setback. |
| Decisions | 467, 461 | Separate deliberate choice from weighing consequences. |
| Personal growth | 396, 596 | Check learning and aspiration separately. |
| Happiness and contentment | 39, 369 | Distinguish joy from persistent wanting. |

These IDs are search hypotheses. The 24 editorial drafts remain unchanged and unreviewed. Expanded situations show the original only in development, except for the existing four labeled pilot guides. Follow [the review checklist](../data/guides/REVIEW.md) before releasing any association, interpretation or follow-up.

## Model experiment

[Multilingual E5 Small](https://huggingface.co/intfloat/multilingual-e5-small) has MIT-licensed weights, multilingual retrieval training and documented symmetric paraphrase instructions. Its card cautions about low-resource languages. [Paraphrase Multilingual MiniLM](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2) is an Apache-2.0 alternative with a 50-language card. It was screened only. Neither card establishes informal Tanglish quality. I selected E5 for the wider stated coverage and [available INT8 conversion](https://huggingface.co/Xenova/multilingual-e5-small/tree/761b726dd34fb83930e26aab4e9ac3899aa1fa78/onnx).

[The encoder](encoder.ts) runs single-threaded ONNX Runtime Web 1.31.1 and Hugging Face Tokenizers 0.2.0. The [download script](model.ts) pins the model revision and checks all three file hashes. Each of 457 question phrases, aliases or goals and each test input is independently encoded with the symmetric `query: ` prefix. The sum of unpadded token states followed by L2 normalization is equivalent to normalized mean pooling. Maximum cosine similarity per verse ranks the 384-dimensional vectors. The model never sees a user session.

[Calibration](bench.ts) searches nine cosine floors from 0.78 to 0.94 and five minimum gaps from 0 to 0.015. One point rewards correct behavior and an answer to an unrelated input loses two. The development split selected a 0.88 floor and a 0.01 gap. Lower scores abstain and close leading scores clarify. Hybrid preserves any keyword answer or clarification, calling E5 only on a miss. Different fusion strategies and separate language thresholds are untested.

## Browser measurements

Windows, Intel Core Ultra 5 322, Node 26.13.0, Playwright Chromium 161.0.8219.4. A fresh browser context loads each mode from loopback. Mobile uses Pixel 5 emulation and 4× CPU throttling on the same computer. Each pass times one sequential prediction per question, including tokenization and scoring. The first prediction is included. Times exclude the shared book, UI rendering and human interaction. Desktop and emulated mobile returned identical rankings. Measurements are samples, not guarantees for physical phones.

| Mode | Desktop ready | Desktop median / p95 | Emulated ready | Emulated median / p95 | Raw resources |
| --- | ---: | ---: | ---: | ---: | ---: |
| Keyword | 15 ms | 0.1 / 0.3 ms | 46 ms | 0.5 / 1.2 ms | 50,187 B |
| Semantic | 1.84 s | 18.2 / 26.7 ms | 7.11 s | 98.3 / 180.6 ms | 150,853,821 B |
| Hybrid | 1.85 s | 0.2 / 26.8 ms | 7.46 s | 1.0 / 172.0 ms | 150,853,821 B |

- These are the first complete 90-case run's measurements. A second pass reproduced every ranking and decision. Emulated p95 in the repeat was 4.0 ms for keyword, 199.7 ms for semantic and 181.4 ms for hybrid. Ready time includes local asset loading and initialization with a precomputed index. Index preparation with the encoder took 7.22 seconds separately. Hybrid eagerly loads the model for this comparison. Its low median hides slow fallbacks. A deferred load would shift the delay to the first miss.
- The shared lab harness was 14,517 B gzipped. The E5 weights were 118,054,593 B, tokenizer plus config 17,083,173 B and the binary index 701,952 B. The rest includes the harness, JavaScript and WASM. Sizes count unique resources read without transfer compression. These are separate from the production build, whose JavaScript is about 75 KB gzipped plus a roughly 70 KB gzipped book on first lookup.
- After forced garbage collection, Chromium's reported JS heap plus backing-storage increase was about 0.43–0.44 MB for keyword and 86.6–86.8 MB for model modes in both profiles. Instrumented WebAssembly memory capacity was 0 versus 345,178,112 B (329.2 MiB). These are different accounting views. Do not sum them or treat them as peak resident memory. No hardware phone, mobile network, battery, iOS or low-memory termination test was available.

## Reproduce locally

Run from the repository root with npm. The normal build, tests and keyword benchmark need no model or API credentials.

```sh
npm ci
npx playwright install chromium
npm test
npm run test:e2e
npm run build
npm run test:production
npm run lab:keyword
```

For the optional experiment, run `npm run lab:setup` once with internet access for npm and the pinned public model files. Then run `npm run lab:compare` locally. The lab's temporary HTTP server listens only on loopback with an asset allowlist. It shuts down when finished. No questions are sent to providers. Per-run timings, candidate IDs and decisions go to `.cache/kural-lab/results.json` or `keyword.json`. Model files, optional npm packages, the index and benchmark bundle are ignored by Git and excluded from production.

## Milestone 5 recommendations

1. Keep direct lookup and the default local path. Require two independent fluent readers to check each proposed ID, association, meaning, application and linked destination. Never promote a record automatically. Collect separate independently written cases with labels fixed by readers, especially Tamil inflections, indirect English concerns, colloquial endings and neutral uses of emotional words.
2. Improve specificity before expanding the dictionary. Start with academic uses of “relationship”, unrecognized inflections, and ambiguous emotions. Use fresh cases for the next decision. Rate both offered choices and the quality of follow-up help. Measure physical low-memory Android and iOS devices with a cold cache before revisiting model delivery.
3. Keep the optional Worker small and default off. Validate approved IDs server-side, require explicit consent before sending text, enforce the plan's size and origin limits, and never log raw questions. Test failure, timeout and exhausted free quota against the local fallback. Recheck provider availability and free limits at implementation time.
4. Retain E5 for offline candidate discovery and human review only. Explore a smaller artifact or better abstention policy only if new independent cases justify it. No hosted inference, vector database, paid fallback, push or deployment was added.
