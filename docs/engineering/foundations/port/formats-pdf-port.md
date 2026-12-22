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
