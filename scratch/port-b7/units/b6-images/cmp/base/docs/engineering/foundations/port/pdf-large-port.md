# PDFs left owed by §6 item 312: `found/formats-pdf` and `fleet/pdf-worker`

Nothing here is prevented by the platform; nothing is put off.

## What was done

1. **A picture whose raw stream opens with over 4 MiB of zero bytes is no longer lost.** A zero byte is white space to a PDF. `parseWindow` (`src/values.ts`) waited for the white space after a value to end, so the picture's data was taken for an unfinished dictionary and the object was dropped at the `direct_object` ceiling. A stream is now whole at its keyword. A dictionary followed by as much white space had the same fault and is fixed with it. Reproduced first; both tests failed before the change.
2. **PDFs over 64 MiB, up to the largest PDF read (`limit.pdf.bytes`: 100 MB, `63h1kb`, `s3h044`), are read.** The worker digests the file as it streams past, holding none of it, then reads it by ranges.
   - First, whole but for its pictures and attached files, which hold no text (`pdfWithoutPictures`, new). This serves nearly every such file, and encrypted, cut and miscounted files with it, by the same code as small ones.
   - When what is left is still over 64 MiB, a page at a time (`pageSource`, now also without pictures).
3. **A capture held in parts is read.** The request names `parts` (key and size, in order) in place of `key`; the whole is held to its digest whichever way it is held. A part the store lacks is named (`part-not-found`).

**Measured** (Node, engine included, garbage collected at each sample, module and idle memory left out; a deployed Worker is not measured): a 62 MiB file read whole peaks at 62 MiB; a 98 MiB file with 60 MiB left without its pictures, 87 MiB; a 98 MiB file read a page at a time, 79 MiB. The ceiling is 128 MB (122 MiB). About 100 reads of the store and under 1 s for ten pages. The minified bundle also read both 98 MiB files correctly over a real Miniflare R2 bucket, as multipart objects and as parts.

## Tests

- `found/formats-pdf`: 206 pass, 10 added (2 in `images.test.ts`, 8 in `without-pictures.test.ts`). None dropped.
- `fleet/pdf-worker`: 45 pass, 7 more than before: 8 added, and the case "a file over the worker's bound is not opened" gave way to one at the new limit. The assertion that a file of exactly 64 MiB is opened went with it, since 64 MiB is no longer a refusal.
- Old tests: the old worker refused large files and parts, so it has none to port. The old `acquisition` range reader's cases (a read across the seam of two parts, an absent part) are proved here through the contract.
- Dependents typechecked, their tests left to `ci`. `tools/workers-test` unchanged.

## Contract changes

`fleet/pdf-worker` (no package imports it yet; `found/reading` mirrors its answer in `PdfWorkerAnswer`):
- `ReadRequest` takes `key` or `parts`; `FilePart` and `PagesAsked` are new; `RequestMalformed.field` gains `parts`.
- `PartNotFound` is new: the canon asks that a missing part be named (`5e2cyt`).
- `PageUnread` gains `page-over-bound`: a page too large alone is not damaged, which `page-unreadable` says.
- `OverWorkerBound` now means over the largest PDF read (`limit.pdf.bytes`), or over what is held at once with no page readable alone (`limit.pdf.worker_bytes`).

`found/formats-pdf` (used by `fleet/pdf-worker`, `fleet/ocr-worker`, `found/formats`, `found/reading`; additions only, so no user must change):
- `pdfWithoutPictures`, `PdfCopy`, `PdfCopyOptions`, `PdfCopyWhy` are new.
- `pageSource` takes an optional `PageSourceOptions` (`withoutPictures`). It also holds one copy of the page's streams, not two.

**Another session's package must change:** `found/reading`'s `PdfWorkerAnswer.pages[].unread` needs `"page-over-bound"`. Whoever sends the request in intake must pass the register's parts (`fileKey` of each part's digest, and its bytes).

## Notices

None taken. The three open for `mhmxys` (nwxmvcfr0, nyqdgpazq, n56qyjdfx) concern office, CSV and legacy files; nothing in this package cites them, and they can be closed as needing no change. None is open for `9e647y`.

## Decisions, each with its tradeoff

- **Without pictures first, page by page second.** Page by page alone would have been less code, but an encrypted file or one with a damaged index has no page that can be cut, and would have stayed unread. Cost: a second way in, and the attempt is wasted for the few files over 64 MiB of text and drawing.
- **The copy's index is written again**, section for section, rather than left to a scan. A scan reads the older of two definitions when a later revision moved an object into an object stream, which would give superseded text.
- **A stream that calls itself a picture is taken at its word.** Page content falsely marked `/Subtype /Image` would be read as empty in a large file.
- **The whole file is digested at every request**, before any text is given. Cost: one full read of the store a call, so the caller should ask for ranges of pages, not single ones. Later range reads must carry the same etag, or the answer is `file-unreadable`.
- **Parts carry no digest of their own**: the whole's covers every byte and their order. Cost: a wrong part is not named here; `kernel/provenance`'s `partsHeld` names it.
- **64 MiB stays the most held at once**, with the buffer allocated once at that size, so that nothing is copied as it grows.

## Limits

- A file with over 64 MiB of text and drawing that is also encrypted, has a damaged index, or declares over 5,000 pages is refused `over-worker-bound`. Each has to be held at once to be read.
- In a file read a page at a time the page count is the page tree's word; pages past an understated count are not found.

## Questions

None for Bob. One technical: `fleet/ocr-worker` does not check a file put in parts against its digest when it cuts one page. The streamed digest in `fleet/pdf-worker/src/capture.ts` would close that, at the cost of a full read a page. Recommend deciding it with that worker. Cloudflare's documentation host is not reachable from this session, so the 128 MB figure is the canon's (`pwc60v`).

## Fixes

From the blind verification (`pdf-large-verify.md`). Nine fixed, none rejected. Its probes were run again: `diff.mjs` finds no difference in 97 comparisons, and `p1`, `p3` and `p4` give what the whole file gives.

- **V1, fixed.** `pageSource` now says how many pages the tree counts for a page it could not cut too, so one bad page no longer refuses the file.
- **V2, fixed.** Each page is cut once, and let go before the next. The verifier's 98 MiB files now peak at 71 MiB (45 shared) and 76 MiB (60 shared), from 106 and 136.
- **V3, fixed.** The copy's index is written from the last `startxref` wherever it stands, with offsets counted from the signature, as the engine counts them, or else from the first byte. A chain that breaks off now breaks off in the copy too; before, it was scanned, which gave superseded text in the same way.
- **V4, fixed.** Where the kid at the page's place is a node, the kids are walked by their counts. `page-tree-count` is kept for kids that count more pages than their node.
- **V5, fixed.** A page cut without its pictures is cut though it states no `/MediaBox` or holds nothing; the engine then answers for it as in the whole file. Callers that draw a page are still refused.
- **V6, fixed.** A picture's `/Length` stated in another object is followed through the file's index, holding at most 4 MiB of any stream and of decoded data. Where the index cannot be followed, the data still ends at the first `endstream`, and the contract says so.
- **V7, fixed.** Tests: a first page over the bound, a blank page, one with no box, one in a node of its own, `cutShort` true, and that two pages are never held together (it fails on the code before).
- **V8, fixed.** A case over the harness's real R2 bucket: a large file whole, in parts, and replaced after it was digested. `tools/workers-test` is unchanged.
- **V9, fixed.** `kept` is documented as it is counted.

Also fixed, met on the way: an object stream whose `/Length` lies in itself, or an index whose own dictionary needs the index, sent `pageSource` round without end. Both are now refused (`reference-chain`, `xref-chain`).

**Contract changes.** `found/formats-pdf`: `pageSource`'s refusal gains `pages` (V1); the promises of `PageSourceOptions`, `PageSourceWhy`, `PdfCopy` and `pdfWithoutPictures` are reworded (V4, V5, V6, V9). No other package's `contract.ts` uses these items; `fleet/pdf-worker` and `fleet/ocr-worker` call `pageSource` in `src/`, and neither must change. `fleet/pdf-worker`: `OverWorkerBound` reworded (V1), no shape changed.

**Limits left.**
- In a node with as many kids as pages, a page whose kid is a leaf is taken by its place, unread kids before it trusted to be leaves (older code, kept so that few bytes are read). A tree that mixes an empty node, a node of several pages and leaves under one node would give the wrong page.
- `pageSource` itself still needs `startxref` in the last 2,048 bytes and offsets from the first byte: a file lacking either, and over the bound even without its pictures, is refused `over-worker-bound`, never misread.
