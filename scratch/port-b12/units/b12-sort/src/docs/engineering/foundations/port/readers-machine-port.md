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

## Fixes

From the blind verification (`readers-machine-verify.md`): 17 checked, all real. 16 fixed, V13 in part, since the comparison is unit R's; none rejected. 129 tests pass, none skipped (113 before). This section stands over what is said above where they differ (decisions 3 and 5, the test count).

| Finding | Result | Why, or what changed |
|---|---|---|
| V1 | fixed | A held page gives way only to text of its own that this reading decoded; one it could not read keeps its text (`ksyp4z`). |
| V2 | fixed | `encrypted` is said for `password-required` alone; any other final failure is `reader-failed` with its code. On a later page it is `worker-failed`, owed, with the code on the page. |
| V3 | fixed | Encrypted ranges go by halves like the others. Where page 0 alone fails before anything is read, page 1 is tried once before the document is given up, so a worker that is down costs 8 calls. The old test's assertions still hold. |
| V4 | fixed | A page the worker did not answer for is `worker-failed` with `page-not-answered`, and owed. |
| V5 | fixed | Owed as `no-pdf-worker`, said on the page's record (`noPdfWorker`), whether or not the page has other text. It is the pages with undecoded text of a range the worker would have been asked for. The reason is no `PageUnread`, since such a page may hold text; so `completeness.ts` needs no change. One old assertion, that no worker and a failed worker count alike, is replaced: `cacyfj` says otherwise. |
| V6 | fixed | A page number beside an unread picture is no longer given to a recognizer, kept or not, so both readings give it the same. Where every text is kept, the earlier reading's digest stands (`HeldReading.provenance`); where none is known, `text-kept`. |
| V7 | fixed | `null` only where every page was read here; else from the first to the last page whose text it is. |
| V8 | fixed | `ReadingPiece.notes`, for every range after the first. |
| V9 | fixed | `beginReading` refuses a floor not from 0 to 1, and a size that is no whole number (stored as `null`, it passed every limit). |
| V10 | fixed | `refusal` is filled for the PDF worker and this program's reader; `FinishedReading.cut` says why the rest of a document is unread. |
| V11 | fixed | A first piece where a later one is due, the reverse, or a piece whose `next` is the cursor asked with, is `answer-mismatch`. |
| V12 | fixed | `source-unreadable` leaves the step pending, as elsewhere; any other refusal is in `FirstFacts.structureRefused`. The local reader opens the file afresh. |
| V13 | fixed in part | `PdfWorkerAnswer` has `undetermined`; the machine marks it on every page whose text is the worker's, and `null` as a mark that counts none. Left for unit R: see below. |
| V14 | fixed | Pages and pictures are stored as rows without names. Measured, JSON-escaped, 5,000 scanned pages with long rectangles: 1.2 million characters with one picture each, 1.9 with 13. Rectangles are bounded in characters too (16 for each of 65,536), marks to 1,024 a page. A piece's text (up to 2 MiB) is in the state until landed, so one 2 MB value cannot always hold it: the contract now says to store it in parts. |
| V15 | fixed | The held chain is parsed once; the pictures are put in order once. 2,500 pages asked of 5,000: about 0.1 s, against about 1.7 s for the chain alone. The test compares processor time with one page's. |
| V16 | fixed | A calibration's letter is checked, the worker's too before a conversion lowers it; an answer with no engine is `worker-failed`. Every part is checked as it is taken, so a chain that still cannot be composed is a defect and throws, as a stored chain that cannot be read does. |
| V17 | fixed | The keys are written by `canon package-keys`; one `failedWhy`. |

**Contract changes.** No other package's contract or code uses `found/reading` (searched `packages/*/*`), so no notice is needed.

| Item | Change | Finding |
|---|---|---|
| `PageRecord` | `noPdfWorker?: true` (optional, so that `rules/provenance.ts` stands) | V5 |
| `FinishedReading` | `owed[].why` also `no-pdf-worker`; `cut` | V5, V10 |
| `HeldReading` | `provenance` | V6 |
| `NoDigest` | `text-kept` | V6 |
| `ReadingPiece` | `notes` | V8 |
| `BeginRefusal` | `figure-refused` | V9 |
| `FirstFacts` | `structureRefused` | V12 |
| `PdfWorkerAnswer` | `pages[].undetermined` | V13 |
| Doc comments | `PageUnread`, `unreadStands`, `PageRecord`, `stateJson`, `PieceAnswer`, `AnswerMismatch`, `answerStep`, `Classifiable`, `StatedWhy` | V2-V14 |

**Owed by unit R** (`src/rules/`):

1. `mergePdfWorker`: take `undetermined` in its `answer`, add it to `failedIn(text)` in `tier2Wins`, and read `null` as not fewer (`0aqrrp`, `e9yzxn`). Until then the worker can win a page it decoded worse, though the page is marked. The marking stays in `src/machine/pages.ts`.
2. `compareProvenance`: where the scopes differ and both readings carry pages, the pages' own digests can say which changed; it answers `undetermined`. Since V7's fix this is met when a page is first unread and then decoded.

**Owed by `intake/acquisition`:** give the held reading's provenance; pass the PDF worker's code through as `code`; store each piece's `notes`.
