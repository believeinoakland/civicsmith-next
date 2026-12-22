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

## Fixes

After the blind verification (`xls-verify.md`), 22 December 2026. 26 findings: 26 fixed (one, V23, for `readWorkbook` only), none rejected whole. The new and changed tests fail on the code as it was; the memory cases exhaust their heap or do not end there.

- **V1** fixed: a formula's master is looked for at the cell it was met at; a range's corner is asked only after, and only where one range has that corner and holds the cell. Else the formula is `formula-unreadable`.
- **V2** fixed: a BIFF5 sheet's own links are in `externalLinks` and `active`, stated by the sheet's part. The old test's `[]` is now the link. That test's own-sheet record stated 6 characters and held 2; it now states 2.
- **V3** fixed: a link that cannot be read refuses `readWorkbook` (`part-malformed`, the sheet), as for an XLSX. The hyperlink test asserts the refusal, and the list on a file without the damaged record.
- **V4** fixed: `readWorkbook` and `readCells` refuse a directory known in part (`part-malformed`, `directory`), since what is missing may be the later form of the workbook, or its code.
- **V5** fixed: a CONTINUE after a record that is not read ends nothing.
- **V6** fixed: parts of a cut text are joined as units before a lone half is judged.
- **V7** fixed: a text of no characters is empty, however it is written.
- **V8** fixed: a part of an unordered sheet holds one cell a place; long records count as several cells, and formulas' text is counted.
- **V9** fixed: one chart is gathered at a time, and one that shows nothing is not kept. The tables of a sheet's charts are counted together.
- **V10** fixed: links, their sheets and names, defined names and formats are counted in what the workbook may hold; styles past the 65,536 a cell can name are not kept.
- **V11** fixed: hidden columns are kept as columns, so runs that touch are now given as one.
- **V12** fixed: an array's formula is spelled when a cell asks for it; the records kept are counted.
- **V13** fixed: a record's first bytes are gathered in room of the size it needs, so each is copied once or twice. 48 MB of 1-byte pieces now take 13 s for `units`. No test times it (`56px7a`); one checks a shape in 1-byte pieces.
- **V14** fixed: of sheets said to begin at one place none is read, since nothing tells whose the cells are (as `src/ole/` does for a sector two streams name); each is stated. A sheet's records end where the next sheet's begin, so no stretch is walked for two sheets.
- **V15** fixed: a drawing cut short is counted as malformed. A description is found by the table of properties, whatever stands before it; one of more than 256 KiB is stated.
- **V16** fixed: a chart's words and figures that cannot be read are counted, short number records among them.
- **V17** fixed: of two texts under one number each is given as a note on no cell, and the notes that name the number are counted as unread.
- **V18** fixed: a record too short for its value gives no cell; the document counts it, and the other readings refuse the sheet. So with a record of several numbers that does not hold as many as it states. A formula whose tokens are cut is `formula-unreadable`.
- **V19** fixed: a number that may be a date, of a style or format the file does not hold whole, is `cell-type-unknown`. A workbook that states no style at all has the plain one.
- **V20** fixed: the unused link and the sheet's own are no external link; one that cannot be read is stated by the document and refuses `readWorkbook`. The two marks are as the finding recalls them; the specification could not be looked up here.
- **V21** fixed: `#REF!` for a deleted input.
- **V22** fixed with V14.
- **V23** fixed for `readWorkbook`, which refuses (`part-undecodable`), having no place to say that a name was read in part; `openDocument` now counts defined names and links' names too. Rejected for `readCells`: its answer holds no name but the one the caller gave, and `mnhdeq` keeps the grid.
- **V24** fixed: sheets that need no quotes are joined without them.
- **V25** fixed: each promise named has a test; the limits are tested in `xls-bounds.test.ts`, in a heap of 48 MB.
- **V26** fixed: the head comment says what refuses and why.

**Found while fixing, and fixed:** `readWorkbook` looked at notes, drawings and charts only for its links, and a chart over a limit could refuse it; it now walks for links alone. A record going on past 8 million bytes is refused, and BIFF5's pictures pass without being held; one cut short was hashed as whole and is now stated. A CONTINUE of a record outside the drawing is no longer read as drawing. The table of a chart's series (`src/office/graphics.ts`, all formats) took time by its rows times its columns; it now goes by the figures it holds.

**Measured:** some 35 shapes of hostile file, most of 48 MB, in a heap of 128 MB: none runs out of memory, and the slowest reading takes 18 s.

**Contract:** comments only, on `cell-type-unknown` and `ExternalLink`. `ExternalLink` and `CellUndeterminedCode` are named in no other package's contract.
