# `found/formats`: port report

22 December 2026 (harvest map §6 items 271, 270-299; FOLLOW-UPS item 12). A new package, `packages/found/formats`, scaffolded as the other foundations are, its contract written first and scoped to what `substrate/analysis`'s `FormatsPort` names; then a LIFT of the old `csv-reader`, the XLSX and ODS parts of `office-readers` (`formats-xlsx.mjs`) and `odf-reader` (`odf.mjs`), and the writer from `workbooks/xlsxwrite.mjs`. Readers of DOCX, PPTX, ODT, ODP and PDF are not in scope. No open notice was held on the package (`canon notices 6w1c8a`: none).

**Contract.** `readCells(bytes, extent, options?)` (a whole delimited file, or a sheet's A1 range or used cells of XLSX or ODS), `readWorkbook(bytes)` (formulas beside cached values with volatile and array marks, constants, hidden sheets, rows and columns, defined names, macros read for their names, external links), `writeSpreadsheet(tables, steps)` (stored XLSX; steps on a last sheet the caller names). Code: `src/delimited.ts`, `xlsx.ts`, `ods.ts`, `cells.ts`, `workbook.ts`, `write.ts`, a linear XML scanner (`xml.ts`), and the registry's office flavour table (`registry.ts`), given to `found/formats-container`'s `discriminate`.

## Tests

| | Count |
|---|---:|
| Old test cases (csv-reader 101, office-readers 164, odf-reader 127, workbooks 50) | 442 |
| Kept, ported as 26 tests (several old cases merged into one) | about 34 |
| Dropped | about 408 |
| Added | 29 |
| Now | 55 (all pass) |

- **Shown on the old code first:** the four old suites run in the old repository: `csv-reader` 101/101, `odf-reader` 127/127, `office-readers` 163/164, `workbooks` 49/50. The two failures are a memory-peak probe and a recompute-at-the-bound probe, both load-dependent and not ported (`56px7a`).
- **Dropped:** DOCX, PPTX, ODT and ODP; the I2 `structure`/`text` shapes, links, images, notes and word keys; access points, `cellsIn` windows and served-byte counts (the reading is whole now); memory and yield probes; registry detection seams (`detect`, `isDelimitedText`); `workbooks`' add, bind, lint, export and recompute (analysis's and the sheet worker's).
- **Adapted, never weakened:** words became codes; the records bound is shown with blank records, since non-empty ones meet the table's cell limit first (decision 3); a cell repeated past column 16,384 is now refused with its column rather than read.
- **Added:** a declared charset, a disagreeing window, an unclosed quote, binary signatures, empty and UTF-32 bodies, the table cell limit, ranges and `sheet-absent`/`range-invalid`, uncached formulas, absent shared strings and unknown types, malformed and absent parts, every package refusal, the workbook and text limits, shared and array formulas, VBA names, external links, ODS strictness, annotations, script events, and every writer code. Every refusal code the contract declares is asserted.

## Contract findings for the coordinator (analysis's `FormatsPort`, not edited)

The composition root cannot bind `FormatsPort` to this package as `substrate/analysis` declares it today; its users are `substrate/analysis` only (no other contract or `src` imports `found/formats`).
1. **Async.** Inflating a ZIP member is asynchronous on the platform (`found/formats-container`'s `readPart` returns a promise), so `readCells` and `readWorkbook` return promises; `FormatsPort.cells` and `.workbook` must too.
2. **No header.** `CellsRead` here has rows with row numbers and no `header` (`b29evm`: a header is a reading); analysis takes the header row from the member's declaration. It also carries `firstColumn`, `width`, `undetermined`, `typed` and the delimited `dialect` (`mnhdeq`, `m7p351`, `qna2sa`), which analysis's type drops.
3. **Extent.** `{ whole: "file" | "export" }` becomes the caller's claim `{ whole: "delimited" }` (`k7fhyb`); an export in a workbook format is a sheet extent.
4. **Workbook and writer shapes.** `hidden` is typed runs, `macros` and `externalLinks` are lists (analysis's booleans are `parts.length > 0`, `events.length > 0`, `externalLinks.length > 0`); the writer takes typed cells and formulas with cached values, and the steps sheet's name from the caller (foundations hold no words), and returns bytes with their media type.

## Decisions (technical)

1. **Refusal over partial reading** for any part a reading needs: an unreadable or malformed styles or shared-strings part refuses the read (the old code read numbers as numbers and stated it). *Tradeoff:* a damaged styles part loses the whole read instead of its dates.
2. **Spreadsheet limits:** file `limit.workbook.bytes` (50 MB); text `limit.xlsx.declared_text` and `limit.ods.content_xml`; cells read `limit.table.cells` (1,000,000, counting the slots of every row kept); workbook `limit.workbook.cells`; sheets `limit.sheet.sheets`; repeats `limit.ods.repeat_units` per sheet as the old code counted them. *Tradeoff:* see 3.
3. **A delimited file is bounded by the table's cells too**, so a 1,048,576-row CSV of values is refused at 1,000,000 cells, though `63h1kb` reads spreadsheets of "about 1 million rows". *Tradeoff:* bounded memory for the one use this reading has (a table), against reading the largest published CSV whole.
4. **Rows** are kept only when they hold a cell; a sheet row ends at its last held cell, a delimited row keeps every field as written.
5. **A delimited cell is kept whole** (the old code cut it at 1 MiB); the writer refuses a cell over 32,767 characters and text XML cannot carry, never dropping it.
6. **Workbook reading covers XLSX and ODS** (the old covered XLSX only); ODS formulas are given as written (`of:=…`).

## Questions (not raised; recommended behaviour followed meanwhile)

| Entry | Kind | Question | Recommended |
|---|---|---|---|
| `63h1kb`, `2nan1z` | Technical | Should the cells read from a CSV be bounded by `limit.table.cells` (decision 3) or only by the CSV's bytes and rows? | The table's cells, since a reading larger than a table cannot become one. |
| `9rdt90` | Technical | Is a damaged styles part "a source that cannot be read to its end" (decision 1)? | Yes. |
| `m7p351` | Technical | Time-only formats stay numbers (the old code); should they be typed as times? | Keep numbers until a member needs times. |

## Fixes (from the blind verification, `formats-verify.md`)

Each finding was checked against the sources; every fix has a test that fails on the code before it. 77 tests pass.

| Id | Outcome | Why |
|---|---|---|
| V1 | Fixed | `attrsOf` tests for a raw `<` before decoding, so `&lt;` in a number format or an ODS formula reads (the probe's `formatCode` also held an unescaped `"`, its own error). |
| V2 | Fixed | `scanXml` resolves namespaces (an unbound element prefix is malformed); ODS elements are matched by namespace and local name, and a `table:table` inside a sheet is malformed, never an early end. |
| V3 | Fixed | Array ranges are held in `ArrayIndex` (sorted, non-overlapping, searched by bisection), so each cell's lookup no longer grows with the arrays seen; overlapping arrays, or a range not at its own cell, are malformed. |
| V4 | Fixed | `limit.ods.repeat_units` counts across the whole workbook, not per sheet (supersedes decision 2's "per sheet"). |
| V5 | Fixed | The workbook part, styles, content types and every relationships part are held to `limit.office.structural_part_bytes` on their declared size before inflation. |
| V6 | Fixed | Relationships are read part by part, each well-formed or the workbook refused (`part-malformed`, detail `rels-unparseable`); the container's lenient parse no longer hides a broken part. |
| V7 | Fixed | Macro parts are also found by content type, by a macro relationship naming them, and by a sheet part whose root is `macrosheet`; a VBA project at any name is read. |
| V8 | Fixed | Each OpenDocument Basic or script part is listed in `unread` with `macro-not-read` (66ax1y: not looked, never none). |
| V9 | Fixed | `_xHHHH_` escapes are decoded in shared, inline and `str` strings (`_x005F_` keeps a literal). |
| V10 | Fixed | The writer writes CR as `&#13;` and escapes an underscore that would begin `_xHHHH_` as `_x005F_`; tests read the raw XML too, not only the round trip. |
| V11 | Fixed | A cell whose column is not past the previous one in its row makes the sheet malformed. |
| V12 | Fixed | A shared dependent naming no master makes the sheet malformed. |
| V13 | Fixed | A sheet name stated twice (case-insensitive) is malformed, in ODS and XLSX alike. |
| V14 | Fixed | A U+FFFD count is re-checked with a strict decoder; also an XML part with no declaration is UTF-8 (XML 1.0 4.3.3), never a windows-1252 guess. |
| V15 | Fixed | New `WriteCode` `sheets-none`. |
| V16 | Fixed | External hyperlinks are kept (with their type), ODS `text:a` links out of the document are recorded, and the contract states that a file reference inside a formula stays in the formula. |
| V17 | Fixed | `CellsRefused` carries `extent` (the sheet's name or the range) and `sheets` (the figure). |
| V18 | Fixed | The fixed parts are made first and the package's whole size (headers included) is checked as each row is written; the test bounds the size reported to less than one row over. |
| V19 | Fixed | Tests added for `part-undecodable`, `not-us-ascii` (reachable: a sequence cut at the end of an ASCII file), the DOCTYPE refusal, `limit.ods.content_xml`, `limit.sheet.sheets` on reading, the ODS matrix range, and V1-V15; `readWorkbook` `empty` was already tested (`xlsx.test.ts`, the empty-bytes test). |
| V20 | Fixed | ODS `number-matrix-*-spanned` gives the matrix's range to each of its cells, as XLSX arrays do. |
| V21 | Fixed in part | `PackageRefused.detail`, `PartRefused.detail` and `MacroUnread.code` are typed unions of the container's codes; `over-inline-bound` stays a `part-unreadable` detail, since every part read here is first held to a text limit far below the inline figure, and this package has no background to read one in. |
| V22 | Fixed | The doc comments of `readCells`, `WorkbookRefusal` and `writeSpreadsheet` no longer enumerate refusals (xh1y8s). |
| V23 | Fixed | The writer returns its refusals; nothing is thrown (19f91f). |

Contract changes, each minimal; no other package's contract imports `found/formats` (`grep packages/*/*/contract.ts`), and `substrate/analysis` keeps its own `FormatsPort`:
- `PackageDetail`, `OtherFormat`, `PartDetail`, `MacroUnreadCode` added, typing `PackageRefused.detail`, `PartRefused.detail`, `MacroUnread.code` (V21).
- `CellsRefused` gains `extent` and `sheets` (V17).
- `WriteCode` gains `sheets-none`, and `WriteRefused.sheet` becomes `string | null` for it (V15).
- Doc comments: `PartCode` `part-malformed`, `FormulaCell`, `Macros`, `ExternalLink`, `readCells`, `WorkbookRefusal`, `writeSpreadsheet` (V7, V8, V16, V20, V22).
