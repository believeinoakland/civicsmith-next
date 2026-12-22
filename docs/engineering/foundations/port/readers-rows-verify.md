# `found/formats`: blind verification of spreadsheets and delimited files as units

22 December 2026. Verifies `f3f6237` on `claude/readers-rows` against the canon entries the package implements and cites, the four standards groups (`8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`), `contract.ts`, the contracts of its dependencies, and the task.

The package's tests were not run. Probes: `p1.ts`, `p2.ts`, `p3.ts` in the session scratchpad (`readers-rows/`), run with plain Node.

Read or probed and found sound: blocks are whole rows and do not depend on where a piece ends; a cursor is checked and stays far under its size; a stray quote costs at most one more pass per 8 Mi characters; reference and header expressions are linear; every citation's title matches the canon; no old ids, TODOs, SQL, module state, clock or randomness; no lost promises. The shared code taken out of `readCells` and `readWorkbook` reads the same by its diff, but for the mended last quoted field, which is right.

## Findings

### V1 (defect)
- Where: packages/found/formats/src/rows/ods.ts:184-197 (with src/rows/blocks.ts:82-133)
- What: A few bytes of ODS make unbounded synchronous work. A row's repeats are walked over every cell it holds, and a cell with no text (an uncached formula, an empty paragraph) costs nothing against `Gathered`: `RowBlocks.line` skips it before counting. One row repeated 1,048,576 times with one such cell repeated 16,384 times is 17,179,869,184 steps with no yield; a second table doubles it. `structure()` walks the same. `readCells` spends each against `limit.ods.repeat_units`.
- Evidence: Probe p2 `odscpu`: an 850-byte file held the thread 50.6 s and answered ok with `cells-undetermined`, count 17179869184.
- Breaks: contract header (every count read from the bytes is bounded by a limit, named in the refusal); the task's bound on hostile input

### V2 (defect)
- Where: packages/found/formats/src/xlsx.ts:435-507 (`buf`, `cell.is`), src/xlsx.ts:262-284 (`cur.text`), src/rows/xlsx.ts:78-107,162-179 (`RowOfCells.cells`, `header.text`), src/rows/beside.ts:20-50,53-110 (`authors`, `line`, `body`), src/rows/ods.ts:198-201,381-385,448-450
- What: What a reader holds before a cell, row, string, note, shape or header ends is not counted, so `Gathered` stops nothing until it is all in memory. A long `<f>`, `<v>` or `<text:p>`, a row stating one cell millions of times, and a long list of comment authors (never counted at all) each exhaust memory. The formula's text is even kept although no unit uses it.
- Evidence: Probes p2 under a 128 MB heap, each ending the process out of memory: a 160 MB `<f>` (245,867-byte file); 5,000,000 cells all `A1` in one row (268,299 bytes); a 160 MB `<text:p>` (245,294 bytes); 4,000,000 authors (502,448 bytes).
- Breaks: contract header (bounded by a limit); pwc60v; the task's bound on hostile input

### V3 (defect)
- Where: packages/found/formats/src/rows/xlsx.ts:125,270-280 (with src/rows/blocks.ts:121-162 and src/rows/xlsx.ts:240-252)
- What: A sheet whose text is within `limit.office.decoded_chars` still does not fit a Worker. All its blocks are held at once; two-byte text of 64 Mi characters is 128 MB, beside up to another 64 Mi characters of shared strings, each under a count of its own. The limit counts characters and passes it, so the isolate dies in place of a refusal by code.
- Evidence: Probe p2 `cjk`: 1,900 rows naming one shared string of 32,000 characters (60.8 M characters, under the 67.1 M limit; an 11,683-byte file) ends the process out of memory at a 128 MB heap.
- Breaks: pwc60v (128 MB ceiling); ksyp4z; the contract's promise that every refusal is a returned code

### V4 (defect)
- Where: packages/found/formats/src/rows/xlsx.ts:181-186; src/rows/ods.ts:392-395
- What: In a part cut short, the cells already read of the row in hand are lost: `rows.end()` closes the blocks and the open row is never ended (`endRow`). Where the cut falls between two tags nothing is said at all, since the scanner states only an unfinished tag: the reading looks whole. The comment at ods.ts:392 claims what stood before the cut was read. The same holds for a shared string, a note or a shape left open.
- Evidence: Probes p1: a sheet ending after `<row r="2"><c>2</c><c>3</c>` gives row 1 alone and `unread: []`, where `readCells` refuses `part-malformed`; an ODS ending after two cells of row 2 gives row 1 alone and `unread: []`; an XLSX cut inside a tag states `markup-unterminated` and still loses A2.
- Breaks: contract `markup-unterminated` (what stands before it was read) and `Unread` (never left out silently); x48v7a; 8ghvb1; rvqh7x (nothing silently truncated)

### V5 (defect)
- Where: packages/found/formats/src/rows/ods.ts:260-277,288
- What: The text of a covered cell (one under a merge, which OpenDocument keeps) is dropped and not stated. `cell` stays null, so its paragraphs go nowhere; a note on it loses its anchor, and so does a link. `readCells` omits it too.
- Evidence: Probe p1: A1 spanning two columns, B1 a `covered-table-cell` holding `UNDER` and a note: the unit is `a\t\tc`, the note's place `S note` with no anchor, `unread: []`.
- Breaks: contract `Unit` (text is never left out) and `Unread`; x48v7a; bqenb8 for the note's place

### V6 (defect)
- Where: packages/found/formats/src/rows/delimited.ts:206-214
- What: Cells `readCells` reads are given no text. In a window whose own encoding is undetermined, `readCells` reads the fields under the file's encoding, so only fields holding an undecodable byte are lost; here `encoding(k)` answers `null` and every non-ASCII field of the window is undetermined. The comment above it and the package's stated aim (one cell, one text in both) say otherwise; the parity test has no such window.
- Evidence: Probe p3 `null window`: a UTF-8 file with one window holding two bytes 0x81 and a well-formed `café ok`. `readCells`: 2 cells undetermined (`invalid-utf8`). The document: 3 (`encoding-undetermined`), the well-formed one lost. The two dialects then also differ in `undecodable`.
- Breaks: mnhdeq (only the cells that hold an undecodable byte are undetermined); 2nan1z; x48v7a

### V7 (defect)
- Where: packages/found/formats/src/rows/delimited.ts:324-330
- What: A declared legacy charset under a common alias is read as windows-1252, silently wrong. `decodeText` accepts the declaration and names its encoding, but only a UTF-16 answer is used; `legacyCharset` knows only `windows-125x`, `iso-8859-x`, `latin1` and `koi8-x`, so the rest fall to windows-1252.
- Evidence: Probe p1: bytes CF F0 E8 declared `cp1251` or `x-cp1251` read as `Ïðè`, encoding windows-1252; declared `windows-1251` they read `При`. The same path for `cp1250`, `iso8859-5`, `iso88592`, `l2`.
- Breaks: contract `encoding-unsupported` (never read as another) and `DocumentOptions.charset`; qna2sa; 2nan1z

### V8 (defect)
- Where: packages/found/formats/src/rows/delimited.ts:437-446 (with src/delimited.ts `dialectOf`)
- What: `head.encoding.assumed` is true for an encoding the source declared, when it is UTF-8 or UTF-16: only a legacy charset clears it.
- Evidence: Probe p1: `{charset: "utf-8"}` over UTF-8 gives `{encoding:"utf-8",assumed:true}`; `{charset:"utf-16le"}` gives `{encoding:"utf-16le",assumed:true}`.
- Breaks: contract `TextEncodingRead` (assumed: nothing in the file or its declared charset stated it); qna2sa (assumed where a text carries no mark and no declaration)

### V9 (defect)
- Where: packages/found/formats/src/rows/xlsx.ts:48-49,238
- What: Parts that hold text and are not opened are found by folder and file name alone. A chart, diagram, embedded file, pivot cache or linked copy under any other name, which a program reaches by its relationship or content type, is not stated, so the reading looks whole. Relationships are already read here and used for comments, drawings, tables, strings and styles.
- Evidence: Probe p1 `parts by relationship`: a drawing whose chart is `/xl/graphs/g1.xml` and an `oleObject` at `/xl/stuff/o.bin` give `unread: []`.
- Breaks: contract `part-not-opened` and `Unread` (stated, never left out silently); 8ghvb1; hwqetm

### V10 (defect)
- Where: packages/found/formats/src/rows/xlsx.ts:274,142-155; src/rows/ods.ts:609 (`limit.office.decoded_chars`, and the container's member bounds)
- What: A workbook within the published limit (50 MB, about a million rows) is refused for its text, or its sheet is not read at all. The port report raises the first case as its question 1; the second it does not mention.
- Evidence: Probes p2 `million`: 450,000 rows of 10 cells of 14 digits, a 10.2 MB file, is refused `over-limit limit.office.decoded_chars` 67108864; 900,000 rows of 10 cells, a 19.5 MB file, answers ok with no units and the sheet `part-unreadable / over-inline-bound`, with neither figure nor size.
- Breaks: 63h1kb (a file within its kind's limit is never refused for its size; about 1 million rows); rvqh7x (a file over a protective limit is stated with its figure)

### V11 (defect)
- Where: packages/found/formats/src/rows/delimited.ts:49-51,296-306
- What: A quoted field that does close, more than `limit.office.piece_chars` after its row began, is read as if it never closed: its lines become rows, the rows after it take other numbers than `readCells` gives them, and `markup-unterminated` is stated, which is false. Its closing quote, when it stands at the start of a line, opens a new one and is stated too. A quote may only be judged unclosed at the file's end, or the row refused with the limit.
- Evidence: Probe p3 `long genuine quote`: an 11.4 MB file of 4 rows. `readCells`: 4 rows. The document: 600,004 rows and two `markup-unterminated` (rows 2 and 600002).
- Breaks: contract `markup-unterminated` (a quote that never closes); cf3tg4 (each row keeps its number); b29evm

### V12 (gap)
- Where: packages/found/formats/src/rows/xlsx.ts:181-183,266-281
- What: A workbook none of whose sheets could be read answers as a finished reading: ok, no units, 0 words, totals given. Only an `unread` entry tells it from an empty workbook. ODS refuses the same damage. `facts.sheets` gives the unread sheet `usedRange: null`, as it gives an empty one.
- Evidence: Probe p3 `only sheet unreadable`: `units: []`, totals `{words:0}`, unread `[part-malformed]`; the test at rows-xlsx.test.ts:202 keeps one good sheet and does not reach this.
- Breaks: ksyp4z (a reader that finds nothing yields a failed reading, never an emptied document); 2j973e

### V13 (gap)
- Where: packages/found/formats/src/rows/delimited.ts:332-333
- What: `head.dialect` is not the first window's alone: when that window decides no delimiter, the windows looked ahead to are counted in its delimiter and in `disagree`.
- Evidence: Probe p1 `head dialect lookahead`: a first window of one unbroken line, then `a;b` rows: the head says `delimiter: "semicolon"`, which the first window does not give (`delimiter-too-few-records`).
- Breaks: contract `DocumentHead` (a delimited file's dialect as its first window gives it)

### V14 (gap)
- Where: packages/found/formats/src/rows/beside.ts:117-124; src/rows/xlsx.ts:168-172
- What: A header's `_xHHHH_` escapes are not decoded, though strings, inline text and comments are, so its unit carries the escape's letters.
- Evidence: Probe p3 `headers`: `_x000a_Hi` gives the header text `_x000a_Hi`. No test covers it.
- Breaks: x48v7a; `decodeEscapes`' own rule (ECMA-376 22.9.2.19: an escape in SpreadsheetML text)

### V15 (gap)
- Where: packages/found/formats/test/rows-xlsx.test.ts, test/rows-ods.test.ts
- What: Refusals and promises of the new readers with no test: `source-unreadable` for an XLSX or ODS lost after it opened (units, structure); `part-undecodable`; `limit.sheet.sheets` through `openDocument` (the one test is `readWorkbook`'s); a content part or sheet cut short (V4); a row or string held to memory (V2); a covered cell with text (V5). `rows-xlsx` also compares units and totals but not `unread` for the large sheet read in pieces.
- Evidence: `grep` over the two files finds no `source-unreadable`, `part-undecodable` or sheet-count case.
- Breaks: sb2bzx: 2nzkzj (a promise the contract makes), gjgwft (fixtures complete at the module level)
