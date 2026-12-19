# ThiruVoice

Read Kural-Plan.md and STATUS.md before working. Treat Kural-Design.html as a reference. Change one milestone at a time and preserve unrelated edits.

- Use npm and strict TypeScript. Run `npm ci`, `npm run dev`, `npm test`, `npm run test:e2e` and `npm run build`. Install Playwright Chromium with `npx playwright install chromium`.
- Route all answers through the async `ask(request)` contract. Keep matching and guide data outside display components.
- Resolve verse text, metadata and sources from the trusted local index. Keep the original Tamil separate from draft meanings, applications and suggested lines. Use stable guide and action IDs.
- Keep raw questions in memory and out of URLs, storage, telemetry and logs. Persist only opted-in verse IDs. Provide clear session and remove save controls. Any future online mode requires explicit consent.
- Use self-hosted fonts, keyboard accessible controls and responsive layouts. Report checks, limitations, demo steps and changes in STATUS.md. Do not publish, buy services or commit credentials.
