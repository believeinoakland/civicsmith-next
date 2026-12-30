# Integration of the document readers and `found/reading`

22 December 2026, branch `claude/found-readers`. Two stages. The second, which completes the work, comes first; the first stage's record follows it, and what it lists as owed is met unless listed here.

## Second stage: the readers and the machine

Merged, in order: `readers-docx` (W), `readers-pptx` (D), `readers-odf` (O), `readers-rows` (T), `readers-web` (H and X), `readers-machine` (M), then `origin/main`.

**Conflicts.** `contract.ts` of `found/formats`, between rows and web: both sides' words, codes and fields are kept (`DocumentTotals` has `dialect` and `encoding`). `test/open.test.ts`: the list `ABSENT`, now empty, so it, its test, `readerAbsent` and the code `reader-absent` are gone. No other conflict. `tsconfig.json` and the lockfile merged whole.

### Changes made for the units

| Asked by | Change |
|---|---|
| D | OpenDocument decks give a slide's text boxes right after the slide, then all notes, then all comments, as the contract now says for both kinds of deck. A shape with `draw:display="none"`, or in such a group, is a unit of its own, hidden, and an envelope item, as in PowerPoint. |
| W, D | `src/pager.ts` no longer spreads a long list into a call, and lets a section's elements go once its units are made. |
| W | An archive's listing is kept for as long as the file is open, so a package of many damaged parts is listed once. |
| W, T | `scanPart` states a part whose root element never closes, for every office format; the three copies of that check are gone. A deck's main part cut short now says so beside `slide-order-unread`. |
| W, D | `sameName` is written once, in `src/office/parts.ts`; it was in four files. |
| O | `PartPlaces` takes two names told apart only by the white space around them for alike. |
| H and X | `found/runtime-limits` gains `reading.page_tokens`, `reading.page_names` and `reading.page_tag`, the figures unchanged. |
| M, on R | `mergePdfWorker` counts the characters the PDF worker left out of its text (`undetermined`). Where the worker cannot tell (`null`), tier 2 is not taken for the better, but on a page tier 1 failed on whole, where any glyph makes its failures fewer. |
| the merge | `found/reading` counts `furniture-kept` as nothing unread, since the whole page was read. A format with no row in the registry, which only a caller's error gives, is `reader-failed`, `format-unknown`; `openDocument` throws for one. |

**Contract changes since the units' reports.** `found/formats`: `DocumentCode` loses `reader-absent`. `found/runtime-limits`: three names. `found/reading`: `mergePdfWorker`'s answer has `undetermined`. `substrate/analysis` uses none of them.

### Checks

Type check: every package, before and after `main` was merged. Biome: clean on what changed. Tests run, for the packages two branches or this integration changed: `found/formats` 348 of 348, `found/reading` 130 of 130, `found/runtime-limits` 25 of 25; and after `main` was merged, which had changed the workbook's reading, `xlsx.test.ts` and `ods.test.ts`, 51 of 51. Everything else is left to `ci`. Three assertions changed: the deck cut short says one thing more (above); the order of an OpenDocument deck's units; and the code for a format with no row.

### Left open, each needing work of its own

1. **ODS keeps its own reading** of the manifest, `meta.xml` and embedded files, beside `src/odf/package.ts`. They differ in what they state (an absent `meta.xml` is stated for ODT and ODP, not for ODS), so joining them changes answers.
2. **`found/formats-container`:** `readPartPieces` answers `over-inline-bound` over 256 MiB unpacked though it holds no member whole, so a sheet of about 900,000 rows by 10, within the published 50 MB, is refused with the figure. It should be held to `limit.archive.member_bytes`' standard, once the time is measured.
3. **Memory of a large Word body:** 80 MB of XML ran out at 128 MB and passed at 160 MB before the pager let its elements go. Measure again.
4. **`found/formats` cannot skip a piece** whose reader the platform keeps ending; the rest of the document is then stated unread.
5. **`compareProvenance`:** where the scopes differ and both readings hold pages, the pages' own digests could say which changed; it answers `undetermined`.
6. **`intake/acquisition`, when it is built:** store `units` and `words` by page for `HeldPage`, the held reading's provenance, and each piece's `notes`; take `classify` from whichever piece carries it; on a refusal after pieces have landed, discard them; on `cursor-differs`, begin again; pass the PDF worker's code through as `code`; take a text's encoding from `totals.encoding`, and a delimited file's dialect from `totals.dialect`, before the head's; let automatic retries pass over owed pages whose `why` is `refused`.
7. **Readers of `.doc` and `.xls`** (`xycnc7`): no unit has them. The beta needs them.
8. `spine.test.ts` keeps cases the readers' own contract tests now also prove.

### Questions, all technical, for the coordinator

Contract changes:

1. A defect in a reader's own code is answered `part-malformed`, as if the file were damaged. *Recommend* a `DocumentCode` `reader-failed` (`19f91f`, `ksyp4z`).
2. `8ghvb1`: a symbol font's own characters are left out with nothing stated. *Recommend* an `UnreadCode` `symbols-unread` with a count.
3. `x48v7a`: alternative text of pictures is neither read nor stated, in Word, decks and OpenDocument. *Recommend* one `UnitKind`, `picture-text`, for all of them.
4. `vkfdk1`: Word text formatted as hidden is read as body, unmarked. *Recommend* that `Unit.hidden` cover a paragraph wholly hidden.
5. `x48v7a`: automatic list numbers in Word, and the words of SmartArt and charts, are not read; the first is not stated either. *Recommend* a later unit.
6. Should `readCells` give the text of a cell a merge covers, as the document reading does? *Recommend* yes.
7. `63h1kb`: `office.retained_objects` (250,000) refuses an OpenDocument text of about 250,000 paragraphs that is within the published size. *Recommend* raising the row once measured.
8. `vv43kp`: a page whose layer shows only white space beside a picture is not asked of the OCR worker. *Recommend* that `picturePages` take it.

For canon folds, each built as recommended:

9. `6zw72x`: the furniture rules of web pages, and that a page of too many tags is read whole.
10. `66ax1y`: an OpenDocument file's properties and embedded files are now opened.
11. `t6wzfm`: names DOCX alone; ODT too.
12. `qna2sa`: for a plain text or a web page, one encoding and a count of replaced characters is enough.
13. `x48v7a`: a page read in part is not counted against completeness, and an unread picture in an office document makes it partial.
14. A slide that a wholly read order leaves out is given as hidden (`vkfdk1`).

Questions 2 to 7 of the first stage, below, stand as they were.

## First stage

22 December 2026, branch `claude/found-readers`. Merged, in order: `claude/readers-spine` (unit S), `claude/readers-places` (units P and F), `claude/readers-rules` (unit R), then `origin/main`, so that the branch can merge there and the next units start from it.

### Conflicts

One, with `main`: `packages/found/formats-pdf/src/bounds.ts`. Both sides are kept: `main`'s six ceilings read from `found/runtime-limits` rows, and unit F's bound on information strings. The root `tsconfig.json` needed no new reference; the lockfile did not change.

### Changes made for the units

| Asked by | Change |
|---|---|
| F | `found/runtime-limits` gains the row `pdf.info_string`, 8,192, protective, and `INFO_STRING_MAX` reads it. No `over-bound` note names it yet. |
| R, for when S landed | The three tests of `rules-units.test.ts` run, their `skip` removed. `ocr.ts` counts words with `found/formats`' `countWords`. `chain.ts` asks `formatRows` which formats are read by pages. |

The contract change is additive: one name in `BoundNames["pdf"]`. Its users need nothing.

### Checks

- Type check: 43 of 43 packages. Biome: clean on the five packages of the branch.
- No package was changed by two of the three units. Tests run, for the packages this integration changed: `found/reading` 48 of 48, none skipped; `found/formats-pdf` 196 of 196; `found/runtime-limits` 25 of 25. Every other package is left to `ci`.

- `ci` then failed one test of `found/formats`, `units.test.ts`: `textRuns` over 24 MiB of white space passed its 2.5 seconds of wall time while other packages' tests ran beside it. The code reads the text in one pass (0.13 s alone; looking back from each seam took 4.1 s), so the test was at fault. It now holds the cutting to 20 times the processor time of one plain pass over the same text, which the old way exceeds and a busy machine does not. The file passes, 6 of 6, with 24 busy processes beside it on 4 cores.

### Owed by the next units, as it then stood

- **Each reader** (`docx`, `pptx`, `odf`, `rows`, `web`): take its formats out of `ABSENT` in `test/open.test.ts`, and take out of `spine.test.ts` the cases its own contract tests prove. The last to land removes `readerAbsent` and `reader-absent`. Read "For the units" in `readers-spine-port.md`, with the helpers whose shape changed under its Fixes.
- **Office readers:** the text that notice `bqenb8` asks for.
- **`rows` (unit T):** `src/package.ts` is in no unit's list; T owns it, and widens `Opened.bytes` to `Source`.
- **`web` (units H and X):** state or solve the text whose first window is plain ASCII and whose later bytes are windows-1252 (`encodingOf` judges the first window alone). H takes `titleOf` from `src/office/properties.ts`.
- **`machine` (unit M), all in `found/reading`:** bind the contract; make a transcriber's `version` a `string`; reword the comments on `refused` and `skipped`; drop `PagesAnswer.producer` for `range.producer`, or fill it from there; filter a worker's pages to those asked for; state an adopted empty page's `unread`; say in `composeChain`'s comment that parts read by the same steps are one part.
- **`intake/acquisition`, later:** automatic retries pass over owed pages whose `why` is `refused`.
- **No unit has it:** notice `xycnc7`, readers of legacy `.doc` and `.xls`.

### Questions, all technical, gathered from the reports

Before or during the next stage:

1. A defect in a reader's own code is answered `part-malformed`, as if the file were damaged. Unit S recommends a `DocumentCode` `reader-failed` (`19f91f`, `ksyp4z`). It changes the contract every reader is written to, so it is best settled first.
2. `1f6hez`: a page the OCR worker refused is owed, not settled. Built so; unit M words the contract to match.

For canon folds, each built as recommended:

3. `1p1nf9` and `ctbwte`: a place in a web page is a paragraph of its visible text; any other is refused by name. The code's citations then take the new title.
4. An entry beside `t6wzfm`: a standalone image's text is placed at its one page, page 0.
5. `e9kdw0`/`60vvqp`: a version the source does not state is recorded as unstated, for a product named in a text layer.
6. `2nan1z`: worded "however it was declared, once it is claimed as a CSV", since a CSV declared `text/plain` stays text (`k7fhyb`).
7. Questions 1, 3 and 5 of `readers-contracts.md` stand open.
