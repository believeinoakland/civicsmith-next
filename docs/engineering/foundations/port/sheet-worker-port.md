# Port: `fleet/sheet-worker`

LIFT from the old `sheet-worker/` (its `src/`, `engine/`, `scripts/build-engine.mjs` and tests). Written contract first (`contract.ts` was an empty scaffold), then the code. No notice was open on the package.

## What was done

- **Contract:** `pinnedEngine`; the request (`RecomputeRequest`: a capture by its SHA-256 and the part of the file store); `Recomputed` with its cells, causes and counts; `RecomputeRefused` with every refusal code; `VersionAnswer`; `sheetWorkerClient(binding)`, which checks every answer and never throws; `workerConfiguration` for the bundler and installer. Every answer of the worker, refusals included, carries `answeredBy`: its build and its engine (`6hh8mt`, `daq5hh`).
- **Separation:** `src/worker.ts` is the Worker's entry. A test walks the contract's imports and finds neither it nor the engine.
- **Engine:** `src/engine/sheet-engine.wasm` is the old file byte for byte (1,866,957 bytes, SHA-256 `6cb03bcc…4ced3d`, stated in `pinned-engine.ts`, tested). Its source is `src/engine/crate/`, its recipe `src/engine/build.mjs`. The recipe was run here from the carried source, comments rewritten, with rustc 1.97.0 and wasm-bindgen 0.2.126, and gave the same bytes.
- **Defect of the old code, removed:** the generated glue kept the engine instance in module variables, and the member waits a turn between loading and evaluating, so a second request in the same isolate replaced the first one's engine. The recipe now renders the glue as a factory, one engine per request (`kr2j97`). A case recomputes two workbooks at once.
- **Harness:** `tools/workers-test` could not load a wasm module or give a file store. A `.wasm` import now arrives compiled, and cases get an R2 bucket, `FILES`: additive, with two cases of its own and its README updated. It is every Workers package's test input, so `ci` will rerun their tests once.

## Tests

34 in all: 22 in workerd (`test/workers/worker.cases.ts`), 12 in Node. Run once at the end: all pass, with the harness's own 7.

- **Kept** from 39 old tests, reworked to the contract: the request checks, the switch, every workbook refusal and their order, the answer, causes, volatile cells, macros, the version, unknown routes, no write, the pinned wasm, and six of the nine workbook files.
- **Dropped:** the frozen namespace list and `PLANE_OPS`; the literal grep; the words tests; the limits statement in the committed bundle; the published fixture; the committed bundle under miniflare (the cases run the entry itself); the time zone rerun (the engine's locale and zone are fixed in the crate); three workbook files (hyperlinks, an external link, not a ZIP) whose point a small built workbook makes, or that tested the engine's own coverage.
- **Added:** interleaved requests; a failing file store; a file over the limit before it is read; a damaged part; a module that does not start; a trap in evaluation by a real formula (`=EDATE(1,1E300)`, in place of a stand-in engine); spilled cells; the configuration; the client against failed and malformed answers; the contract's imports. The workbook files are now paired with `found/formats`' own reading (848 cached values agree whole in four files).

## Contract changes and notices

None to another package. Notices taken: none open.

## Decisions (technical)

1. **The capture is named, not sent** (`sppjdb`: "Reads the captured workbook, by digest"). *Tradeoff:* the worker needs its own read binding, against sending every workbook across the binding.
2. **File store keys stay `bio/captures/<sha>` and `scratch/captures/<sha>`,** where installed instances hold their captures. The key's form belongs to `intake/capture`, not yet written; it must match or change here.
3. **Values are text:** numbers as the shortest decimal, booleans `TRUE`/`FALSE`, as `found/formats` gives cells, so a caller compares like with like.
4. **Words became codes** (`19f91f`). The old notes are counts and `macrosPresent`. The engine's own message is carried as a diagnostic. The three kinds of `not-a-workbook` are told apart partly by the opening word of the engine's fixed sentence, tested, since the wasm is not rebuilt.
5. **A file whose captured bytes exceed the unzipped limit is refused before it is read,** so a very large object cannot end the isolate. *Tradeoff:* a workbook stored without compression and just under the limit unzipped is refused too.
6. **Two workbooks at once** may take the isolate past its memory; the platform then ends the call and the client answers `no-answer`. *Tradeoff:* no queue between requests, which the platform does not support well.
7. **Dropped from the answer:** the work meter's report and the wasm memory figure, which nothing reads.
8. **Third party:** IronCalc at commit `4deab8f6`, MIT or Apache-2.0, carried compiled; reason in the package's `CLAUDE.md` (`vg78jc`). No npm dependency added.

## What the bundler will need

- Entry `src/worker.ts`; `src/engine/sheet-engine.wasm` left out of the script and uploaded as a compiled-wasm module under the path the script imports, hashed into the signed artifact and checked against `pinnedEngine`.
- `workerConfiguration`: an R2 binding `CAPTURES`, read only by use; settings `VERSION` (the build's version) and `SHEET_RECOMPUTE` (off unless `on`); CPU limit 300,000 ms, on which the limits rest. A compatibility date; the entry needs no compatibility flag, though the cases run with `nodejs_compat`.
- The old bundle carried a signed statement of its limits (`bio-member-limits/1 cpu_ms=300000`) for the installer. It is not carried here: the bundler writes it from `workerConfiguration.cpuMs` if it keeps that form.

## Questions and findings for the coordinator (none raised)

| Entry | Kind | Question | Recommendation, followed here |
|---|---|---|---|
| `hh9c9q`, `mq0fdw` | Technical | `substrate/analysis`' `SheetEngine.recompute` passes the bytes and the bound inputs' values. The engine takes no inputs, and the canon compares the file's own results with its own cached values, never corrected. | Drop `inputs` and pass the capture's digest in place of the bytes; until then the composition root hashes the bytes and must ignore `inputs`. |
| `hh9c9q` | Technical, a defect | A date formula is compared as its date text (`found/formats`' `cached`, `2022-09-29`) with the engine's number (`44833`), so `analysis` would record it as differing; one city workbook here has such cells. | `FormulaCell` carries the stored number, as `ConstantCell` does, and `analysis` compares that. |
| `6hh8mt`, `daq5hh` | Technical | `SheetEngine.identity` is fixed when bound, while the worker rolls out on its own. | `analysis` takes the identity from each answer (`answeredBy`). |
| `63h1kb` | Technical | A workbook of 9 MB to 50 MB is within its kind's limit, but this engine cannot recompute it in one isolate. | It is held and read as any other, and disclosed as not recomputed here with the limit (`40mtmb`). |
