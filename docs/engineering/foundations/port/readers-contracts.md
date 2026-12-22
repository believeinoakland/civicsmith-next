# The document readers and the reading ladder: contracts, and the plan of their port

22 December 2026, branch `claude/found-readers` (survey B §3 F1-F5, F7, §7 Q4 and Q12). Written as contracts only; what is built since is stated under Units of work.

## What was written

| Package | Contract | Built? |
|---|---|---|
| `found/formats` | `formatRows`, `detectFormat`; `Unit`, `unitKinds`, `textRuns`, `countWords`; `openDocument` (pieces and structure) | declared (`export declare`, as the substrate's were); `readCells`, `readWorkbook`, `writeSpreadsheet` unchanged |
| `found/passages` | a web page's paragraph is a place (`checkExtentBounds`' promise and its types' comments) | the promise only: `src/bounds.ts` still refuses it, unit P |
| `found/reading` (new) | the step machine, `localReader`, and each rule on its own | declared |
| `found/runtime-limits` | `office.bytes`; ten `reading` rows | yes: the rows hold their figures |

**Why F5.** `1p1nf9` refuses a place in a web page "while no reader produces one". The old reader has produced `doc-para` units for web pages, and `found/formats` now promises them, so the condition has ended. Imported addresses already use `doc-para`, so no new kind is made and none moves. `dom` stays refused.

## Choices and their tradeoffs

1. **One `openDocument`, no reader per format in the contract** (`y8r3mz`). *Cost:* a caller cannot ask for a DOCX-only field; what is particular to a format is in `DocumentStructure`.
2. **The machine names a piece of the file, not byte offsets.** The caller's source serves the bytes and each step says what it needs (`needs`: ranges, a window, or whole). A ZIP's directory leads to a part and the part to its text, and the PDF reader takes the whole file, so asking the caller for offsets would replay each reader at every range. *Cost:* the machine's purity rests on `localReader` reading only through the source it is given.
3. **Text lands piece by piece; pictures' pages land after, one at a time.** A long scan is searchable as it is read. *Cost:* the chain grows until the last piece (question 1).
4. **`seq` is the element's place, not the unit's**, and long elements are `run`s. The same document cut differently gives the same units; an OCR page read late keeps its place.
5. **What repeats stands in `lead`, never in `text`** (the last words before a seam; a sheet's first row for later blocks). A cited range's text is then exactly that range. The old code repeated the row inside the text. *Cost:* the index must take `lead` as well, or a phrase across a seam is missed.
6. **Kinds beside the old eleven:** `heading` (style, element or outline level only; DOCX must read `styles.xml`, new work), `table-cell` (place stays the paragraph's, the cell beside it, so no address moves), `table-row`, `sheet-rows`. A slide's title and tables stay in the slide's unit, as before.
7. **Detection asks no file name** (`3tzrdt`, `hwqetm`), so the old name pass for CSV is dropped (question 3). Undeclared bytes that decode as text are `text` (`qxcxec`).
8. **A refused document's earlier pieces are no reading of it:** the caller discards them.
9. **Workers' answers are shapes here**, matched to the contracts being written on `claude/fleet-pdf` and `-ocr`, which are not imported. *Cost:* `intake/acquisition` maps each worker's refusals to `StepFailed` or `OcrWorkerRefused`.
10. **Figures** are the old code's. Two differ in meaning: `pdf_range_bytes` was measured on file bytes, and `formats-pdf` counts decoded content; the first porter to measure should reset it. `office.bytes` reads the published 100 MB, 24 MiB inline.

## What each old file becomes

| Old (`bio-plane/src`) | New |
|---|---|
| `formats.mjs` | `formats/src/registry.ts`, `detect.ts` |
| `office-xml.mjs`; `docx.mjs`' links, core properties, active content, `mceSkipper` | `formats/src/office/` |
| `docx.mjs`, `pptx.mjs` | `formats/src/docx/`, `src/pptx/` (renumberings dropped) |
| `odf.mjs`: ODT, ODP and shared; ODS | `formats/src/odf/`, `src/odt/`, `src/odp/`; ODS text in `src/rows/` (its evidentiary digest is acquisition's change check, not here) |
| `formats-xlsx.mjs`, `csv-reader`: text, named ranges, windows | `formats/src/rows/` |
| `reading-pipeline/html.mjs`, `titleOfHtml` | `formats/src/html/` |
| `reading-pipeline/index.mjs`: units, chunks, cursors, windows | `formats/src/units.ts`, `cursor.ts`, `src/text/` |
| the same: tiers 2-4, merges, chain, completeness; `textchain.mjs`' `mergeTier2Text` | `reading/src/rules/` |
| the same: `read`, `plan`; `readingprov.mjs` | `reading/src/machine/`; `src/rules/provenance.ts` |
| `hooks.mjs`; bindings, accounts, words | dropped, or `intake/acquisition`'s |

Kept exactly, since imported addresses hold them: paragraph, slide and page numbering, `doc-part` part and element strings (`footnote <id>`, `comment <id>`; old `office-readers` R38, `odf-reader` R53), the sheet name `csv`, HTML paragraph numbering. Test each against old fixtures.

## Units of work

**State, 22 December 2026:** S, P, F and R are built and merged into `claude/found-readers` (`integration-found-readers.md`, with what each next unit owes). Next, each on its own branch: W `claude/readers-docx`, D `claude/readers-pptx`, O `claude/readers-odf`, T `claude/readers-rows`, H and X `claude/readers-web`, M `claude/readers-machine`. Questions 2 and 4 below are answered by F and P as recommended.

S first, alone; then the rest at once, each from S's branch. Only the owner named edits a file, tests included (`test/<unit>*.test.ts`).

| Unit | Owns | Needs |
|---|---|---|
| **S** spine | `formats/contract.ts` (binds every item), `package.json`, `src/registry.ts`, `detect.ts`, `open.ts` (one dispatch table), `units.ts`, `cursor.ts`, `src/office/**`, `src/xml.ts`, and one `index.ts` stub in each folder below | none |
| **W** Word | `formats/src/docx/**` | S |
| **D** decks | `formats/src/pptx/**` | S |
| **O** OpenDocument | `formats/src/odf/**`, `src/odt/**`, `src/odp/**` | S |
| **T** sheets | `formats/src/rows/**`, `src/xlsx.ts`, `ods.ts`, `delimited.ts`, `sheet.ts`, `cells.ts`, `workbook.ts` | S |
| **H** web pages | `formats/src/html/**` | S |
| **X** texts | `formats/src/text/**` | S |
| **P** places | `passages/src/bounds.ts`, `test/bounds.test.ts` (its web-page `doc-para` case turns), `CLAUDE.md` | none; at once |
| **F** layer's maker | `formats-pdf`: `producer` on `PdfRangeReading` (question 2) | none; at once |
| **R** rules | `reading/src/rules/**` | the contract; at once |
| **M** machine | `reading/contract.ts` (binds every item), `src/machine/**`, `src/local.ts` | R's exports; `local.ts` needs S and F |

S's stubs throw, so S merges to `main` only with the readers, or with their formats refused. `found/formats/CLAUDE.md` is S's, `found/reading/CLAUDE.md` M's.

## Proposed canon entry

> **`found/reading`: the ladder by which a document's bytes become text.** Decides which reader reads what next (this program's own, the PDF worker, the OCR worker), merges their answers page by page, writes how each page was read into the text chain, gives the text as units, and says how complete the reading is and how it differs from the one before. A machine of steps its caller drives: it asks for a piece of the file or a worker's page and is answered. No storage, no clock, no words. The calibrations and the stored readings are `intake/acquisition`'s.
> Tier foundations. Implements `axwkf7`, `evj2v6`, `da01nk` (with `ptkff5`, which keeps persistence).

To fold as well (Q4's recency reading): `1p1nf9` becomes "a place in a web page is a paragraph of its visible text; any other is refused by name"; `ctbwte`, `trjac3`, `bqenb8` and the last sentence of `3jttbw` are met by these units; `6w1c8a` gains web pages, plain text, JSON and XML.

## Questions (all technical; the recommendation is what the contracts say)

1. **Content cited while a document is still being read.** The chain grows with each page read, and content's address is taken over it, so a passage cited early goes stale at the end (`10xrxj`). Recommend `intake/acquisition` offers a passage for citing only from a finished reading's chain, and search before that. For `slice/content` and acquisition to settle; no contract here changes.
2. **`PdfRangeReading` does not say who made the text layer**, though `readPdf` does, so a scan with a hidden OCR layer read by ranges loses that chain step. Recommend unit F: `producer: Producer`, additive. Until then `PagesAnswer.producer` is `null`.
3. **A CSV declared as nothing, or as Excel.** `k7fhyb` leaves it undetermined; `qxcxec` reads "delimited data under other names". The contract reads it as `text`, every line searchable, with no rows. Recommend that for now, and a canon entry stating when a shape is enough.
4. **Text read from a standalone photo has no place.** `checkExtentBounds` admits only the whole document for an `image` container, while the old units, and `pageUnits`, use `pdf-page` 0. Recommend unit P also admit `pdf-page` 0 there, as F5 does for web pages. Not written into the contract, since it was not asked.
5. **The furniture a web page's reader sets aside** (by landmark, role, dialog, and class or id names) is the old code's rule, with no canon entry beyond `6zw72x`. Recommend folding it; `DocumentTotals.setAside` counts the words so that none vanish unstated.
