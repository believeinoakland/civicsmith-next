# `found/reading`, unit M: blind verification of the step machine and the local reader

22 December 2026, commit `f34b255`. Read: the package's contract, source and tests; its dependencies' contracts; every canon entry they cite, `dgh7f2` and its three groups; the four standards groups. The package's tests were not run again. Findings were seen with probes that drive the contract's own functions, except where they say they were read, estimated or extrapolated. Paths are under `packages/found/reading/`.

**17 findings: 9 defects, 7 gaps, 1 standard.**

## Defects

**V1. A document read whole again loses a transcribed page's text when this program's reader fails on that page.** `src/machine/pages.ts:120` (through `landUnread`, 170)
- A held page is kept only if it still looks like a picture. A page landed by `landUnread` has no marks, so its held text is replaced by nothing.
- *Evidence:* a scan page held with OCR text; on the re-read any range holding page 1 answers `ended`. Page 1 lands `reader-ended`, `kept` is empty, its unit is gone, `skipped` 1, and `owed` is empty. A held page whose range now marks it `page-unreadable` is lost the same way.
- *Breaks:* `ksyp4z`; contract `ReadingPurpose` "whole": transcribed pages "are kept under the chain they were read by".

**V2. An encrypted PDF whose worker fails for any reason is stated `encrypted`.** `src/machine/pages.ts:355-358`
- *Evidence:* final failures `worker-unreachable`, `over-worker-bound` and `digest-mismatch` each finish as `{ why: "encrypted" }`. The code is lost and nothing is owed.
- *Breaks:* `ksyp4z` (recorded with its reason); contract `StatedWhy` "encrypted": it opens only with a password, or no PDF worker is installed. The test at `test/machine-pages.test.ts:311` tries only `password-required`.

**V3. One page that ends the PDF worker costs an encrypted document its whole range, or the whole document.** `src/machine/pages.ts:353-359`
- Encrypted ranges are never asked for again in halves.
- *Evidence:* 150 pages, page 120 ends the worker: pages 100-149 are all `reader-ended` (`skipped` 50). When page 0 ends it, the whole document is stated `reader-ended`. The test at line 330 fixes this behaviour.
- *Breaks:* contract `answerStep`: a failure "costs what it was about and no more", "in halves until one page alone is stated unread"; `x48v7a`.

**V4. Pages the PDF worker did not answer for are settled as `encrypted`, not owed.** `src/machine/pages.ts:374-377`
- *Evidence:* two encrypted pages, the answer is about page 9: both land `encrypted`, `owed` is `[]`, `skipped` 2.
- *Breaks:* contract `answerStep`: "an answer about pages not asked for is dropped and its pages stay owed".

**V5. With no PDF worker, the pages that needed it are not listed for a later read, and the reading can say `whole`.** `src/machine/pages.ts:64-72` (`unreadOf`), `src/rules/completeness.ts:17`, `contract.ts:105`
- *Evidence:* `workers.pdf` false. A page of 2 glyphs and 9 undecoded runs gives `whole`, `owed` `[]`. A page of undecoded text alone is `undecoded`, counted `skipped`, `owed` `[]`.
- *Breaks:* `cacyfj` (provisional): such pages keep their marks, "the reading says so, and the document stays listed for a later read". The fix needs a contract change (a reason of its own, owed) and `rules/completeness.ts`, which is unit R's. No code cites `cacyfj`.

**V6. A re-read that finds the same text is not compared as the same.** `src/machine/settle.ts:43-65,121`, `src/machine/pages.ts:160-164`
- Kept pages are left out of what a recognizer is given, while the scope still says all of the document.
- *Evidence:* four pages, one typed and three scans, read twice with the same answers: `compareProvenance` gives `differs`, `changed: []`. For a scan whose pages are all kept, the reading is `whole`, tier 3, 4 words, yet `noDigest` is `no-text-read`; the comparison is `undetermined`, `scopes-differ`.
- *Breaks:* `7kjcr1`, `yb20jr`; contract `NoDigest` "no-text-read": "Nothing gave any text"; `Classifiable.scope`: `null` for all of it.

**V7. `classify.scope` says "all of the document" when it is not.** `src/machine/pages.ts:164`, `src/machine/pictures.ts:127-132`
- *Evidence:* a typed page and a scan: the first piece's classifiable holds page 0 alone, with scope `null`. A model asked for pages 0 and 5 of six, 1 to 4 unread: scope `null`.
- *Breaks:* contract `Classifiable`, `ReadingProvenance.scope`; `yb20jr`.

**V8. What a PDF's reader notes after the first range is dropped.** `src/machine/pages.ts:220-233` (`counted` returns early)
- `PdfRangeReading.notes` holds each range's own notes (`over-bound` with its figure, `stream-over-bound`, `form-stream-undecodable`, `text-extraction-error`). Only the first range's reach a piece.
- *Evidence:* 150 pages, the second range noting `over-bound`: neither its piece nor the finished reading holds it, and the reading is `whole`.
- *Breaks:* `rvqh7x`: "a file over one is stated with its figure. Nothing is silently truncated". `ReadingPiece` has no field for it, so the contract changes.

**V9. A confidence floor of `NaN` or infinity becomes "no floor" once the state is stored.** `src/machine/state.ts:323` (`stateJson`), `src/machine/begin.ts:98`
- *Evidence:* floor `NaN`, never stored: the page's text is discarded, as `rules/ocr.ts` intends. Stored between steps, `NaN` or infinity: the text is kept, since JSON writes `null`.
- *Breaks:* `r90enf`; contract `ReadingState`: plain data that may be stored between two steps. `beginReading` checks no figure it is told.

## Gaps

**V10. A failure's code is lost in two places.** `src/machine/pages.ts:319-349`, `src/machine/answer.ts:93-95`
- A PDF worker's final failure on an ordinary page leaves `refusal: null`, though `PageRecord` promises "the code its worker refused or failed with". A document whose reader fails after its first piece finishes with `failed: 1`, `stated: null`, and neither its code nor `ended`.
- *Source:* `ksyp4z`: "recorded as such with its reason". `test/machine-pages.test.ts` does not look at `refusal` for tier 2.

**V11. The first piece of a document answered twice is taken as its second.** `src/machine/answer.ts:83-103`
- *Evidence:* after piece 0 is landed, the same first answer is accepted: unit 0 again, `written` 2. `head` is not `null`, which a later piece's never is, so it can be told apart. By reading, a piece whose `next` is the cursor asked with would loop for ever.
- *Source:* contract `PieceAnswer` (`head` and `structure` "`null` after it") and `AnswerMismatch`; `x48v7a`. No test answers a piece twice.

**V12. A structure that could not be read for a passing reason is lost for good.** `src/local.ts:91`, `src/machine/answer.ts:101-114`
- *Evidence:* `structure` refused with `source-unreadable` beside a good first piece: the reading ends `whole` with every fact `null`, and the refusal is in no output. Elsewhere that code leaves the step pending.
- *Source:* `found/formats` `DocumentCode`: "The one refusal that may pass on a later try"; `8ghvb1` (undetermined with its reason).

**V13. An undecoded count the PDF worker gives is dropped, so an encrypted document reads as whole.** `contract.ts:372`, `src/machine/pages.ts:360-372`
- `fleet/pdf-worker` on `main` answers `undetermined` for each page (`null` where it cannot tell) and leaves those characters out of `text`. `PdfWorkerAnswer` says it is "in the shape its contract gives" and lacks the field; `mergePdfWorker` looks for U+FFFD, which that worker does not write. *Evidence:* one encrypted page answered with two words and `undetermined: 40` reads `whole`, words 2 of 2, no mark. The port report names the merge half as unit R's.
- *Source:* `e9yzxn`, `0aqrrp`, `8ghvb1`.

**V14. The state of a long scan is twice the size reported, and can pass 2 MB.** `src/machine/state.ts:323`
- *Measured:* 5,000 scanned pages with one picture each: 2.0 million characters at the peak (the port report estimates near 1 MB). The rectangles alone may reach 65,536, which would add several MB (estimated). From my own knowledge, a Durable Object's largest value is 2 MB, so one row may not hold it.
- *Source:* contract `stateJson`: "a digest and a few numbers each". No test bounds a long document's state.

**V15. Work that grows with the square of the pages.** `src/machine/begin.ts:139-175` with `account.ts:80`; `src/machine/step.ts:44-50`
- `beginReading` for `ocr-pages` over pages holding page numbers parses the whole held chain for each page, in one synchronous call: 56 ms at 500 pages, 194 at 1,000, 864 at 2,000 (about 5 s at 5,000, extrapolated). `nextPicture` searches all pictures for each page in `first`: with 5,000 in `first`, a 5,000-page scan's steps take 44 s in all, against 6 s without.
- *Source:* the task's bound on hostile input; `kr2j97`, `56px7a`.

**V16. A chain that cannot be composed is given as no chain.** `src/machine/account.ts:61-62`, `src/machine/pictures.ts:300-306`
- `chainOf` turns a refusal into `null`, and the calibration check passes `cap: null`, so it never tests the letter. *Evidence:* a calibration whose letter is `"a"` gives a reading that is `whole`, holds text, and has chain `null`. An OCR answer with no `engine` makes `answerStep` reject. Both need a value outside the declared types.
- *Source:* `33jd38` ("neither absence stands in for the other"); `z4kz1j` (outside data is checked where it enters); contract `answerStep`: an engine that does not name itself "is a failure".

## Standard

**V17. The package's `CLAUDE.md` lists no keys, and says its canon entry is not folded.** `CLAUDE.md:7-12`
- `dgh7f2` was folded on 22 December 2026 and implements `evj2v6`, `axwkf7` and `da01nk`. `canon package-keys packages/found/reading` writes the four lines; the sentence before them must change too.
- *Breaks:* `s6cae3`. Also, `gaveUp` (`src/machine/answer.ts:26`) and `failure` (`src/machine/pages.ts:235`) are one function written twice.

## Checked, with nothing found

- Halving of ordinary PDFs, partial ranges, order of pages, and landing the same piece twice. An OCR answer about another page is `worker-failed` and owed.
- No mutable module state, clock, randomness, SQL, old ids or `TODO`s. `biome check` is clean and `canon stale --local` lists nothing.

## Not verified

- `localReader` over a real DOCX, text, web page or sheet, and a cursor resumed there after a cut: those readers are stubs on this branch (`reader-absent`). They need a test once the readers are merged.
- An `ok` OCR answer rated under a fifth legible is kept as partly legible (3 of 100 words tried). `fleet/ocr-worker` refuses such a page itself, so this is noted and not counted (`vv4y3c`).

While verifying, I ran `canon package-keys`, which rewrote `CLAUDE.md`. I restored the committed file at once; the tree holds no change but this report.
