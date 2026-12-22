# `found/reading`, unit M: the step machine and the local reader

22 December 2026, branch `claude/readers-machine`. Built: every item of `contract.ts` is bound; `src/machine/**` (`state`, `begin`, `step`, `answer`, `pages`, `pictures`, `settle`, `account`) and `src/local.ts`. `package.json` and `tsconfig.json` gain `found/runtime-limits`. From the old `reading-pipeline`: `read`, `tier2Escalate`, `askMemberPerPage`, `tier3Extend`, `tier3SeedFrom`, `tier4Extend`, `stateOcr`.

## Tests

Package: 113 pass, none skipped (48 rules, 65 new); type check and Biome clean. A shared driver stores the state and reads it back between any two steps.

- **Kept, by behaviour:** ranges and their order (`pdf-ranges`), tier 2 asked for its own range (`r9-reader`), the OCR loop (`convert-ocr`: a page thrown, refused, of another engine, of the wrong page), the pages an earlier reading keeps (`transcribe` R30), tier 4's pages, encrypted files (`r8-liveness`), refusals with figures (`r10-refusals`), missing pages (`r10-recovery-notes`), failures that may pass (`r37`).
- **Dropped:** sentences, notes, bindings, HTTP status, accounts, budgets a request, storage and part assembly (`intake/acquisition`'s); classification; text and CSV windows (`found/formats`').
- **Added:** every begin, state, answer and stated code; halving; calibration; the state's size under hostile pages; the local reader.
- **Not proved here:** `localReader` over a real DOCX, text or web page, since those readers are stubs on this branch. One test compares it with `openDocument` directly, so it covers `text` when unit X lands.

## Contract changes

No package outside `found/reading` uses any of these items (searched `packages/*/*`), so no notice is needed.

| Item | Change | Why |
|---|---|---|
| `TranscriberAnswer.version`, `ReadPart` model `version` | `string` | asked by unit R (`y8tgfr`); one line of `rules-chain.test.ts` now passes a blank version |
| `PagesAnswer.producer` | removed | `PdfRangeReading.producer` says it |
| `HeldReading.chain` | may be `null` | a scan read with no OCR worker has no chain, and is the main case for `ocr-pages` |
| `HeldReading.pages` | `HeldPage`: a record with `units`, `words` | kept pages would count as none, and a whole reading of kept pages as `none` |
| `BeginRefusal` | `no-page-asked`, `page-not-a-picture`, `page-number-not-given`; `why` also `StepMisplaced`, `ChainStrengthens` | a request that could only be ignored, or would lose a page's own text, is refused |
| `classify` | moved from `FirstFacts` to `ReadingPiece` | a scan has no text in its first piece, so nothing could classify it |
| `StatedWhy` | `reader-failed`, with a code | a final failure that is neither the platform's nor the file's had no code |
| `FinishedReading.facts` | may be `null` | a reading of some pages does not know the document's facts |
| Doc comments | `refused`, `not-reached`, `PageRecord`, `ReadingState`, `stateJson`, `Counters`, `TranscriberStep`, `nextStep`, `answerStep`, `ReadingPiece`, `composeChain` | asked by R and the integration, or made to say what is kept |

`stateJson` could not keep "no text once landed": the page number beside an unread picture stays, cut to its glyphs past 64 characters.

## Notices

None is open on `found/reading`, which has no canon entry.

## Owed by other units

1. **Rules (R), and it matters.** `fleet/pdf-worker` (branch `claude/fleet-pdf`) leaves characters it cannot decode out of `text` and counts them in `pages[].undetermined` (`null` where it cannot tell). `mergePdfWorker` counts only U+FFFD and NUL in the text, so it always sees none: the comparison `e9yzxn` warns of. Give `PdfWorkerAnswer.pages` and `mergePdfWorker`'s `answer` that field, use it in `tier2Wins` and `undecodedIn`, and read `null` as not fewer. The machine passes the pages on as they are.
2. **Formats (S, X, T).** A piece whose reader the platform keeps ending cannot be stepped past, since only a piece gives the next cursor. The old code skipped a window. Until `found/formats` can skip, the rest of the document is unread: `failed` 1, `partial`, what was landed stands.
3. **`intake/acquisition`:** store `units` and `words` by page for `HeldPage`; take `classify` from whichever piece carries it; on a refusal after pieces have landed, discard them; on `cursor-differs`, begin again.

## Decisions

1. **The stored state is one JSON text behind a CRC-32 and a form name.** A changed state is refused without checking each field. *Cost:* it is no signature, and it is opaque in the database.
2. **Counts, words and chain are made from the page list at every piece,** never kept by hand. *Cost:* some work each page, small beside the step itself.
3. **State size:** a digest and about ten numbers a page, about 200 bytes: near 1 MB at 5,000 pages (an estimate, not measured). A picture still to be read keeps at most 16 marks (then one a reason, counts summed), and all of them together 65,536 rectangles (then `null`).
4. **Limits:** a file over its format's row is refused before a reader is asked; a PDF over 5,000 pages (`63h1kb`) once its pages are counted.
5. **Halving:** 100 pages to one takes 7 failures; inside a failed range the asking goes on by halves. If page 0 alone fails before the pages are counted, page 1 is tried once before the document is given up.
6. **A range beginning elsewhere is `answer-mismatch`,** not dropped, so a caller sees it and does not loop. An OCR answer about another page is `worker-failed`, owed.
7. **An engine's letter is lowered to the conversion's** where that is weaker. `cbkx1t` would otherwise refuse the whole chain.
8. **An unnamed engine, or one with no version, is `worker-failed`**; an unnamed model's answer is left out.
9. **A model is asked for at most `reading.ocr_pages` (24) pages a step.** *Cost:* several calls for a long request.
10. **On a re-read, a page that had text keeps it** when it cannot be read now.
11. **A PDF in which no page is found is refused** (`pdf-unreadable`), not called empty.
12. **Local reader:** one open document, one step at a time, let go after its last piece.

## Questions (all technical)

1. **`x48v7a`: is a page read in part "whole"?** A page with text and some undecoded characters, or with lines under the floor, is not counted against completeness, as in the old code and as `Counters` is worded; its marks and `words` say so. One bad bullet glyph would otherwise make most PDFs partial. Recommend keeping it, and saying so in the package's entry.
2. **`jnzxdh`, `vv43kp`: a page whose layer shows only white space beside a picture** is no picture page by `picturePages`, so the OCR worker is not asked. It is stated owed (`not-reached`), and a member may ask for it. Recommend that `picturePages` take it.
3. **`x48v7a`: does an unread picture in an office document make it partial?** Built so (owed), as for PDFs. Recommend keeping it.
