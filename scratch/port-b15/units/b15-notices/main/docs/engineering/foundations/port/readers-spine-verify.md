# `found/formats`: blind verification of the document readers' spine

22 December 2026. Verifies `origin/main..HEAD` (`6b696a5`) on `claude/readers-spine` against the canon entries the package implements and cites, the four standards groups (`8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`), `contract.ts`, the contracts of `found/formats-container`, `found/passages` and `found/runtime-limits`, and the task. Old code read: `bio-plane/src/formats.mjs`, `docx.mjs`.

The package's tests were not run. Probes: `p1.ts`, `p2.ts`, `p3.ts` in the session scratchpad (`readers-spine/`), run with plain Node from the package.

Sound: pieces together equal the whole read, whatever the budget; the scanner and detection are linear on 16 Mi of hostile markup (none over 0.9 s); every citation's title matches the canon; no old ids, TODOs, SQL, module state, clock or randomness; no lost promises.

## Findings

### V1 (defect)
- Where: `packages/found/formats/src/office/links.ts:22-59`
- What: Embedded files are answered `undetermined / embedded-unreadable` when the source did not give its bytes. Every other office helper (`scanSidePart`, `readRelationships`, `readProperties`, `activeParts`) refuses with `source-unreadable`. A passing failure is thus recorded as a final statement about the file, on a structure that reads as whole.
- Evidence: Probe: a source whose `read` throws; `embeddedLinks` gives `[{partition:'undetermined',why:'embedded-unreadable'}]`. `embeddedLinks` has no refusal in its return type. No test covers it.
- Breaks: contract `DocumentCode` `source-unreadable` ("the one refusal that may pass on a later try"); ksyp4z.

### V2 (defect)
- Where: `packages/found/formats/src/office/parts.ts:128-129 (and :157, units.ts:297-300)`
- What: A part over a container limit (ratio, member size, declared total) is refused as `part-unreadable` with detail `over-limit`: the limit's key, figure and the size are dropped. For a main part the document's refusal then names no limit. The `over-limit` branches of `scanSidePart` and `unreadOf` are never reached from `scanPart` by this path. `partBytes` in `src/package.ts` maps the same answer correctly.
- Evidence: Probe: a member declaring 5 MiB from a few bytes; `scanPart` gives `{code:'part-unreadable',detail:'over-limit'}`, no key or figure.
- Breaks: contract header ("named in the refusal with its figure") and `OverLimit`; rvqh7x (a file over a protective limit is stated with its figure); 63h1kb.

### V3 (defect)
- Where: `packages/found/formats/src/office/active.ts:42-61`
- What: Parts that can act are found by member name and folder only. A VBA project, control or embedded object under any other name, which a program opens through its relationship or content type, is not listed, so the active list is empty for a file that carries macros. Folder names are also matched by case, though OPC part names are not. `src/workbook.ts:176-222` does look by relationship and content type.
- Evidence: Probe: `word/evil.bin` related as `.../2006/relationships/vbaProject`, `word/stuff/o.bin` as `oleObject`, `word/ctl/x.xml` as `control`; `activeParts` gives `active: []`, with nothing `unread`.
- Breaks: contract `Macros` ("found by its name, its content type, the relationship that names it or its root element") and `ActivePart`; pkj8qz; qxcxec (macros' presence is stated).

### V4 (defect)
- Where: `packages/found/formats/src/units.ts:88-99 (called from :117)`
- What: `textRuns` is quadratic on white space. `leadBefore` walks back over all the white space before each seam, with no floor (the 256-character floor is taken only after that walk). One element of white space with one visible character, well within `limit.office.decoded_chars` (64 Mi), holds the Worker for tens of seconds, and nothing yields inside it.
- Evidence: Probe, `"a"` then n spaces: 8 Mi 0.7 s, 16 Mi 3.7 s, 32 Mi 14.8 s (a 32 Mi word: 0.1 s). Such a part deflates to a few tens of KB.
- Breaks: the task's rule that hostile input is bounded everywhere; contract header ("bytes are untrusted, and every size and count read from them is bounded").

### V5 (defect)
- Where: `packages/found/formats/src/units.ts:180-193 with :154-171`
- What: Two units can share a place. `runPlace` appends ` run N` to a part's element without asking `PartPlaces`, and the package's own fixed spelling for deleted text by its paragraph's run is the same string (`¶3 run 2`, CLAUDE.md Notes).
- Evidence: Probe: a text box `¶3` of 180,000 characters gives `¶3 run 1`, `¶3 run 2`; a tracked deletion placed `¶3 run 2` in the same part gives `¶3 run 2`.
- Breaks: contract `Unit` ("No two units share a place"); t4242x; vf3zdg.

### V6 (defect)
- Where: `packages/found/formats/src/detect.ts:111-142, :200-202`
- What: An HTML or XML root is looked for only when the whole 64 KiB head passes as text, so one NUL, or a legacy encoding outside those decoded, leaves a page that opens with `<!DOCTYPE html>` undetermined even when it is declared `text/html`. The leading bytes and the declared type agree and neither is believed. The old code asked the root alone (`formats.mjs` `startsAsHtml`). It also makes `encoding-unsupported` unreachable for pages in Shift_JIS and the like: they are never opened as `html`.
- Evidence: Probe: `<!DOCTYPE html>...` with one NUL, declared `text/html`: `format-undetermined / no-evidence`. The same for a page with `<meta charset="shift_jis">` and Shift_JIS lead bytes, and for `<?xml version="1.0"?><a>\0</a>`. `openDocument(bytes,'html')` accepts the same bytes.
- Breaks: 4paph4; hwqetm; contract `detectFormat` and `DocumentCode` `encoding-unsupported`; xjdx5a.

### V7 (defect)
- Where: `packages/found/formats/src/windows.ts:15-27`
- What: `encodingOf` judges the first window as it stands, though a window of a longer file may end inside a character. (a) A valid UTF-8 file whose only character outside ASCII in the first window is cut at its end is read whole as windows-1252. (b) Otherwise a cut character is counted in `replaced`, so a clean file is stated to have a replaced character. The same bytes given whole answer differently. `detect.ts` `textOf` allows for the cut; this does not, and its comment does not warn the readers.
- Evidence: Probe, first 1 MiB window of a UTF-8 file: `a`x(1 MiB-1) + `é...` gives `windows-1252`, whole gives `utf-8`; with ten earlier `é`, `utf-8` with `replaced: 1`, whole gives 0.
- Breaks: qna2sa (valid UTF-8 is read as UTF-8); contract `TextEncodingRead`.

### V8 (defect)
- Where: `packages/found/formats/src/office/properties.ts:37`
- What: Core properties are looked for at `docProps/core.xml` alone, and any other place is answered `properties: null` with nothing unread, that is, the file states none. The part is named by the package's core-properties relationship, and .NET's packaging library writes it as `package/services/metadata/core-properties/<id>.psmdcp`. The spine already reads that relationship.
- Evidence: Probe: a package whose root relationship names such a part; `readProperties` gives `{properties:null, unread:null}`. At the least it must be `properties-unread`; the reading by another name may need `parseCoreProperties`, which `found/formats-container` exports.
- Breaks: k0f1cb; 8ghvb1; contract `DocumentProperties` ("null where it states none") and `UnreadCode` `properties-unread`.

### V9 (defect)
- Where: `packages/found/formats/src/source.ts:67-72, :83`
- What: A container given by ranges is read whole, up to its 100 MB limit in one request, whenever it is ZIP64, which any writer may make of a file of any size (an impossible directory is refused at detection, before this). A Worker has 128 MB. The file's bytes are then dropped after only the directory is used. The port report states this and proposes `readContainerFrom`; until then the promise is broken.
- Evidence: Probe: a valid 5,000,606-byte ZIP64 DOCX; `openDocument` asks `[0, 5000606]` in one read. Related: with a sentinel in the `entries on this disk` field alone, the range read answers `zip64-record-invalid` and the whole read opens the file, since only the total, size and offset are tested at :83.
- Breaks: contract `openDocument` ("a container by its directory and the members a piece needs"); pwc60v; hwqetm. Change for `found/formats-container`: export the range reading.

### V10 (defect)
- Where: `packages/found/formats/src/office/links.ts:13-17`
- What: A scheme written with a tab, line break or leading control character is not seen, so `javascript:` in that form is put among addresses to resolve. URL parsing removes those characters, so every browser reads them as the scheme. A Windows share (`\\server\share`) is likewise deferred.
- Evidence: Probe: `java\nscript:alert(1)`, `java\tscript:alert(1)`, `\u0001javascript:alert(1)` and `\\srv\share\x` all give `deferred`.
- Breaks: contract `DocumentLink` (`refused` an address that is not carried); 2c79mb; kgrsqt.

### V11 (defect)
- Where: `packages/found/formats/src/open.ts:102-110`
- What: An office opening of bytes that are another known format answers `format-differs` with `not-a-zip`, though the head says what they are; the text path does say it (`readHead`). An encrypted DOCX (a compound file) is told only `not-a-zip`. `test/open.test.ts` fixes the lesser answer for `xlsx`.
- Evidence: Probe: `%PDF-1.4` opened as `docx` gives `not-a-zip`; opened as `html` gives `pdf`. A compound file opened as `docx` gives `not-a-zip`, as `delimited` `legacy-office`.
- Breaks: contract `DocumentCode` `format-differs` ("`detail` is what they are, or why that cannot be told").

### V12 (defect)
- Where: `packages/found/formats/src/office/scan.ts:31-37, :154-157`
- What: Numeric references. (a) One of more than ten decimal or eight hexadecimal digits with leading zeros names a valid character in XML; it is called no character, and the whole part is refused `part-malformed`. (b) A reference of 32 characters or more is not carried across a piece's edge, so whether a part is refused depends on where its pieces end.
- Evidence: Probe: `&#00000000065;` sets `badReference`. `&#x` + 60 zeros + `zz;` sets it when whole and not in pieces of 45.
- Breaks: XML 1.0 (4.1); the scanner's own promise, "in pieces that end anywhere"; contract `PartCode` `part-malformed`.

### V13 (defect)
- Where: `packages/found/formats/src/office/parts.ts:112, :135; src/windows.ts:70-71`
- What: A U+FFFD the file itself spells is counted as a character replaced in decoding, so a part or text that was read exactly is stated as partly decoded. `src/package.ts` `partText` already tells the two apart.
- Evidence: Probe: a UTF-8 `word/document.xml` holding `a U+FFFD b` gives `part-partly-decoded, count 1`; `decodeWindow` of the same gives `replaced: 1`.
- Breaks: contract `UnreadCode` `part-partly-decoded` and `TextEncodingRead.replaced`; qna2sa.

### V14 (defect)
- Where: `packages/found/formats/src/office/scan.ts:250-257`
- What: `oneBranch` takes the first branch even when it is empty, so a file whose `mc:Choice` holds nothing loses its fallback's text, with nothing stated.
- Evidence: Probe: `<mc:Choice Requires='x'/><mc:Fallback><t>old</t></mc:Fallback>` gives no text.
- Breaks: x48v7a; contract `openDocument` ("one branch is read") with `Unread` ("never left out silently"). Low likelihood.

### V15 (gap)
- Where: `packages/found/formats/src/units.ts:205-228`
- What: A run of a long element that shows nothing is dropped, so the runs neither join to the element's text nor count from zero without a gap. Not stated. The contract asks both that runs join and that each unit show something; one must yield, and the contract should say which.
- Evidence: Probe: `a`, 300,000 spaces, `b`: units of runs 0 and 2, 168,930 of 300,002 characters.
- Breaks: contract `Unit` ("joined, their texts are the element's", `run` counting from zero).

### V16 (gap)
- Where: `packages/found/formats/src/open.ts:172-194, :79-87, :120-127, :161-168`
- What: The opened document itself is untested, because every reader is a stub: cursors written and refused against a file's real mark (`cursor-differs` for another file or charset, through `units`), `source-unreadable` when the mark's tail cannot be read, the head's assembly, a `yieldNow` that throws, and a container's `over-limit` through `openDocument`. The spine tests use `pagerOf` with a made-up mark, so a fault in `markOf` or `document()` would pass.
- Evidence: `grep yieldNow test/` finds nothing; `openDocument` is never tested past `reader-absent`. `document()` needs only a test reader, or the first unit to land must bring these cases.
- Breaks: contract `OpenedDocument`, `DocumentOptions`, `UnitsCursor`; gjgwft; 2nzkzj.

### V17 (gap)
- Where: `packages/found/formats/src/registry.ts:285-346; contract.ts `UnreadFormat``
- What: Types with plain signatures that the canon says are held and named, or are to be read, are answered `no-evidence`: TAR, BZ2, XZ, ZST, SQLite; an `.xlsb` is `opc-main-part-unrecognized`; an empty ZIP is `no-evidence`. The record cannot name their type to a member.
- Evidence: Probe: TAR, BZ2, XZ, ZST, SQLite and the empty ZIP each give `{code:'format-undetermined',detail:'no-evidence'}`; the `.xlsb` answer is read from the registry's rows, not probed. `UnreadFormat` has no word for them: a contract addition.
- Breaks: xjdx5a (names its type); qxcxec (rarer types held whole and named; .bz2, .xz, .zst read); w55c14.

### V18 (gap)
- Where: `packages/found/formats/src/detect.ts:138`
- What: A plain text that mentions `%PDF-` in its first 1,024 bytes is called a PDF by signature whatever is declared, so its text is never read. An HTML mention is guarded against, a PDF one is not. The rule is the old code's and fixed by a test; at least a header inside a line of readable text, declared as text, could be told apart.
- Evidence: Probe: `Notes on files: every PDF begins with %PDF- and a version.` declared `text/plain` gives `pdf, signature`.
- Breaks: 4paph4 (leading bytes); x48v7a.

### V19 (gap)
- Where: `docs/engineering/foundations/port/readers-spine-port.md ("Notices taken"); packages/found/formats/src/detect.ts:195-205`
- What: The report says no notice is open on `found/formats`. Three are: `bqenb8`, `2nan1z`, `xycnc7`. `2nan1z` touches this change: a CSV is read by the CSV reader's own decode however it was declared, while one declared `text/plain` is claimed as `text`. The coordinator accepted text for a CSV with no declared type or declared as Excel, not for this case.
- Evidence: `canon notices 6w1c8a` lists `nydctk4qt`, `n7p3d0qab`, `nyyfqfv9s`, each "cited at: (nowhere in this package)".
- Breaks: rgtx4a (change arrives as notices); 2nan1z.

### V20 (standard)
- Where: `packages/found/formats/src/detect.ts:27-66, :72-103, :134-141, :200-204; src/registry.ts:60-72`
- What: The one place a format is known is split. The signatures of PDF, RTF, WEBP, BMP, ICO, HTML, XML and mail are written in `detect.ts`, which names formats by literal (`"delimited"`, `"email"`), while CLAUDE.md says the registry holds every signature. Within the registry, `BINARY_SIGNATURES` repeats and differs from `SIGNATURES` (PNG by 4 bytes against 8, GZIP by 2 against 3).
- Evidence: Read of both files.
- Breaks: y8r3mz ("No other code names a format").

### V21 (standard)
- Where: `packages/found/formats/src/{docx,html,odp,odt,pptx,rows,text}/index.ts:1; test/open.test.ts:103-104`
- What: Comments carry process and owed work: "not read yet" in each stub, and "The unit that fills one takes its formats from this list, and the last removes the test with the code."
- Evidence: Read.
- Breaks: 253mer (never process or open work).

### V22 (standard)
- Where: `packages/found/formats/test/spine.test.ts:1-22`
- What: Twenty tests prove `src/` functions directly (`Scanner`, `Gathered`, `PartPlaces`, `pagerOf`, `windows`), not the contract. Defensible while no reader answers, as the report says, but those a reader's contract tests come to prove must go when it lands; nothing owes that.
- Evidence: Read; the file's own head says it.
- Breaks: 2nzkzj (not a package's private workings).

### V23 (standard)
- Where: `packages/found/formats/src/office/parts.ts:125-127`
- What: A defect in a reader (an exception thrown in its handler) is answered as `part-malformed`, so a program error is recorded as damage in a public body's file, with no trace. An `over-limit` stop is already told apart by `gathered.refusal`, so `reader-failed` here is only ever a defect.
- Evidence: Probe: a handler that throws a TypeError on a sound part gives `{code:'part-malformed'}`.
- Breaks: 19f91f (an exception means a defect). It pulls against the contract's "no method throws or rejects": for the coordinator to settle, perhaps by a code of its own.
