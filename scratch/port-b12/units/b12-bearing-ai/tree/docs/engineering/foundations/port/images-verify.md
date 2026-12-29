# `found/images`: blind verification

This review is of branch `claude/found-images` (commits de923da and 9cd88f7). It covers `contract.ts`, `src/` and `test/`, judged against the canon entries the package implements or cites: xax8ex, k8jkfx, e4cfh9, vv43kp, vv4y3c and 6dcx6m. It also uses the contracts of `found/runtime-limits`, `found/formats-container` and `found/passages`, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

## Checks

- `pnpm turbo run typecheck test --filter=...@civicsmith/found-images`: 7 of 7 tasks pass, and all 108 tests pass.
- `pnpm exec biome check packages/found/images`: clean.
- `canon stale packages/found/images`: no stale citations.
- No `TODO`, K or DEC ids, process text or SQL was found. Tests import only `contract.ts`.
- Mutation fuzzing of every cover fixture through `stripMetadata`, `coverAreas`, `decodeJpeg`, `decodePng`, `decodeJpx` and `picturePixels`, and of the JBIG2, CCITT and JPX fixtures through their decoders: no throw, and no input slower than 2 s.

The probe scripts are in `/tmp/claude-0/s/637556212764/scratchpad/images/`: `build.ts` builds the hostile images, `p1.ts` through `p9.ts` are the probes, and `fuzz.ts` and `fuzz2.ts` are the fuzzers.

## Findings

### V1 (defect): a page painting vector marks beside its one image is turned into pixels, not refused
- **Where:** `src/pixels/page.ts:441-447`
- **What is wrong:** `vectorMarks` is consulted only when the page paints no image. A page that paints one image and also vector marks is decoded and answered `ok`. The same holds for a page whose `inlineImage` is set beside one XObject image.
- **Evidence:** `p1.ts` prints `P1 vectorMarks+1 image: true { textShown: false, vectorMarks: true }`. The test (`test/pixels.test.ts:251`) checks `vectorMarks` only with an empty image list.
- **Breaks:** the contract's `pagePixels` (`contract.ts:403-407`: "A page ... painting vector marks ... is refused by name") and the code `not-image-only` (`contract.ts:321-322`). The answer is a partial frame of the page, which the contract says is never given.

### V2 (defect): `coverAreas` and `stripMetadata` read the EXIF orientation differently from `picturePixels`, so the cover lands in the wrong place
- **Where:** `src/cover/geometry.ts:136` (it accepts only a SHORT with a count of 1). The callers are `src/cover/jpeg.ts:314` and `src/cover/strip.ts:127`. Compare `src/pixels/picture.ts:48` and `:82-87`, which accept BYTE, SHORT, LONG, SLONG and SSHORT, as Pillow does.
- **What is wrong:** an Orientation stored as LONG (or with any type other than SHORT) is applied by `picturePixels` but treated as 1 by the cover and the strip. Areas a member marked on the picture as it is displayed are then mapped through the wrong orientation, so the cover falls on another part of the photo. The covered and stripped copies also lose the orientation, so they display differently from the original.
- **Evidence:** in `p1.ts`, a 64x32 JPEG with orientation 6 stored as LONG gives `picturePixels` 32x64 with orientation 6, but `coverAreas` reports the displayed size as 64x32. The same file with a SHORT gives 32x64. `p9.ts` prints `original shown [32, 64] stripped shown [64, 32]` and `covered shown [64, 32]`.
- **Breaks:** k8jkfx (the areas members marked must be covered); the contract's `Area` (`contract.ts:537-539`, "in the pixels of the picture as displayed (its EXIF orientation applied)"); and `Covered` and `stripMetadata` (`contract.ts:541-542`, `:588-590`, "the orientation alone written back").

### V3 (defect): `picturePixels` ignores a PNG's eXIf orientation, while `coverAreas` applies it
- **Where:** `src/pixels/picture.ts:328-339` ("it is never turned by EXIF"). Compare `src/cover/png.ts:192`.
- **What is wrong:** a PNG carrying an eXIf Orientation is answered unturned with `orientation: 1`. Pillow's `exif_transpose`, which the contract names, does turn it, and the cover treats the same file as turned. A member who marks the picture as `picturePixels` shows it marks a frame the cover reads in other coordinates.
- **Evidence:** `p1.ts`, a 40x20 PNG with eXIf orientation 6: `picturePixels` gives `{ o: 1, w: 40, h: 20 }`, but `coverAreas` reports the displayed size as `{ w: 20, h: 40 }`. No test feeds a PNG with eXIf to `picturePixels`.
- **Breaks:** the contract's `picturePixels` (`contract.ts:455-459`, "decoded, its EXIF orientation applied" as Pillow does it) and `PictureOptions.turn` ("beyond its EXIF orientation"); k8jkfx, through the mismatch with the cover's coordinates.

### V4 (defect): JPEG and raw-sample decodes are not held to the working-set ceiling; a 40 KB JPEG allocates 364 MB
- **Where:** `src/codecs/dct.ts:525`, the whole frame allocated at the first strip, with only the pixels ceiling checked at `:634`; `src/pixels/page.ts:183-199` (decodeDct), `:397-407` (`rotate8` makes a second full copy) and `:287` (CCITT).
- **What is wrong:** `decodePng` (`png.ts:158`) and `decodeJpx` (`jpx.ts:1422`) refuse a decode past `limit.image.working_set` (61.3 MB). The JPEG, raw-sample and CCITT paths are held only to `limit.image.pixels` (120 M pixels). That ceiling admits 360 MB of RGB output, plus a rotated copy and a PNG, far past an isolate's memory. The output buffer is also allocated before the data is known to be whole, so a truncated file costs the full allocation before it is refused.
- **Evidence:** `p3.ts`. A 1.4 MB valid 65535x1831 RGB JPEG decodes to 359,983,755 bytes (RSS 466 MB, 3.3 s). The same header with 40 KB of data is refused `truncated`, but only after 364 MB of ArrayBuffers were allocated.
- **Breaks:** the task's bounded work and the `found/runtime-limits` row `image.working_set`. It also breaks pwc60v (a Worker's 128 MB ceiling), through `platformFigures`.

### V5 (gap): a CCITT stream with undeclared rows is not held to the edge ceiling
- **Where:** `src/codecs/ccitt.ts:274-294`
- **What is wrong:** when `rows` is 0, only the pixels ceiling caps the rows (`rowCap = PIXELS_MAX / columns`). The row count can pass `limit.image.edge` (65,535).
- **Evidence:** `p8.ts`: 20,000 bytes of `0xff` with `columns: 8, rows: 0` decode to `{ rows: 160000 }`.
- **Breaks:** the contract's `decodeCcitt` (`contract.ts:173-175`: "The picture is held to the image pixels and edge ceilings").

### V6 (defect): an ODF copy keeps its printer settings
- **Where:** `src/clean/package.ts:109-136`. For `settings.xml`, `odfRules` empties only `dc:creator`, `dc:date` and `meta:creator-initials`.
- **What is wrong:** an ODF package's `settings.xml` holds `config:config-item config:name="PrinterName"` and the `PrinterSetup` blob, which carries the printer's name. Both are copied unchanged. Printer settings are removed only for OOXML (`REMOVED_PART`). The old `doc-clean` had the same gap, so this comes from the LIFT.
- **Evidence:** the code above. `test/clean.test.ts:755` tests OOXML printer settings only, and the ODF test (`:711`) does not look at `settings.xml`.
- **Breaks:** the contract's `cleanDocument` (`contract.ts:696-701`: "an office or ODF package copied part by part without its authors, dates, custom properties and printer settings"); k8jkfx ("a document a member supplied is carried as a copy cleaned of its hidden details").

### V7 (gap): a gzip nested in a gzip passes uncleaned, with the picture inside it
- **Where:** `src/clean/images.ts:269-281`
- **What is wrong:** when the inflated part is itself a gzip (`k === "gzip"`), or of no known kind, it is not inspected. Only the outer header is bared, so a JPEG two gzips deep keeps its EXIF.
- **Evidence:** `p4.ts` `P7`: `cleanImage(gzip(gzip(jpeg with EXIF)), "gzip", ...)` gives `changed false`, and the inner JPEG still holds `Exif`.
- **Breaks:** the contract's `cleanDocument` ("every embedded image stripped or refused"); k8jkfx ("every picture in a document a member supplied travels without its camera details"). The safe answer is `image-not-cleanable`.

### V8 (gap): GIF and WebP strips are not held to the chunks ceiling
- **Where:** `src/cover/strip.ts:204-246` (GIF) and `:263-307` (WebP). Neither calls `checkCount`; PNG, JPEG, JP2 and J2K do.
- **Evidence:** `p4.ts`. A GIF of 100,000 comment extensions and a WebP of 100,000 unknown chunks both strip `ok`, past the ceiling of 65,536. The ceiling tests (`test/cover.test.ts:344` and `:368`) cover only PNG, JPEG, JP2 and J2K.
- **Breaks:** the contract's `StripCode` `image-too-large` (`contract.ts:572-573`: "the count of chunks, markers or boxes, is over its ceiling").

### V9 (gap): the number of areas is unbounded, and cover time grows with areas times rows
- **Where:** `src/cover/geometry.ts:18-29` (no count limit); `src/cover/png.ts:230` and `src/cover/jpeg.ts:321-322` filter every area for every row.
- **Evidence:** `p4b.ts`: a 4000x4000 PNG with 300,000 areas takes 7,688 ms. `p4.ts`: a 2000x2000 PNG takes 156 ms with one area and 468 ms with 20,000.
- **Breaks:** the task's bounded work. `areas` enters as `unknown` (z4kz1j) but no `found/runtime-limits` row bounds it, and no refusal code names it.

### V10 (standard): lost promises in the stream plumbing
- **Where:**
  - `src/cover/png.ts:199-215`: `feeding` is never awaited, and `collecting` is not awaited on the refusal paths;
  - `src/cover/png.ts:267`, `:271` and `:274`: `abort()` and `cancel()` are fired and not awaited;
  - `src/codecs/png.ts:282-287`: `writing` is never awaited;
  - `src/codecs/png.ts:311` and `:320`: `cancel()` is not awaited;
  - `src/bytes.ts:83-95`: `fed` is not awaited on the cap and throw paths.
- **What is wrong:** each is silenced with `.catch(() => undefined)` instead of being awaited.
- **Breaks:** kr2j97 ("Every promise is awaited or handed to `waitUntil`").

### V11 (standard): catch-alls turn defects into refusal codes, and the "never a throw" tests cannot fail
- **Where:**
  - `src/cover/cover.ts:42-50`: `stripMetadata` answers any non-refusal exception as `image-data-corrupt`/`structure-unwalkable`;
  - `src/clean/clean.ts:134`: `.catch(() => document-unreadable)` swallows every exception.
- **What is wrong:** a defect (a `RangeError`, a `TypeError` from a bug) is reported as a property of the member's file. The tests `test/cover.test.ts:645` ("never a throw") and `test/clean.test.ts:179` ("never throws") therefore prove nothing about throws.
- **Breaks:** 19f91f ("an exception means a defect"); 2nzkzj (a test that cannot fail proves nothing).

### V12 (standard): diagnostic codes are the old `localize` keys cut short, and they have lost the values they named
- **Where:** `src/cover/strip.ts:59-123`, `:149-175`, `:197-245` and `:280-520`, for example `"marker-hex-length-runs"`, `"no-marker-at-byte-p"`, `"chunk-type-that-is"`, `"block-hex-at-byte-p"`, `"tlm-length-that-no-longer"`, `"jpeg-2000-file-brand-that"` and `"image-is-none-jpeg-png"`. Also `"file-ends-inside-what"`, where the `what` parameter of `subBlocks` (`:195`) is unused.
- **What is wrong:** these are the old message keys (for example `image-cover.strip.marker_hex_s_length_runs`) with their sentences truncated. They name placeholders (`hex`, `p`, `len`) whose values are no longer carried in `facts`. A code should name the check that failed and carry the measured numbers.
- **Breaks:** pz5jfw (ported code recommented, not lifted with its old text); the contract's `Refusal.detail`, "a diagnostic code naming the check that failed" (`contract.ts:36-38`); p762cz (the measured numbers belong in the refusal's facts).

### V13 (gap): PNG decoder refusals are tested weakly
- **Where:** `test/codecs.test.ts:578-586`
- **What is wrong:**
  - The damaged-PngSuite loop accepts any of `not-a-png`, `corrupt`, `truncated` or `unsupported` for each file, though `png-variants.json` states each file's expected code.
  - The feature `unknown-critical-chunk` (`contract.ts:130-131`) is never reached.
  - The promise "data past the frame is refused" (`contract.ts:145`; `src/codecs/png.ts:315`) has no test.
- **Breaks:** 2nzkzj; xh1y8s (each declared code is a promise the contract makes).

### V14 (gap): `pagePixels` promises an upright page but hands on a rotated page's JPEG unturned
- **Where:** `src/pixels/page.ts:450-459` and `:225`
- **What is wrong:** on a page with `/Rotate` 90 and no asked turn, the publisher's JPEG is passed through with `upright: false`. The item's doc comment promises the image "turned upright by the page's `/Rotate` and the asked turn" without qualification. Only `ImagePixels.upright` and `PageOptions.decodeDct` hint otherwise.
- **Evidence:** `test/pixels.test.ts:76` asserts this behaviour ("upright only on an unturned page").
- **Breaks:** xh1y8s (the doc comment carries the promise in full); vv4y3c (a page not upright is turned before it is read). Either the contract says that a rotated pass-through comes back unturned, or a rotated page is always decoded.

### V15 (standard): `picturePixels` throws for a bad `maxEdge`
- **Where:** `src/pixels/picture.ts:287`
- **What is wrong:** `throw new TypeError(...)` for a non-integer or non-positive `maxEdge`. The contract's opening line (`contract.ts:5`) says "every refusal is a returned code, never a throw", and `PixelsCode` has no code for it.
- **Breaks:** 19f91f. Either the throw is documented as a caller defect, or it is answered as a code.

### V16 (standard): fixtures and tests carry the old codes
- **Where:** `test/fixtures/cover/cases.json` and `strip-cases.json` (`"UNSUPPORTED_JPEG_PROCESS"` and others), and `png-variants.json` (`"NOT_A_PNG"`, `"CORRUPT"`, `"UNSUPPORTED"`). They are translated by `codeOf` (`test/cover-support.ts:29-30`) and by `test/codecs.test.ts:25`, whose comments say "The old codes the fixtures name" and "An old code as this package's".
- **Breaks:** 253mer and pz5jfw (old vocabulary and process brought across). The fixtures should carry this package's codes.
