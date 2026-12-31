# Verification of the `.xls` reader

22 December 2026, branch `claude/readers3-xls`, read blind at `6ad3cd1`. No code was changed and the package's tests were not run; the probes were small scripts outside the repository. The hostile files were read in a heap of 128 MB, a Worker's ceiling.

**Checked and found sound:** the names and fixed argument counts of the functions table against `xlrd`'s (its one difference, number 92, is not judged); a kept 0 in a file LibreOffice wrote, volatile formulas included; no clock, randomness or state between requests; no old ids or `TODO`s.

**Not checked:** files Excel itself wrote (none is at hand), and the compound file of `src/ole/` beyond how this reader uses it.

## V1 (defect)

packages/found/formats/src/xls/cells.ts:214-217 (keep), :208-210

A cell can be given another shared formula's text. `keep` files a shared formula or array both under the cell it was met at and under its range's top-left corner. That corner can be the master cell of a different shared formula, whose entry is then overwritten; `arrays` is also asked before `shared` under the same key.

- **Evidence:** Probe: A1 holds shared formula 111 (range A1:A3); B1 holds shared formula 222, whose bounding range A1:B2 begins at A1. A3, which names A1, comes out as formula `222` beside the kept value `111`, with nothing undetermined.
- **Breaks:** contract FormulaCell ("a shared formula's dependents are given their master's formula"); dnts7c

## V2 (defect)

packages/found/formats/src/xls/links.ts:113-127, packages/found/formats/src/xls/cells.ts:180-185, packages/found/formats/src/xls/workbook.ts:100, packages/found/formats/src/xls/index.ts:235

The files that a BIFF5 sheet's own EXTERNSHEET records lead to are never listed: `externalLinks` and `active` are built from the workbook's links alone, while each sheet's `own` links are dropped after the walk.

- **Evidence:** Probe: an Excel 5 book whose A1 is `'D:\[b.xls]Z'!$A$1` gives `externalLinks: []` and `active: []`. The same record in the workbook's own part is listed as `D:\b.xls`. xls.test.ts, in the Excel 5 test, asserts `externalLinks` is `[]` beside that very formula, so it fixes the defect in place.
- **Breaks:** contract ExternalLink ("each other file or program its formulas lead to"); m378h9; vkfdk1; 8ghvb1

## V3 (defect)

`packages/found/formats/src/xls/workbook.ts:121-126`

`readWorkbook` ignores `beside.broken`: a hyperlink record that cannot be read is dropped and the workbook is answered as whole. The file's own head says a sheet with a record out of its form refuses the reading.

- **Evidence:** Probe: a sheet with a damaged HLINK record gives `ok: true, externalLinks: []`. The XLSX reader refuses in the same case, so that its links are never an incomplete list (src/workbook.ts, `allRels`). In rows-xls.test.ts the hyperlink test's file holds such a record, and the test accepts the short list.
- **Breaks:** contract readWorkbook ("whole, or refuses"); 8ghvb1

## V4 (defect)

`packages/found/formats/src/xls/workbook.ts:35-49`

`readWorkbook` and `readCells` never look at `ole.partial`. With a damaged directory, streams that went missing (the VBA project, embedded controls) are answered as if there were none.

- **Evidence:** Probe: a book with `_VBA_PROJECT_CUR`, its directory's sibling links broken (`partial` true, only `Workbook` found), gives `ok: true` and `macros.parts: [], unread: []`; undamaged, the project is listed. `openDocument` states it (index.ts:50), which no XLS test shows.
- **Breaks:** contract Macros ("never none present"); readWorkbook ("whole, or refuses"); 8ghvb1; pkj8qz

## V5 (defect)

packages/found/formats/src/xls/cells.ts:231-232, :249

When formulas are not asked for (`readCells`, `openDocument`), an ARRAY record's CONTINUE records are not consumed. The first one calls `settle()`, so the STRING record after it finds no open formula, and the kept text is lost.

- **Evidence:** Probe: FORMULA, ARRAY, CONTINUE, STRING "kept": `readCells` gives null with `formula-uncached`, and `openDocument` gives no unit; `readWorkbook` gives `cached: "kept"` for the same cell.
- **Breaks:** contract readCells (formulas give their cached values); x48v7a; CellUndeterminedCode `formula-uncached`

## V6 (defect)

packages/found/formats/src/xls/strings.ts:113-123 (textOver), :160-167 (stringsOf)

A character of two UTF-16 units (an emoji, a rarer Han character) cut by a record's end is garbled: each record's part is decoded alone, so each half becomes U+FFFD. The cell is given as read. It applies to shared strings, formula texts, notes and text boxes.

- **Evidence:** Probe: "ab\U0001F600cd" cut between its two surrogates comes out as "ab\uFFFD\uFFFDcd", with nothing undetermined, both from the SST and from STRING with CONTINUE. The cut-string tests use only characters of one unit.
- **Breaks:** x48v7a; 8ghvb1; the module's own promise ("cut by a record's end anywhere")

## V7 (defect)

packages/found/formats/src/xls/strings.ts:120, called at packages/found/formats/src/xls/cells.ts:323

An empty kept text written as a STRING record of no characters is called undetermined: `textOver` answers null for a part of fewer than 2 bytes, though the count is 0.

- **Evidence:** Probe: a FORMULA whose text follows, then STRING with count 0: `readCells` gives null with `encoding-undetermined`, not "".
- **Breaks:** contract CellUndeterminedCode (`encoding-undetermined` is for bytes that cannot be decoded); zxxqde

## V8 (defect)

packages/found/formats/src/xls/cells.ts:146-157 (and :109-116)

A hostile file exhausts memory: a part of an unordered sheet is bounded by rows, never by cells, so one row whose cells are stated again and again is held whole. `stop` is not asked by a count of what is held.

- **Evidence:** Probe: 46 MB (under the 50 MB limit) of one MULRK record repeated on row 1, with `--max-old-space-size=128`: `openDocument().units`, `readCells` and `readWorkbook` all end with "JavaScript heap out of memory".
- **Breaks:** contract head (every size and count read is bounded); pwc60v; 19f91f; 63h1kb

## V9 (defect)

packages/found/formats/src/xls/beside.ts:61-66, packages/found/formats/src/xls/chart.ts:23-36

A hostile file exhausts memory: each chart is an object with a `Gathered` of its own, and neither the number of charts nor what they hold together is counted in the sheet's `taken`.

- **Evidence:** Probe: 46 MB of 16-byte charts (BOF, BEGIN, EOF), 128 MB heap: `units`, `structure` and `readWorkbook` run out of memory.
- **Breaks:** contract head; pwc60v; package CLAUDE.md ("what a structure holds together is counted together")

## V10 (defect)

packages/found/formats/src/xls/links.ts:89-91, :109-110, :120, :131

A hostile file exhausts memory: SUPBOOK, EXTERNSHEET and EXTERNNAME entries are kept without being counted.

- **Evidence:** Probe: 46 MB of EXTERNSHEET entries, and 46 MB of small SUPBOOK records, 128 MB heap: every reading (`units`, `structure`, `readCells`, `readWorkbook`) runs out of memory in `readBook`.
- **Breaks:** contract head; pwc60v; 63h1kb

## V11 (defect)

`packages/found/formats/src/xls/cells.ts:296-299`

A hostile file exhausts memory: every hidden COLINFO record adds a run to `hidden`, uncounted, even where the caller does not use it (`readCells`, `openDocument`).

- **Evidence:** Probe: 46 MB of one repeated COLINFO record, 128 MB heap: `units`, `readCells` and `readWorkbook` run out of memory.
- **Breaks:** contract head; pwc60v

## V12 (defect)

packages/found/formats/src/xls/cells.ts:238-246, :187

A hostile file exhausts memory in `readWorkbook`: each ARRAY record is spelled at once and its text (up to 65,536 characters from some 1,400 bytes) kept in `arrays`, uncounted unless a formula cell names it.

- **Evidence:** Probe: 11.6 MB of ARRAY records that name one 255-character name 240 times each, with no formula cell: out of memory at a 128 MB heap. `readCells` of the same file takes 31 ms.
- **Breaks:** contract head; pwc60v

## V13 (defect)

packages/found/formats/src/xls/drawing.ts:75-80, :114-119

Reading a drawing takes time by the square of its size: a shape's properties (up to 256 KiB) are copied whole again with each CONTINUE record that brings another byte.

- **Evidence:** Probe: 5.3 MB (four property records cut into CONTINUE records of 1 byte): `units` 40 s, `structure` 46 s, `readWorkbook` 44 s; `readCells` of the same file takes 0.2 s. At the 50 MB limit that is some 6 to 7 minutes for each.
- **Breaks:** contract head (untrusted bytes); kr2j97 (safe for Workers)

## V14 (defect)

`packages/found/formats/src/xls/book.ts:203-207`

Several sheets may name one place in the stream and each is read as a sheet of its own: the same cells are given under several names with nothing stated, and the walk is repeated for each.

- **Evidence:** Probe: sheet B's place set to A's gives `A!A1` and `B!A1` both as A's cells, `unread` empty; B's own cells are lost unstated. A 4.2 MB file of 250 such sheets takes 20 s to give no unit; 1,000 sheets (the limit) of 47 MB scale to about 15 minutes.
- **Breaks:** x48v7a; 8ghvb1; ksyp4z

## V15 (defect)

packages/found/formats/src/xls/beside.ts:81-88, :207-212; packages/found/formats/src/xls/drawing.ts:114

A sheet's drawing that ends inside a record is not stated: `Drawing.whole` is asked for the workbook's pictures only. A shape whose properties are over 256 KiB (one filled with a picture) is passed with its description, also unstated.

- **Evidence:** Probes: a property record cut at 20 bytes, and a description beside a 300,000-byte fill: in both the alternative text is lost and `unread` is empty.
- **Breaks:** 8ghvb1; x48v7a; bqenb8

## V16 (defect)

packages/found/formats/src/xls/beside.ts:202, packages/found/formats/src/xls/chart.ts:63-65, :84-88

A chart's words that cannot be read are dropped without being stated: a text box whose characters end early becomes an empty text (`text ?? ""`), and a title or label cut short returns with nothing counted.

- **Evidence:** Probes: a chart's TXO of 9 characters that holds 4, and a SERIESTEXT of 9 that holds 4: no unit, `unread` empty, in the units and in the structure. The same TXO outside a chart is counted as broken.
- **Breaks:** 8ghvb1; x48v7a

## V17 (defect)

`packages/found/formats/src/xls/beside.ts:149-151`

A note's words are lost when two of a sheet's objects carry one number: the later text replaces the earlier in `words`, and both notes are given the later one's.

- **Evidence:** Probe: objects 1 ("first") and 1 ("second"), with notes on A1 and A2: both notes read "second", and "first" is nowhere; `unread` empty.
- **Breaks:** 8ghvb1; bqenb8

## V18 (defect)

packages/found/formats/src/xls/cells.ts:267-289, packages/found/formats/src/xls/records.ts:21-22

A cell record too short for its value is read as one that holds zeros, so an invented value is given: the number 0, the first shared string, or `#NULL!`. The head of workbook.ts promises that such a record refuses the reading.

- **Evidence:** Probe: LABELSST, RK and BOOLERR records of only 6 bytes give "first", "0" and "#NULL!", and an RK of 7 bytes gives 1.697596634E-315, all with nothing undetermined. A MULRK whose last column says 3 numbers and that holds 1 gives 1 and states nothing.
- **Breaks:** zxxqde (undetermined is never a default and never zero); 9rdt90; contract `part-malformed`

## V19 (gap)

packages/found/formats/src/xls/book.ts:132-136, :221-229

A cell's number format that cannot be read, or that names no style or format the file holds, makes its number plain with nothing said, so a date may be given as its serial number.

- **Evidence:** Probe: format 164 with a FORMAT record cut short, on 45413: `readCells` gives "45413", untyped, with nothing undetermined; a cell of a style past the end does the same.
- **Breaks:** m7p351; 8ghvb1; 9rdt90

## V20 (gap)

`packages/found/formats/src/xls/links.ts:94-104`

SUPBOOK records that lead nowhere are given as external links: one whose path is a space (unused) or NUL (the same sheet), and one that cannot be read, which becomes a link with an empty target and is not said to be unread.

- **Evidence:** Probe: the three give `externalLinks` targets " ", "\0" and "".
- **Breaks:** MS-XLS SupBook virtPath (recalled, not looked up); contract ExternalLink; 8ghvb1

## V21 (gap)

`packages/found/formats/src/xls/cells.ts:378-383`

A data table whose input cell was deleted is written with a cell that no sheet has.

- **Evidence:** Probe: TABLE with its first input deleted (row and column 0xFFFF, flag 0x10) gives `TABLE(CRXP65536,B2)`, where a program shows `#REF!`.
- **Breaks:** contract FormulaCell ("what a program shows for its tokens is given")

## V22 (gap)

packages/found/formats/src/xls/beside.ts:200-205, packages/found/formats/src/xls/records.ts:189-191

Where a sheet lacks its end, the next sheet's substream is taken for a chart inside it, so the next sheet's text boxes are given a second time as the first sheet's chart. Neither the substream's kind nor the sheets' known places is asked.

- **Evidence:** Probe: sheet A without EOF, then B with a text box: a `graphic-text` unit `A chart` holds "box of B". A is said to be cut, but the false unit stands.
- **Breaks:** ksyp4z (never backfilled with what is not there); x48v7a

## V23 (gap)

packages/found/formats/src/xls/workbook.ts:46-49, packages/found/formats/src/xls/book.ts:143

`readWorkbook` and `readCells` give sheets' names and defined names holding characters that could not be decoded as U+FFFD, with nothing said; `openDocument` states the sheets' names only (index.ts:52), and no XLS test shows that.

- **Evidence:** Probe: an Excel 5 book in code page 850 gives sheet `S\uFFFD` and name `n\uFFFD`, with `undetermined: []`.
- **Breaks:** 8ghvb1; mnhdeq

## V24 (gap)

`packages/found/formats/src/xls/links.ts:156`

A reference over several sheets is always quoted, since the `:` it joins them by fails the test for a plain name.

- **Evidence:** Probe: sheets One to Two give `'One:Two'!$A$1`, where Excel shows `One:Two!$A$1`.
- **Breaks:** contract FormulaCell ("what a program shows for its tokens is given")

## V25 (gap)

packages/found/formats/test/rows-xls.test.ts, packages/found/formats/test/xls.test.ts

Promises tested weakly or not at all: a chart over its limit (`part-unreadable`, `over-limit`); a table whose name cannot be read; a partial directory; a sheet's name partly decoded; the picture a BIFF5 sheet holds (its record is in the test's file, but no image is asserted); shared formulas whose ranges overlap; a BIFF8 formula with the tokens of offsets' areas and memory areas; any limit on what a hostile file makes the reader hold, though `test/support/small-heap.ts` exists.

- **Evidence:** Read from the two test files and a search of them for `partly-decoded`, `directory`, `over-limit` and `imagesWhy`.
- **Breaks:** sb2bzx: 2nzkzj, gjgwft; contract UnreadCode

## V26 (standard)

`packages/found/formats/src/xls/workbook.ts:1-2`

The head comment says "Nothing here is read in part: a sheet with a record out of its form refuses the reading", which the code does not do (V3, V4, V18).

- **Evidence:** See those findings.
- **Breaks:** 253mer (a comment says how and why)
