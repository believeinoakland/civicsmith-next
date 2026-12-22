# Unit T, spreadsheets and delimited files: port report

22 December 2026, branch `claude/readers-rows`. Package `found/formats`. `xlsx`, `ods` and `delimited` now open through `openDocument`; `readCells`, `readWorkbook` and `writeSpreadsheet` answer as before, but for one defect mended (below).

## What was done

- `src/rows/blocks.ts`: a sheet's rows as blocks of whole rows. `xlsx.ts`, `ods.ts`, `delimited.ts`: the readers. `beside.ts`: notes, text boxes, headers. `names.ts`: references as places. `structure.ts`, `lenient.ts`: small shared parts.
- `src/xlsx.ts`, `ods.ts`, `delimited.ts`: the markup of cells, the number formats, the window decisions and the file's dialect are taken out as functions that both the cell reads and the documents use, so one cell has one text in both.
- A delimited file is read in windows and resumed at a block's first byte; its rows and its dialect are tested equal to `readCells`' over ten encodings and layouts of more than one window.
- Measured: a 44.7 MB, 1,040,000-row CSV reads in 2.8 s, 4.5 s when opened again for each of 23 pieces; a 900,000-row XLSX in 5 s inside a 100 MB heap (it runs out in 60 MB).

**Defect mended in `readCells`:** a CSV whose last field is quoted, with no line break after it, was refused as `quote-unclosed` (a common file). The old code read it; the first port lost it. Test added in `delimited.test.ts`.

## Tests: 166 pass, one run (33 new, 1 removed)

New: `rows-delimited` 12, `rows-xlsx` 12, `rows-ods` 8, `delimited` 1. Old suites triaged: `csv-reader` (101), the sheet cases of `office-readers` and `odf-reader` (about 100).

- **Kept, rewritten to the contract:** text, line rows, typed text, encodings and delimiters by window, awkward window edges, stray quotes, limits, positional rows and cells, dates, merges, repeats, hidden sheets, links, named ranges and tables, notes, properties, embedded files, active content, unreadable parts.
- **Dropped:** `cellsIn`, held cells and access points (not in the contract), the detect and parts slots (unit S), the evidentiary digest (acquisition's), scaled windows (a private seam), English notes, child-process memory runs, what the cell reads' own tests already prove.
- `open.test.ts`: the three formats left `ABSENT`. `spine.test.ts`: the case of a block of rows cut into runs went.

## Contract changes (users: `found/reading`, by type, and `substrate/analysis`, which uses none of them; both type-check)

1. `DocumentTotals` gains `dialect?`, for a delimited file. A dialect's counts and disagreeing windows need the whole file (`qna2sa`), which opening does not read; `DocumentHead.dialect` is now worded as the first window's. `found/reading` carries it through `FinishedReading.totals`.
2. Comments only. `Unit.lead`: a first row longer than an eighth of a unit leads with its first cells. `Unit.lineRows`: a break inside a cell. `markup-unterminated`: also a quote that never closes. `openDocument`: a workbook also gives text boxes, headers and footers, and the limits its sheets are held to.

## Notices taken

- `n7p3d0qab` (`2nan1z`): met for bytes opened as `delimited`; cited at `openDelimited`.
- `nydctk4qt` (`bqenb8`): met for workbooks: notes, text boxes, headers and footers.
- `nyyfqfv9s` (`xycnc7`, `.doc` and `.xls`): not taken; no unit has it.

## Decisions, with their cost

1. **Blocks are ranges from column A to the block's own widest row; the first begins at A1.** A sheet of one block keeps the old address, its used range. *Cost:* blocks of one sheet may differ in width.
2. **A stray quote is text.** A quote still open when its row has passed `limit.office.piece_chars`, or at the file's end, opens nothing; the row is walked again and stated. The old code dropped the text. *Cost:* a genuine quoted field over 8 Mi characters is read as lines, and the rows after it are numbered otherwise than `readCells` numbers them.
3. **Each sheet of an XLSX counts its text by itself**, so a sheet read again or alone answers the same. *Cost:* the bound is a sheet's, not the workbook's: 1,000 sheets of 64 Mi characters are within it. An ODS is one section and one count.
4. **Damage loses only what has no place.** A row out of order, or a cell stated twice, is counted as `part-malformed` and the rest is read; `readCells` still refuses the sheet.
5. **An unreadable sheet is stated and the others are read**; the workbook part, or `content.xml`, refuses the document.
6. **A later piece reads its first row again** for `lead`, from the first window; a cursor could not hold it.
7. **Stated, not opened:** charts, diagrams, embedded files, pivot caches, copies of linked workbooks, change logs. *Cost:* such a workbook is never wholly read. Threaded comments are repeated in the comments part, and are not stated.
8. **ODS properties and headers are read**, as the old code did for properties.
9. A declared charset this package does not decode refuses a document (`encoding-unsupported`); `readCells` still reads windows-1252 and says it assumed so.

## Changes other units must make

- **O:** `src/rows/ods.ts` holds its own reading of `meta.xml`, the manifest's embedded files and namespaces, since `src/odf/` did not exist here. When both land, keep one.
- **S (`CLAUDE.md` Notes):** element spellings added: `<sheet>!<cell>` for a note (the old one), `<sheet> text box`, `<sheet> header`, `<page style> header`.
- `src/package.ts`: `Opened.bytes` needs no widening; the documents use `OfficeFile`.

## Questions (all technical; the recommendation is followed meanwhile, except 1)

1. **`63h1kb` against `limit.office.decoded_chars` (64 Mi).** A million rows of ten columns can give more text than that, so a sheet within the published limit may be refused. No figure was changed. *Recommend:* a row of its own for a sheet's text in `found/runtime-limits`, set after measuring, or a pager that can take one sheet in parts. I dropped the 100 MB bound on declared markup for sheets, since a 16 MB file of 900,000 rows passed it.
2. **`66ax1y`** says an OpenDocument reader does not open the properties or the list of embedded objects. The contract and the old code do read them. *Recommend:* reword the entry to what is still not opened.
3. **`m7p351`, for ODS:** a cell's text is its stored value (`-1500.5`), as in `readCells`, where the old search text had what the sheet shows (`($1,500.50)`). *Recommend:* keep one text for both; a search for the shown form then misses it.
