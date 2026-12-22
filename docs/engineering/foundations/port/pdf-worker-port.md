# `fleet/pdf-worker`: the port

Mode LIFT, from the old `pdf-worker/src/index.mjs` (404 lines). Its codecs, page pixels and crop are already in `found/images`. The contract was written first and committed alone (`df428b5`).

## What it is now

- **`contract.ts`**: `pdfWorker(binding)` gives `readText(request)` and `version()`, with their request, answers and refusal codes. Importing it loads only `src/client.ts` and `src/routes.ts`; a test holds that.
- **`src/worker.ts`**: the entry (`POST /read`, `GET /version`). `src/read.ts` reads a range, `src/cut-file.ts` closes a file cut before its index, and `src/engine.ts` alone names the engine.
- Every answer names the build that gave it, not only `version()`, so a reading can be tied to its build (`6hh8mt`).

## Changed from the old behaviour

- **Text only.** The old answer also carried tier 1's whole reading of the range (links, images, boxes, title). Its one caller used only the text and the notes, and the main program runs tier 1 itself, so tier 1 no longer decodes the range here. `found/formats-pdf` still opens the file, for its page count.
- **Refusals are codes**, not HTTP statuses, sentences and markers. The four codes for a bad request are one, naming the field. An upper-case digest is refused, not lower-cased.
- **No page is dropped unsaid.** pdf.js stops counting at a damaged page; the page tree's own count is now used, and the pages after it are answered `page-unreadable`. Before, a whole file's damaged page failed the whole reading.
- **A missing `VERSION` answers `build: null`**, not `0.0.0`. The `MAX_PDF_BYTES` override is gone; the ceiling is `limit.pdf.worker_bytes`.
- **A cut file** needing repair is read from the store a second time instead of being copied beforehand, and the engine is released after each document, which the old code never did.
- The engine's own warnings are off, since they can quote the document (`p762cz`).

## Tests: 22 pass (17 cases in workerd, 4 on the client, 1 on what the contract loads)

- **Ported**, rewritten against the contract, from `structure.test.mjs` and `range.test.mjs`: requirements R1-R12, R37, R41 and R42, as 14 of the 17 cases.
- **Dropped**: the fields passed through from tier 1 (R7); counts of internal work (scans, opens, pages decoded); reads of source text (R38, R44); the declared-surface file and the test-script check (R35, R36, R43); identity with a Node run and with a skewed clock (part of R41); the 23 MB file (the old 16 MiB ceiling it guarded is gone, and the ceiling is tested at and one over it). The pixel, crop and codec tests belong to `found/images`.
- **Added**: 3 cases (a damaged page in a whole file, a cut inside a later revision, an absurd declared page count) and the 5 Node tests.
- No binary fixture: `test/workers/pdf.ts` builds each PDF from text.
- `tools/workers-test` is unchanged. It offers no R2 binding, so the cases use a store that answers `get` as R2 types it and records its use. A one-off run of the minified bundle over a real Miniflare R2 bucket also read correctly. If the other fleet workers need R2 in the harness, add it once for all.
- **Not measured**: memory. The 64 MiB ceiling rests on the old measurement of the old bundle with the same engine version. The old probe is worth porting beside the bundler.

## Contract changes since its first commit

Doc comments only: what `no-text-recovered` and `page-unreadable` cover, how `pageCount` is counted, and that text outside the page's box is left out. No package uses the contract yet. Open notices: none.

## For `dist/bundler`

- Entry `packages/fleet/pdf-worker/src/worker.ts`; ES module, one file; about 1.69 MB minified, 531 KB gzipped; no external import.
- Ran at compatibility date 2026-12-01 both with and without `nodejs_compat`, so the flag is not needed.
- One R2 binding, `CAPTURES`, naming the instance's own bucket (`t2p8sy`), and one variable, `VERSION`. No other binding.

## Decisions, each with its tradeoff

- **`unpdf` 1.8.0** (pdf.js, MIT, no dependency of its own), pinned exactly. 3.1.0 is current; 1.8.0 is what the ceiling was measured with, so raising it is a change of its own, with a new measurement.
- **Requests over `fetch`, not Workers RPC**: the binding stays a plain shape any caller can type without Workers types, at the cost of checking answers by hand in the client. The check is wanted anyway, since the two programs deploy apart.
- **Pages carry `unread`, not the PDF reader's markers**: `no-text-layer` would claim what this worker cannot know. The merge in intake maps two codes.
- **The PDF reader opens every file beside the engine**: more compute per call, for a page count that hides no loss.
- **`src/` compiles with the Workers types**, which the other foundations do not have: this package is a Worker. The contract names none.

## Questions (all technical unless said)

1. **`sppjdb`: who owns the stored file's name, `<namespace>/captures/<digest>`?** No contract states it, and every fleet worker and `intake/capture` must agree on it. Recommend one contract item below them all. Meanwhile the old layout is kept.
2. **`63h1kb`: a PDF from 64 MiB to 100 MB is within the published limit, and this worker does not open it.** Such a file whose fonts only tier 2 decodes stays unread, stated by `over-worker-bound`. Recommend `found/formats-pdf`'s `pageSource`, which cuts one page from a range source, as a later change here.
3. **`5e2cyt`: a capture held in parts has no file under its whole digest**, so it is answered `no-file-at-digest`. Recommend that the request later carry the parts.
4. **`w6j6ej` ("The PDF worker reports no version") no longer holds.** Recommend answering it with this contract.
5. **`cacyfj` (what an instance does without this worker) is open, and is one for Bob**, since members see it. Recommend: tier 1's text stands, and the reading says some of its text could not be decoded because the PDF worker is absent. The client takes a binding that exists and decides nothing here.

## Limit

After a damaged entry in the page tree the engine reaches no later page. Those pages are named, not read.

## Fixes

From the blind verification (`pdf-worker-verify.md`). Each finding was checked against the sources; all 15 are real, V1 in part. Where this section and those above differ, this one holds: `src/cut-file.ts` is now `src/repair.ts`, an undecodable character has a place in the answer, and the contract and client no longer compile with the Workers types.

- **V1, fixed, one part rejected.** A cut file's mended trailer carries the encryption dictionary and identifier still in the file, so it is read, or answered `password-required`, as a whole one is. One that has lost what its key is made from is `document-unreadable`. Rejected: the four files cut at 0.7 have lost the dictionary itself and nothing left in them says they are encrypted, so `no-text-recovered` with `cutShort` stands, and the contract's comment now says it covers this.
- **V2, fixed.** `PageText.undetermined` counts the characters not decoded, which are left out of the text; null when the engine could not open the font and so gives no count. The engine's own account of each glyph and font tells them.
- **V3, fixed.** An object header after the last `startxref` now also tells a cut; the test that asserted `false` asserts `true`.
- **V4, fixed.** A cancel that fails no longer changes the answer.
- **V5, fixed.** The second load leaves room after the file, and the tail is written into it: one buffer, no copy.
- **V6, fixed.** The PDF reader parses each candidate, and only an object that is a catalog with a page tree is taken, wherever its `/Type` stands.
- **V7, fixed.** Where the page tree's root understates its count, a second read is given a root that states none, and the engine counts the pages itself.
- **V8, fixed.** The client checks an answer against the request, and each page's text against its reason.
- **V9, fixed.** The bytes are hashed at each load, and `digest-mismatched` answers bytes that are not the capture's.
- **V10, fixed.** The contract says a line feed stands between lines, and the tests compare the text as it is.
- **V11, fixed.** Tests added for the pages decoded, the page's box, and the second read's failures.
- **V12, fixed.** Eight separate requests are the first to load the engine, in a cases file of their own. Calls to other objects are separate requests, so `tools/workers-test` is unchanged.
- **V13, fixed.** An unknown route or method answers `request-unrecognized` with the build, still with status 404.
- **V14, fixed.** The Worker has its own project, `src/tsconfig.json`; the contract and client compile without the Workers types.
- **V15, fixed.** The comment is wrapped.

### Tradeoffs and limits

- Counting undecoded characters makes the engine go through each page twice: 300 dense pages took about 1.2 s in Node where they took 0.5 to 0.7 s. Images are now never decoded. Memory in a deployed Worker is still not measured, and should be before the size ceiling is relied on.
- When a font shows a character both for a code it decodes and for one it does not, nothing that font shows on the page is kept, since the text cannot say which is which. All of it is counted.
- An embedded symbolic TrueType font that states neither an encoding nor a character map is decoded by the engine through a default encoding, and is not counted as undetermined. This was read in the engine's code, not tried on a file.
- A catalog or page tree held only in a compressed object stream of a cut file is still not recovered.

### Question

- The engine's build carries no tables for the predefined East Asian character maps, so text in those fonts is never decoded by this worker, only said to be undetermined. Adding the tables enlarges this Worker's bundle. Recommend a later change, once such documents are seen in the record.

## At the integration of the four workers

Where this section and those above differ, this one holds. A request names a file by `key`, which the main program composes (`fileKey` of `kernel/store`), and `digest`; no worker knows the store's layout. The codes are now `file-not-found`, `digest-mismatch`, `store-not-bound`, `file-unreadable` and `route-unknown`. The four workers share one form for: the version (`worker`, `build`, then what is the worker's own), an unknown route (`route-unknown` with the build, status 404), and no answer (`worker-unreachable` with the platform's status, or null; `answer-unreadable`). Question 1 is answered so; question 4 is folded (`w6j6ej`); question 5 is settled by the canon (`cacyfj`).
