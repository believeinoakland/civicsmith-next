# `found/formats-pdf`: blind verification

This review is of branch `claude/found-formats-pdf` (commit 47c5082). It covers `contract.ts`, `src/` and `test/`, judged against:

- the package's keys, mhmxys and c25vbg;
- the entries cited in the contract and the code: rvqh7x, 63h1kb, s3h044, 2c79mb, kgrsqt, pkj8qz, 8ghvb1, jnzxdh, 0pfc1w, vf3zdg, vv43kp, ggtd9f and 1qw1cd;
- the contract of `found/runtime-limits`;
- the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

## Checks

- `pnpm turbo run typecheck test --filter=...@civicsmith/found-formats-pdf`: 3 of 3 tasks pass, and all 172 tests pass.
- `pnpm exec biome check packages/found/formats-pdf`: clean.
- `canon stale packages/found/formats-pdf`: no stale citations. `canon notices`: none open.
- No `TODO`, `FIXME` or SQL was found. One old id appears in a test (V26).

The probe scripts are `/tmp/claude-0/s/637556212764/scratchpad/formats-pdf/p0.mjs` through `p18.mjs`. Each imports `contract.ts`. `p8` also imports `src/xref.ts` to measure what is held, and `p12` uses `test/support/pdf.ts`. The timings were taken in plain Node 22 on this machine.

## Findings

### V1 (defect): opening a file costs quadratic time in its count of unclosed object headers
- **Where:** `src/document.ts:136-181` (`scanSteps` calls `parseWindow` at every `N G obj`); `src/values.ts:304-318`; also `src/document.ts:714-719` (`trailers()` parses every `trailer`).
- **What is wrong:** each header's parse runs, through the growing window, to the end of the file whenever its dictionary does not close. After a dictionary that is not a stream, the scan does not skip past it, so every later header is parsed again. The only limit is the 2,000,000-object ceiling, and repeats of one number do not count against it.
- **Evidence:** `p1b.mjs` uses `"1 0 obj <<\n"` repeated:

  | Headers | File size | `openPdf` time |
  |---|---|---|
  | 1,000 | 11 KB | 0.4 s |
  | 2,000 | 22 KB | 1.3 s |
  | 3,000 | 33 KB | 3.0 s |
  | 4,000 | 44 KB | 6.1 s |

  At 5,000 headers and more, the run did not finish in several minutes. A 1 MB file extrapolates to about an hour.
- **Breaks:** the contract's header ("Every input is untrusted bytes held to a `found/runtime-limits` row") and bounded work. On Workers, z6j3h0 means the invocation is killed.

### V2 (defect): an object stream's declared `/N` drives an unbounded loop
- **Where:** `src/document.ts:533-573` (loops `for (i < n)` at 538 and 556).
- **What is wrong:** `/N` is read from the file and looped over without a bound, and without checking it against the header actually present. `xref.ts:406` and `page-source.ts:281` cap it at `1e6`, but the open does not.
- **Evidence:** `p2b.mjs` builds a 417-byte file:

  | `/N` | `openPdf` time |
  |---|---|
  | 10,000,000 | 0.11 s |
  | 100,000,000 | 1.0 s |
  | 1,000,000,000 | 8.3 s |

  The time grows linearly with any figure.
- **Breaks:** the contract header, and bounded work (`pdf.objects`, `pdf.object_stream`).

### V3 (defect): Form XObjects painted many times grow without bound
- **Where:**
  - `src/text.ts:554-614` (`paintForm`);
  - `src/pages.ts:336-356` (`showsText`);
  - `src/images.ts:147-156` (`placementsOf`).
- **What is wrong:** the walks stop a cycle (`chain.includes`) and depth 8, but not fan-out. A form that paints the next form K times is decoded and run K^depth times, and its text is multiplied the same way.
- **Evidence:** `p3.mjs`, with K=10:
  - depth 6: a 2.2 KB file gives 100,000 characters of text, read in 0.7 s;
  - depth 7: a 2.5 KB file gives 1,000,000 characters, read in 7.5 s, and `pageImages` takes 3.3 s.

  Depth 8 is allowed. K=100 would mean 10^14 runs.
- **Breaks:** the contract header (bounded work); the 64 MiB `pdf.page_content` ceiling, which bounds the page's stream but not what it expands to; pwc60v and z6j3h0.

### V4 (defect): the code-map and width tables expand without a total bound
- **Where:** `src/fonts.ts:136-141` (bfrange), `src/fonts.ts:273-276` (`/W`).
- **What is wrong:** `bfrange_codes` bounds each range, not the map. Every line just under 65,536 codes is expanded in full, and a `/W` triple of `c 65535 w` is expanded 65,536 times per triple.
- **Evidence:** `p4.mjs`:
  - an 8.5 KB CMap of 400 lines `<0000> <FFFE> <0041>` takes 6.2 s to read. The 1 MiB `cmap` ceiling allows about 49,000 such lines, about 12 minutes per font.
  - 400 `/W` triples take 1.0 s. A 4 MiB direct object holds about 350,000 of them.
- **Breaks:** the contract header; `pdf.bfrange_codes` and `pdf.cmap` as bounds on work.

### V5 (defect): name trees have no visited set, so a repeated kid takes exponential time
- **Where:** `src/links.ts:163-182` (`nameTreePairs`), `src/links.ts:88-107` (`searchNameTree`).
- **What is wrong:** the only guard is a depth of 64. `/Kids [10 0 R 10 0 R]` on node 10 is walked 2^64 times.
- **Evidence:** `p6.mjs`: with `/Kids [10 0 R]`, `readPdf` takes 9 ms. With `/Kids [10 0 R 10 0 R]`, it had not answered after 30 s (timeout, exit 124). The file is about 400 bytes.
- **Breaks:** the contract header; `readPdf` "Never rejects" in practice becomes never answers.

### V6 (defect): a `javascript:` address hidden by white space or control characters is classed `deferred`
- **Where:** `src/links.ts:19-25` (`classifyUri`).
- **What is wrong:** the scheme regex runs on the raw string. The URL standard strips leading C0 controls and spaces, and removes tab and newline anywhere, before it reads the scheme. Here these addresses read as having no scheme, so they are classed as web addresses:
  - `" javascript:…"`
  - `"java\tscript:…"`
  - `"\x01javascript:…"`
  - `"java\nscript:…"`
- **Evidence:** `p7.mjs` prints `deferred` for all four, and `refused` only for the bare `javascript:alert(1)`.
- **Breaks:** 2c79mb, kgrsqt, and the contract's `RefusedLink` ("An address of any other scheme, which is not carried"). A deferred link is resolved when read, so this one would be carried.

### V7 (defect): every cross-reference stream on the chain stays held at once
- **Where:** `src/xref.ts:146-168` and `296-331` (each section's closure keeps `data`); `src/page-source.ts:104-128` and `210`.
- **What is wrong:** each section's stream may decode to 32 MiB (`object_stream`), and up to 64 sections are followed. All of them are kept for the life of the reader, during the open and during `pdfTitle`.
- **Evidence:** `p8.mjs`: a 262 KB file of 8 chained sections holds 287 MiB of buffers after `sections()`. 64 sections would hold about 2.2 GiB. `pdfTitle` takes 1.4 s on the same file.
- **Breaks:** pwc60v (128 MB) and the contract header. The protective rows bound each stream, but nothing bounds their sum.

### V8 (defect): a PNG predictor allocates its row from `/Columns` before checking the data
- **Where:** `src/filters.ts:141-146` (`new Uint8Array(rowLen)`); reached from `document.ts:442`, `xref.ts:117` and `page-source.ts:368`.
- **What is wrong:** the row size comes from `/Columns × /Colors` and is never checked against the data length or any ceiling.
- **Evidence:** `p9.mjs`:
  - a 503-byte file with `/Columns 100000000 /Colors 4` grows `arrayBuffers` by 381 MiB when one 5-byte stream is decoded;
  - with `1000000000`, it grows them by 3,815 MiB.
- **Breaks:** pwc60v, the contract header and `image.row_stride`, which is applied to images only.

### V9 (defect): `readPdf`, ranges and `pageImages` reject, and `pageFacts` answers null for a real page
- **Where:**
  - `src/reading.ts:144-212`, `352-370` (no guard around the work);
  - `src/images.ts:77` (`decodeContentStreams` runs before the `try` at 184);
  - `src/pages.ts:248-310` (calls `doc.decode` directly);
  - `src/facts.ts:154`.
- **What is wrong:** any exception inside decoding escapes, such as the `RangeError` from V8. `openPdf` guards its call to `loadPdf`; `readPdf`, `readPdfRange` and `openPdfRange` do not.
- **Evidence:** `p14.mjs` (`/Columns 100000000000`):
  - `readPdf`: `REJECTED: RangeError Array buffer allocation failed`;
  - `pageImages`: rejected;
  - `range({})`: rejected;
  - `pageFacts(doc, 0)`: `null`, although page 0 is the document's.
- **Breaks:** the contract's "Never rejects" (`readPdf`, `readPdfRange`). Its `pageFacts` promise is "null for a page that is not the document's". 19f91f says a refusal is a code, never an exception.

### V10 (defect): active content the scan skipped is not stated, and a failure answers a clean list
- **Where:** `src/active.ts:149-172` and `175-183`; `src/document.ts:157-165`.
- **What is wrong:** three things leave an unexamined part looking clean.
  - An object over `direct_object`, or past the `objects` ceiling, is never placed, so `activeOf` never examines it, and no `unread` item says so.
  - `readActive` catches any throw and answers `[]`.
  - The contract's `unread` detail allows only `objstm-undecodable` or `encrypted`, so it cannot state either of the first two cases.
- **Evidence:** `p10.mjs`: a page's Link annotation's `/A 7 0 R` names a JavaScript action padded past 4 MiB. Both `readActive` and `readPdf.active` answer `[]`. Only the reading's notes carry `over-bound limit.pdf.direct_object`.
- **Breaks:**
  - the contract's "`[]` only when nothing was found and nothing went unread";
  - 1qw1cd ("A limit a scan reaches is named, never silent"; "unscannable … never read as clean");
  - ggtd9f.

  The contract's `unread` detail needs a code for a part over a ceiling.

### V11 (defect): an unfiltered stream bypasses its kind's ceiling
- **Where:**
  - `src/document.ts:362` (`if (names.length === 0) return { data: raw }`);
  - `src/document.ts:451` (`decodedSync` for object streams);
  - `src/xref.ts:106-109` (truncates silently).
- **What is wrong:** with no `/Filter`, the bytes are returned whole whatever the kind (`cmap`, `object_stream`), with no note. Only page content is re-checked by its total.
- **Evidence:** `p16.mjs`: an unfiltered `/ToUnicode` of 2,560,085 bytes, past the 1 MiB `cmap` ceiling, is parsed and used (the text reads "X"), with notes `[]`. `streamDecoded` answers all 2,560,085 bytes. This amplifies V4: a CMap can be as large as the file.
- **Breaks:** the contract's `streamDecoded` ("held to its kind's ceiling … null for … a stream over its ceiling"); the `pdf.cmap` and `pdf.object_stream` rows.

### V12 (defect): objects inside object streams are not held to `pdf.objects`
- **Where:** `src/document.ts:556-572` (`objs.put` with no ceiling check; the scan checks at 157).
- **Evidence:** `p17.mjs`: two object streams of 1,100,000 objects each. Object 2,200,099 resolves (to `0`), so 2,200,100 objects are placed against a ceiling of 2,000,000. The reading's notes are `[]`. The open takes 8.7 s.
- **Breaks:** the `pdf.objects` row; the `over-bound` note's promise ("A structure passed a protective ceiling and was read no further").

### V13 (defect): a refused reading's need is rounded down to the limit
- **Where:** `src/reading.ts:169` (`needMb: Math.round(need)`).
- **Evidence:** `p12.mjs`: an exact need of 100.451 MB gives `too-large-to-read` with `needMb 100` and `limitMb 100`. The refusal states a figure that reads as within its limit.
- **Breaks:** s3h044 ("rounded so that a file over the limit never reads as within it") and rvqh7x ("with its size and the limit"). It should be `Math.ceil`, or one decimal rounded up.

### V14 (defect): a `Td` with a vertical part breaks the line even when the baseline does not move
- **Where:** `src/text.ts:513-520` (`if (ty !== 0) breakLine()`).
- **What is wrong:** after `BT` resets the matrices, `72 700 Td` and a later `300 700 Td` lie on one baseline, yet the second breaks the line. Producers that write one `BT … ET` per run therefore split a line into one line per run. `Tm` (533) compares the baseline instead, and does it correctly.
- **Evidence:** `p13.mjs`: `BT … 72 700 Td (Hello) Tj ET BT … 300 700 Td (World) Tj ET` reads as `"Hello\nWorld"`.
- **Breaks:** the module's stated rule (`text.ts:3-5`: "A line breaks when the text line's baseline moves in device space, never on every positioning operator") and the reading order of the tier-1 text (jnzxdh).

### V15 (gap): words placed apart in a font with no `/Widths` are merged with no marker
- **Where:** `src/text.ts:293-298` and `311-316`.
- **What is wrong:** without widths the pen is unknown, so no gap is judged and no separator is inserted. This happens with standard-14 fonts, which are commonly written without `/Widths`. The run is decoded, so nothing marks the join as undetermined.
- **Evidence:** `p13.mjs`: `72 700 Td (Hello) Tj 200 0 Td (World) Tj` reads as `"HelloWorld"`, and so does the `Tm` form.
- **Breaks:** 8ghvb1. The merged word claims a reading the reader did not make. It should be stated (a marker) or separated.

### V16 (defect): painted-image placements have no ceiling
- **Where:** `src/images.ts:85-190`; `src/reading.ts:189`; `markImages` at `images.ts:274,302` (O(pages × images)).
- **Evidence:** `p15.mjs`: a 9.4 KB file whose compressed content paints one 1×1 image 1,000,000 times. `readPdf` returns 1,000,000 `PdfImage`, and the heap grows by 349 MiB in 2.0 s.
- **Breaks:** pwc60v and the contract header. The image list has no `runtime-limits` row.

### V17 (gap): `TooLargeToRead` refuses a file within its published limit, and cites rvqh7x for it
- **Where:** `contract.ts:136-151`; `src/reading.ts:143-173`; `test/refusal.test.ts:11`.
- **What is wrong:** a 2,450-page text document of about 1 MB is refused with `final: true`. That is under the document limit of 100 MB or 5,000 pages (63h1kb: "A file within its kind's limit is never refused for its size").
  - The cited rvqh7x governs "a document over its kind's published limit". `need_mb` is a memory figure, not that limit.
  - The contract routes such a file to range reading, so the behaviour may be intended.
  - The citation and the word "refused" contradict 63h1kb.

  This needs a question to architecture: is this a refusal, or a routing code?
- **Breaks:** 63h1kb; the precision of the rvqh7x citation.

### V18 (gap): `pdfTitle` reads a title from a cut XMP packet
- **Where:** `src/metadata.ts:372-373` (`got.full` is ignored); `src/xref.ts:106-109`.
- **What is wrong:** a packet past the 2 MiB `pdf.xmp` ceiling is truncated, not refused, and a title in its first 2 MiB is answered. No test covers the `xmp` ceiling.
- **Breaks:** rvqh7x ("never silently truncated"); the contract's `pdfTitle` ("XMP is held to its ceiling").

### V19 (gap): an inline image's declared size and filters are dropped, and an unknown width reads as 0
- **Where:** `src/images.ts:159-177` (inline: `width`/`height` null, `filters` `[]`); `src/facts.ts:99-100` (`width ?? 0`).
- **What is wrong:**
  - The `BI` dictionary states `/W`, `/H` and `/F`, but they are not read. The contract promises "its declared size, its filters".
  - `PaintedImage.width`/`height` is 0 when nothing is declared, which `found/images` cannot tell from a declared 0.
- **Breaks:** the contract's `PdfImage` and `PaintedImage` promises.

### V20 (defect): `no-text-layer` is given for an image that is declared but not painted
- **Where:** `src/text.ts:625-632` (`declaresImage`).
- **Evidence:** `p18.mjs` (a): a page whose resources declare an image and whose content paints only a path has 0 images, yet carries the marker `no-text-layer`.
- **Breaks:** the contract's `MarkerReason` "no-text-layer" ("The page shows no text and paints an image").

### V21 (gap): contract items and refusal codes untested or tested weakly
- **Where:** `test/`.
- **What is missing:**
  - `text-extraction-error`, both the marker and the note, has no test.
  - Most `PageSourceWhy` codes are asserted only as "a non-empty string" (`test/pagesource.test.ts:212-334`). No test pins `object-not-at-offset`, `stream-length`, `page-tree-count`, `page-tree-damaged`, `no-media-box`, `xref-chain`, `xref-table`, `xref-trailer`, `objects-over-bound`, `stream-over-bound`, `tree-depth-over-bound`, `page-without-content` or `page-over-bound`.
  - The `xmp` ceiling has no test (see V18).
  - The `cmap` and `object_stream` ceilings are tested only through filtered streams (`bounds.test.ts:66`), which hid V11.
  - The `objects` ceiling is tested only through top-level objects (V12).
  - There is no test of a hostile structure of the shapes V1 to V8, V16 and V5. The contract's bounded-work promise is therefore unproved.
  - There is no test of `OpenedPdf.range` called concurrently (V27).
- **Breaks:** 2nzkzj, gjgwft and xh1y8s (every code is a promise).

### V22 (standard): tests carry almost no citations
- **Where:** `test/*.ts`: 3 of 172 tests carry a citation (`contract.test.ts:28,115,155`).
- **What is wrong:** many tests prove canon entries without citing them:
  - `refusal.test.ts` proves rvqh7x and 63h1kb;
  - `anchors.test.ts` and `pdfdoc.test.ts` prove the link partitions (2c79mb, kgrsqt);
  - `embedded.test.ts` proves pkj8qz;
  - `active.test.ts` proves ggtd9f and 1qw1cd;
  - `text.test.ts` and `images.test.ts` prove vv43kp and jnzxdh.
- **Breaks:** c5whws and jjnbmj ("A test cites the requirement it proves").

### V23 (standard): tests bind the contract as `any`
- **Where:** 19 test files, for example `test/active.test.ts:6` (`const { readPdf }: any = C;`), with 234 uses of `any`.
- **What is wrong:** every contract call in the tests is untyped, so the compiler checks none of them against the contract.
- **Breaks:** z4kz1j and rzqj80 ("no `any` … around a handle").

### V24 (standard): `PageSourceWhy`'s codes have no doc comments
- **Where:** `contract.ts:686-723`.
- **What is wrong:** 37 codes, none with its own doc comment. Every other code union in the contract has them.
- **Breaks:** xh1y8s ("each code's meaning is a doc comment on that code's own declaration").

### V25 (standard): ceilings written as literals, and one ceiling under another kind's row
- **Where:**
  - `src/xref.ts:406` and `src/page-source.ts:281` (`count <= 1e6`);
  - `src/xref.ts:15` (`XREF_CHAIN_MAX = 64`);
  - `src/pages.ts:135` (`FORM_DEPTH_LIMIT = 8`);
  - `src/xref.ts:228` and `src/page-source.ts:151` (100,000 subsections);
  - `src/links.ts:51,91,171`, `src/active.ts:13` and `src/document.ts:264` (8 and 64);
  - `src/fonts.ts:273` (65,535);
  - `src/page-source.ts:326,549` (the `embedded_file` row used for a page's stream and total bytes, stated as `page-over-bound`).
- **What is wrong:** `src/bounds.ts:1` says every ceiling is a `runtime-limits` row and "none is a figure of its own". The task asked for bounds through those rows.
- **Breaks:** the package's own statement. The mis-keyed row would state the wrong key.

### V26 (standard): an old id in a test
- **Where:** `test/active.test.ts:243,262,268` (`__pdfR36Ran`).
- **What is wrong:** "R36" is an id in the old R series.
- **Breaks:** 253mer ("never cites old ids (… R …)") and pz5jfw.

### V27 (gap): concurrent ranges of one opened document mix their notes
- **Where:** `src/reading.ts:240-241` (`doc.notes` reset per range) and `268-273` (the shared `state.peek`).
- **Evidence:** `p18.mjs` (b): read alone, page 1 has notes `[]`. Read concurrently with page 0, page 1 carries page 0's `content-stream-undecodable`.
- **Breaks:** kr2j97 ("no state between requests"), wherever an `OpenedPdf` is shared. The contract does not say that ranges must be read one at a time.

### V28 (gap): the signature check is stricter than the contract says
- **Where:** `src/document.ts:44-48` (`/%PDF-(\d+\.\d+)/`).
- **What is wrong:** `openPdf`, `readPdf` and `NotAPdfCode` say "`%PDF-` in the first 1,024 bytes". A header with `%PDF-` and no `d.d` version is refused as `not-a-pdf`.
- **Breaks:** the contract's wording for `openPdf` and `not-a-pdf`. Either the contract or the code should change.

## Shared types with `found/images`

`found/images` does not exist yet. The types it would read are declared here and are not imported from it: `PageFacts`, `PaintedImage`, `ImageStream`, `ColourSpace`, `DecodeParms`, `Rect`, and `openPdf` as its opener. Whichever package owns them, `found/images` will have to import them from this contract, or they will need a home both can import. The builder's port report should name this. V19 affects what those types carry.
