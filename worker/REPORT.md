# ThiruVoice backend · Milestone 5A

For the current optional generation path, model comparison and isolated trial, see [Milestone 5B](GENERATION.md). The selection-only path below remains available independently.

20 December 2026 · Local infrastructure only

**The reading stays usable without a Worker.** The browser resolves the verse before any optional online action. No live inference, deployment, paid resource, database or credentials are involved. The empty [release catalog](../src/domain/release.ts) means no real question is eligible for online personalisation yet.

## Architecture

1. Vite builds React and the verified book into `dist/`. [Wrangler](../wrangler.jsonc) serves these static assets with SPA navigation fallback and gives the Worker priority on `/api/*`. Vite alone remains the local development path for existing search. There is no page-load health check. See [Cloudflare asset routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/).
2. [ask()](../src/domain/ask.ts) keeps exact IDs, Tamil excerpts and the existing development keyword engine in the browser. The separate E5 lab stays out of both paths. Production continues to exclude draft guides. Only explicitly saved verse IDs persist.
3. [Personalise online](../src/components/Personalise.tsx) appears only for a reviewed guide with a matching released ID, goal, verse and available suggestions. It explains the four fields, then requires a fresh click for each request. No saved consent, automatic retry or background personalisation. The local reading stays on screen. Leaving the view or changing languages aborts the pending action.
4. [The client](../src/domain/personalise.ts) loads the online module on demand and validates a newly constructed payload. It omits cookies, forbids redirects and uses a constant URL. The [Worker](index.ts) validates the same [strict Zod contract](../src/domain/api.ts) and independently resolves the guide and goal against its bundled release. The server never accepts a client approval, verse ID, quote, history or meaning.
5. [Provider.select](provider.ts) takes the bounded request, allowed suggestion IDs and an abort signal. Only a deterministic mock exists. It chooses the first allowed ID. A future adapter can implement this interface without changing the UI. Both sides reject unrecognized selections. The browser displays the matching reviewed text as a separate suggested step. No provider text, verse, reference or HTML can enter the reading through this contract.

The release list must remain separate from drafts. Follow the [two-reader checklist](../data/guides/REVIEW.md) for each guide and each localized suggestion. A production guide loader and actual approved records are future work. A synthetic catalog is injected only in tests.

## Local commands

From the ThiruVoice root, use Node and npm. This pass used Node 26.13.0 and Wrangler 4.176.0.

```sh
npm ci
npx playwright install chromium
npm run dev
```

Visit http://localhost:5173/ for the existing Vite development app. Try 305 or the hurtful-joke example. Stop Vite when finished. For the built site and API on one origin, run the following.

```sh
npm run build
npm run dev:worker
```

Open http://127.0.0.1:8787/ and http://127.0.0.1:8787/api/health. Rebuild after frontend changes. The Worker uses local simulation. No login is required. To try mock mode, stop the first Worker and run `npm run dev:worker -- --var PERSONALISATION_PROVIDER:mock`. Alternatively set `PERSONALISATION_PROVIDER=mock` in a local ignored `.dev.vars` file. The default is `off`. Unknown values also disable the provider. The placeholder in [the example](../.env.example) is not a credential. Keep local overrides out of source control and never give secrets a Vite client prefix.

## API examples

Use fictional input only. These PowerShell calls run against the local Wrangler server.

```powershell
$base = 'http://127.0.0.1:8787'
Invoke-RestMethod -Uri "$base/api/health"
$body = @{
  text = 'How can I pause before replying?'
  guideId = '305-pause'
  goal = 'cool-down'
  replyLanguage = 'en'
} | ConvertTo-Json -Compress
Invoke-RestMethod -Uri "$base/api/ask" -Method Post -Headers @{ Origin = $base } -ContentType 'application/json' -Body $body
```

Health returns `{"ok":true,"provider":"off"}` by default. This reports process configuration only. The POST deliberately returns HTTP 422 with `{"kind":"error","code":"guide"}` because 305-pause is a draft. PowerShell raises an HTTP error for this expected refusal. Mock mode cannot bypass the catalog. The synthetic success case in `worker/index.test.ts` returns `{"kind":"suggestion","suggestionId":"test-option"}`. An eligible guide with the provider off returns `{"kind":"local","reason":"disabled"}`.

| HTTP | Behavior |
| --- | --- |
| 200 | Health, validated selection or disabled local fallback |
| 400 / 413 / 415 | Invalid body, over 4,096 bytes or wrong media type / content encoding |
| 403 / 404 / 405 | Origin violation, unknown path or query string, wrong method |
| 422 | Unknown, unreviewed or mismatched guide and goal |
| 429 | Rate limit reached, retry after 60 seconds |
| 502 / 503 / 504 | Invalid provider selection, failed dependency or timeout |

## Privacy, resilience and limits

- POST requires an exact same-origin Origin header. Health permits a missing Origin for tools. No cross-origin permissions are issued. Origin is a browser safeguard, not authentication. The API accepts only uncompressed JSON, reads at most 4 KiB into its body buffer, rejects invalid UTF-8 and limits text to 500 UTF-16 code units before trimming. Identifiers are bounded lowercase ASCII slugs. Languages are `en` and `ta`. Tanglish input is allowed.
- The [Workers rate limit binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) allows ten requests per 60 seconds per connecting IP per location. Local requests without the platform header share a fallback key. Counters are approximate and shared networks can encounter the limit together. This does not guarantee an account-wide quota. Limiter failure keeps the app local.
- The Worker races the entire ask operation against a two-second deadline and passes cancellation to the provider. The client aborts fetch after three seconds. A failed dynamic import, malformed body, unavailable service, quota response or unrecognized suggestion leaves the local answer intact. The Worker and browser use no-store. No request body, exception, provider output or question is logged by the application. Observability is disabled in Wrangler. Avoid adding raw request tracing or putting questions in URLs.
- The built client entry measured 75.81 KB gzipped and the optional module 23.72 KB gzipped. A local Node process CPU sample averaged 0.106 ms per synthetic request over 5,000 sequential calls after 200 warmups, including request construction, Worker handler, fake limiter, mock selection and JSON decoding. This is a local proxy. Actual Cloudflare CPU, distributed limiting and provider latency remain unmeasured.

## Verification

Stop any manually started server on port 8787 before running the isolated Worker smoke test.

```sh
npm test
npm run build
npm run test:production
npm run test:e2e
npm run test:worker
```

Vitest tests include strict validation, limits, cancellation, a hanging provider, malformed selections, quota refusal, offline recovery and exact request fields. The development browser suite uses a synthetic guide to exercise consent and failure. The separate Wrangler suite checks health, API routing, origin enforcement, draft rejection and a real local lookup with API access blocked. Production checks protect canonical text, citations and draft exclusion.

## Recommendations for 5B

1. Obtain independent approvals and ship a small versioned release with unique IDs, validated localized suggestions and reviewed destinations. Wire this into the production local engine before exposing the consent control. Test mismatched client and Worker release versions.
2. Keep the selection-only contract for the first provider trial. Use fictional inputs to measure relevance and safety across Tamil, English and Tanglish. Evaluate free availability, provider data handling and opt-in wording before any live binding. Keep the default off and stop on quota exhaustion.
3. Measure actual Worker CPU, shared-network rate limits and phone behavior before a release decision. Retain same-origin routing, local fallback and E5 isolation. No deployment is part of 5A.
