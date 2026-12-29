# Blind verification of the large-PDF work (`found/formats-pdf`, `fleet/pdf-worker`, commit 150f8b0)

Probes are in `/tmp/claude-0/s/988651612951/scratchpad/pdf-large` and run in Node on the package's own sources; the packages' tests were not run. "Alone" means the page-at-a-time path (`readPagesAlone`).

## Findings

**V1, defect. A whole large file is refused because its first page cannot be cut.** `packages/fleet/pdf-worker/src/read.ts:136-137`
The page count comes only from a page that was cut: `range.from`, else page 0. When neither can be cut, the answer is `over-worker-bound` for the file, though the other pages read. With a 65 MiB unpictured object and two pages (`p1.mjs`), `from: 0` answers `over-bound` when page 0 is itself over the bound, is blank with neither `/Contents` nor `/Resources`, states no `/MediaBox`, or is damaged. `from: 1, count: 1` on the first of those files reads "second". One request without a range thus loses every page.
Breaks: contract `OverWorkerBound` (only for a file that is encrypted, has a damaged index or declares too many pages); `PageUnread` (`page-over-bound` and `page-unreadable` are said of a page); canon `x48v7a`, `63h1kb`.

**V2, defect. Page-at-a-time reading holds the first page's PDF for the whole reading, and passes the memory ceiling.** `packages/fleet/pdf-worker/src/read.ts:136`
`count` keeps the `bytes` of the page cut only to learn the count, up to 64 MiB, while each page is cut again and read. Peak of buffers and heap after garbage collection (`gen.mjs`, `mem.mjs`), 98 MiB file, three pages sharing one resource: 33 MiB shared, 82 MiB; 45 MiB, 106 MiB; 60 MiB, 136 MiB. The up to 8 MiB of blocks in `capture.ts` is not in these figures. The ceiling is 122 MiB. Keeping only `ok` and `pages` (`mem2.mjs`) brings 136 down to 76. The port report's 79 MiB does not cover shared resources.
Breaks: canon `pwc60v`; the task ("within the platform's memory").

**V3, defect. A large file can give superseded text, unsaid, where the same file read whole gives the current text.** `packages/found/formats-pdf/src/without-pictures.ts:294-297`, `src/xref.ts` (`startxref`)
The index is rewritten only when `XrefReader` can follow it, which needs `startxref` in the last 2,048 bytes and offsets counted from the first byte. The engine is more lenient, so for a file with bytes before `%PDF-`, or over 2 KB of padding after `%%EOF`, the whole file is read by its index and the copy by a scan. `diff.mjs`, a page moved into an object stream by a later revision: 9 bytes before the header, or 3,000 zero bytes after the end: whole gives "revised", the copy gives "page 0", `unread: null`, `cutShort: false`. The other 99 comparisons agreed (tables, streams, revisions, cuts at 19 places, `f1040es.pdf`); those on one fixture, revised twice over, only agree that it cannot be read.
Breaks: the header comment of `without-pictures.ts` ("falls back to a scan only where it would have for the file itself"); canon `e7qaa1`, `x48v7a`.

**V4, defect. A valid page tree makes a large file unreadable alone.** `packages/found/formats-pdf/src/page-source.ts:457-465` (older code), reached by `packages/fleet/pdf-worker/src/read.ts:136`
Where a node's `/Count` equals its number of kids and the kids are nodes of one page each, `pageSource` answers `page-tree-count`. For its older callers that is a fallback to the whole file; here there is none. `p4.mjs`, "nested tree, one page a node": whole gives "one", "two"; alone gives `over-bound`, though the index and tree are sound. The node case can be walked by its counts, as the code below it already does.
Breaks: contract `OverWorkerBound`; canon `x48v7a`.

**V5, defect. Sound pages are called unreadable in a large file.** `packages/fleet/pdf-worker/src/read.ts:150-151`
Every refusal of `pageSource` but the two bounds becomes `page-unreadable`, "damaged, or past the place where the file is damaged". `p4.mjs`: a blank page with neither `/Contents` nor `/Resources` is `no-text-recovered` read whole and `page-unreadable` alone; a page with no `/MediaBox` gives its text "two" whole and `page-unreadable` alone, so its text is lost.
Breaks: contract `PageUnread`; canon `8ghvb1`, `x48v7a`.

**V6, gap. A picture whose `/Length` is a reference is read whole, and may keep its data.** `packages/found/formats-pdf/src/without-pictures.ts:223-227`
Only a direct number is used, though a length stated in another object is ordinary. The data is then searched for `endstream`, and what follows the first chance match is copied. `p3.mjs`, a 10 MiB picture with `/Length 6 0 R`, the length true, and `endstream` early in the data: 10,486,460 bytes kept, against 686 when the length is direct. An attached uncompressed PDF is the likely real case. Without the match nothing is kept, but all 10 MiB are read. A copy bloated so is pushed over the bound, where an encrypted file is refused.
Breaks: contract `pdfWithoutPictures` ("holds nothing, and its data is not read where its `/Length` is true").

**V7, gap. The tests leave out what V1, V2 and V5 break.** `packages/fleet/pdf-worker/test/workers/worker.cases.ts` ("a file too large even without its pictures...")
The first page always can be cut, so the count's failing path is seen only with the index lost. No test holds the page-at-a-time path to a memory figure or to letting go of a page. `cutShort: true` and a blank page are untested on that path.
Breaks: canon `2nzkzj` (a promise of the contract is proved), `gjgwft`.

**V8, gap. Reading by ranges and by parts is tested only over a hand-made store.** `packages/fleet/pdf-worker/test/workers/worker.cases.ts:26-39`
The fake's `etag` is the file's length and its ranges are slices. `tools/workers-test` offers `FILES`, a real R2 bucket in workerd, which no case uses. The port report says a run over Miniflare's R2 was made by hand; no test keeps it. The etag held across a streamed read and later range reads, and the range `get`, are the parts that depend on R2.
Breaks: the task ("test what touches storage or Workers APIs in workerd"); harvest map §6 item 262; canon `gjgwft`.

**V9, standard. `PdfCopy.kept` is not what its comment says.** `packages/found/formats-pdf/contract.ts:828-831`
It is said to count bytes that "are the file's own, in the file's order", but it counts the ` /Length 0 ` written into each emptied dictionary too (`copy.add(EMPTIED)`, `without-pictures.ts:220`).
Breaks: canon `xh1y8s`.

## Held up

- A picture opening with 5 MiB of zero bytes is found, with a direct or a referenced length, and its page can be cut.
- By reading: no text is given before the digest of all bytes in order is checked; a missing part is named; reordered, omitted or wrongly sized parts are refused; later range reads are held to the digested object's etag. The largest file is 104,857,600 bytes, as `63h1kb` and `s3h044` say.
- By reading: no module state outlives a request, no promise is lost, no clock or randomness is used, and nothing the contract excludes was brought.
- `f1040es.pdf` (16 pages) reads the same whole, as a copy, and page by page.

Not probed: a deployed Worker's memory or CPU time, and hybrid-reference files.
