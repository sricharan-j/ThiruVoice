# Guide review

All records in [drafts.json](drafts.json) are unreviewed. They contain original editorial suggestions. No draft is a translation, a historical commentary or evidence of approved situation coverage.

Review one stable guide ID at a time. Have two fluent Tamil readers assess the same revision independently. A writer cannot approve their own draft. Automated checks only test structure and traceability.

- [ ] Use `verseId` to open the two lines and chapter in [the book](../verses.json). Follow both source links and check the number, book and meaning in context. Check the [variant log](../reference/variants.json) if the readings differ.
- [ ] Read the English, Tamil and Tanglish examples aloud. Check that they sound natural, describe the same goal, and contain no identifiable private story.
- [ ] Check the English plain meaning against the Tamil. Flag mistranslations, unsupported claims, borrowed prose or wording that could be mistaken for an original quotation.
- [ ] Check the application separately. A modern example such as an exam is an analogy. Make sure the practical step is specific, respectful and safe. Reject wording that encourages tolerating abuse.
- [ ] Follow both links by ID. Confirm that the choices express different useful goals and that each label fits the destination. Review destinations independently before exposing links.
- [ ] Record guide ID, content revision, reviewer, date, decision and reasons for each review. A disagreement pauses only that guide. Revise and obtain fresh reviews for changed material.
- [ ] Require agreement before a separate reviewed release. Keep the draft file unreviewed and outside the production app. Run `npm run data:check` and the test suite. Never count a pending guide as approved.

## Local review desk

Run `npm run review` from the repository root and open http://127.0.0.1:8791/. With no reviewer ID the desk is read-only. Stop it with Ctrl+C before starting another session. No account, AI service or database is involved.

1. The editor assigns one stable lowercase ID per person in [editors.json](editors.json). List fluent reviewers under `reviewers`. Under `guides`, use the exact draft ID as the key and list every contributor in `authors`. Any author of the draft, translation or supplement is excluded from reviewing that record. Use actual assignments. Missing authorship blocks decisions.
2. Start a session with `npm run review -- reader-one`, replacing the example ID with the assigned reviewer. The reviewer cannot switch identities in the browser or see another reader's decisions. The local operator is responsible for verifying identities and keeping the reviews independent. This is a trusted local workflow with no account authentication. Someone with filesystem or shell access can edit the roster or ledger. Do not expose the server on a network.
3. Check both source links and the checklist above. Review the examples, aliases, application, next step, optional language material and anchors. Open the linked IDs via the guide selector. Record approval, rejection or proposed correction with reasons and the independence declaration. Do not include personal stories in review notes. The desk stores one decision per reviewer and revision in [reviews.json](reviews.json). It never edits the source or release.
4. Have a different reader review the same revision in a separate session. Two distinct affirmative decisions are required. A single rejection or correction request withholds the affected guide even if two others approved it. Resolve disagreements in the draft, then collect fresh decisions. Preserve historical votes. Changes to draft content, the canonical verse or editorial metadata invalidate the prior revision.

Example configuration for an English-only record, using illustrative identities only:

```json
{
  "reviewers": ["reader-one", "reader-two"],
  "guides": {
    "anger-305": { "authors": ["writer-one"] }
  }
}
```

English-only releases display an availability notice when the reader selects Tamil. For a bilingual guide, add a `tamil` object on its author record with `meaning`, `application` and `nextStep` in Tamil. Optional `tanglish` is a plain string for the practical step. Optional `anchors` requires bilingual content and two nonempty arrays of reviewed words or phrases, `en` and `ta`. Include each intended inflected form. A Tamil stem alone will not match a longer word. These fields become part of the same review. No generated response is accepted as a vote, imported into the ledger or automatically included in a release.

## Explicit release

Run `npm run release:prepare` after reviewing the ledger. This creates [release.json](release.json) locally. The schema number identifies the format. SHA-256 digests identify the exact reviewed inputs per guide and the complete public entries for the release. They detect changes but do not authenticate reviewers. Keep prior revisions in repository history. Only links to separately approved destinations survive. No author IDs, votes or private review notes are included. Online selection requires bilingual material, and generation additionally requires reviewed anchors and separate configuration.

Inspect the diff, then run `npm run data:check`, `npm test`, `npm run build`, `npm run test:production`, `npm run test:release`, `npm run test:e2e` and `npm run test:worker`. The build reconstructs the expected artifact and rejects mismatches. Rebuild before serving after any editorial change. The browser and Worker must use the same snapshot. Roll back by restoring the matching sources, roster, decisions and manifest together, rechecking review eligibility and rebuilding. Never restore withdrawn guidance.

The synthetic test runs two review sessions against in-memory data, builds separately under `.cache/release-test/`, and exercises the Worker handler with fake providers. It never writes decisions or synthetic guides to the actual release.
