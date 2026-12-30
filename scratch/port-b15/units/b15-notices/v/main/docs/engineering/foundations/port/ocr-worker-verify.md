# `fleet/ocr-worker`: blind verification

This review is of branch `claude/fleet-ocr` (commits bed6cac to a434059). It covers `contract.ts`, `src/` and `test/`, judged against the entries the package implements or cites, the contracts of its four dependencies, and the groups 8d8r8x, t0er24, sb2bzx and emxdxn. Paths are relative to `packages/fleet/ocr-worker/`.

## Checks

- The package's tests, type check and `biome` were not rerun, since the builder ran them on this code.
- `canon stale --local` could not run here (its own dependencies are not installed); each cited title was compared with `canon show` instead, and all match. No open notice. No old id, `TODO`, process comment or SQL found in `src/`, `test/` or `contract.ts`.
- `src/assets/` equals the old project's two files byte for byte.
- Probes are in `/tmp/claude-0/s/207604073042/scratchpad/ocr-worker/`. `p1.ts` and `p4.ts` use the tests' told engine; `p2.ts`, `p3.ts` and `p5.ts` use the real engine. All ran in Node, none in workerd or on the deployed runtime.
- These held: blank, 1x1 and noise images; truncated PNG and JPEG; a file with a damaged cross-reference table, read whole; an empty `VERSION`, answered as null; a binding that throws synchronously; two calls at once, each with its own engine instance and the right text.

## Findings

### V1 (defect): a turn that yields one junk word replaces an upright reading of most of the page
- **Where:** `src/read-page.ts:81-82`, `:102-106`, `:142-147`
- **What is wrong:** two turns are compared by the share of words read, never by how many. One word of one beats 78 of 100. The turned reading then counts as clearly legible, so the loop stops and `partly-legible` is not noted: the page's text is lost and the answer says all of it was read. The old requirement R26 kept a turn only when it "rates at least as many words"; the old code also compared shares, but tried other turns far less often. The port tries every page under four-fifths at each turn, so it is more exposed. A turned reading whose words are unrated also replaces an under-a-fifth reading and is answered with `legibility: null`.
- **Evidence:** `p1.ts` case A: as it lies 78 of 100 read; at 90 degrees one line `~ i`, one word rated 0.9. The answer is `ok`, `turnedDeg` 90, `legibility {words: 1, read: 1}`, `notes: []`. Case L2 shows the unrated form. **Not seen with the real engine:** in 494 degraded crops of the fixtures (`p5.ts`) no chosen turn read fewer words than the page as it lay.
- **Breaks:** vv4y3c (a page under four-fifths legible is marked; the page is read upright); the contract's `Legibility` and `partly-legible`.

### V2 (defect): a failure while a page is turned is answered as a finding about the page
- **Where:** `src/read-page.ts:143-153`
- **What is wrong:** when the page as it lies gives no text and the turned attempts fail (the store is down, the engine throws), the error is dropped and only `orientation-undetermined` is noted. The answer is `nothing-read` or `not-legible`, where a retry could read the page. A page stored on its side is exactly the page this affects.
- **Evidence:** `p4.ts`: with the store failing after the first reading, the answer changes from `reading-failed`, stage `capture`, to `nothing-read`. `p1.ts` case B2: the engine throws at all three turns and the answer is `not-legible`.
- **Breaks:** the contract: `NothingRead` ("a finding about the page, not a failure"), `NotLegible` ("at every way up"), `ReadingFailed` ("a later call may read it").

### V3 (defect): a page image the engine refuses for its edge is answered as holding nothing
- **Where:** `src/page-image.ts:27-31`; `src/engine.ts:64-79`
- **What is wrong:** the engine takes no image over 32,767 pixels on an edge. It says so only on the console and returns no lines. Only the frame's bytes are judged here, so a long strip passes and is answered `nothing-read`.
- **Evidence:** `p2.ts`, a 33000x10 frame: `Image too large: (33000, 10)`, no lines. `p3.ts`, a one-page PDF of 33000x400: four readings, then `nothing-read` with no note.
- **Breaks:** the contract's `NothingRead` ("The engine ran and gave nothing"); sppjdb (a named refusal). No code of the contract says this now.

### V4 (defect): a page the document does not have is answered `capture-too-large` when the file is over 64 MB
- **Where:** `src/page-image.ts:49-62`
- **What is wrong:** `pageSource` answers `page-out-of-range`, having read the page count, and the code still falls to reading the whole file. Over the ceiling the refusal is then about size. Under it, the whole file is read only to learn the count again.
- **Evidence:** `p1.ts` case C2: a two-page PDF of 72,003,629 bytes, page 9: `capture-too-large`, though page 1 of the same file is read. Case C3: a 30 MB file, page 9: 30,071,501 bytes asked for, then `no-such-page`.
- **Breaks:** the contract's `NoSuchPage`. The count is not in `pageSource`'s refusal; asking it for page 0 gives `pages` by ranges.

### V5 (defect): an answer of another build with a status other than 200 is called `unreachable`
- **Where:** `src/client.ts:207`
- **What is wrong:** the Worker answers `bad-request`, `capture-not-found`, `not-configured` and `engine-absent` with 400, 404 and 503. When such an answer does not fit this contract, the client says the Worker gave no answer. The caller is told of an outage where the fault is two builds that differ.
- **Evidence:** `p1.ts` cases E1 and E2: a 400 `bad-request` naming a new field, and a 503 `engine-absent` with a new fault, both complete with build and engine: `unreachable`. E3, the same kind of answer with 200: `answer-unreadable`.
- **Breaks:** the contract's `Unreachable` ("no answer of its own") and `AnswerUnreadable`; 6hh8mt.

### V6 (gap): files within the published limits are refused for their size
- **Where:** `src/page-image.ts:33-35`, `:58`, `:95`
- **What is wrong:** `boundOf` is the inline figure, which `found/runtime-limits` calls "never a refusal". A picture of 32 to 50 MB, and a PDF of 64 to 100 MB whose page cannot be cut by ranges, are refused. The port report raises the picture as a question; it does not raise the PDF.
- **Evidence:** the `heavy` rows `pdf.worker_bytes` and `image.cover_bytes` have standards of 100 MB and 50 MB; the test at `test/member.test.ts:99` pins the refusal at the lower figures.
- **Breaks:** 63h1kb ("A file within its kind's limit is never refused for its size"). Needs a ruling or a measured row, for both kinds.

### V7 (gap): a small picture is refused for the size this Worker itself enlarges it to
- **Where:** `src/page-image.ts:97-113`
- **What is wrong:** preparation enlarges small print up to an edge of 4,096. A picture close to square then passes 61,300,000 bytes and is refused, though it could be read less enlarged. Nothing tells the caller that the size refused is not the picture's.
- **Evidence:** `p1.ts` case D: a 1700x1700 PNG (a frame of 11.6 MB) is answered `frame-too-large`, 4097x4097, 67,141,636 bytes.
- **Breaks:** the contract's `FrameTooLarge`, whose size reads as the page's own; 63h1kb. A `maxEdge` chosen from the picture's shape would avoid it.

### V8 (gap): the memory of four readings, and of two calls at once, is neither bounded nor measured
- **Where:** `src/engine.ts:53-87`; `src/read-page.ts:142-147`
- **What is wrong:** every reading makes a new engine instance, whose memory is freed only when it is collected; `destroy()` does not free it. The frame ceiling was measured for one reading. Every blank PDF page is read four times, and nothing holds two calls in one isolate apart.
- **Evidence:** `p3.ts`: a blank 300 dpi letter page makes four instances of 91 MB each. `p2.ts`: a frame at the ceiling makes one of 146 MB, beside its 61 MB frame. Whether the runtime collects them in time was not tested.
- **Breaks:** pwc60v; the contract's `FrameTooLarge` ("the largest measured to be read without the platform ending the Worker"); 56px7a. The port report says nothing was measured on the deployed runtime but does not name this.

### V9 (gap): the bytes read are never checked against the digest asked for, and the contract does not say so
- **Where:** `src/capture.ts:26-58`; `contract.ts` (`PageRequest`, `PageReading`)
- **What is wrong:** other bytes under the capture's key are read and answered as that capture's. A page cut by ranges cannot be checked, but a picture or a PDF read whole could be. The answer also does not name the capture, so the client can tell another page but not another capture.
- **Evidence:** `p1.ts` case H: a different PDF under the digest is answered `ok`.
- **Breaks:** no settled entry requires the check. xh1y8s: the promise the caller may rely on is not stated.

### V10 (gap): `page-not-renderable` drops the size, ceiling and code of an image too large
- **Where:** `src/page-image.ts:37-44`; `contract.ts` (`PageNotRenderable`)
- **What is wrong:** `found/images` gives `size`, `bound` and `key` with `image-too-large`. They are not passed on, so the caller cannot state the limit, as it can for this Worker's two other size refusals.
- **Evidence:** `p1.ts` case "large header": `why: image-too-large`, `detail: declared`, and no ceiling.
- **Breaks:** 63h1kb (refused "with its size and the limit").

### V11 (gap): promises of the contract that no test shows
- **Where:** `test/member.test.ts`, `test/client.test.ts`, `test/workers/worker.cases.ts`
- **What is wrong:** these are not shown:
  - `reading-failed` with stage `image` made by the Worker (only the client's reading of one);
  - `frame-too-large` judged on the frame as drawn (`src/page-image.ts:73`), which V7 reaches;
  - a PDF whose page cannot be cut by ranges, read whole within the ceiling;
  - a store failure at a turn (V2), and an answer of another build with 400 or 503 (V5);
  - two calls at once in one isolate.
- **Breaks:** 2nzkzj, read with xh1y8s (each code is a promise).

### V12 (gap): the engine's clean-up can hide the error that ended a reading
- **Where:** `src/engine.ts:84-86`
- **What is wrong:** `destroy()` in `finally` is not guarded. If it throws after the engine has aborted, its error replaces the first, and `reading-failed` names the wrong one. The old code guarded it. Found by reading; not reproduced.
- **Breaks:** the contract's `ReadingFailed` ("the error's name, and its message").

### V13 (standard): the engine writes English sentences to the Worker's log
- **Where:** `src/engine.ts:54-61`; `patches/tesseract-wasm@0.11.0.patch`
- **What is wrong:** the engine's own output goes to `console.warn` and `console.log`, since the patch passes on neither `print` nor `printErr`.
- **Evidence:** `p2.ts`: `Estimating resolution as 187`, `Error in pixCreateHeader: width must be > 0`, `Image too large: (33000, 10)`.
- **Breaks:** p762cz (logs carry codes, keys, ids and measured numbers only).

### V14 (standard): an unknown route or method is answered with nothing, and the contract does not say so
- **Where:** `src/member.ts:76`; `test/member.test.ts:302`
- **What is wrong:** the answer is a 404 with an empty body, naming no code, build or engine. Through the client a caller of an older build sees `unreachable` with 404, which the contract gives as no answer from the Worker.
- **Evidence:** `p1.ts` case F: `PUT /page`, `GET /nope`, `HEAD /version` and `POST /page/`: 404 and an empty body.
- **Breaks:** 6hh8mt (every verification establishes which build answered); 19f91f.
