# `found/formats`: blind verification

This review is of branch `claude/found-formats` (commits f01a8db and 889ed61). It covers `contract.ts`, `src/` and `test/`, judged against the canon entries the package cites (6w1c8a, c25vbg, 63h1kb, rvqh7x, 8ghvb1, mnhdeq, zxxqde, m7p351, k7fhyb, qna2sa, cf3tg4, b29evm, 5fyehr, 9rdt90, 4paph4, dnts7c, pkj8qz, m378h9, vkfdk1, 66ax1y, y8r3mz, cbrvsx, qxcxec, 6dcx6m). It also uses the contracts of `found/formats-container` and `found/runtime-limits` and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

## Checks

- `pnpm turbo run typecheck test --filter=...@civicsmith/found-formats`: 4 of 4 tasks pass, and all 55 tests pass.
- `pnpm exec biome check packages/found/formats`: clean.
- `canon stale packages/found/formats`: no stale citations. Every cited title matches its entry.
- No `TODO`, old ids or process text was found. Tests import only `contract.ts`.

The probe scripts are in `/tmp/claude-0/s/637556212764/scratchpad/formats/p1.ts` through `p8.ts`. They use the package's own `test/support/zip.ts`.

## Findings

### V1 (defect): an attribute holding `&lt;` is refused as malformed
- **Where:** `src/xml.ts:93`
- **What is wrong:** `attrsOf` refuses an attribute whose value contains `<` after its entities are decoded. So the correctly escaped `&lt;` is refused, and the whole part reads as `part-malformed`. Real files carry `&lt;` in two common places:
  - XLSX `styles.xml`, in conditional number formats such as `formatCode="[&lt;1000]0"`;
  - ODS `content.xml`, in any formula with a comparison, such as `table:formula="of:=[.B1]&lt;3"`.
- **Evidence:** `p1.ts` gives `V-numfmt-lt {"ok":false,"code":"part-malformed","part":"xl/styles.xml"}` and `V-ods-lt {"ok":false,"code":"part-malformed","part":"content.xml"}`. The check belongs on the raw value, before decoding.
- **Breaks:** the contract's `PartCode` "part-malformed" ("not well-formed markup"), since these parts are well-formed. Valid workbooks cannot be read (9rdt90, `readCells`/`readWorkbook`).

### V2 (defect): ODS sheets are matched by local name, so another `table` element ends a sheet and leaves a short table
- **Where:** `src/ods.ts:143`, `src/ods.ts:222` (and `localOf` in `src/xml.ts:17`)
- **What is wrong:** elements are matched by local name only, and `close("table")` sets `sheet = null` whatever its namespace or nesting. Any element named `*:table` inside a sheet ends that sheet. This includes a self-closing one inside a paragraph, or a nested `table:table`. Every later cell of the sheet is then dropped without a refusal.
- **Evidence:** `p1.ts` `V-ods-nested-table`: a sheet of two rows containing `<foo:table/>` in A1's paragraph returns `{"ok":true,"rows":[],...}`, with both values lost.
- **Breaks:** 9rdt90 ("a short table is never made"); the contract of `readCells` ("to their end, or refuses").

### V3 (defect): array-formula lookup is quadratic in CPU
- **Where:** `src/xlsx.ts:585-591`
- **What is wrong:** every cell without its own `<f>` is checked against every array range seen so far. Nothing bounds the number of arrays.
- **Evidence:** `p2.ts`/`p3.ts` use rows holding a one-cell array formula and a plain cell:

  | Arrays | File size | Time |
  |---|---|---|
  | 5,000 | 56 KB | 97 ms |
  | 20,000 | 221 KB | 558 ms |
  | 80,000 | 880 KB | 20,106 ms (`readWorkbook`) |

  A 50 MB file is far past a Worker's CPU limit.
- **Breaks:** the contract header ("bytes are untrusted, and every size and count read from them is bounded by a limit"); kr2j97 and the Worker CPU limit.

### V4 (defect): the ODS repeat limit is per sheet, so the walk is unbounded across a workbook
- **Where:** `src/ods.ts:154` (`units = 0` for each table)
- **What is wrong:** each sheet may spend `limit.ods.repeat_units` (262,144). With 1,000 sheets (`limit.sheet.sheets`), a tiny file expands to about 261 million walked cells. `readCells` walks every sheet even when it asks for one. `readWorkbook` counts against `limit.workbook.cells` but only refuses after the whole walk.
- **Evidence:** `p5.ts` uses 1,000 sheets, each with one row repeated 511 times holding a cell repeated 511 times. The file is 4,065 bytes. `readCells(..., {sheet:"s0", range:"A1"})` takes 8,246 ms and returns ok. `readWorkbook` takes 8,939 ms and then refuses with `size: 261121000`.
- **Breaks:** the contract header (bounded counts); the doc of `walkOds`, which presents the repeat limit as the bound; kr2j97 (Worker CPU).

### V5 (defect): workbook, styles and relationships parts are inflated whole with no text limit (zip bomb)
- **Where:** `src/xlsx.ts:220`, `src/xlsx.ts:252`, `src/xlsx.ts:400`; `src/package.ts:358-372`
- **What is wrong:** `textWithin` is applied only to sheet parts and `sharedStrings.xml` (`xlsx.ts:367`) and to ODS `content.xml`. The parts `xl/workbook.xml`, `xl/styles.xml` and `xl/_rels/workbook.xml.rels` are read through `partText` with no bound. The only limit they meet is the container's member limit, whose inline figure is 256 MB, against a Worker of 128 MB.
- **Evidence:** `p2.ts` builds a `styles.xml` of 150 MB of whitespace, deflated to a 154,531-byte XLSX. `readCells` returns ok after 2,841 ms, with RSS up by 305 MB.
- **Breaks:** the contract header (every size bounded, "named in the refusal with its figure"); rvqh7x/63h1kb (a protective limit stated with its figure); kr2j97 / pwc60v (Worker memory).

### V6 (defect): relationships parts that cannot be read or parsed are dropped, so external links are silently incomplete
- **Where:** `src/workbook.ts:347-350`
- **What is wrong:** `walkRels` reports parts it could not read in `rels.undetermined`. `readXlsxWorkbook` ignores that list and returns `ok: true` with whatever outbound links were found.
- **Evidence:** `p4.ts` uses a workbook with `xl/worksheets/_rels/sheet1.xml.rels` = `<Relationships><broken`. `readWorkbook` returns `ok:true` with `"externalLinks":[]` and nothing undetermined.
- **Breaks:** the contract of `readWorkbook` ("whole, or refuses"); 8ghvb1/zxxqde (undetermined is stated, never an empty list); m378h9 / vkfdk1 (the envelope surfaces what the file links to).

### V7 (defect): macro parts are found by file name, not by content type or relationship
- **Where:** `src/workbook.ts:374-387`
- **What is wrong:** a VBA project is recognized only when its member is named `vbaProject.bin`, and XLM or ActiveX parts only under `xl/macrosheets/` or `xl/activeX/`. OPC places parts wherever the relationships point. A project at `xl/code.bin`, or a macro sheet stored under `xl/worksheets/`, is not listed.
- **Evidence:** `p4.ts` uses an `xlsm` holding the VBA sample at `xl/code.bin` and an `xm:macrosheet` part at `xl/worksheets/sheet2.xml` containing `EXEC("calc")`. The result is `"macros":{"parts":[],"modules":[],...,"unread":[]}`.
- **Breaks:** the contract's `Macros` ("every part holding macros"); pkj8qz (a macro project read for its names); m378h9.

### V8 (defect): ODS Basic modules are not read, yet the empty lists read as "none"
- **Where:** `src/workbook.ts:403-417`
- **What is wrong:** for ODS, `Basic/*` parts are listed but never opened. `modules`, `autoRun` and `suspicious` are returned as `[]`, and `unread` as `[]`. A reader cannot tell "not looked" from "none present". OpenDocument scripts and embedded objects in other parts are also not stated as unopened.
- **Evidence:** `test/ods.test.ts:289-296` asserts exactly this: modules `[]` and unread `[]` for a package holding `Basic/Standard/Module1.xml`.
- **Breaks:** 66ax1y ("both absences are stated: a count of zero there means not looked, never none present"); zxxqde ("never a default and never zero"); pkj8qz.

### V9 (defect): Excel's `_xHHHH_` escapes are not decoded on reading
- **Where:** `src/xlsx.ts:377-392` (shared strings), `src/xlsx.ts:676-678` and `src/xlsx.ts:710-713` (inline strings and `str`)
- **What is wrong:** SpreadsheetML stores characters XML cannot carry, and CR, as `_xHHHH_` (for example, Excel writes `_x000D_`). They are given back literally, so a cell's text is not the text the workbook holds.
- **Evidence:** `p1.ts` `V-xescape`: the shared string `a_x000D_b` reads as `"a_x000D_b"`.
- **Breaks:** the contract's `CellsRead` and `ConstantCell` (text "as the file stores", "as `readCells` gives it", meaning the cell's text); the module comment's "values are taken as the file stores them".

### V10 (defect): the writer does not escape `_x` sequences or CR, so other programs read different text
- **Where:** `src/write.ts:32-33`, `src/write.ts:222`
- **What is wrong:** `escape` handles only `& < > "`. A text containing `_x0041_` is displayed by Excel as `A`. A text containing `\r\n` is normalized to `\n` by any conforming XML reader. Read back by this package's own reader, which neither decodes `_x` nor normalizes line ends, the text looks preserved, so the round-trip test hides the loss.
- **Evidence:** `p1.ts` `V-write-rt` reads back `"a\r\nb"` and `"_x0041_"` unchanged through this package only. The written part holds a raw CR and a raw `_x0041_`.
- **Breaks:** the contract's `writeSpreadsheet` ("a value ... a spreadsheet cannot hold" is refused, and nothing is altered silently; `text-unwritable`'s "never dropped silently").

### V11 (defect): duplicate or out-of-order cells in an XLSX row silently overwrite each other
- **Where:** `src/xlsx.ts:617-622`; `src/cells.ts:33`
- **What is wrong:** rows must be ascending (enforced), but a cell's column is not checked against the previous cell's. A second `<c r="B1">` replaces the first in `Gather`'s map, and the first value is lost without a refusal.
- **Evidence:** `p6.ts` `V-dup-cell`: `B1=1, B1=2, A1=3` returns `[["3","2"]]`.
- **Breaks:** 9rdt90; cf3tg4; the `part-malformed` promise ("an element out of place").

### V12 (defect): a shared-formula dependent with no master gives the formula `""`
- **Where:** `src/xlsx.ts:571-577`
- **What is wrong:** when `si` names no master that has been read, `c.f` stays `""`. The cell is then reported as a formula cell whose formula is empty, which is neither what the file holds nor stated as undetermined.
- **Evidence:** `p6.ts` `V-shared-orphan`: `[{"cell":"A1","formula":"","cached":"4",...}]`.
- **Breaks:** dnts7c (a formula held beside its cached value); the contract's `FormulaCell` ("its formula as written"); 8ghvb1.

### V13 (defect): ODS sheets with the same name are merged into one reading
- **Where:** `src/ods.ts:143-153`; `src/cells.ts:97-101`
- **What is wrong:** two `table:table` elements with the same name are both fed to `Gather` for that name, and `hidden` is keyed by name. No refusal is given.
- **Evidence:** `p6.ts` `V-ods-dupname`: sheet "S" holding `1` at A1 and a second "S" holding `2` at B1 returns `[["1","2"]]`, a table neither sheet holds.
- **Breaks:** 9rdt90 / cf3tg4 (a table that is not the source); `part-malformed`.

### V14 (defect): a valid UTF-8 part containing U+FFFD is refused as undecodable
- **Where:** `src/package.ts:370`
- **What is wrong:** `text.replaced > 0` treats a literal U+FFFD in well-formed UTF-8 as a decoding failure.
- **Evidence:** `p7.ts` `V-fffd`: a shared string `"bad \uFFFD char"` returns `{"code":"part-undecodable","part":"xl/sharedStrings.xml"}`.
- **Breaks:** the contract's `part-undecodable` ("bytes are not text in the encoding it declares"), since these bytes are valid.

### V15 (defect): an empty input writes a workbook with no sheets
- **Where:** `src/write.ts:82-89`
- **What is wrong:** `writeSpreadsheet([], null)` returns `ok` with a workbook whose `<sheets>` is empty. SpreadsheetML requires at least one sheet, and Excel refuses such a file. No `WriteCode` covers it.
- **Evidence:** `p1.ts` `V-write-empty {"ok":true,"len":2669}`, which reads back with `"sheets":[]`.
- **Breaks:** the contract of `writeSpreadsheet` ("the smallest XLSX package every spreadsheet program opens").

### V16 (gap): external hyperlinks are excluded from `externalLinks`, and the contract does not say so
- **Where:** `src/workbook.ts:311`, `src/workbook.ts:349`; ODS `src/ods.ts:205-207`
- **What is wrong:** outbound relationships of type `hyperlink` are filtered out. ODS records only `table:table-source`, not `text:a` hrefs or file references in formulas. The contract's `ExternalLink` reads "A link out of the workbook".
- **Evidence:** `p6.ts` `V-xlsx-hyperlink`: an external hyperlink to `http://evil.example/x` gives `[]`.
- **Breaks:** the contract of `ExternalLink` and `WorkbookRead`; vkfdk1 / k0f1cb (the envelope surfaced, not redacted).

### V17 (gap): `sheet-absent` and `range-invalid` carry neither the name nor the figure
- **Where:** `contract.ts:170`; `src/cells.ts:82`, `src/cells.ts:90`, `src/cells.ts:101`
- **What is wrong:** `CellsRefused` carries only `at`, which is null for these codes.
- **Breaks:** 5fyehr ("refused by name, with the figure in the refusal: ... an unknown sheet").

### V18 (gap): the writer builds a whole sheet part before checking the byte limit
- **Where:** `src/write.ts:104-106`, `src/write.ts:176-193`
- **What is wrong:** `sheetXml` builds and encodes a sheet's entire XML before `total` is compared with `limit.workbook.bytes`. Inputs up to 1,048,576 × 16,384 cells of 32,767 characters are accepted into memory first. Separately, `total` counts sheet parts only, not the package, so a written file can lie over the limit its own reader enforces.
- **Breaks:** the contract of `writeSpreadsheet` (refuses "the workbook's bytes"); kr2j97 (Worker memory).

### V19 (gap): contract items and codes left untested or tested weakly
- **Where:** `test/*.test.ts`
- **What is wrong:** none of the following is exercised:
  - `part-undecodable`;
  - `not-us-ascii` (it also appears unreachable: a high byte always makes its window non-ASCII; see `src/delimited.ts:134`, `src/delimited.ts:511`);
  - a part declaring a DOCTYPE or entity (the XXE / billion-laughs refusal in `src/xml.ts:137`);
  - `limit.ods.content_xml`;
  - `limit.sheet.sheets` on reading (it works: `p7.ts` `V-1001-sheets`);
  - `readWorkbook`'s `empty`;
  - `very-hidden`, which is only asserted on XLSX;
  - an ODS array formula's `array`;
  - the writer's output read back for a `text` cached value.

  The workbook-bytes case at `test/write.test.ts:155-168` asserts only `size > limit`. No test covers V1 to V15.
- **Breaks:** 2nzkzj (each contract promise proved); gjgwft.

### V20 (gap): ODS array (matrix) formulas never carry their range
- **Where:** `src/ods.ts:235`
- **What is wrong:** `array` is always `null` for ODS, and `table:number-matrix-columns-spanned` / `-rows-spanned` are not read.
- **Breaks:** the contract of `FormulaCell` ("for a cell of an array formula, the array's range").

### V21 (standard): untyped codes in the contract
- **Where:** `contract.ts:228` (`MacroUnread.code: string`), `contract.ts:43` (`PackageRefused.detail: string`), `contract.ts:59` (`PartRefused.detail: string | null`)
- **What is wrong:** these carry the container's codes (`cfb-invalid`, `part-absent`, `not-a-zip`, `over-inline-bound` and others) as plain strings. The edge's map, typed over every code, cannot cover them, and a caller cannot handle them exhaustively. `part-unreadable` with detail `over-inline-bound` also turns the container's "not a refusal, read in the background" (`OverInline`) into a refusal (`src/package.ts:362`).
- **Breaks:** 19f91f (codes declared in the contract, words bound by a typed map); xh1y8s; the contract of `found/formats-container` (`OverInline`).

### V22 (standard): contract doc comments enumerate refusals
- **Where:** `contract.ts:177-178` (readCells: "refused when they open with a workbook's, a PDF's or another binary format's signature"), `contract.ts:265` (WorkbookRefusal: "no bytes, its package, a part it needs, or a limit"), `contract.ts:320-321` (writeSpreadsheet: "Refuses a sheet, a value or a formula ... over the grid, a cell's characters, the number of sheets or the workbook's bytes")
- **Breaks:** xh1y8s ("the item's doc comment does not enumerate them").

### V23 (standard): the writer throws to refuse
- **Where:** `src/write.ts:25-30`, `src/write.ts:96-111`, `src/write.ts:183`, `src/write.ts:199`
- **What is wrong:** expected refusals are carried by a thrown `Refusal` and caught at the top. This is contained, but it is the pattern 19f91f reserves for defects. Any other exception passes through.
- **Breaks:** 19f91f ("an expected refusal is a return value ...; an exception means a defect").

## Notes for the coordinator

- Nothing here is taken from memory. Every figure above comes from the probes and the canon as read on 22 December 2026.
- Workers safety apart from V3, V4, V5 and V18 looked sound. Every promise is awaited, there is no clock or randomness, and module-level values are frozen tables plus one non-streaming `TextDecoder` (`src/delimited.ts:581`).
- Paths with `..` in relationship targets resolve only within the container's own name map, never the file system.
