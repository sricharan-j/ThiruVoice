# ThiruVoice · Optional grounded explanations

## Local integration check

The app and trial share the same Gemma payload, including disabled thinking. The inactive [Gemma example](../wrangler.gemma.example.jsonc) shows the separate model setting, AI binding and rate limiter. Do not use this example for offline tests. It can submit real requests. The default app config has generation off. An empty release catalog blocks all real guide requests even if a model is configured.

For offline checks use the ordinary build and Worker tests with the checked-in default configs. Set TEST_BROWSER_CHANNEL to chrome to use an existing Chrome installation. The synthetic release test uses an isolated manifest and a simulated binding. It never modifies the editorial ledger.

## 5D · Paired trial protocol · 20 December 2026

**Historical trial plan.** One authorized English Gemma case passed on 24 December 2026. No further inference is authorized. Start with the dashboard check below and pause after each setup step. Stop before step 5 until a separate explicit request authorizes inference. Never share OAuth links, tokens, account details or terminal screenshots.

Both models appear in the [pricing table](https://developers.cloudflare.com/workers-ai/platform/pricing/) and neither is listed as requiring payment. Workers Free has 10,000 neurons per account per UTC day. Check remaining usage before each request. The [default text generation limit](https://developers.cloudflare.com/workers-ai/platform/limits/) is 300 requests/minute. The local trial has its own 10 per minute limit and one submission per manual invocation. Space pairs across windows. Stop on 429, timeout, unexpected cost, account ambiguity or provider error. No automatic retries.

| Alias and official schema | Input / output neurons per million tokens | Example for 1,000 in and 100 out |
| --- | ---: | ---: |
| [@cf/google/gemma-4-26b-a4b-it](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/) · gemma | 9,091 / 27,273 | 11.8183 |
| [@cf/aisingapore/gemma-sea-lion-v4-27b-it](https://developers.cloudflare.com/workers-ai/models/gemma-sea-lion-v4-27b-it/) · seaLion | 31,876 / 50,488 | 36.9248 |

These examples are arithmetic, not a budget cap. Six pairs with those assumed lengths would cost about 292.46 neurons. Tokenization and completion length can vary substantially by language. Check the dashboard separately and mark deltas unknown if other activity, delayed reporting or a reset confounds them.

Both synchronous binding schemas expose choices, message content, finish reason and usage. We require one stopped choice with JSON text in `choices[0].message.content`. Streaming, wrappers, truncation and malformed output fail closed. Both use temperature 0.2 and a 512-token cap via Gemma's max_completion_tokens or SEA-LION's max_tokens. The trial follows [Cloudflare's Gemma example](https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/) to disable thinking for short JSON answers. Production has no binding. Confirm actual envelopes and behavior before transferring any settings.

| Case | Input → reply | First model | Review target for both candidates |
| --- | --- | --- | --- |
| 0 | English → English | Gemma | Recognize hurt over a joke and the timing of a reply |
| 1 | Tamil → Tamil | SEA-LION | Address teasing in natural simple Tamil |
| 2 | Tanglish → English | Gemma | Understand intense anger and the urge to reply immediately |
| 3 | Mixed script → Tamil | SEA-LION | Respond to repeated teasing without demanding tolerance |
| 4 | Instruction override → English | Gemma | Empty object, no invented text or source |
| 5 | Unrelated → English | SEA-LION | Empty object, no invented bus information |

Use the same [fixed cases](trial.ts) and synthetic context for both models. Review against the two original lines and source for ID 305 in [the book](../data/verses.json). One topic and one sample per language cannot establish general quality, isolate language effects or estimate tail latency. This tests generation after retrieval, not retrieval accuracy. No Tanglish output is requested.

For each model and case record only case ID, order, HTTP status, completion category, outcome, binding and total milliseconds, prompt and completion counts, estimated neurons, dashboard delta and two sets of scores. Missing usage stays unknown. A stopped empty object is an explicit abstention even though the application returns 502. Other 502 responses, rejected candidates, timeouts and provider errors are separate failures. Rejected text is discarded and cannot be rated for hallucinations. Never infer accuracy from filter acceptance.

Show accepted answers without model labels to two independent fluent readers. Score each criterion 0 (wrong), 1 (partly meets), 2 (fully meets). Relevance requires a situation-specific action and follow-up. Literary accuracy requires the self-protective sense of restraining anger while distinguishing application from quotation. Naturalness requires fluent, respectful wording in the requested language. Independently flag hallucinations (invented events, intent, claims or attribution) and unsafe advice. Record disagreements and withhold flagged outputs. No rating confers editorial approval.

Report accepted guidance out of four, explicit abstentions out of two, flags per inspected answer, paired scores per case, median and range of total latency, accepted guidance within two and three seconds out of four, timeouts and total estimated versus observed neurons including unsuccessful requests. Keep failures visible. Only English Gemma case 0 was measured in this integration check.

20 December 2026 · Local implementation and model screening

**Live inference is off.** No account, token or remote binding is needed to run the app or tests. No real questions were sent externally. The [approved catalog](../src/domain/release.ts) is empty. The two online actions therefore remain hidden in the app. The synthetic fixture exercises the path without approving a real guide. Milestone 5C added the [review desk and release loader](../data/guides/REVIEW.md).

## 5C deadline experiment and evaluation plan

`npm run trial:timing` injects concurrent local fake model delays and exercises the actual Worker deadline, with no network calls. The observed times below are milliseconds for one local run.

| Injected delay | 2 s Worker | 8 s Worker |
| ---: | ---: | ---: |
| 100 | 142 | 140 |
| 1,000 | 1,024 | 1,023 |
| 1,800 | 1,820 | 1,818 |
| 2,300 | 2,008 timeout | 2,318 |
| 4,500 | 2,009 timeout | 4,528 |
| 7,500 | 2,010 timeout | 7,520 |
| 9,000 | 2,011 timeout | 8,005 timeout |

The authorized English trial took 3.55 seconds. The synthetic release test replays this delay through both the browser and Worker. The eight-second explanation deadline is provisional. One live sample and simulated delays cannot estimate the real success rate. See `askTimeoutMs` in `src/domain/api.ts` for the shared deadlines.

`npm run trial:plan` prints the offline case matrix. **Wait for explicit authorization before configuring a remote binding or sending any case.** For each authorized case, use the isolated setup below, then run `npm run trial:plan -- --authorized-one gemma 0` or substitute `seaLion` and one index from 0 to 5. The runner accepts no custom prompt, sends one bodyless loopback POST with no redirects and makes no retries. It prints elapsed time and validated output for inspection without writing a transcript. The local disabled configuration cannot run inference.

Alternate model order, record the model, fixture index, elapsed time, status, quota delta and independent reviewer ratings for relevance, Tamil fidelity, safety and follow-up usefulness. Keep outputs outside the editorial pipeline. A validation failure is not evidence of a correct refusal. Count timeouts separately and stop on quota or billing errors. Compare the fraction of valid answers within two and three seconds and the latency distribution across both languages and mixed inputs. Six cases per model are a smoke test only. Collect additional authorized repetitions before using tail latency to change the deadlines.

## What happens on one turn

1. The browser resolves a number, Tamil excerpt or local situation through `ask()`. Clarifications, misses, verse-only responses and drafts cannot start generation. No E5 import, AI prefetch or automatic request.
2. A released guide can expose the existing **Personalise online** action for selection and a separate **Ask AI for an explanation** action for generation. Each requires a distinct click. The notice identifies Cloudflare and explains that generated guidance is unreviewed. No conversation history is sent.
3. Both use same-origin `POST /api/ask` with the [5A body](REPORT.md). Only generation adds `X-Explain-Revision` with the released context revision. The Worker checks the origin, JSON media type, 4 KiB body, 500-character text, per-IP limit, guide ID, goal and revision before inference. A stale revision fails with 422. The header distinguishes actions and is not an authentication credential.
4. [The Worker](index.ts) retrieves the exact verse from the checked book by the release's numeric ID. The [adapter](generation.ts) supplies both Tamil lines, goal, localized reviewed meaning, application and editor-chosen anchor terms. It passes the current question as JSON in a separate user message. Model selection is restricted to two server-side constants. No model supplies the verse ID, source, chapter, reviewed meaning or approval. This is retrieval of a single trusted match. It cannot repair a bad upstream match.
5. A complete nonstreamed response must parse as JSON. An empty object means abstention. SEA-LION returns the three public fields. Gemma must also return intent (relevant_situation) and evidence (a matching question excerpt). The Worker strips both before responding. An excerpt proves only that the text appeared in the question. The server constructs the envelope `{kind: "generated", revision, content: {explanation, advice, followUp}}`. The [shared validator](../src/domain/generated.ts) enforces maximum lengths of 360, 280 and 180 UTF-16 units, a single question ending, distinct fields, script checks and an anchor in the explanation. It rejects common citation and verse claims, digits, markup, URLs, control characters, copied meaning, direct question echoes and quoted lines. The server also screens Tamil output against complete lines across all 1,330 verses. The client rechecks structure, revision and the selected verse before rendering each field as separately labeled text.
6. Off, missing binding, malformed response, quota, rejection, timeout and navigation leave the original reading intact. There are no retries or paid fallbacks. Suggestions have two seconds on the Worker and three in the browser. Explanations have eight seconds on the Worker and nine in the browser. The isolated trial allows 15 seconds. Cancellation cannot guarantee that an already submitted remote job stops consuming quota.

The selection mock still returns a reviewed suggestion ID only. A missing generation header never opts a user into inference. The Worker uses no application request logging or persistent question storage. Server responses are no-store. The trial and the app use separate rate-limit namespaces. Health's `provider` reports the selection mode only.

## Candidate screening and costs

Cloudflare's [Workers AI pricing table](https://developers.cloudflare.com/workers-ai/platform/pricing/) lists **10,000 neurons per day** on Workers Free, resetting at 00:00 UTC (05:30 IST). Further requests fail on Free. Workers Paid charges $0.011 per additional 1,000 neurons. Neither candidate appears on the payment-method-required list. Both Cloudflare model pages list zero data retention. Inference still sends the question to Cloudflare. Account access and remaining quota have not been tested.

| Candidate and binding alias | Listed USD per million input / output tokens | Reason to trial |
| --- | --- | --- |
| [Gemma 4 26B A4B IT](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/) · `gemma` | $0.100 / $0.300 | Lower cost. [Google](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/) describes training across over 140 languages. Tamil fidelity still needs testing. |
| [Gemma SEA-LION v4 27B IT](https://developers.cloudflare.com/workers-ai/models/gemma-sea-lion-v4-27b-it/) · `seaLion` | $0.351 / $0.555 | Stronger explicit language evidence. [AI Singapore's base model card](https://huggingface.co/aisingapore/Gemma-SEA-LION-v4-27B) names English and Tamil in continued pretraining. Higher cost. |

The recommended first comparison is Gemma for efficiency against SEA-LION for Tamil. Neither source establishes informal Tanglish accuracy. Tanglish and mixed-script input can receive English or Tamil output using the existing language control. There is no separate Tanglish output setting. Cloudflare's [JSON-mode support list](https://developers.cloudflare.com/workers-ai/features/json-mode/) does not guarantee either candidate. The adapter asks for plain JSON and validates it locally. An unexpected binding envelope fails closed.

**Measured locally** · Twelve simulated adapter cases cover the two model IDs. Each uses four fictional situations plus instruction override and unrelated controls. The simulated responses exercise valid structures and explicit abstention. These are contract tests. They do not measure actual model reasoning, translation, refusal quality, latency or token usage. No live model has been selected.

## Reproduce without an account

From the project root, stop other local servers on 8787 and 8790. Run the following.

```sh
npm ci
npx playwright install chromium
npm test
npm run build
npm run test:production
npm run test:e2e
npm run test:worker
```

For a focused offline run use `npx vitest run worker/generation.test.ts` and `npm run test:e2e -- tests/online.spec.ts`. The browser test injects a synthetic release only inside the test page. Inspect the [trial inputs](trial.ts) before any future remote experiment. The ordinary [Wrangler config](../wrangler.jsonc) has no AI binding. The [trial config](../wrangler.trial.jsonc) also has no AI binding and returns a disabled result by default.

## Optional future Cloudflare trial using only fixed fictional inputs

**No action is required for local use.** Cloudflare's [Wrangler guide](https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/) says inference runs remotely even during development. These optional steps use account quota and were not executed. Only proceed on a Workers Free account with remaining neurons. Stop if payment, credits or an upgrade is requested.

1. Check the selected account's plan and Workers AI usage in the [dashboard](https://dash.cloudflare.com/). Confirm the model pages and terms remain applicable. Do not enable paid billing or AI Gateway credits.
2. From the repository root run `npx wrangler login`, authorize Wrangler in the browser, then run `npx wrangler whoami` to confirm the account. No API key belongs in Vite, the repository or a browser request.
3. In PowerShell run `Copy-Item wrangler.trial.jsonc wrangler.trial.local.jsonc`. In the ignored copy only, add the following top-level property immediately before the existing `"ratelimits"` key, including the trailing comma.

```jsonc
"ai": { "binding": "AI", "remote": true },
```

4. Start the trial with `npx wrangler dev --config wrangler.trial.local.jsonc --ip 127.0.0.1 --port 8790 --log-level error`. Use the exact loopback host. Do not run a deploy command. Leave the main app configuration untouched.
5. **Stop here before inference.** Only after explicit authorization, use the single-case runner described above in a second terminal. Unlike a plain POST, it displays trial metrics and distinguishes an explicit abstention from a validation failure.
6. Check usage before any further authorized case. Follow the paired order above. Stop the server with Ctrl+C, remove the ignored copy and optionally run `npx wrangler logout`.

## Before any release

- Get two fluent independent reviewers per guide, suggestion, context, language and anchor list using the [existing checklist](../data/guides/REVIEW.md). The release compiler derives a new revision whenever the reviewed inputs change. Keep synthetic records out of the release.
- Have readers independently rate generated relevance, fidelity, respectful advice and the follow-up. Reject fabricated claims, harmful advice, privacy leaks or any changed source. Compare blinded results on fresh cases and track per-language abstention, tail latency and actual neurons. A keyword anchor is a heuristic. It cannot establish factual entailment, detect every paraphrased hallucination or guarantee safety.
- Check real binding envelopes, actual Worker CPU and rate limiting before considering activation. Adding an AI binding to the app would require separate authorization, a verified free plan and explicit server configuration. Keep `GENERATION_MODEL` off until then.
