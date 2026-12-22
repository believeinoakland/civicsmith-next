# `fleet/pdf-worker`: blind verification

This review is of branch `claude/fleet-pdf` (commits df428b5 and 61d005e). It covers `contract.ts`, `src/` and `test/`, judged against the canon entries the package implements or cites, the tier group `axwkf7`, the fleet group `9wk9w4`, the contracts of `found/formats-pdf` and `found/runtime-limits`, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn. `build/requirements/pdf-worker.md` of the old code was read for the behaviour lifted.

## Checks

- The package's tests were not run: the builder ran them on this code.
- `pnpm exec biome check packages/fleet/pdf-worker`: clean. `canon stale packages/fleet/pdf-worker`: no stale citations.
- No `TODO`, old id, process text, SQL or place name was found. `contract.ts` imports only `src/client.ts`, which imports only `src/routes.ts`. No module-level mutable state in `src/`; no clock or randomness is used there.
- `src/worker.ts`, bundled as the harness bundles it, was run in workerd over a real R2 binding. Eight first requests at once in one isolate, each its own request, all answered whole and named their build, with and without `nodejs_compat`. An unknown route or method answers 404 with an empty body. A 30-page file declaring 5,000 pages answers in 38 ms.
- A store that fails, or has lost the file, at the second read of a cut file answers `file-store-failed` with its build.

The probes are in `/tmp/claude-0/s/207604073042/scratchpad/pdf-worker/` (`p1.ts` to `p5.ts`, `lib.ts`). `p1`, `p2`, `p4` and `p5` ran in Node with `Math.sumPrecise` supplied; `p3` ran in workerd.

## Findings

### V1 (defect): a cut encrypted document is answered as read, every page without text, password or not
- **Where:** `src/cut-file.ts:56` (the trailer written holds `/Root` only); `src/read.ts:59-65`.
- **What is wrong:** `closedView` drops `/Encrypt` and `/ID`, so the engine reads the encrypted streams as plain ones. A document that needs a password gets `ok: true` with every page `no-text-recovered` in place of `password-required`; one with an empty password loses all its text. This holds even when the encryption dictionary is whole in the file, which the worker could see. The key also needs the first `/ID`, which may be lost with the trailer; then the text cannot be recovered, but the answer must still not be a set of pages.
- **Evidence:** `p1.ts`: five pages, RC4 and AES, users `""` and `"secret"`, cut at 0.7: all four answer `ok`, five pages, all `no-text-recovered`. The three-page AES file cut just after its encryption object gives the same; the unencrypted file cut at the same place gives all its text. No test cuts an encrypted file.
- **Breaks:** the contract's `password-required` ("The document opens only with a password... One encrypted with an empty password is read", `contract.ts:95-96`); `8ghvb1` and `e7qaa1` (undetermined with its reason); `jnzxdh` (tier 3 runs only when the file is not encrypted, and these pages read as ones for it).

### V2 (defect): text the engine cannot decode is answered as text, or left out unsaid
- **Where:** `src/engine.ts:35-41`; `src/read.ts:33` (`unread` is judged on white space alone); `contract.ts:33-53`; `CLAUDE.md:27`.
- **What is wrong:** (a) For an `Identity-H` font with no `/ToUnicode`, the engine gives each glyph's number as if it were a character. The page comes back with false text and `unread: null`. (b) For a font on a predefined CMap (`90ms-RKSJ-H`, `UniGB-UCS2-H`) or an Adobe-Japan1 collection, whose tables the engine does not have, the characters are dropped. When the page also shows text in another font, the page is `unread: null` and nothing says that part of it is missing. The answer has no place to say either.
- **Evidence:** `p1.ts`: glyphs 0x24 to 0x27 in an `Identity-H` font answer `"$%&'"`, `unread: null`. A page showing "Total due", four `90ms-RKSJ-H` characters and "end" answers `"Total due\nend"`, `unread: null`. Alone, those characters answer `no-text-recovered`.
- **Breaks:** `8ghvb1`; `e7qaa1` (never repaired by guess); `0aqrrp` (tier 2 wins a page only when it admits fewer undetermined characters: the caller is given no count of them, so false or partial text always looks complete). The old worker did the same, but the canon entry is what is ported. `CLAUDE.md`'s "It decodes the fonts that state no character map" is true only of simple fonts. The tests' "fonts that state no character map" are WinAnsi and MacRoman Type 1 only.

### V3 (defect): a file cut inside a later revision is not said to be cut short
- **Where:** `src/cut-file.ts:28-31`; `test/workers/worker.cases.ts:162-169`.
- **What is wrong:** when the cut falls before the later revision's first `endobj`, the last whole object is the first revision's, whose `startxref` follows it, so `cutShort` is false. The file does end before its closing index, and the later revision is lost unsaid. For the same reason a file so judged is never tried through `closedView`.
- **Evidence:** `p1.ts` "cut in later revision no endobj": `cut: false`, first revision's pages given. The test named "a file cut inside a later revision is read, and said to be cut short" asserts `false` for this very file, so it fixes the defect in place and contradicts its own name.
- **Breaks:** the contract's `PagesRead` ("`cutShort` says the file ends before its closing index", `contract.ts:58`); `c5whws` (the test's name). An object header after the last `startxref` would tell it.

### V4 (defect): a failure while refusing an over-large file escapes as an exception, with no code and no build
- **Where:** `src/worker.ts:69` (`await file.body.cancel()`), rethrown at `:89`.
- **What is wrong:** cancelling a stream that has errored rejects. That rejection is not a `FileStoreFailed`, so it is thrown out of `fetch`: the platform answers its own error page and logs the message. The answer was already known, and the cancel's outcome does not change it.
- **Evidence:** `p1.ts` "over bound, cancel rejects": `THROWS Error: network connection lost`. No test makes the cancel fail.
- **Breaks:** `contract.ts:7-8` ("Every refusal is a returned code"); `6hh8mt` (the answer names no build); `19f91f`; `p762cz` (the message reaches the log).

### V5 (defect): reading a cut file holds two copies of it, up to 128 MiB, over the memory ceiling
- **Where:** `src/read.ts:60`; `src/cut-file.ts:57-59`. The comment at `src/read.ts:48-50` says the second read is "in place of a second copy in memory".
- **What is wrong:** the file is read a second time and then copied whole into the view while the bytes loaded are still held. For a file at the bound that is 128 MiB of buffers before the engine opens anything, beside whatever the first attempt has not yet let go. Two such requests in one isolate need about 256 MiB.
- **Evidence:** `p4.ts`, a 60 MiB cut file: buffers grow by 60 MiB after the load and by 120 MiB after `closedView`. Local workerd enforces no ceiling, so `p3.ts` completes at 63 MiB. The bound `limit.pdf.worker_bytes` was measured on whole files held once.
- **Breaks:** `pwc60v` (128 MB); `bxy03v` (an isolate was ended at about 248 MiB of buffers). The trailer is under 100 bytes: it can be written over the lost tail after the last `endobj`, or the read given room for it. No test covers it.

### V6 (defect): a cut file whose catalog is easy to find is refused as damaged past repair
- **Where:** `src/cut-file.ts:13`, `:33-42` and `:50-55`.
- **What is wrong:** (a) `objectHolding` looks back only 256 bytes, so a catalog whose `/Type` comes later in its dictionary is not found. (b) The last object that merely mentions `/Catalog`, in a string or as another key's value, is taken for the root, and no earlier one is tried when the engine then refuses the view.
- **Evidence:** `p1.ts`: a catalog with 300 bytes of viewer preferences before `/Type /Catalog`, cut, answers `document-unreadable`. A file cut after a final object `<< /Title (records /Catalog) >>` answers `document-unreadable`. Both hold their page and its content whole.
- **Breaks:** the contract's `document-unreadable` ("it is not a PDF, or is damaged past repair", `contract.ts:97-98`); `x48v7a`.

### V7 (defect): undamaged pages are called unreadable when the page tree understates its count
- **Where:** `src/read.ts:29-38` and `:40-45`.
- **What is wrong:** `pageCount` is the greater of the engine's count and the PDF reader's, but the engine refuses any page at or past its own count. Every page the reader found beyond it is answered `page-unreadable`, though it is whole and in reach of the reader.
- **Evidence:** `p1.ts`: five whole pages under `/Count 2` answer two pages of text and three `page-unreadable`; two whole pages under `/Count -1` answer two `page-unreadable`.
- **Breaks:** the contract's `page-unreadable` ("it is damaged, or it lies past the place where the file is damaged or cut", `contract.ts:43-44`), a false reason; `8ghvb1`; `x48v7a`. No test declares fewer pages than the tree holds.

### V8 (defect): the client passes on answers that break the contract
- **Where:** `src/client.ts:47-67` and `:113` (the check is never given the request).
- **What is wrong:** `readText` accepts a range that is missing pages, holds none, holds more than were asked, or begins elsewhere; a page whose text is empty or white space with `unread: null`; and a page with text beside `page-unreadable`. A caller cannot tell a dropped page from a complete answer.
- **Evidence:** `p2.ts`, for pages 0 to 2 of 5: answers with pages `[0, 1]`, `[]`, `[0..4]` and `from: 3` are all returned as `ok`; so are `{text: "", unread: null}` and `{text: "words", unread: "page-unreadable"}`.
- **Breaks:** `contract.ts:155-156` ("Every answer is checked against this contract before it is returned"); `PagesRead` ("`pages` holds each page of the range once"); `PageText` ("why it holds none, null when it holds some", "An unreadable page's text is empty"); `z4kz1j` (data from outside is checked where it enters).

### V9 (gap): bytes that are not the digest's are read as the capture, and the contract does not say so
- **Where:** `src/worker.ts:50-56` and `:80-85`; `contract.ts:7` and `:20`.
- **What is wrong:** `capture` is defined as the file's SHA-256 digest, and the answer is the text "of a capture", but the bytes are never hashed. A file stored under another's digest is read and answered `ok`. No code covers it and no promise says the check is the caller's.
- **Evidence:** `p3.ts` "bytes of another digest": a file stored at `bio/captures/bbbb...` answers `ok`, 20 pages. The package's own test at `worker.cases.ts:276-286` stores whatever bytes it likes.
- **Breaks:** the contract's `ReadRequest.capture`; `e7qaa1`. `nh7zae` has the write path compute only inline files' digests, so a large file's bytes are not proven there either. Either check the digest and add a code, or state in the contract that it is not checked.

### V10 (gap): "a line feed at each line's end" is not true of the last line, and the tests hide it
- **Where:** `contract.ts:46`; `src/engine.ts:9` and `:35-41`; `test/workers/worker.cases.ts:67-71`.
- **What is wrong:** a page's last line ends without a line feed. `linesIn` trims every line and drops empty ones, so no test shows what the line endings or spacing are.
- **Evidence:** `p1.ts`: every page's text ends at its last word.
- **Breaks:** the contract's `PageText`; `2nzkzj` (a promise of the contract is what a test proves).

### V11 (gap): promises of the contract with no test
- **Where:** `contract.ts:22` ("Only the pages asked for are decoded"); `contract.ts:47` (text outside the page's box is left out); `src/worker.ts:81-84` (the store failing, or losing the file, at the second read of a cut file); `contract.ts:101-102`.
- **What is wrong:** the range test compares the pages answered, which holds just as well if every page were decoded. Nothing places text outside a page's box. The two failures of the second read are not driven.
- **Evidence:** read in `test/workers/worker.cases.ts:102-118` and `:289-305`. The probes show the last two behave as promised (`p1.ts` "text outside box" and "cropbox"; `p5.ts` "second read of the store").
- **Breaks:** `2nzkzj`, `gjgwft`.

### V12 (gap): two calls at once are tested only after the engine is loaded, and inside one request
- **Where:** `test/workers/worker.cases.ts:316-327`.
- **What is wrong:** the case awaits a read before starting the others, and every call runs within one object's request. The risk in Workers is a promise one request leaves in a module for another to await, which arises when two separate requests are the first to load the engine. This is not shown by any test; the harness offers no way to send separate requests to the entry.
- **Evidence:** `p3.ts` sends eight first requests at once, and all are answered, so the behaviour is right today; a new engine version could change it unseen.
- **Breaks:** `kr2j97`, `gjgwft`.

### V13 (gap): an unknown route or method answers without a code or the build
- **Where:** `src/worker.ts:106`; `test/workers/worker.cases.ts:346-360`.
- **What is wrong:** the answer is 404 with an empty body. A main program of another build, whose routes differ, learns only `answer-unrecognized` and not which build it reached. The contract does not state the 404.
- **Evidence:** `p3.ts`: `POST /read/` and `HEAD /version` answer 404, `""`.
- **Breaks:** `6hh8mt` (every verification establishes which build answered); `19f91f` (a refusal is a code).

### V14 (standard): the contract is compiled with the Workers types
- **Where:** `tsconfig.json:6`.
- **What is wrong:** `contract.ts` and `src/client.ts`, which the main program loads, are compiled with `@cloudflare/workers-types` because the entry shares their project. The compiler would not notice the contract naming a Workers type. `CLAUDE.md:29` states by hand that it names none. This is the only foundation package so configured.
- **Evidence:** a search of every package's `tsconfig.json` finds this one alone.
- **Breaks:** `kr2j97` ("Foundations compile without the Workers types"). The entry can have a project of its own, or the exception be recorded.

### V15 (standard): the doc comment of `PagesRead` is not wrapped
- **Where:** `contract.ts:56-58` (lines of 127 and 194 characters).
- **What is wrong:** the rest of the package's prose keeps to 120. Biome does not wrap comments, so it passes the check.
- **Evidence:** a search for lines over 120 characters; the others are citations, which are one line by rule, and test fixtures.
- **Breaks:** `8d8r8x` (code reads as if one hand wrote it).
