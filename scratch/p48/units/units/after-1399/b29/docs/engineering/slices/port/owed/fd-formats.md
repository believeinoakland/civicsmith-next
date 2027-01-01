# `fd-formats`: a cell's tab, and what a workbook hides

Closes `nse0zh31b` and `nzqtje306`.

## Owed by others

- `intake/acquisition`: lists a workbook's hidden parts by reading the whole file once more (`src/hidden.ts`, for books within its own limit), and passes over those that `structurePiece` now gives. They could come from there alone. Blocks nothing.

## Must act

- `found/formats` `EnvelopeRead`, `HiddenPart` -> `found/reading`, `intake/text`: the envelope of an `xlsx`, `xls` or `ods` has an item `hidden-part`, whose `hidden` says which sheet, rows or columns, and whose `place` and `at` are `null`. `found/reading` hands it on in `ReadingPiece.structure`. `intake/text` lists it as it comes, takes its place from the sheet's facts, says that the envelope of a workbook was looked for, but where an `Unread` has `envelope` among its `misses`, and drops `hiddenSheets` and `WORKBOOKS` of its `src/beside.ts`.
- `found/formats` `UnitKind` -> none: a tab inside a cell is a space in `sheet-rows` and in a chart's table, so whoever cuts a row at its tabs is right as it is.
