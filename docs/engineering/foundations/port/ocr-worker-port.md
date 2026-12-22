# `fleet/ocr-worker`: port report

LIFT of the old `ocr-worker` (harvest map §4; §6 items 200-202, 303). Package key `946py2`, implementing `e4cfh9` and `9wk9w4`. The package had no contract, so it was written first and committed alone, then the code. Branch `claude/fleet-ocr`.

## What was done

- **Contract:** `ocrClient(binding)` with `readPage` and `version`; the answers `PageReading`, fourteen `PageRefusal` codes from the Worker, and `unreachable` and `answer-unreadable` from the client; `OcrVersion`, which names the build, the engine and the SHA-256 of its core and data. Every answer names the build and engine that made it. The client checks each answer field by field, since the Worker may be of another build. It loads no engine and no decoder, which a test proves.
- **Worker:** `src/worker.ts` is the entry (outside the contract); `member.ts` the routes, `capture.ts` the file store by ranges, `page-image.ts` a page as pixels, `read-page.ts` the judging and turning, `engine.ts` the engine.
- **Engine bytes:** `src/assets/` holds the core and the language data byte for byte. Their digests are in `src/identity.ts`. The data is digested when loaded, on every call; the core cannot be read back once compiled, so only the build pins it.
- **Not ported because found packages hold them:** the PDF and picture renderers, and the PNG reader (`pngsamples`).

## Tests

46 pass: 36 in Node, 10 cases in workerd with the real engine and R2. `tools/workers-test`: 8 cases pass. The package's suite takes 52 s, nearly all of it the real engine.

- **Kept,** merged from the old 258 checks and two smaller suites: request and binding refusals, the frame bound, the engine's frame, dropped boxes, confidences, legibility limits, turns, ranges, failures; and with the real engine the measured page (against the independent decoder's digest and its known strings), sparse pages, photographs against their drawn text, blurred and blank.
- **Dropped:** several pages in one request, `OCR_PSM`, the confidence floor, words and sentences, source scans, the committed bundle and its manifest, the published fixtures of other modules, the comparison with unprepared pictures (that is `found/images`'), the noise page, and a second copy of cases shown once here.
- **Added:** the client, whole-file ceilings, wrong engine bytes, photographs on their side and upside down.
- Fixtures: seven page images, 0.42 MB. `three-line-scans.pdf` was made by the old project's generator.

## Changes to shared files

- `tools/workers-test`, which could load neither wasm nor data and offered no bucket: imports of `.wasm`, and of data by named extension, become Worker modules; every case gets an R2 bucket, `BUCKET`. Three cases of its own. The other fleet branches may need the same, so expect a merge conflict there; `ci` will rerun the packages that use the harness.
- `pnpm-workspace.yaml` (`patchedDependencies`) and `pnpm-lock.yaml`.

## Contract changes and notices

No other package's contract changed, and nothing uses this one yet. No notice was open.

## Decisions (technical)

1. **`tesseract-wasm` 0.11.0 pinned and patched by pnpm** (`vg78jc`). The patch passes on four hooks: the old copy's two and, since the fixes below, the two that take the engine's output. It brings `comlink`, which the engine's bundle does not load. *Tradeoff:* a patch to carry, against 98 KB of vendor code in the repository.
2. **One page a call, not a list with the rest deferred** (`xn4v9a`). *Tradeoff:* the caller loops, which it already did.
3. **No `OCR_PSM` and no `OCR_CONFIDENCE_FLOOR`.** The first changed how the engine ran while the answer still claimed the measured letter; the second was only repeated back to the caller, who applies the floor (`r90enf`). *Tradeoff:* an instance that set either must hold its floor in the main program.
4. **A page not clearly legible as it lies is read at all four ways up, and lines across the image win.** The old rule, ported as it was and run over the real engine here, turned an upright sparse page on its side and kept an upside-down photograph's garbage as text a third "legible"; by its code it also refused a photograph on its side as blank, since its preparation finds no lines in one. *Tradeoff:* a poor page can cost four readings.
5. **Legibility is compared exactly** (`vv4y3c`): the old code rounded first, so 159 of 200 passed as four-fifths. The words and the words read are given, not a rounded share.
6. **The whole file is read only up to a ceiling:** the kind's published limit, 100 MB for a PDF whose page cannot be cut by ranges and 50 MB for a picture (first 64 and 32 MB; see V6). The old code had none. *Tradeoff:* a refusal where a kill would leave no answer.
7. **The file is read again for each turn,** so its bytes never stand beside the engine's memory. A store failure is told apart from a bad file.
8. **JSON over the binding's `fetch`,** not Workers RPC, so two builds meet over plain data that is checked.
9. **`measuredBy` is a code** (`ocr/tesseract-wasm-0.11.0/tessdata_fast-eng/2026-09-10`), not the old paragraph; the words belong at the edge.

## Questions (all technical)

1. **Where a capture's key is made** (`w2v7z3`, `zj31fe`). The Worker reads `bio/captures/<sha256>` or `scratch/captures/<sha256>`, as the old one did, but no package yet owns that layout. Recommended: `intake/capture` owns it, and the fleet's contracts then take its type.
2. **Memory on the deployed runtime** (`pwc60v`, `56px7a`). Not measured: a file read whole near its published limit, four ways up of a page at the frame ceiling, and two calls at once in one isolate. The code cannot hold two calls apart, since no state outlives a request (`kr2j97`). Recommended: measure the three when the Worker is first deployed, before a team's copy uses it.

## What the bundler needs

Entry `src/worker.ts` (420 KB unminified). Two parts uploaded beside it and hashed into the artifact: `tesseract-core.wasm` as compiled wasm, `eng.traineddata` as data. The build should check both against `src/identity.ts`. The bundle imports nothing from Node, so `nodejs_compat` should not be needed; the tests run with it on. Configuration: `CAPTURES` (the team's bucket), `VERSION`, and the CPU limit at 300,000 ms, since four readings pass the default 30 seconds. The old account id and bucket name were not carried (`t2p8sy`).

Not measured: anything on the deployed runtime. The frame bound and the fidelity are the old project's measurements of these engine bytes.

## Fixes

From `ocr-worker-verify.md`: 13 fixed (V4 and V8 in part), 1 answered by stating the limit in the contract (V9).

- **V1** fixed: a turn replaces a reading only when it reads at least as many words; where one reading's lines run across the image and the other's up it, the upright one wins unless it reads under half as many (on its side the test scan rates 426 words, upright 405, so a plain count would choose the side).
- **V2** fixed: a page that gives no text, with a way up that failed, is `reading-failed`; and a failed read is no longer blamed for a later way up's error.
- **V3** fixed: new code `frame-too-long`, over the engine's 32,767 pixels, before decoding.
- **V4** fixed for a file too large to read whole: `no-such-page`, by the page tree's count read by ranges. Rejected within the limit: the whole file is still read, because a damaged tree may state fewer pages than the file holds, and a page that exists must not be denied (a test shows one).
- **V5** fixed: an answer that names a build and an engine is `answer-unreadable` whatever its status.
- **V6** fixed: whole files are refused only over the row's `standard`, the published limit, as `63h1kb` and the contract of `found/runtime-limits` say. In Node, a 97 MB PDF's bytes were released before the engine ran.
- **V7** fixed: a picture whose frame is too large, by enlargement, levelling or its own shape, is made again smaller until it fits, and `PageImage.maxEdge` says the edge used. A picture is no longer refused as `frame-too-large`; one test expected that of an 8000x8000 picture and was replaced.
- **V8** fixed for one call: one engine instance reads all ways up (over 16 page images it read exactly what a fresh instance read; its memory stayed at 146 MB over five frames at the ceiling). Two calls at once remain unmeasured: question 2.
- **V9** stated, not checked: a page is read by ranges, so its bytes cannot be held to the file's digest, and checking only files read whole would promise what most answers lack. The contract now says so, and that the answer does not name the capture.
- **V10** fixed: `page-not-renderable` carries `size`, `bound` and `key`.
- **V11** fixed: each case named has a test, two calls at once in workerd among them.
- **V12** fixed: a failed clean-up no longer hides the error.
- **V13** fixed: the patch passes on `print` and `printErr`, and the Worker drops what they are given.
- **V14** fixed: another route is answered `no-such-route` with 404, naming build and engine.

Seen in passing, not this package's: `found/formats-pdf` loses a page's image when its raw stream opens with more than 4 MiB of zero bytes (an unfiltered black image), and a page too large to be cut is then `page-unreadable`.

## At the integration of the four workers

Where this section and those above differ, this one holds. A request names a file by `key`, which the main program composes (`fileKey` of `kernel/store`), and `digest`; no worker knows the store's layout. V9 no longer holds: the Worker now holds a file to its digest by the bucket's own record of its SHA-256, and by its bytes whenever it is read whole (`digest-mismatch`). A page cut by ranges out of a file put in parts, of which the bucket keeps no SHA-256, is still not checked, and the contract says so. `bad-request`, `capture-not-found`, `not-configured` and `no-such-route` are now `request-malformed`, `file-not-found`, `store-not-bound` and `route-unknown`. Every coded answer has status 200 but an unknown route. The four workers share one form for: the version (`worker`, `build`, then what is the worker's own), an unknown route (`route-unknown` with the build, status 404), and no answer (`worker-unreachable` with the platform's status, or null; `answer-unreadable`). The contract and the client compile without the Workers types. Question 1 is answered so.
