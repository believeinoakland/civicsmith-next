# `found/formats-pdf`: port report

LIFT of the old `pdf-reader` (`bio-plane/src/pdfstructure.mjs`, 5,765 lines in one file) into a new package, split on the way in (harvest map §4; §6 items 207, 271, 303, 306). Package key `mhmxys`, in the group `c25vbg`. Dependency: `found/runtime-limits`, through its contract only. No contract existed, so it was written first.

## What was done

- **Contract**: `readPdf` (whole reading), `readPdfRange` and `openPdfRange` (by ranges, `yieldNow`), `pdfTitle`, `openPdf` (the `PdfDocument`), `pageImages`, `pageShowsText`, `pageFacts` (a page as plain data for `found/images`), `readActive`, `classifyProducer`, `pageSource`. Every refusal, marker reason, link reason, note and fallback is a kebab code in a type.
- **Code**: 22 modules under `src/` (bytes, platform, filters, inflate, sha256, values, xref, object-table, document, content, fonts, pages, text, images, links, active, producer, metadata, facts, reading, page-source, notes), lifted nearly line for line and recommented. Every ceiling is a `runtime-limits` row (`pdf.*`, `image.pixels`, `image.row_stride`).
- Scaffolded as the other found packages; added to the root `tsconfig.json`; `pnpm install`.

## Tests

- Old tests shown on the old code: 190 of 200 pass there. The 10 that fail there cannot run here: 9 fetch govinfo files (host not allowed) and 1 measures a 60 MiB page under a 128 MB heap; all 10 are dropped.
- **Kept and ported: 163** of the 191 `test(` cases (codes converted, wrappers removed, notes read as `Note`s). Rewritten to the contract: the `PdfDoc` construction steps (one case on page counts), `imagePlacementSource` (now `pageFacts`' stream and matrix), `pdfgen` files (replaced by an `indexed` generator), timed assertions (answers kept, times dropped).
- **Dropped: 28**: memory and heap measurements (`memory` 9, `smallobjects` 1, the 60 MiB embedded file, `bigpage`), govinfo files (6), internal counters (`pdfWork`), the string/byte lexer equivalence (`lexer` 4: one lexer now), the source scan for literals, the published-fixture process (`fixtures` 2), wall-clock bars (2).
- **Added: 9** (`contract.test.ts`): page facts (rotation, box, marks, every colour-space kind, parms, masks, JBIG2 globals, inflated and inline images, unread images), a foreign document, `readActive`, `classifyProducer`'s unreadable causes, range refusals, the too-large refusal's shape, a note's key, `pageSource` reasons, trailing Flate bytes.
- 172 pass; `typecheck` and `biome check` clean. Tests use `any` for answers, as `formats-container`'s do.

## Contract changes to other packages

None: the contract is new. It meets `found/images`' (branch `claude/found-images`) `PageFacts`, `PaintedImage` and `PdfOpener`: checked by assigning one to the other in a scratch compile. To meet the opener, `resolve` and `dictOf` take `unknown`.

## Notices

None open for `mhmxys`.

## Decisions (technical, under Bob's delegation)

1. **Shared types stay mirrored.** `PageFacts`, `PaintedImage`, `ColourSpace`, `DecodeParms`, `ImageStream`, `PdfValue` are declared in both contracts. *Recommend* `found/images` import them from `found/formats-pdf` (no cycle); tradeoff: one more dependency edge against two copies kept equal by hand.
2. **No link wrapper.** The `about:link#…` wrappers are the HTML capture's; a link carries partition and target. Tradeoff: the capture builds them, from data it already has.
3. **No word in a placement.** The old `ref` ("an image on page n") is the edge's to word from `page`.
4. **Notes, image reasons and markers are typed objects** (`{code, missing, declared}`, `{code, page, name}`), deduplicated; the old 120-character truncated strings are gone.
5. **A range always carries the document's level** (`metadata`, `pageBoxes`, `images`, counts), an encrypted or empty one included, so the type is one shape.
6. **Module state removed** (`kr2j97`): the name cache, the string arena and the work counters; the fixed Huffman tables are built at load.
7. **One content lexer**, over bytes; forms and image walks no longer make strings.
8. **A named destination chain is bounded** (8 hops); the old recursion had none.

## Questions (for the coordinator to raise)

1. `mhmxys`, technical: the reader's requirements (anchor text, active content, the memory refusal, ranges, page source) have no canon entries of their own; the package cites `vv43kp`, `2c79mb`, `pkj8qz`, `rvqh7x`, `63h1kb`, `8ghvb1`. Recommend entries under Formats for the PDF entry's behaviour, folded from the old requirement.
2. `rvqh7x`, technical: the need-MB refusal's figures (25 MB base, per-page and per-character terms) are measurements in code, not rows. Recommend `runtime-limits` rows beside `pdf.need_mb`.

## Fixes

From the blind verification (`formats-pdf-verify.md`). Each finding was checked against the sources; each fix has a test that fails without it (most in `test/hostile.test.ts`). Checks: 191 tests pass; `typecheck` and `biome check` clean; no stale citations.

- **V1** fixed: an object's parse stops at the next object's header (a fence) and the scan resumes after what it parsed; a trailer's parse stops at the next `trailer`. 100,000 unclosed headers open in about 0.2 s, linear.
- **V2** fixed: an object stream's loops run over the pairs its header holds, not the declared `/N`.
- **V3** fixed: what a page expands to, each form counted every time it is painted, is held to `pdf.page_content` in the text, image and shows-text walks (a form decoded once a page); past it the page is `page-over-bound`. Work is now bounded by the largest page the rows allow, the same cost as a real 64 MiB page.
- **V4** fixed: one budget of `pdf.bfrange_codes` codes for a whole code map and for a whole `/W` array; past it, 64 arithmetic ranges, then the map is read no further and noted `over-bound` `limit.pdf.bfrange_codes`.
- **V5** fixed: name trees keep a visited set, and their depth is `pdf.tree_depth`.
- **V6** fixed: the scheme is read as the URL standard's parser reads it (C0 controls and spaces trimmed, tabs and line breaks removed).
- **V7** fixed: the chain's decoded stream sections together, and the object streams held for a title read, are each held to `pdf.object_stream`, in `xref.ts` and `page-source.ts`.
- **V8** fixed: a predictor allocates nothing past its data; data holding no whole row of the declared size does not decode.
- **V9** fixed: decoding never throws; `placementsOf` answers `images-unreadable` for an unforeseen failure; `pageFacts` states every page of the document, each part undetermined on its own; `readPdf`, `readPdfRange`, `openPdfRange` and `range` answer `pdf-unreadable` as a last resort (contract change).
- **V10** fixed: objects not placed at the `direct_object` or `objects` ceiling give `unread` `over-bound`; a failed scan, or a document this reader did not open, gives `unread` `examination-failed`, never `[]` (contract change).
- **V11** fixed: unfiltered and ASCII-only streams are held to their kind's ceiling; a `/Type /CMap` stream is of the `cmap` kind.
- **V12** fixed: objects in object streams count against `pdf.objects`, noted when passed.
- **V13** fixed: `needMb` is rounded up.
- **V14** fixed: `Td` breaks a line only when the baseline moves.
- **V15** fixed: a same-baseline jump after decoded text whose end is unknown is counted as the marker `word-gap-undetermined` (contract change); the text is not separated by a guess.
- **V16** fixed: one reading lists at most 65,536 placements, past which the images are `images-over-bound` (contract change); `markImages` groups by page, and the union area is an n log n sweep.
- **V17** fixed as a technical decision, to confirm: `too-large-to-read` is a routing answer (the document is read by ranges), not a refusal of the file, so 63h1kb holds; the contract says so and cites pwc60v, not rvqh7x.
- **V18** fixed: an XMP packet past `pdf.xmp` gives no title.
- **V19** fixed in part: an inline image's `/W`, `/H` and `/F` (full filter names) are read. Rejected in part: `PaintedImage` width 0 for an undeclared edge stays, since no image has an edge of 0; the contract now says so, and the type is the one `found/images` mirrors.
- **V20** fixed: `no-text-layer` needs an image painted (an image XObject or an inline image), not declared.
- **V21** fixed but for one code: every `PageSourceWhy` the tests reach is pinned, with cases added for `xref-chain`, `xref-trailer`, `page-without-content`, `page-tree-damaged` and `tree-depth-over-bound`; tests added for the xmp, cmap and object-stream ceilings unfiltered, object-stream objects against `pdf.objects`, each hostile shape and concurrent ranges. `text-extraction-error` stays untested: after V9 no byte input reaches it; it is the backstop for a failure not foreseen.
- **V22** fixed: tests that prove an entry cite it (70 citations).
- **V23** fixed in part: tests call the contract's items through `test/support/contract.ts`, typed by the contract's own parameters (which found 13 calls the compiler had not checked; the deliberately malformed ones go through `hostile`); answers are read loosely after the test's own assertion of their member.
- **V24** fixed: each `PageSourceWhy` code has its doc comment.
- **V25** fixed: ceilings with a row read it (`tree_depth` for name trees and the active walk, `objects` for subsections and object-stream counts, `bfrange_codes` for widths, `worker_bytes` for a page source's stream and total, replacing the mis-keyed `embedded_file`); the figures no row keeps are named once in `bounds.ts`, whose statement now says so.
- **V26** fixed: `__pdfScriptRan`.
- **V27** fixed: an opened document's ranges asked for at once are read one after another.
- **V28** fixed in the contract's wording: the old reader and its requirement both require `%PDF-d.d`.

### Contract changes (no package's contract uses `found/formats-pdf`; `found/images`, unmerged, mirrors `imagesUnread` as a string and is unaffected)

- `MarkerReason` adds `word-gap-undetermined` (V15).
- `ImagesUnread` adds `images-over-bound` and `images-unreadable` (V16, V9).
- `ActiveItem`'s unread detail is the new `UnreadPart`, adding `over-bound` and `examination-failed` (V10).
- New `PdfUnreadable`, added to `readPdf`, `readPdfRange`, `openPdfRange` and `OpenedPdf.range` (V9).
- Doc comments only: `TooLargeToRead` (V17), `openPdf` and `not-a-pdf` (V28), `streamDecoded`'s kind (V11), `PaintedImage`'s size (V19), `page-over-bound` (V3), `OpenedPdf` (V27), `PageSourceWhy` (V24).

### Questions for the coordinator

1. `mhmxys`, technical: rows in `found/runtime-limits` for the figures `bounds.ts` still names (cross-reference links 64, form depth 8, destination hops 8, reference hops 64, arithmetic code-map ranges 64, image placements a reading 65,536).
2. `rvqh7x`/`63h1kb`, technical: confirm V17's reading of `too-large-to-read` as a routing answer.
