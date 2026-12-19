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

No human decisions have been recorded.
