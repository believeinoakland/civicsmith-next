# fl22-s, findings of the check

V1 defect. packages/slice/content/src/content.ts:53, packages/intake/text/src/passages.ts:256.
Whether words are kept is judged by the place asked for, not by the places of the words given. Where nothing stands just at a place, `partsAt` gives the units around it: for a region of a PDF page with no OCR line inside, the whole page's text (passages.ts, `pageWhole`); for a shape or a run, its slide's or paragraph's unit. So a place beside a kept text is answered with the kept text's words.
Run (check/probe.cases.ts, "rect content"): a born-digital page of "KEPT SECRET CLAUSE" and "ordinary words"; a paywalled standard's text declared at rect [0,600,600,800] of page 0. `readText` refuses the assistant (`not_a_session`). The assistant's `proposeCitable` of rect [0,0,600,100] with the quote "ordinary words" succeeds (`wordsWider: true`), and its `readContent` of that piece answers "KEPT SECRET CLAUSE\nordinary words". On the same place, guessed words get `quote_absent`, so it also tells which words stand there (making.ts:243 has the same test). `passageText` has the same test and the same parts (read, not run).
Breaks 5cajqx; the contracts of readContent, proposeCitable and passageText.

V2 defect. packages/substrate/norms/src/kept.ts:55.
Kept places are held by the document's id alone, so another document with the same bytes counts as holding no kept text.
Run (check/probe2.cases.ts): one file brought in twice, the first limited to a project, so two documents; the standard declared from the second. The assistant's run in that project reads the second without the kept paragraph, and the first whole, "KEPT SECRET CLAUSE." with it.
Breaks 5cajqx: it is the text that is kept, not one holding of it.

V3 gap. packages/substrate/entities/src/resolve.ts:492 (`resolutionsFor`; `namingDocuments` gives the strongest resolution's reference too).
A way out that design.md's table leaves out, with no notice on the package. It admits the assistant and answers every reference held for a document with `Reference.text`, `name`, `key` and the passage, which a reader took from the document and no member stated. The change treats the same references as kept in `findInThis` (find-in.ts:146), and raised a notice for the like in `contentOf`. Read in the code, not run.
Breaks 5cajqx; task point 1 (every way out).

V4 gap. packages/slice/contradiction/src/sight.ts:331-351.
`passageText` now refuses with `not_a_session`, which `#notGiven` doesn't know: its default answers `not_read` with `readInPart: true`, so the assistant is told that nobody read what stands at a place that was read whole. Reached where a side's place (an amount's passage, or a rule of a norm that isn't kept) touches a kept text. No notice on slice/contradiction says so. Read in the code, not run.
Breaks 8ghvb1; the meaning of `WordsAbsent` in slice/content's contract (`not_read`: nobody read what stands there).

V5 gap. packages/substrate/norms/src/kept.ts:36.
A wrong declaration is undone only where a later norm of its line holds the same passage. Where the mistake was the passage or the document itself, the correction names another, so the place first named by mistake stays kept from the assistant for good, though it is no standard's text. Read in the code, not run.
Breaks d369t4 as the item's own contract applies it (a wrong declaration is corrected by the norm that supersedes it).
