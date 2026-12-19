# ThiruVoice · Milestone 3 data report

The [local book](verses.json) contains **1,330 numbered Tamil couplets**, **133 chapters** and **3 books**. Every number from 1 through 1,330 resolves through `ask()`. Each chapter has ten verses. The source supplies 1,321 readings directly. Nine use the Tamil Wikisource edition as documented below.

| Book | Chapters | Verses | Count |
| --- | --- | --- | ---: |
| 1 · அறத்துப்பால் | 1–38 | 1–380 | 380 |
| 2 · பொருட்பால் | 39–108 | 381–1080 | 700 |
| 3 · காமத்துப்பால் | 109–133 | 1081–1330 | 250 |

## Source, attribution and exclusions

[tk120404/thirukkural at cf3ff6c](https://github.com/tk120404/thirukkural/tree/cf3ff6c5a73c23b4092913156830457caab65fd4) distributes JSON under [Apache 2.0](https://github.com/tk120404/thirukkural/blob/cf3ff6c5a73c23b4092913156830457caab65fd4/LICENSE). Its [README](https://github.com/tk120404/thirukkural/blob/cf3ff6c5a73c23b4092913156830457caab65fd4/README.md) credits Thiruvalluvar and cites thirukkural.com and gokulnath.com/thirukurals. The revision has no separate NOTICE file. The app includes the [full license](../public/licenses/thirukkural-Apache-2.0.txt) and [ThiruVoice change and attribution notice](../public/licenses/thirukkural-NOTICE.txt).

The repository license alone did not establish separate rights for third-party writings. English edition and translator provenance was insufficient. The README identifies Tamil commentators Mu. Varadarasanar, Solomon Pappaiah and M. Karunanidhi. I could not verify redistribution grants for those works.

| Material | Populated source rows | Imported |
| --- | ---: | ---: |
| Original Tamil couplet | 1,330 | 1,330 including 9 alternate readings |
| English translation, couplet and explanation | 1,330 | 0 (0%) |
| Tamil explanations in mv, sp and mk | 1,330 | 0 (0%) |

Transliterations and translated metadata are also omitted. The [1997 Tamil Wikisource edition](https://ta.wikisource.org/w/index.php?oldid=1892628) displays a [CC0 1.0 dedication](https://creativecommons.org/publicdomain/zero/1.0/). Each alternate reading cites its chapter revision directly. [Project Madurai](https://www.projectmadurai.org/pm_etexts/utf8/pmuni0001.html) served as a comparison only. No Project Madurai edition is bundled.

## Validation and editorial decisions

The import found no missing IDs, repeated IDs, duplicate couplets, out-of-order numbers or incorrect chapter ranges. The final book passes Unicode, source and metadata checks. These checks cannot prove literary correctness.

Compared all 1,330 source pairs in chapter order against [Tamil Wikisource](https://ta.wikisource.org/wiki/திருக்குறள்,_மூலம்). The [chapter manifest](reference/chapters.json) stores the exact revisions, both chapter titles and a SHA-256 digest per chapter. The [variant log](reference/variants.json) preserves both readings, a comparison with Project Madurai, the selection policy and review status.

| Comparison of the two original datasets | Count | Decision |
| --- | ---: | --- |
| Exact pair | 1,230 | Retained |
| Equivalent after removing whitespace | 27 | Retained |
| Equivalent after also removing punctuation | 15 | Retained |
| Other character or wording difference | 58 | 49 retained and 9 replaced |

- Unassigned U+0BA7 occurred in 483, 851, 913, 957, 1118, 1192 and 1321. U+0BA6 occurred in 599. Kural 1117 repeated the fragment “க்குப்”. For each of these nine records the complete Wikisource pair was used verbatim. Project Madurai agrees with eight after ignoring spacing and punctuation. Its 599 also contains the unassigned character.
- All 100 differences await human review, including the nine selections. Of the other 49 text differences, Project Madurai agreed with the primary source on 36, Wikisource on 6 and neither on 7 after normalization. Prioritize 34, 49, 67, 330, 701 and 934 where both comparisons favor a different reading. No majority vote was applied.
- There were 49 differing chapter titles, including 12 differing only in spacing. Both titles are recorded. The import keeps the pinned Tamil title and maps by number and range. Chapters 71 and 110 legitimately share குறிப்பறிதல்.
- Both comparison texts duplicate the label 71 in [chapter 8](https://ta.wikisource.org/w/index.php?oldid=1531589). The second pair was aligned to 72 by position, checked against [Tamil Virtual Academy](https://www.tamilvu.org/slet/l2100/l2100pd1.jsp?auth_pub_id=35&bookid=31&pno=37). The pinned data has the correct numbering.

Representative checks include exact readings at [1](https://ta.wikisource.org/w/index.php?oldid=1531581), [129](https://ta.wikisource.org/w/index.php?oldid=1531599), [151](https://ta.wikisource.org/w/index.php?oldid=1531602), [305](https://ta.wikisource.org/w/index.php?oldid=1531627), [380](https://ta.wikisource.org/w/index.php?oldid=1531634), [381](https://ta.wikisource.org/w/index.php?oldid=1531635) and [1080](https://ta.wikisource.org/w/index.php?oldid=1531735). [1081](https://ta.wikisource.org/w/index.php?oldid=1531737) differs in word spacing. [1330](https://ta.wikisource.org/w/index.php?oldid=1892622) differs by a comma.

## Sample record for Kural 305

```json
{
  "id": 305,
  "chapterId": 31,
  "chapterNameTa": "வெகுளாமை",
  "bookId": 1,
  "bookNameTa": "அறத்துப்பால்",
  "line1": "தன்னைத்தான் காக்கின் சினங்காக்க காவாக்கால்",
  "line2": "தன்னையே கொல்லுஞ் சினம்.",
  "sourceUrl": "https://github.com/tk120404/thirukkural/blob/cf3ff6c5a73c23b4092913156830457caab65fd4/thirukkural.json#L3956-L3958",
  "sourceVersion": "cf3ff6c5a73c23b4092913156830457caab65fd4",
  "referenceUrl": "https://ta.wikisource.org/w/index.php?oldid=1531627"
}
```

## Editable guidance

[24 drafts](guides/drafts.json) reference 24 distinct exact-match couplets. Each contains one English, one Tamil and one Tanglish query, an original English meaning, an application, a practical step and two follow-ups keyed by destination guide ID. That gives 72 examples and 48 links. These are editorial drafts. **Zero guides have human approval.** See the [review checklist](guides/REVIEW.md).

| Theme | Draft verse IDs |
| --- | --- |
| Anger | 305, 304, 306 |
| Ridicule | 151, 156, 157 |
| Regret | 129, 655, 190 |
| Broken trust | 293, 505, 509 |
| Jealousy | 161, 163, 164 |
| Exam failure | 619, 391, 414 |
| Procrastination | 671, 672, 611 |
| Friendship | 786, 787, 788 |

The book is indexed by verse number. Guide identity is independent of verse identity so several goals can reference the same verse. Future retrieval can index the editable phrases and return stable IDs without generating literary text. No search model, remote service or database is involved.

## Reproduction

Run these commands from the project root with npm and a Node version compatible with the lockfile.

```sh
npm ci
npm run data:import
npm run data:check
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm run test:production
```

The [importer](../scripts/import.ts) downloads only the pinned JSON files and license. It checks the [input hashes and schemas](../scripts/book.ts), reads `kural[].Number/Line1/Line2`, joins [detail.json](https://github.com/tk120404/thirukkural/blob/cf3ff6c5a73c23b4092913156830457caab65fd4/detail.json) through section, chapter group and chapter ranges, applies the checked-in variant decisions and writes the validated output. Re-import leaves the guide file intact.

The initial comparison used the numbered lines of each Wikisource chapter, trimming outside whitespace and retaining interior spacing and punctuation. To recheck a chapter, open its revision with `https://ta.wikisource.org/w/index.php?oldid=REVISION`. Hash the UTF-8 JSON serialization of ten ordered arrays of the form `[id,line1,line2]` with no extra whitespace. The [offline check](../scripts/reference.ts) reconstructs each chapter using the recorded alternatives. This pins the comparison without relying on changing live pages. The Project Madurai comparison page had SHA-256 `6b0cb56e356f6cbc9b0068a8c6e0454b3643c652f3a3c02a9b8b02e6a65ddecc`.

Repeated imports produced byte-identical UTF-8, LF-terminated JSON with SHA-256 `9eb58c1815ffb39bb663f1687cab874db56c457d55f055a96f13748ea212f03a`. Ordinary builds check the local collection without redownloading the sources.
