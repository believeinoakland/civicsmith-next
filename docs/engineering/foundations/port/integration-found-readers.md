# Integration of the readers' first stage

22 December 2026, branch `claude/found-readers`. Merged, in order: `claude/readers-spine` (unit S), `claude/readers-places` (units P and F), `claude/readers-rules` (unit R), then `origin/main`, so that the branch can merge there and the next units start from it.

## Conflicts

One, with `main`: `packages/found/formats-pdf/src/bounds.ts`. Both sides are kept: `main`'s six ceilings read from `found/runtime-limits` rows, and unit F's bound on information strings. The root `tsconfig.json` needed no new reference; the lockfile did not change.

## Changes made for the units

| Asked by | Change |
|---|---|
| F | `found/runtime-limits` gains the row `pdf.info_string`, 8,192, protective, and `INFO_STRING_MAX` reads it. No `over-bound` note names it yet. |
| R, for when S landed | The three tests of `rules-units.test.ts` run, their `skip` removed. `ocr.ts` counts words with `found/formats`' `countWords`. `chain.ts` asks `formatRows` which formats are read by pages. |

The contract change is additive: one name in `BoundNames["pdf"]`. Its users need nothing.

## Checks

- Type check: 43 of 43 packages. Biome: clean on the five packages of the branch.
- No package was changed by two of the three units. Tests run, for the packages this integration changed: `found/reading` 48 of 48, none skipped; `found/formats-pdf` 196 of 196; `found/runtime-limits` 25 of 25. Every other package is left to `ci`.

- `ci` then failed one test of `found/formats`, `units.test.ts`: `textRuns` over 24 MiB of white space passed its 2.5 seconds of wall time while other packages' tests ran beside it. The code reads the text in one pass (0.13 s alone; looking back from each seam took 4.1 s), so the test was at fault. It now holds the cutting to 20 times the processor time of one plain pass over the same text, which the old way exceeds and a busy machine does not. The file passes, 6 of 6, with 24 busy processes beside it on 4 cores.

## Owed by the next units

- **Each reader** (`docx`, `pptx`, `odf`, `rows`, `web`): take its formats out of `ABSENT` in `test/open.test.ts`, and take out of `spine.test.ts` the cases its own contract tests prove. The last to land removes `readerAbsent` and `reader-absent`. Read "For the units" in `readers-spine-port.md`, with the helpers whose shape changed under its Fixes.
- **Office readers:** the text that notice `bqenb8` asks for.
- **`rows` (unit T):** `src/package.ts` is in no unit's list; T owns it, and widens `Opened.bytes` to `Source`.
- **`web` (units H and X):** state or solve the text whose first window is plain ASCII and whose later bytes are windows-1252 (`encodingOf` judges the first window alone). H takes `titleOf` from `src/office/properties.ts`.
- **`machine` (unit M), all in `found/reading`:** bind the contract; make a transcriber's `version` a `string`; reword the comments on `refused` and `skipped`; drop `PagesAnswer.producer` for `range.producer`, or fill it from there; filter a worker's pages to those asked for; state an adopted empty page's `unread`; say in `composeChain`'s comment that parts read by the same steps are one part.
- **`intake/acquisition`, later:** automatic retries pass over owed pages whose `why` is `refused`.
- **No unit has it:** notice `xycnc7`, readers of legacy `.doc` and `.xls`.

## Questions, all technical, gathered from the reports

Before or during the next stage:

1. A defect in a reader's own code is answered `part-malformed`, as if the file were damaged. Unit S recommends a `DocumentCode` `reader-failed` (`19f91f`, `ksyp4z`). It changes the contract every reader is written to, so it is best settled first.
2. `1f6hez`: a page the OCR worker refused is owed, not settled. Built so; unit M words the contract to match.

For canon folds, each built as recommended:

3. `1p1nf9` and `ctbwte`: a place in a web page is a paragraph of its visible text; any other is refused by name. The code's citations then take the new title.
4. An entry beside `t6wzfm`: a standalone image's text is placed at its one page, page 0.
5. `e9kdw0`/`60vvqp`: a version the source does not state is recorded as unstated, for a product named in a text layer.
6. `2nan1z`: worded "however it was declared, once it is claimed as a CSV", since a CSV declared `text/plain` stays text (`k7fhyb`).
7. Questions 1, 3 and 5 of `readers-contracts.md` stand open.
