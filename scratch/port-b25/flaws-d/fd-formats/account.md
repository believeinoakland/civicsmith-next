# fd-formats: account

Branch claude/fd-formats, commit fc0c5a361, pushed. No pull request opened (the task didn't ask for one). Built on main at eb30cc030, waits for no other branch.

## Done
- `nse0zh31b` is real, by the code: `RowBlocks.line` (src/rows/blocks.ts) joined cells by tabs and left a cell's own tab in. That tab is now a space there, for xlsx, xls, ods and delimited alike; `readCells` and `readWorkbook` keep the cell's characters.
- Its like, mended: a chart's table (`graphic-text`) is told apart by tabs and lines. A tab or a line break in a name, category or figure is now a space (`inLine` in src/office/graphics.ts; src/odf/chart.ts uses it).
- `nzqtje306` is real: no reader listed hidden parts in the structure. `structurePiece` and `structure` of xlsx, xls and ods now give them as envelope items, in pieces. One reader for each format serves `readWorkbook` too: `XlsxHidden` (src/xlsx.ts), `OdsHidden` (src/ods.ts), the survey of src/xls/cells.ts.
- Where hidden parts can't be told, an `Unread` has `envelope` in its `misses`: a sheet that can't be read or is cut; a hidden row or column with no valid place (new, `part-malformed`, `textLost` false); and now in the structure too, a workbook part or directory read in part, and sheets kept in files of their own.
- Flaws of the same readers met and mended:
  - xlsx: `zeroHeight` (every row not listed is hidden) was ignored.
  - xlsx: a hidden column range past the grid, or with no valid numbers, was silently dropped.
  - ods: a group of rows or columns that is not shown was ignored.
  - ods: a sheet written as an empty element was left out of the document's sheets.
  - xls: a row, column or default-height record too short to read was taken as "shown".
- `FORM` of the cursors is 6, so a cursor stored before is refused as `cursor-differs`.

## Contract changes (72,212 bytes)
- `EnvelopeRead`: new item `hidden-part` with `hidden: HiddenPart`; everything else in it is null. The sentence sending the reader to `readWorkbook` for hidden parts is gone. Must act: found/reading, intake/text.
- `HiddenPart`, comment alone: a run is as long as adjoining rows or columns are hidden, with unlisted rows where a sheet hides them. Used by intake/acquisition; nothing to do.
- `UnitKind`, comments of `sheet-rows` and `graphic-text`. Used by edge/words, found/reading, intake/acquisition, slice/content; nothing to do.
- `canon merged --dry-run` raises notices to found/reading and intake/text alone.

## Outside found/formats
- intake/acquisition, src/landing.ts: the type check failed on the new item, which this task did not foresee for that package. It now passes over `hidden-part`, since its own src/hidden.ts lists the same parts with their places; without that they would be listed twice. If claude/w6-text or claude/fd-text rewrites that file, theirs should win once it lists them.
- edge/words needed no word. found/redaction and intake/file-safety type-check unchanged.

## Notices
- Taken: `nse0zh31b`, `nzqtje306`. Still open: whoever lands this closes them with `canon notices-done nse0zh31b,nzqtje306 --by <number>`.

## Tests
- Added five: a tab in a cell for delimited, xlsx (with a chart), ods and xls; and one for hidden parts over the three formats, with a hidden sheet without rows, hidden rows, pieces of one item, and an xlsx whose hidden row can't be placed.
- One expectation changed in rows-xls.test.ts: its workbook has a hidden sheet, now listed after the comment.
- `pnpm check packages/found/formats packages/edge/words packages/intake/acquisition` passes. The 15 packages that depend on found/formats type-check.
- Run once by a script outside the repository: 300,000 hidden runs in an xlsx and an ods, and 163,840 with 200,000 links in an xls, each came whole and once by pieces. That size has no test in the repository.
- Not tested: a tab in an ods chart, the xls records too short to read, and a column range past the grid.

## Technical decisions, each with its tradeoff
- A tab becomes a space, as recommended: no user changes; the text of a row no longer shows that the cell held a tab.
- One item `hidden-part` holding `HiddenPart`, not `hidden-sheet`, `-rows`, `-columns`: one shape with `readWorkbook`, and the compiler finds every user that must decide; users derive the finer code from `hidden.what`.
- `place` and `at` are null: no extent names a whole sheet, row or column; a user makes a place from the sheet's facts, which come with the last piece.
- Adjoining runs are merged in every format (xls already did): `readWorkbook` may answer one run where the file wrote two.
- `readWorkbook` refuses as `part-malformed` a workbook whose hidden row or column has no valid place, since it promises whole or refused; before, it answered with that part missing.
- What is not known of the list of sheets is stated with the units and with the structure, as lost sheets and links already were; a user who adds the two counts it twice.

## Questions for Bob
None.
