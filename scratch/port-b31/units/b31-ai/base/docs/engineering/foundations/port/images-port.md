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

## Fixes

From the blind verification (`images-verify.md`). Every finding was checked against the sources; each fix has a test that fails without it, except V10 (below).

- **V1** fixed: a page painting vector marks or an inline image beside its one image is refused `not-image-only`, as the contract promises; tested with each beside an image.
- **V2** fixed: one Orientation reader (`src/exif.ts`, any TIFF integer type, as Pillow reads it) and one JPEG APP1 finder serve `picturePixels`, `coverAreas` and `stripMetadata`; tested with SHORT, LONG and BYTE, the cover landing on the marked corner and both copies displaying as the original.
- **V3** fixed: `picturePixels` applies a PNG's eXIf orientation, before or after IDAT, as `coverAreas` does and as Pillow's `exif_transpose` does; the `png-exif-6` fixture's expectation was remade with Pillow 13.0.0 (`exif_transpose`, `convert("L")`), whose answer this decode matches to the bit. This departs from the old rule that a PNG is never turned by its own data (question 5).
- **V4** fixed: a JPEG decoded whole is held to `image.working_set` before its buffer is sized (the 40 KB truncated JPEG is now refused before any allocation); raw samples and CCITT on a page are judged against it before the stream is read, a turn counting its copy, and a JPX page's turn copy before it is made.
- **V5** fixed: undeclared CCITT rows are capped by the edge ceiling as well as the pixels ceiling.
- **V6** fixed: an ODF copy drops `settings.xml`'s `PrinterName` and `PrinterSetup` items, whatever prefix the part declares.
- **V7** fixed in part: a gzip inside a gzip is refused `image-not-cleanable` (`compressed-image-nested`; a gzip may hold itself). Rejected in part: inflated bytes of no known image kind are kept, as a part of no known kind is kept unwrapped; refusing them would refuse more than the contract's "every embedded image".
- **V8** fixed: the GIF and WebP strips count blocks and chunks against `image.chunks`; tested at and one past the ceiling.
- **V9** fixed: at most 1,024 areas a photo, refused `too-many-areas` before the bytes are read (a new `CoverCode`); the cover's rows are cut into bands at the areas' edges, so its work is bands times areas, not rows times areas.
- **V10** fixed: every stream promise is settled and awaited on every path (`settled` in `src/bytes.ts`), and a failed feed aborts its stream so the other side ends. No test: whether a promise is awaited is not observable at the contract (`2nzkzj`); the suites and the verifier's fuzzers and probes run clean.
- **V11** fixed: the catch-alls in `stripMetadata` and `cleanDocument` are gone, so an exception is a defect and passes through (`19f91f`); tested with a PDF reader that throws. The verifier's fuzzers over every fixture, and a fuzz of mutated documents, raised no exception from this package.
- **V12** fixed: every strip `detail` names its check (`chunk-past-end`, `unknown-block`, `marker-length-under-2` ...) and the measured values (offset, marker, chunk, length) are carried in `facts`; tested on two refusals.
- **V13** fixed: each damaged PngSuite file is held to the code (and feature) its fixture states; `unknown-critical-chunk` and data past the frame are tested. The JPEG 2000 refusal test likewise now checks each fixture's stated code.
- **V14** fixed in the contract: `pagePixels` states that a JPEG handed on is never turned, so on a rotated page it is not upright and `upright` says so, and that `decodeDct` or a turn decodes it upright (the old design, which keeps the publisher's bytes untouched).
- **V15** fixed in the contract: a `maxEdge` that is not a positive integer is the caller's defect and throws a `TypeError` (`19f91f`); tested.
- **V16** fixed: the fixtures carry this package's codes (`expect`, `code`, and the JBIG2 case names' prefixes); the translations and their comments are gone.

Contract changes, all in `found/images` and used by no other package's contract: `CoverCode` gains `too-many-areas` (V9); the doc comments of `decodeJpeg` (V4), `pagePixels` (V1, V4, V14), `PictureOptions` (V15) and `picturePixels` (V3) state what the code does.

119 tests pass; typecheck and `biome check` are clean.

### Further questions (raised by the coordinator, not here)

5. `e4cfh9`, technical: a PNG is now turned by its eXIf orientation, as Pillow and browsers do, so the picture a member marks and the cover agree; the old requirement said a PNG is never turned by its own data. Recommend keeping the turn.
6. `k8jkfx`, technical: the 1,024-area ceiling is the package's own constant, not a `found/runtime-limits` row. Recommend a row `image.areas` if the ceilings are to live in one place.

### Coordinator's decisions

5. A PNG is never turned by its own data: V3's turn is reversed. The old requirement `pdf-pixels` R43 and R48 (fix round 9, from Bob's ruling K4831 (10)) says so, and no later canon entry overrides it; a caller that has read the picture and found it turned passes `turn`. `picturePixels` applies a JPEG's EXIF orientation and never a PNG's eXIf (`orientation` 1); `coverAreas` lays a PNG's areas on the raster as stored, as `picturePixels` shows it, and keeps its eXIf orientation, written alone, in the copy; `stripMetadata` is unchanged. The `png-exif-6` fixture's expectation is restored (not turned); the cover fixtures' PNG cases whose eXIf is not 1 (`o2`–`o8`, `screenshot-rgba-o6`) were remade with Pillow 13.0.0 without `exif_transpose`, and the test reader no longer turns a PNG answer. The contract's doc comments on `picturePixels`, `Area` and `Covered` state the rule, citing R43; `test/orientation.test.ts` fails if a PNG is turned by its own data, and checks that a `turn` asked still turns it.
6. Ceilings live in one table, `found/runtime-limits` (the old K4842 (1)): a row `image.areas`, 1,024 in every column as the other protective rows are written, is added; `found/images` reads it in place of its own constant, and `too-many-areas` names the row (`key` `limit.image.areas`, with `size` and `bound`). `found/runtime-limits`' contract (`BoundNames`) and its test of quoted rows carry the row.
