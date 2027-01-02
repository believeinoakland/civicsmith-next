A mend of flaws found on `main` (harvest map §6 items 531, 533 and 557): `nse0zh31b` and `nzqtje306`.

**What it does**
- `found/formats`: a tab inside a cell is given as a space in `sheet-rows`, for xlsx, xls, ods and delimited files, so every tab of a row stands between two cells and no figure is read under its neighbour's column. `readCells` and `readWorkbook` still give the cell's own characters. In a chart's table (`graphic-text`) a tab or line break inside a name, category or figure is a space too.
- `found/formats`: `structurePiece` and `structure` of an xlsx, xls or ods give each hidden sheet, and each run of hidden rows or columns, as an item `hidden-part` of the envelope. The same readers serve `readWorkbook`.
- Where hidden parts can't be told, an `Unread` has `envelope` among its `misses`: a sheet unread, cut short or none at all; a hidden row or column with no valid place; a workbook part or directory read in part; sheets kept in files of their own.
- Mended in the same readers: rows hidden by default in xlsx (`zeroHeight`); a hidden column range past the grid or without valid numbers; ods groups not shown, and a sheet written as an empty element; xls row, column and default-height records too short to read. An xlsx sheet's part whose root is no sheet's, an ods content part with no spreadsheet in it, and an xlsx workbook part that lists no sheet are `part-malformed`, no longer an empty sheet or workbook.
- The cursors' form is 6: a cursor stored before is refused as `cursor-differs`.
- `intake/acquisition` (`src/landing.ts`) passes over `hidden-part`, since its own `src/hidden.ts` already lists the same parts with their places.

**How it was checked**
- `pnpm check` of `found/formats` and `intake/acquisition` on the last code commit, and of `edge/words` on the commit before it. The 15 packages that use `found/formats` were type-checked on that earlier commit; the contract hasn't changed since. `main` was then merged in without a conflict; it touched neither package, so nothing was run again.
- Six tests are new: tabs in delimited, xlsx, ods and xls; hidden parts over the three formats, a sheet cut short and a part that is no sheet's among them; hidden columns out of order, overlapping or without a place.
- Not tested: a tab in an ods chart, xls records too short to read, a column range past the grid, a `col` element after the rows, and an xlsx workbook part that lists no sheet.

**Contract changes, and who must act**
- `EnvelopeRead` (new item `hidden-part`, with `hidden: HiddenPart`; all else in it is `null`): `found/reading` hands it on in `ReadingPiece.structure`; `intake/text` lists it as it comes, takes its place from the sheet's facts, says that a workbook's envelope was looked for except where an `Unread` has `envelope` among its `misses`, and drops its own reading of hidden sheets. `docs/engineering/slices/port/owed/fd-formats.md` states it.
- `HiddenPart` (its comment alone: how long a run is) and `UnitKind` (the comments of `sheet-rows` and `graphic-text`): nobody must act.

**Technical decisions** (the text of a harvest map §6 item)

**Tabs inside cells, and what a workbook hides.** 25 December 2026, a session, under Bob's delegation (items 208 and 243). (1) A tab inside a cell is a space in a sheet's rows and a chart's table. *Tradeoff:* the row's text no longer shows that the cell held a tab; the cell read by itself does. (2) What a workbook hides is one kind of envelope item, `hidden-part`, in the shape `readWorkbook` gives. *Tradeoff:* a user who wants sheets, rows and columns apart looks at `hidden.what`. (3) Its `place` and `at` are `null`, since no extent names a whole sheet, row or column. (4) Adjoining runs are one. *Tradeoff:* the file may have written two. (5) `readWorkbook` refuses a workbook with a hidden row or column of no valid place, since it promises the whole or a refusal; `readCells` still answers, but for a row, whose cells would have no place either. (6) A sheet's part whose root is no sheet's is lost whole and said to be. *Tradeoff:* any words in it aren't salvaged. (7) What isn't known of the list of sheets is stated with the units and with the structure. *Tradeoff:* a user who adds up the two counts it twice.

**Left open**
- `intake/acquisition` reads the whole file once more to list hidden parts; it could take them from `structurePiece`. It blocks nothing (the page of what is owed says so).

**Known faults:** none.

**Notices met here:** `nse0zh31b`, `nzqtje306`.

**Open notices this branch doesn't touch** (item 533)
- `intake/acquisition`, where the branch changes only how one kind of envelope item is passed over:
  - the entries whose `implements` links item 620 moved, which ask for no change of that: `n0zwtcdgs`, `n16wwxr31`, `n1n934d00`, `n1vx0023r`, `n3cx6qkb4`, `n3fb9sseh`, `n5k92fahz`, `n736zarn5`, `n7zyr13hm`, `n9k6705yy`, `na52qc09t`, `ngg835nez`, `nh24jx2ad`, `nh6w8rn87`, `njvvn30w9`, `nkcfmkmbt`, `nnhw9c918`, `nqekvn6rt`, `nt0sv4cvt`, `nt7g2rpeq`, `nvye54je8`, `nw7cv1jk9`, `nyt1p95n2`, `nz97qgqbb`, `nzg5cefm2`;
  - what an export carries: `ndm92jdry`; telephone numbers in what a document names: `nr3kac6vw`; the details of a refusal: `nnht6tt7j`; lines of a roster or a chart left unread: `n3k6yxaec`, which waits for wave 6.
- Addresses and telephone numbers (`vkn739`), of which it reads nothing: `nkm9b30wj`, `nb0khfxcs`, `nkbysawzf`, `nxztk9rnq`.
- `found/reading`, on scans and PDFs, not workbooks: `nwb4c9mzn`, `n71k0pxpy`, `n8ktw71e9`.
- `kernel/work`, the id of a request: `n2xa5vkyr`.

**Questions for Bob:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
