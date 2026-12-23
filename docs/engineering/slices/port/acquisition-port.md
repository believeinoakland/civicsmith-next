# `intake/acquisition`: report on the code

23 December 2026, branch `claude/s-acquisition`. Written to the contract as merged. The old `extraction` and `calibration` were read for their edge cases and bounds; little was lifted.

**Done.** Every item of the contract is bound: the state of a document's text; reading, by `found/reading`'s machine; reading again, whole, by pages, by pictures and by a model; one picture beside the text; what a document names and says; parts interpreted once asked; readings proposed and stated; comparing captures; calibrations; the feed, the slots, forgetting, and putting back. The spine is in the package's `CLAUDE.md`.

## Contract changes

| Item | Change | Why | Users |
|---|---|---|---|
| `startAcquisition` | the refusal's detail is `{ package, packageCode }` | a detail named `code` meets the refusal's own | the composition root |
| `ACQUISITION_READINGS`, `acquisitionRebuild` | new | the export asks a reading of every table that travels; a copy put back makes its search words again | the composition root |
| `interpretCited` | answers a promise | the alarm it sets is awaited (`kr2j97`) | none yet; `slice/inquiry` will |
| `withdrawStated` | answers `StatedWithdrawn` (new): `holds` is `null` while the document is out of use | it is the member's to withdraw, and the document says nothing (`81qzj2`) | none |
| `forgetText`, and `DocumentForgetter` of `intake/capture` | gain `hold`, the hold's answer | without it a forgetter can leave no tombstone through the store | `intake/file-safety` (takes four, type-checks), `slice/find`, `slice/content` |
| `fleet/ocr-worker`: `PageRequest.picture`, `PageReading.cap` and `measuredBy` (now nullable), refusal `picture-not-taken` | one picture, by its rectangle or its member's digest | `xn4v9a` | acquisition alone |
| `intake/capture`: `documentsAt` | new: the documents of an address, with no sight | see "Landing" | acquisition alone |
| `slice/content`: `forgetContent` | takes `hold` as well | it leaves tombstones | none yet |
| `found/reading`: `readPicture`, `PictureGiven`, `PictureRead` | new | the judgment of one picture | acquisition alone |
| `found/formats-container`: `readContainerByRanges` | new, moved from `found/formats` | the OCR worker reads one member without the file | `found/formats`, `fleet/ocr-worker` |
| `found/recognisers`: `AssessmentWhy` | three codes for rows | what the civic readers' comparisons say | acquisition alone |

## Tests

**98 in this package**: 88 cases in workerd over the real `intake/capture`, `intake/file-safety`, record, registries and kernel, with workers that answer as a case has them; 10 in plain Node. Four were added in the changed packages, and a row to a fifth. All pass, as do the tests of the six other changed packages; `biome check` is clean, no citation is stale, and 12 packages that depend on these type-check.

*Old tests:* 61 files, 463 tests, triaged by file and title, not line by line. 25 files (139 tests) are dropped whole: migrations of old rows, the old ledger, relays and their envelopes, words, module lists. The other 36 files (324 tests) mix behavior that stands with forms that don't (HTTP codes, ops of the old wire, pieces the ledger owes, listeners in module order). What stands is proved anew by the cases here, not test for test; no old test was copied.

*Not tested:* the real PDF and OCR workers behind this package (their own tests do); a file held in parts or near the largest size, memory included; and the codes `words_lacking`, `engine-differs` and `below-floor` as this package tells them. The staff roster, the organization chart, two of the three court registers and the budget book run only through their refusal and their own package's tests.

*Found by testing, and fixed:* a run that stopped between landings lost what it had read and began again without end; a whole reading made again dropped the pages an engine had read; a register a member fetched was never read, since nobody told its reader so; a looked-up name was logged so that nobody could see it.

## Notices taken

`nhqf49fde` (`x48v7a`), `nx48yt991` (`2kmeh7`), `npq6qkbp1` (`63h1kb`), `n4qb2kpry` (`0ndpa4`), `n8e4nx8y8` (`jnzxdh`), `nxtrhbmj7` (`xn4v9a`), `n8ty132v2` (`m7q03v`), `nzvxr9jn1` (`pv4be6`), and the contract notices `n9nathq6r`, `nwmcrzfkp`, `n64v4nz08`, `ndyvzrf38`, `nj7vc1q2p`. Met in code, or asking nothing of it. Closed as this landed, see "Landing".

## Decided here, each with its tradeoff

1. **A picture beside the text is read by one rule,** not as a purpose of the machine: one call, one judgment, one write. *Against:* a second place that judges an engine's lines.
2. **An office file's pictures are named by their member's digest,** and the document stops being read in part only when every one is read, since `found/formats` does not say which member a place shows. *Against:* one unread keeps every place listed.
3. **A page read again gives the reading a new id at its first landing,** so what cites it hears once; a whole reading lands beside and takes over at its end. *Against:* a large document is held twice for a while.
4. **A run stops only after a piece lands.** *Against:* one may pass its 20 seconds by a piece's length.
5. **A page that ends the program three times is given up as settled,** as `found/reading` has it; the member asks for a whole reading to try it again. *Against:* it cannot be asked for alone.
6. **No floor on an engine's confidence** (`CONFIDENCE_FLOOR`, null), as before: none was measured. *Against:* faint text is shown, labeled.
7. **A drift is judged by the same probe alone,** otherwise "incomparable". *Against:* a new probe raises nothing.
8. **Dates are drawn only where the kind's reader says what the date is of.** *Against:* few kinds do.
9. **An agenda's files are found by the link shapes of the profile's systems,** and tied only where both are in use; they are looked for again as a document at one of the agenda's links comes into use. *Against:* that is asked of every interpreted agenda, once a batch.
10. **"A member fetched it in their own browser" is capture's `own_browser` alone,** for a fee-bearing register. *Against:* one saved and uploaded as given is not read as a register, nor is one Civicsmith fetched signed in, at a member's act, which `x05tda` and item 289 allow; that widening is in `OWED.md`.
11. **Files that are not web pages are compared by their text, all of it;** a list read in part by its substance. Two are told as the same only where all the text of both was read, a picture beside it aside. *Against:* a moved picture is no change.
12. **Bounds,** all in `values.ts`: tried again after 2, then 15 minutes; a claim of 15 minutes; a kind's reader is given 4 million characters; a workbook's hidden parts are looked for up to 20 MiB, and otherwise it says it did not look.

## Questions

None for Bob, and none on the canon.

## Left for others

- **The composition root:** name this package among capture's `forgetters`; register `ACQUISITION_READINGS` and `acquisitionRebuild`; give `textReader` to `substrate/ties`; bind `READING_WORK` and `ACQUISITION_ITEMS`; route a proposal's work; read `packageCode`.
- **`slice/find` and `slice/content`:** the index and the listener, without which nothing is read. `slice/content` also answers the record's passages through `citedFacts`. **`slice/assistant`:** the transcriber.
- **`found/formats`:** an unread picture's place naming its member (decision 2).
- **The edge:** words for the codes.

## Fixes

After the blind check (`acquisition-verify.md`): 29 findings, all fixed, none rejected. Each defect and gap has a case but V20 and V21, which are of memory alone and have one for the bound on cells. New cases are in `faults.cases.ts` and `places.cases.ts` unless another file is named.

- **V1, V2** fixed (`comparing`): the whole text is digested; two captures are the same only where all the text of both was read; where they differ and one passes 4 million characters, `not_compared`. *Kept:* a photograph nobody read beside read text keeps none from being the same, as the contract has it.
- **V3** fixed: the reader of the kind, the names, the digest and the look are made again as pages read again or transcribed end.
- **V4** fixed: a whole reading begun again is cleared first; one of some pages goes on from the reading that holds them, and asks no model twice for a page.
- **V5** fixed: a picture's words count with the page that shows them, and an answer never runs on past the limit.
- **V6** fixed: a request goes behind the others after each page or picture. *Order kept:* what serves an objective's gap still goes first (`pnt2q9`).
- **V7** fixed: after three tries the end is written without the kind's reader (`reader_failed`); if that fails too, it is tried daily, and `stalled` says so. A part's kinds are written one by one; the one that ends the program three times is `not_done`, `reader-ended`.
- **V8, V18** fixed: a quotation is looked for to the end of its place, over the seams of its pieces, with whether a machine read any of it. *Against:* one quoted of a whole long document is a walk over all its text.
- **V9** fixed: what has no paragraph follows the paragraphs with no place, and takes none from them.
- **V10** fixed: a name in a sheet has its row, or the cell its reader names. Cells are named from where a sheet's rows begin, not always from column A. Names of one part past a million characters are `not_done`, `names_over`, since one row keeps them.
- **V11** fixed: a table's and a cell's place are found by the cell its paragraphs stand in.
- **V12, V13** fixed: both ask whether the document is in use.
- **V14** fixed: see the contract change.
- **V15** fixed: a reason that lands meanwhile leaves the dates waiting.
- **V16** fixed (`comparing`): where both captures came from a member's own browser.
- **V17** fixed: the first the record held of the bytes that the caller may see, in use or not.
- **V19** fixed: the text stops where the cells do, `ofPart` is said, and the log's bound is the characters given.
- **V20** fixed: a page to be transcribed is cut from its file by ranges; two web pages are compared by markup up to 8 MB each, and past that by text, which then settles no sameness; cells are read of a file up to 20 MB, and past that refused (`cells_unreadable`; the part says `limit.table.bytes`).
- **V21** fixed: both walk a few hundred units at a time.
- **V22** fixed: see decision 9; of several documents at an address, the latest in use is taken.
- **V23** fixed (`measuring`): only a measurement of the version in use counts, and a new version is owed at once.
- **V24** fixed: tried again as a step is, then `reader_failed`; never read as plain text.
- **V25, V26** fixed: a cut reading is put back and read again; `edges` asserts each budget line's cell.
- **V27** fixed, but for `words_lacking`. It found that `document_over_limit` was never told, `found/formats` naming the figure `limit`; mended.
- **V28** fixed: see the contract change. **V29** fixed: removed; one list of what costs no text.

**Found besides, and left to others.** `kernel/ops` passes no detail of a refusal but `items` and why (its contract says so), so details this contract promises do not reach a caller of an op: the reader's code of `cells_unreadable`, the cell of `table_malformed`, the field of `measurement_malformed`, the bounds of a place. `found/formats` reads a workbook's cells only from the whole file; a reader by ranges would lift the 20 MB of V20, within the 50 MB a spreadsheet may have.

## Landing (23 December 2026)
`main` was merged in with no conflict. `kernel/record` now registers the edge kind `cites` itself, so the cases' world no longer does. The whole tree type-checks. Tests were run of what both sides or this step changed, and pass: all of this package's, now 98 with one new case, and all of `intake/capture`'s after the merge, then its cases of facts again after the change below. `ci` runs the rest.

**A defect found here and fixed.** This package kept each document's address and name for itself, in a table that is exported. When a member marks a paid result, its address is cut back in every place that kept it (`pv4be6`), but capture could not reach this copy, so the words the member had searched for stayed in it. No address or name is kept here now. Capture is asked each time: `documentFacts` for a document's own, and the new `documentsAt` for the documents of an address, which an agenda's files are found by. A document whose address was cut back is at no address. Of several documents at one address, the last served is now taken, not the last to come into use, and addresses are compared in capture's normalized form.

**Notices.** All 16 on this package were read and are closed with the pull request: the 13 above, and three more that ask nothing of the code.
- `n9j4f7xjp` (`72p2gr`): recording a reply may start a planning run. Nothing here starts one.
- `n55tcm4d3` (`arfq6z`): the log keeps no words of a web search. Only the internet level changed; this package logs at the other two.
- `nwya5v2b0` (`n8zqgv`): a file never scanned goes before every scan. That is file safety's order, not the order of reading.

**What `slice/content` now has.** Every package it depends on has its code. From this one: `citedFacts`, `passageText` and `registerReadingListener`; `DocumentForgetter` now gives `forgetContent` the answer on a hold, which its tombstones need. What its notes said blocked it is on `main`: `connectionFrom` in `substrate/ties`, `NotCitable` in `kernel/record`, and a space of its own for each owner's derived files in `kernel/store`. **It still waits for nothing below it.** Until it registers its listener, and `slice/find` its text index, no document is read in a running team; its cases can register a stand-in for the index. Reading a document in the member's own language needs `slice/assistant`'s translator, which it has a slot for.

Nothing here is Bob's to answer.

## Text for harvest map §6
Recorded as item 392.

> **What a captured document contains, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/acquisition-port.md`, which holds every other point with its tradeoff). (a) *An office file is said to be read in part until every picture in it is read,* since the reader does not say which picture a place shows (`x48v7a`). *Tradeoff:* one unread keeps every place listed. (b) *No floor on how sure an engine must be:* above the legibility limit (`vv4y3c`), what it read is shown, labeled. None was measured, and `r90enf` has nothing to act on while none is set. *Tradeoff:* faint text is shown with its mistakes. (c) *An engine is called worse only by the same test pages as before* (`cqntre`, `hpv385`). *Tradeoff:* new test pages raise nothing at first. (d) *A register behind a fee is read as one only where a member fetched it in their own browser,* the session's own limit, narrower than `x05tda` and item 289, which ask only for a member's own act with a valid account of theirs or the team's. *Tradeoff:* the same page stays plain text where it was saved and uploaded, and where Civicsmith fetched it signed in, at a member's act. Nothing technical stands in the way of that second one, and widening it is owed (`OWED.md`). (e) *A page that ends the program three times is given up,* until a member asks for the whole document again. *Tradeoff:* it cannot be asked for alone. (f) *No address is kept beside the text:* capture is asked, so that a paid result's search words stay whole nowhere in this package (`pv4be6`). *Tradeoff:* one more read each time.
