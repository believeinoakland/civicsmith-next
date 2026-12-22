# `found/images`: port report

LIFT of the old `image-codecs`, the pure part of `pdf-pixels`, `image-cover` and `doc-clean` into one new package (harvest map §4; §6 items 82, 207, 271, 303, 306). Package key `xax8ex`, implementing `k8jkfx` and `e4cfh9`. No contract existed, so the contract was written first, then the code. Dependencies: `found/runtime-limits`, `found/formats-container`, `found/passages`, used only through their contracts.

## What was done

- **Contract**: five decoders (`decodeJpeg`, `decodePng`, `decodeCcitt`, `decodeJbig2`, `decodeJpx`); `pagePixels`, `imagePixels`, `picturePixels`, `cropImage`; `coverAreas`, `stripMetadata`; `cleanDocument`. Every refusal is a returned `Refusal` with a code its type lists, a diagnostic `detail` code, `facts`, and for `image-too-large` the size, ceiling and its `limit.*` code.
- **`pdf-pixels` separated from `pdf-worker`**: only the page-to-pixels part came. The PDF structure (page analysis, filters, inherited `/Rotate`) is not read here: the PDF reader states a page as `PageFacts` and its image as `PaintedImage`; `cleanDocument` reads a PDF through the caller's `PdfOpener`. The workerd probe entry was dropped.
- **Code**: lifted nearly line for line, comments rewritten; every English sentence and note became a code; ceilings read from `found/runtime-limits` (`pixels`, `edge`, `chunks`, `row_stride`, `cover_bytes`, `picture_frame`, `picture_source`, `rows_pixels`, `working_set`, `retained_objects`, `document.*`, `archive.ratio`, `office.entries`, `xml.tag`).

## Tests

- Old tests shown passing on the old code: codecs 80/80 (bounds 11, ccitt 7, dct 16, invariants 12, jbig2 7, jpx 8, mq 8, png 11), imagecrop 1/1, image-cover cover 10/10 and limits 7/7, doc-clean clean 32/32, round9 24/24, strings 3/3, oracles 4 (2 skipped there), fixture-answers 2/2.
- Could not run on the old code here: `pagepixels`, `jbig2` and `jpx` page tests and both `measure` tests (they need miniflare, workerd or esbuild), and `image-cover/strip.test` (needs sharp as its oracle). Their behaviour was ported from reading them; strip's structure tests run against the fixtures' own records.
- **Kept and ported**: about 140 old tests, merged into 92 cases: every decoder against its independent decoder's digests (libjpeg-turbo, libtiff, jbig2dec, OpenJPEG, Pillow over PngSuite) and every refusal; the ceilings (hostile headers, chunk, marker and box counts, precincts); the picture fixtures (Pillow's orientation, grey and reduce) and the phone photograph; the crop; every cover and strip case with its refusals and purity; the clean suite (formats, copies, every refusal, what R6 removes, strings, hostile markup, yields, the tag and ratio limits, too many entries over ZIP64).
- **Dropped** (about 60): tests of words and places (`words`, `R7`/`R9` place scans, `K3957`/`K3964`); source scans for literals (`R11`/`R13`/`R49`; the ceilings are now `boundOf` reads); internals not in the contract (MQ coder, `readJpegHeader`'s table shapes, the row decoder, `MqDecoder` call counting); the OCR-engine read-through floors (no engine here; preparation is checked by tilt and blank-page tests instead); qpdf, pdf.js and LibreOffice oracles (absent); the old fixture helper's own tests; an ArrayBuffer input (the contract takes `Uint8Array`).
- **Added** (16): page pixels over `PageFacts` for every route and refusal, the turn, the geometry, `imagePixels`, and a PNG non-signature case.
- 108 tests pass; typecheck and `biome check` are clean (fixture JSON excluded, as `recognisers` does).

## Contract changes

None to another package: the contract is new and nothing uses it yet. It shapes two things other packages will provide (below, questions 1 and 2).

## Notices

None open for `xax8ex`.

## Decisions (technical, under Bob's delegation)

1. **No PDF reading here.** Pages arrive as plain data and PDFs through a given opener. *Tradeoff:* `found/images` is ported before `found/formats-pdf` with no dependency on it, at the cost of an interface the PDF reader must meet; page analysis moves to that reader.
2. **The office flavour table is the caller's** (`CleanOptions.flavours`), as `discriminate` takes it. *Tradeoff:* the format registry stays the one place formats are known; each caller passes it.
3. **Refusals are thrown inside a walk and answered as values at the contract**; English notes became kebab `detail` codes, data moved to `facts`. *Tradeoff:* `detail` is for logs, not for branching; codes alone are promised.
4. **Module state removed** (`kr2j97`): the IDCT scratch buffer is per decode; JBIG2's standard tables are built at load, not memoised lazily.
5. **The cover's JPEG walk reuses the decoder's bit reader** instead of a copy of it.
6. **CCITT**: an unreadable stream is `corrupt` (was a thrown Error); its `image-too-large` keeps its code on a page (was `DECODE_FAILED`).
7. **Page refusals that are the reader's** (`NOT_A_PDF`, `ENCRYPTED`, `NO_SUCH_PAGE`) left the page code; the crop no longer hashes the capture (the caller holds it).
8. **Fixtures copied** (4.8 MB of independent decoders' answers), so the oracles run here.

## Questions (raised by the coordinator, not here)

1. `xax8ex`, technical: `found/formats-pdf` must state a page as `PageFacts`/`PaintedImage` and open a PDF as `PdfDocument`. Recommend its contract provide both.
2. `xax8ex`, technical: `found/formats` does not export its office flavour table. Recommend a contract item (`officeFlavours`), raised as a contract notice to `found/formats`.
3. `k8jkfx`, for Bob: HTML and plain text are carried as they came (only a `data:` image is refused), though HTML can hold an author in `<meta>` or comments. Recommend keeping the old behaviour until he says otherwise.
4. `e4cfh9`, technical: a picture's orientation is read from EXIF only, not XMP, a stated divergence from Pillow. Recommend keeping it.
