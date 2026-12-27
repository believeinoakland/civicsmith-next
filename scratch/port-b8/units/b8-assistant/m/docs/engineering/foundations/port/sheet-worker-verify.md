# fleet/sheet-worker: blind verification

Verified at b011c55 against the canon, the contracts and the old module's requirements, without reading the port report. The package's tests were not run. The probes ran the carried wasm through `src/handler.ts` and the client in plain Node; none ran in workerd or a deployed Worker.

## V1 (defect)

- **Where:** packages/fleet/sheet-worker/src/recompute.ts:12-18; packages/fleet/sheet-worker/src/handler.ts:76-82
- **What is wrong:** The limits admit workbooks whose evaluation needs far more memory than an isolate has. The comment says memory runs at three to seven times the unzipped bytes; on formula-dense workbooks it runs at about 60 times (about 1.7 KB per formula cell). The platform then ends the isolate, and every other request in it, instead of the worker answering `over-limit`. Nothing limits the number of formula cells.
- **Evidence:** Probe over the carried wasm in Node (`=A1+1` chains, 99 formulas a row; wasm linear memory after evaluate, before the JSON is parsed): 100,000 cells / 3.0 MB unzipped, 174 MB; 200,000 cells / 6.3 MB, 346 MB; 130,000 cells / 7.0 MB with IFERROR(SUM()), 260 MB. All are within 250,000 cells and 9,000,000 bytes. 50,000 cells / 1.5 MB take 88 MB, so two at once exceed 128 MB. Extrapolated, not run in a deployed Worker (workerd locally enforces no such ceiling).
- **Breaks:** canon pwc60v, bxy03v (budget 128 MB; an overrun ends siblings' work), 56px7a (load never causes an error), 40mtmb; contract.ts OverLimit and WorkbookRefusal; the comment's own claim

## V2 (defect)

- **Where:** packages/fleet/sheet-worker/src/engine/crate/src/lib.rs:553-640; packages/fleet/sheet-worker/src/recompute.ts:66-87
- **What is wrong:** A cell whose formula absorbs an error the engine alone gives is answered as a plain value, with nothing to say that the engine could not compute it. The caller pairs it with the cached value and records a disagreement. IFERROR around a function the engine lacks is common in published workbooks. The same holds for every cell downstream.
- **Evidence:** Probe: `=IFERROR(WEBSERVICE("x"),0)` gives number 0; `=IFERROR(PIVOTBY(...),5)` gives 5; with B5 `=WEBSERVICE("x")`, B6 `=IFERROR(B5,7)` gives 7 and B7 `=B6+1` gives 8; `=IFERROR(Rate,1)` with Rate defined as 0.05 gives 1 (Excel: 0.05); `=ISERROR(FOOBAR(1))` gives TRUE. counts.errors omits them all. No test covers it and the contract does not disclose it.
- **Breaks:** canon xydm9p (a cell the engine cannot compute is listed with its cause, never counted as a disagreement); contract.ts CellError

## V3 (defect)

- **Where:** packages/fleet/sheet-worker/src/handler.ts:72-82; packages/fleet/sheet-worker/test/workers/worker.cases.ts:202-214
- **What is wrong:** The bytes read are never checked against the digest asked for. A file whose content does not hash to its key is recomputed and answered as that capture, and no refusal code exists for it. The test at lines 202-214 stores a different workbook under a capture's digest and asserts that it is recomputed.
- **Evidence:** worker.cases.ts:205 puts `=1` at scratch/captures/<digest of the 6*7 workbook> and line 212 expects value 1. handler.ts takes no digest anywhere. The old module did not check either.
- **Breaks:** contract.ts RecomputeRequest (`a captured workbook by the SHA-256 of its bytes`); canon hh9c9q, sppjdb (reads the captured workbook, by digest)

## V4 (defect)

- **Where:** packages/fleet/sheet-worker/src/engine/crate/src/lib.rs:394-401; packages/fleet/sheet-worker/src/engine/crate/src/lib.rs:297-309
- **What is wrong:** The cell limit and the formula check for external links apply only to worksheet parts named by an Override in [Content_Types].xml. A package that types its worksheets by `<Default Extension="xml">`, which the packaging standard allows, passes both checks and the engine loads it.
- **Evidence:** Probe, worksheets typed by Default: 260,000 cells recomputed `ok: true` (the same rows with an Override: over-limit, size 260000); `[1]Other!A1` answered `ok: true` with a cell error `#ERROR!`, cause undetermined, instead of external-links.
- **Breaks:** contract.ts OverLimit and `external-links` (checked before the engine loads it); canon m378h9, 40mtmb

## V5 (defect)

- **Where:** packages/fleet/sheet-worker/src/engine/crate/src/lib.rs:128-191; packages/fleet/sheet-worker/src/engine/crate/src/lib.rs:231-272
- **What is wrong:** References to other workbooks written in other legal forms are not seen: a formula in CDATA, a bracket as a character reference (`&#91;1]`), and a workbook named by file (`[Book2.xlsx]Other!A1`, `'C:\x\[Book2.xlsx]Other'!A1`). Such a workbook is answered as recomputed, its cells as errors of undetermined cause, not refused.
- **Evidence:** Probe, each alone in a sheet: all answered `ok: true` with `#ERROR!` ("Error parsing ...: Unexpected token: '['") or `#REF!`, cause undetermined. No link is followed, so only the refusal is missed.
- **Breaks:** contract.ts `external-links` (`The workbook refers to other workbooks`); canon 40mtmb

## V6 (defect)

- **Where:** packages/fleet/sheet-worker/src/engine/crate/src/lib.rs:531-548; packages/fleet/sheet-worker/contract.ts:49-59
- **What is wrong:** A cell's cause is guessed from its formula's text, not from its error, so it can be false: an ordinary error in a formula that also holds an `@` or an uncalled lacking function gets that cause. The engine also adds `@` itself to names it cannot resolve.
- **Evidence:** Probe: `=1/0+@B1:B1` gives #DIV/0!, cause implicit-intersection; `=IF(TRUE,1/0,FOOBAR())` gives #DIV/0!, cause unsupported-function FOOBAR; `=NoSuch+1` gives #NAME?, cause implicit-intersection, while the message says `Variable name "NoSuch" not found.`; a cell reading the first inherits the false cause with `via`. An error every program gives is thereby listed as one the engine cannot compute, or its cause misstated.
- **Breaks:** contract.ts CellCause (`The formula takes one cell of a range by implicit intersection, which the engine does not compute here`); canon xydm9p

## V7 (gap)

- **Where:** packages/fleet/sheet-worker/src/engine/crate/src/lib.rs:531-548; packages/fleet/sheet-worker/contract.ts:58-59
- **What is wrong:** Errors that only this engine gives, whose message states why, are answered `undetermined`, which the contract explains as `nothing told why: it may be the error every spreadsheet program gives`. A defined name that holds a constant or a formula, usual in published workbooks, is one; a formula the engine cannot parse is another. A caller cannot tell them from a real disagreement by code, only by reading the English message.
- **Evidence:** Probe: `=Rate*2` with Rate = 0.05, `=Tot` with Tot = SUM(1,2), `=SUM(Dyn)` with Dyn = OFFSET(...) all give #NAME?, undetermined, message `Defined name "Rate" is not a reference.`; an unparsed formula gives `#ERROR!`, undetermined.
- **Breaks:** canon xydm9p, 19f91f; contract.ts CellCause

## V8 (gap)

- **Where:** packages/fleet/sheet-worker/src/engine/crate/src/lib.rs:27, 556; packages/fleet/sheet-worker/contract.ts:78-88
- **What is wrong:** `volatile` marks only a formula that itself calls one of eight names. A cell that depends on a volatile cell, one that reaches a volatile function through a defined name, and RANDARRAY (which the engine computes, at random) are unmarked, so the caller compares them and finds a difference each time. Neither the contract nor a test warns that dependents are unmarked.
- **Evidence:** Probe: A1 `=NOW()` volatile true; A2 `=A1+1` volatile false, value 46379.2...; `=_xlfn.RANDARRAY(1,1)` volatile false, value 0.8879...; `=Today1` with Today1 = TODAY() volatile false.
- **Breaks:** canon xydm9p (a volatile cell is listed and never compared); contract.ts RecomputedCell

## V9 (gap)

- **Where:** packages/fleet/sheet-worker/src/recompute.ts:92-119; packages/fleet/sheet-worker/contract.ts:160-187
- **What is wrong:** A workbook on the 1904 date system, or set to calculate with precision as displayed, is recomputed as though it were neither, and nothing in the answer says so. Every date function is then 1,462 days off the cached value and is recorded as differing.
- **Evidence:** Probe with `<workbookPr date1904="1"/>`: `=DATE(2020,1,1)` gives 43831 (1904 system: 42369), `=YEAR(42369)` gives 2015 (2020). With `<calcPr fullPrecision="0"/>`, `=1/3` is unrounded as if unset. `ok: true` in both.
- **Breaks:** canon xydm9p, 40mtmb (what the engine cannot recompute is disclosed with the reason)

## V10 (defect)

- **Where:** packages/fleet/sheet-worker/src/recompute.ts:14-18, 34-36
- **What is wrong:** The refusal uses `boundOf`, whose contract says it is the inline figure and `never a refusal`; a refusal is to state the size against the row's `standard`. For `sheet_worker.bytes` they differ, so a workbook of 9,000,001 to 52,428,800 bytes is refused with key `limit.sheet_worker.bytes` and a limit that is not that key's standard. The old module fixed 9,000,000 as the refusal, so the fix may be to the table's row rather than here; V1 bears on the figure.
- **Evidence:** found/runtime-limits/src/read-bounds.ts:190 `bytes: heavy(9_000_000, mb50, ...)`: standard 52,428,800, alpha 9,000,000. found/runtime-limits/contract.ts, doc of boundOf: `the most a Worker reads inline and never a refusal`; doc of BoundRow.standard: `only a file over it is refused, with its size and this limit`.
- **Breaks:** contract of found/runtime-limits (boundOf, BoundRow, statement); canon 63h1kb

## V11 (gap)

- **Where:** packages/fleet/sheet-worker/src/client.ts:46-73, 89-98
- **What is wrong:** The client gives on answers the contract does not describe: any string as a limit's key, a number value that is not a number, counts that disagree with the cells listed, and an unsupported-function cause that names no function. An unknown key would reach the words map, which is typed over BoundKey.
- **Evidence:** Probe: over-limit with key `no.such.key`; result {kind: number, value: `abc`}; counts.formulaCells 9 with no cells; cause unsupported-function with function null: all given on unchanged.
- **Breaks:** contract.ts sheetWorkerClient (`What comes back is checked against this contract before it is given on`); canon z4kz1j

## V12 (gap)

- **Where:** packages/fleet/sheet-worker/test/client.test.ts:37-53
- **What is wrong:** The check of a version answer is tested only with recompute answers, which fail it for lacking every version field. No near miss is shown (an unknown engineAbsent, a missing limit, a wrong type), so removing most of the check in client.ts:108-113 would pass. For recompute refusals, no unknown detail, measure or stage is shown either.
- **Evidence:** The `others` list holds no object with engineAbsent, enabled or limits.
- **Breaks:** contract.ts sheetWorkerClient; canon gjgwft

## V13 (gap)

- **Where:** packages/fleet/sheet-worker/contract.ts:245-254; packages/fleet/sheet-worker/test/workers/worker.cases.ts:451-458
- **What is wrong:** `workerConfiguration.cpuMs` is tested nowhere, though the installation is to set the CPU limit from it. The configuration case reads the other three fields only.
- **Evidence:** `grep -rn cpuMs test` finds nothing.
- **Breaks:** contract.ts WorkerConfiguration; canon z6j3h0

## V14 (gap)

- **Where:** packages/fleet/sheet-worker/test/workers/worker.cases.ts:240-253
- **What is wrong:** `CellError.message` is a contract field that no test asserts: the case that lists errors leaves it out of what it compares, so both its text and its null could be lost unseen.
- **Evidence:** worker.cases.ts:241 destructures error, cause, function and via only.
- **Breaks:** contract.ts CellError

## V15 (standard)

- **Where:** packages/fleet/sheet-worker/src/engine/glue.mjs:210-217; packages/fleet/sheet-worker/src/engine.ts:104-113; packages/fleet/sheet-worker/src/engine/build.mjs:54-77
- **What is wrong:** The engine reads the clock and draws randomness by calling Date.now and Math.random itself. The worker is given a clock, yet uses it only to time the load, so NOW, TODAY, RAND and RANDBETWEEN cannot be made to repeat. makeGlue could take both; this needs a change to the glue's rendering, not to the wasm.
- **Evidence:** glue.mjs: `__wbg_now_...` returns Date.now(); `__wbg_random_...` returns Math.random(). Probe with the injected clock fixed at 0: `=NOW()` gives today's 46378.2.
- **Breaks:** canon kr2j97

## V16 (standard)

- **Where:** packages/fleet/sheet-worker/tsconfig.json:6
- **What is wrong:** The package is in the foundations tier and compiles its contract and client, which are part of the main program, under the ambient Workers types; no other package's own tsconfig on this branch does, only their test configurations. The worker's own files (handler.ts, worker.ts, engine.ts) do need them, so a separate project for those would meet the rule.
- **Evidence:** `types: ["@cloudflare/workers-types"]` over include `contract.ts`, `src`; canon show kr4e3c gives tier=foundations.
- **Breaks:** canon kr2j97 (`Foundations compile without the Workers types`)

## V17 (standard)

- **Where:** packages/fleet/sheet-worker/src/recompute.ts:39-44
- **What is wrong:** A code is chosen by reading an English sentence: `part-unreadable` or `not-xlsx` depends on whether the engine's `why` opens with `part `. A reworded sentence would change the code silently.
- **Evidence:** `seen.why.startsWith("part ")`.
- **Breaks:** canon 19f91f (packages return codes)

## V18 (standard)

- **Where:** packages/fleet/sheet-worker/src/.gitkeep
- **What is wrong:** The scaffold's empty placeholder is still in src/ now that the folder holds code; the merged packages on this branch have none.
- **Evidence:** `find packages -name .gitkeep` lists only the four fleet packages; the other three are still empty.
- **Breaks:** canon pg6v0z (a package's layout)

## Found sound

- The wasm is the old module's, byte for byte (SHA-256 6cb03bcc...), and Cargo.lock is unchanged; the crate's source differs in comments alone, at the same line count.
- A malformed body, an unknown path or method, a query string and a missing setting each bring a code and name the engine; no exception escaped a probe.
- Circular references, division by zero, encrypted files, quoted sheet names and text outside ASCII answer as the contract says.
- Each request has an engine instance of its own, and no module state changes between requests.
- Every citation's title is current, and the package has no open notice.

## Not verified

- That `src/engine/build.mjs` gives the pinned bytes: `wasm-bindgen` is not installed here, so no build was run.
- Fixing V2 (in part), V4, V5, V6 and V8 in the crate would change the wasm, which was to be carried byte for byte; whether to rebuild it, check in TypeScript instead, or state the limits in the contract is for the coordinator to settle.
