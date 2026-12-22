# Excel before 2007 (`.xls`): report

22 December 2026, branch `claude/readers3-xls`. Package `found/formats`. An XLS (BIFF8 of Excel 97 to 2003, BIFF5 of Excel 5 and 95) is read through `openDocument`, `readCells` and `readWorkbook`, to the same contract as an XLSX. Merged into the branch: `claude/readers3-doc` at its first commit (the compound file, `src/ole/`), and `claude/readers3-open`, so that charts and pictures' alternative text are answered as an XLSX now answers them.

## What was done

- `src/xls/`, 16 files. `records.ts` walks the workbook's stream in windows of 256 KiB; the shared strings are all that is kept. `book.ts`, `cells.ts`, `beside.ts`, `chart.ts`, `drawing.ts`, `pictures.ts`, `hyperlink.ts`: what the stream holds. `formula.ts`, `functions.ts`, `links.ts`: a formula's text, spelled from its tokens. `index.ts`, `workbook.ts`: the answers.
- Read: cells of every record kind and in any order; both date systems; formulas (shared, array, data table) with their kept values; hidden sheets, rows and columns; notes, text boxes, headers and footers, charts' words, pictures' alternative text; hyperlinks, defined names, tables; pictures and embedded files by hash; VBA projects for their names; links to other files, never followed. A cell a merge covers is given where it holds something.
- Stated unread: embedded objects, pivot tables' copies, copied cells of other workbooks, change logs, BIFF5's shapes that may hold words, a table whose name cannot be read, a sheet cut short or not readable, cells off the grid or stated twice.

**Checked against other programs** (in a scratch folder; nothing of it is committed): workbooks LibreOffice wrote as `.xls` and `.xlsx` read the same but for how each writes a number's exponent, `TRUE()` and an added name; one it encrypted is read; `xlrd` reads the BIFF5 test file and `msoffcrypto` decrypts the four encrypted ones as this reader does. 28,000 damaged copies: no exception, 56 ms the longest. **Not checked against Excel's own files, since none is at hand:** charts' kept figures, tables' names, alternative text and Excel 5 references were written from the specification. A few real files should be read before the beta.

**Measured:** 47 MB, 2.6 million cells, in a heap of 100 MB: 6.6 s in order; 35 s written column by column.

## Tests

29 added: `xls.test.ts` 18, `rows-xls.test.ts` 11; `test/support/xls.ts` writes the files. Old tests: none kept or dropped, since the old code had no reader of `.xls`. `open.test.ts` changed for the third kind of reader. Figures here count what the merged branches brought too. The package's tests pass, 402 of 402; its three users type-check.

## Contract changes (`found/reading`, `substrate/analysis` and `fleet/sheet-worker` use the package; none needs a change)

1. `SheetFormat`, and so `FormatKey` and `DocumentFormat`, gain `xls`; `WorkbookRead.format` may be `xls`. A registry row: `application/vnd.ms-excel`, the workbook limit.
2. `CellUndeterminedCode` gains `formula-unreadable`: tokens this reader cannot spell; the formula's text is empty. `substrate/analysis` should show it as unread, not as an empty formula.
3. `OtherFormat` gains `legacy-word`, `legacy-powerpoint`, `legacy-office`, for a compound file that is no workbook.
4. Comments: `not-a-workbook`, `not-a-spreadsheet`, `part-malformed`, `DefinedName`, `FormulaCell`, `ExternalLink`, `legacy-excel`, `openDocument`.

## Notices taken

`nyyfqfv9s` (`xycnc7`), for `.xls`. `n7p3d0qab` (`2nan1z`) was met by the delimited reader and is cited there; nothing to do.

## Decisions, with their cost

1. **Each sheet is a part of its own, `Workbook/Budget`**, though all stand in one stream, so an address and an unread part name the sheet. *Cost:* such a part is no stream of the file.
2. **A workbook under the password every spreadsheet program tries by itself is read** (XOR, RC4, RC4 CryptoAPI): Excel encrypts so when a workbook's structure is protected, and opens it with no question. Any other is refused as `member-encrypted`. *Cost:* 230 lines, with MD5 and SHA-1, since Node's WebCrypto has no MD5.
3. **Cells in any order are read**, as Excel reads them. Out of order, the sheet is walked once for each 200,000 cells. Of a cell stated twice the document gives the later and says so; `readCells` and `readWorkbook` refuse the sheet, as for an XLSX. *Cost:* time.
4. **A formula's kept 0 with "compute on opening" set is no kept value.** Programs that compute nothing write that. An empty text kept the same way cannot be told from a true one, and is given.
5. **Names are spelled as an XLSX spells them** (`_xlnm.Print_Area`, `_xlfn.STDEV.S`), so a workbook saved in both forms reads alike.
6. **A code page the platform does not decode** (437, 850) leaves its plain ASCII read and the other cells `encoding-undetermined`.
7. **Excel 4 macro commands** past the function table are `formula-unreadable`; the sheet is listed as able to act.
8. No new dependency.

## For the integration

- When `.doc` lands: `OtherFormat` and `OTHER_FORMATS` take `doc`; `LEGACY_OF` in `registry.ts` takes `doc: "legacy-word"`.
- `src/ole/art.ts` (the `.doc` branch) and `src/xls/drawing.ts` both read Office's drawing records. The first reads by offset, the second as records pass, cut anywhere. Joining them is worth weighing.
- `src/office/graphics.ts`: the table of a chart's series is now the function `chartWords`, used by both.

## Questions (technical; the recommendation is followed meanwhile)

1. `xycnc7`: workbooks of Excel 2 to 4, and streams of records with no compound file around them, which some old web programs export as `.xls`, stay named and unread (`legacy-excel`). *Recommend* leaving them until a real file is met (`qxcxec`), and saying so in the entry.
2. `xycnc7`: the words of BIFF5's text boxes are stated and not read, for want of a file to check against. *Recommend* the same.
