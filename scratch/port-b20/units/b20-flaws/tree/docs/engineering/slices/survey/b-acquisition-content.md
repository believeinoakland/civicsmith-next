# Slices survey B: acquisition, content, and the PDF, OCR and spreadsheet workers

Written 22 December 2026 to prepare the contracts of `intake/acquisition` (`ptkff5`), `slice/content` (`2kkwjm`) and `fleet/pdf-worker` (`9e647y`), `fleet/ocr-worker` (`946py2`), `fleet/sheet-worker` (`6bcf38`). Read-only; no test was run, in either repository. Sources: the canon by key; `docs/harvest/HARVEST-MAP.md` ("map", with line; §6 items by number); specs 04 and 05; the merged contracts under `packages/`; `docs/engineering/substrate/contracts/FOLLOW-UPS.md`; and the old repository ("old": `bio-plane/src/<module>`; requirements as "ext R19", "rp R3", "con R31", "cal R4", "ocr R6"; rulings as K-numbers in `build/rulings.md`). "(inference)" marks a reading no source states. Old counts are `wc -l`; test counts are lines that open a test.

**The five findings that most shape the contracts**

1. **Four office readers and the web page's text reader are not ported.** `found/formats` reads spreadsheets and delimited files only (`packages/found/formats/CLAUDE.md:22`; `foundations/port/formats-port.md:18` "Dropped: DOCX, PPTX, ODT and ODP"). Nothing in `packages/` turns a Word file, a deck, an OpenDocument text or an HTML page into addressable text. Acquisition cannot meet `x48v7a` until they exist (§3.1, F1-F3).
2. **The one gate on a scan verdict belongs at the read of a capture's bytes.** `intake/capture` should offer the only read of captured bytes for use, answered only after a clear verdict, and fill `substrate/analysis`' `CaptureReader` with it (§4.1).
3. **Several substrate ops awaiting pushes admit a member's session only**, while a long document is read under the scheduler's class (§1.3).
4. **Of the substrate, only `norms` and `analysis` ask `readPassage`.** The other owners check that the document is visible, not that the passage is inside it, so filling `slice/content`'s slot does not by itself make their extents checked (§3.2, K1).
5. **Content rows are team-wide, and the fact that one exists can disclose a hidden project's interest** (`jgrw4q`, `fycvfs`, `2x4bv8`). The contract must decide what is said of who made a row and of why a part was interpreted (§4.2).

## 1. Dependencies

### 1.1 What each package uses, and why

| Package | Same tier | Substrate | Kernel | Foundation, fleet | Evidence |
|---|---|---|---|---|---|
| `intake/acquisition` | `intake/capture` (released bytes; the feed of released captures; the capture's served headers and address) | `entities` (`resolve`), `ties` (`recordFileMemberships`), `time` (`recordDatedFacts`) (§1.3) | grammar, store, ops, record, scheduler, work, instance (profiles) | `text-chain`, `passages`, `formats`, `formats-pdf`, `formats-container`, `images`, `recognisers`, `readers-civic`, `jurisdictions`, `id-spaces`, `runtime-limits`; the PDF and OCR workers' contracts, for types | `3mddxr` only a clear verdict releases to acquisition; `dr9exe` the path; `jnzxdh` the tiers; old `extraction/index.mjs:19-44` |
| `slice/content` | `intake/acquisition` (chain, bounds, units); `intake/capture` (captures at an address; the crop's bytes) | none | grammar, store, ops, record, provenance (`receiptsAt`) | `passages`, `text-chain`, `images` (`cropImage`), `formats-pdf`, `runtime-limits` | `yvq76s`, `0ndpa4`, `rqrw41`; old `content/index.mjs:30-47` |
| `fleet/pdf-worker` | none | none | none | `formats-pdf`, `runtime-limits`, `text-chain` (marker shapes) | pdf-worker "Uses" |
| `fleet/ocr-worker` | none | none | none | `images` (page pixels), `formats-pdf` (`pageFacts`, `pageSource`), `runtime-limits` | ocr R7, R24-R26 |
| `fleet/sheet-worker` | none | none | none | `runtime-limits` | sheet-worker "Uses" |

Acquisition imports the workers' **contract types only**. The composition root passes a port per worker, or `null` when it is absent (`e5y0g4`, `6jpmbz`); this is `SheetEngine`'s pattern (`analysis/contract.ts:158-166`).

**Who depends on these two** (for the coordinator to join; from old importers and method calls, tests excluded):

| Above | Uses of acquisition | Uses of content |
|---|---|---|
| `slice/find` | units matched under sight; the state of each capture; references by text; readings changed (old `retrieval`, `observation-log`) | content by kind, staleness, maker, cap, cited or not (`w5j55g`) |
| `slice/inquiry` (citation, basis versions, earning) | (through content) | resolve a citation, refuse, stand (old `citation`, `leg-earning`, `basis-versions`: `captureFor`, `mint`, `standings`, `citationPlan`), told when stale |
| `slice/understanding` (re-evaluation, contradiction) | units, typed cells | the cross-version answer (`noticeForRow`, `passageAcross`) |
| `slice/assistant` | a document's text a few pages at a time (`g4r999`); fills the transcriber slot; reads proposals | marks a passage citable (`0hxwea`) |
| `slice/operations` | the reading of a followed register or body; profile and digests for change; drift for its re-reading list | nothing (inference) |
| `slice/publication` (case disclosures, carriage) | reading state and origin of text (old `case-disclosures` registered `onReading`; `case-carriage` uses `progressOf`) | passage text, standing, attestations |
| `slice/action` | nothing | passage text, content row |

### 1.2 Cycles the old division would carry, and the cuts

| # | Cycle | Old site | Cut (proposed) |
|---|---|---|---|
| C1 | acquisition ⇄ content: a new reading marks content stale | `content` registers `onReading` and imports `extraction` (con R22; `content/index.mjs:15-20`) | Acquisition declares a slot, `registerReadingListener`, called inside the reading's transaction; content fills it. Both live in the corpus scope, so one commit is lawful (`h9qzv4`, `fxd85v`). |
| C2 | acquisition ⇄ capture | old `capture` queues the read; `extraction` imports `capture.evidenceAbsent` and `acquisition.readRange` | Acquisition depends on capture. Capture offers a feed of released captures and the gated byte read, and never calls up. |
| C3 | acquisition ⇄ `slice/assistant`: the AI reads an unclear page | ext R71-R72: the composition root registers a transcriber | Keep: slot `registerTranscriber`, filled from the assistant's one seam (`7rnmsg`). |
| C4 | acquisition ⇄ time, entities, ties (after-read hooks) | `reading-pipeline/hooks.mjs`: `events` registers `onRead`; `connections` registers `onReading` (`connections/index.mjs:1453`) | Reversed already by item 270's pattern: acquisition calls down (§1.3). The hook registry is dropped. |
| C5 | acquisition ⇄ operations | `calibrationDue`, `onSubjectRegistered` filled by `scheduler` (cal R9, R18) | Acquisition registers its own scheduler consumer (`mx4jbd`). |
| C6 | content ⇄ inquiry: narrowing, legs, staleness | old `inquiry` registers `content.onStale`; `leg-earning` calls `mint` | Inquiry depends on content. Content offers staleness as a feed, since inquiry's rows are in other scopes (`7yx7ha`). |
| C7 | acquisition ⇄ find: the text index | the old index is `extraction`'s, read in `retrieval`'s SQL | Acquisition owns units and index and offers a matching read; find compiles and gathers (§2.1). |

No level edge runs from the substrate upward: the `noSha`, `normAlias` and extent imports the substrate surveys listed are gone (items 270, 271).

**Levels within the tier** (inference): `intake/capture`, then `intake/acquisition`, then `slice/content`, then everything that cites.

### 1.3 Who pushes what a document says down, by dimension

The rule is item 270's: the slice that reads calls down. "Classes" are what the merged code admits.

| Dimension, op | Classes now | Pusher (proposed) | When | What must change |
|---|---|---|---|---|
| entities `resolve` (`contract.ts:369`) | `interface` only (`src/declare.ts:334`) | **acquisition** | A member opens, cites or asks (`ekk9ac`, `9h9mg8`); at most 500 references a call | Admit `scheduler`: a member's request over a long document finishes on the alarm. |
| time `recordDatedFacts` | `interface` only (`src/declare.ts:257`) | **acquisition**, given the citing bundle | Only for a document cited or requested (`f49wsh`); the op needs a bundle with a standing edge to it | The act that cites is inquiry's, so inquiry calls acquisition's `drawDates` after its commit. Admit `scheduler`. |
| time `importSourceRows` | `interface`, `scheduler` | **slice/operations** | For a followed body and period (`cfje48`); its own comment says "the slice that follows a body imports on its own schedule" (`src/declare.ts:341`) | None. Operations reads rows from acquisition's stored reading of the register. |
| organisations `importSourceLines` | `interface`, `scheduler` | **slice/operations**, in the same run | "pushes its rows down on its own run" (`src/declare.ts:374`) | None. |
| ties `recordFileMemberships` | `interface`, `operator` (`src/declare.ts:155,352`) | **acquisition** | After an agenda's links and file positions are read; the rule is old `extraction/filemembership.mjs` (152 lines) and the patterns come from the profiles | Admit `scheduler`. |
| ties `linksTo` edges | (a write through the record) | **intake/capture** | The source's own links, on the document's bundle (`ties/contract.ts:247`) | None; not acquisition's. |
| ties `judgeSharedIdentifier` | `interface`, `operator` | **not pushed**: find or a member's page asks it | On request | It reads only inline files, so it answers `value_not_captured` for every PDF or office file (`ties/src/evidenced.ts:60-79`). Needs a text slot that acquisition fills (§3.2, S1). |
| money | none awaited | **nobody pushes a figure**: a PDF figure is a member's typed transcription (`gf8az9`, item 148); table rows go through `analysis` | A member's act | `factsFromPassage` is read by the document page, not by acquisition. |
| analysis `declareTable`, workbooks | member's act | **nobody pushes** (`sma7zs`); analysis reads the capture itself | A member's act | `CaptureReader` must be the gated read (§4.1). |
| obligations, norms and its layers, judgments, contracts | authored, or a proposal through `kernel/work` | **the assistant's route proposes**; no reader writes | A run a member started | None. A register page is a reading, never stored in judgments (`0tsxa5`): acquisition keeps it. |
| entities, from rosters and directories | as `resolve` | acquisition, by the same `resolve`; `roster-reader`'s tables go to analysis | On request | None. |

A single acquisition module, "deliver", should hold these three pushes. Each is idempotent, keyed by the capture and the reader's version, and is attempted after the reading's commit, since meaning is another scope (`p832q6`). Its position is kept, so a push cut short is retried (`jhfs3f`).

**Names.** Survey A (`a-capture.md`) splits capture and puts the gate in its own package, file-safety, above capture. Where this report says capture offers the gated read, the released feed or `CaptureReader`, A's names are file-safety's `readForUse`, `useChangesAfter` and `captureReader`. Acquisition and content then depend on file-safety as well as capture, and every cut above still holds.

## 2. Per package

### 2.1 `intake/acquisition` `ptkff5` (provisional; waves 3 and M)

**Canon.** Implements `ewcafk` Document profile and extraction (11 groups), `qer7m9` Readings, `pgnakq` The text chain, `ybn987`, `1q6wfe`, `t9nges`, `ex1kd2`, `hptb16`. It should also implement, once written: `cn8n77` The text index and `0r6ytc` Indexed units (the write half), the consumer groups `5mwm51` and `d9hd76` (item 235), and `153d8a` within them. Provisional: `ybn987`, `1q6wfe`, `ex1kd2`, `hptb16`, `2kmeh7`, `0mw9ck`, `322252`, `3j1kf7`, `s4czbj`, `ka4v3v`, `xsda2k`, `a6w5vr`, `pzyr5w`.

Open entries, with this survey's answer:

| Entry | Answer |
|---|---|
| `0qey3p` state while awaiting the verdict | Q3 |
| `trjac3`, `bqenb8`, `ctbwte` (units for workbooks, notes, envelope, web pages) | answered by later rulings, Q4 |
| `02qtem` text stored twice | store once, Q5 |
| `gaz3pf` a page with only a page number over an image | the old code answers it: such a page goes to OCR and keeps its own text (rp R7); fold |
| `r1hpby` later reading of pages OCR did not reach | built since (ext R35, R82, R102); fold |
| `w6j6ej` the PDF worker reports no version | built since (pdf-worker R11); fold, and record the version in the reading |
| `cacyfj` an absent PDF worker | Q6 |
| `cqntre` is a letter computed from its scores | Q7 |
| `2nan1z` CSV bound; CSV declared as text | settled by the published limits (`63h1kb`, item 258) and by reading a CSV only through its entry (rp R2); fold |
| `bd73hs` positional text for tier 1 | built since for links and files (rp R12, ext R52); the general form waits |
| `r41vrc` budgets and datasets have no reader | `found/readers-civic` reads budget documents (item 306); fold |
| `waf0fn`, `pvnzgn`, `nhwzza`, `c4zzbq`, `nj0an9`, `yvnvev`, `mfxznz`, `1engdy` | stay open; none blocks the contract |
| `8arjxb` capability for calibration acts | stays provisionally "contribute" |

**The stated choice (`1q6wfe`).** The contract should say, in one item of its own, what is always done and what is done only when asked:

| Always, once released | Only when a member opens, cites or asks (`ekk9ac`, `2qbz34`; Bob, K4636 and K5445) |
|---|---|
| format; profile and its digests; whole text as addressed units; the index; the chain; per-page provenance; the content type and its reading, with references carried as they appear, unresolved (`jcjkvd`) | a sheet's typed cells; tables and figures as such; resolving references to entities; dated facts; file membership |

An uninterpreted document is an intended state, answered as `not_interpreted`, never as owed or failed. Acquisition keeps, for each interpreted part, who asked, when and why; the "for which investigation" is answered only under §4.2.

**Offers.**
- *Ops* (classes: member = `interface`; +A = also the assistant, for looks):
  - `readingOf`, `unitsOf` (paged), `readingHistory`, `progressOf` (looks, +A). Every read answers completeness from counters alone (rp R48): `whole`, `partial` with what is skipped, owed or failed, `stated` for a refusal, `none`, or `held` (Q3).
  - `readPages` (look, +A): a few pages of extracted text at a time (`g4r999`). The assistant's own limits stay the assistant's.
  - `cellsIn` (look, +A): typed cells of a range, made from the held file (ext R98, at most 20,000 a call).
  - `interpretPart` (authored, member): interpret a named part for an investigation. Opening or citing calls the same act.
  - `readAgain` (authored, member): a re-read to tier 3 with the cost stated, refused by name with no OCR worker (`3j1kf7`, `s4czbj`).
  - `transcribePages` (authored, member): asks the transcriber slot, under the paying account (ext R71).
  - `proposeReading` (nature `propose`, member and assistant) with `acceptReadingProposal` (authored): the kind of work `extract`, the uptake judged by `judgeUptake` (`b386fv`).
  - `recordCalibration`, `recordCalibrationSignal`, `registerCalibrationSubject` (authored), `calibrations`, `calibrationDrift` (looks).
  - `assertReading` (authored): a reading a caller carries in, with the caller's standing (`62xrte`).
- *Typed reads for packages above:* `chainOf`, `documentFacts` (a full `found/passages` `DocumentFacts`), `profileOf`, `textAt(extent)`, `matchUnits` and `stateTally` (for find, under sight), `documentsByReference`, `liveCalibration`, `readingsChangedAfter` (a feed for other scopes).
- *Slots declared:* `registerReadingListener` (C1), `registerTranscriber` (C3).
- *Slots filled:* ties' text slot (S1); the engine identity's `agreement` for analysis' `SheetEngine`, read from `liveCalibration` by the composition root (inference).
- *Scheduler consumers:* `acquisition-reading` (begins and continues readings, OCR pages, requested interpretations, and pushes still owed) and `acquisition-calibration` (lists engines due and runs no probe, `153d8a`, cal R9).
- *Change-feed consumer:* capture's released captures, by position.
- *Feed items:* reading finished or stopped (`gfggbf`); a calibration that turned worse, with its drift (`hpv385`), computed on read.
- *Edge kinds, dimension:* none. A reading is not a dimension.

**Scope and tables.** Corpus (`kgdkx4`). Proposed tables: readings; reading history (append-only); references; reference terms; units; the index; reading state with its cursor; page attempts; interpreted parts; **proposed readings, apart** (`hptb16`, item 196); calibrations, subjects and signals (purge exempt, cal R16); push positions. All but the calibration tables name the document's bundle, so a purge and an expunge reach them. No exposure is asked for: the 13 other modules that read the old `readings` table directly are served by reads (`rr33zf`).

**The text index.** `88715r` requires the index to be written with the text, and sight must be applied inside the matching statement (`SPLIT-DESIGN.md` §4.2, `ckmj2n`). Both can only be done by the owner of the units. So acquisition owns the index and offers `matchUnits`; find compiles the query, asks each scope and merges. `kernel/store` accepts a virtual table's shadow tables in a migration (`kernel/store/src/bind.ts:132-145`), but no package has used one yet.

**Old surface really used.** `readingOf`, `unitsOf`, `progressOf`, `onReading`, `capturesReadFor`, `cellsOf`, `driftFor`; `normAlias` and `labelTerms` (now entities' aliases); `noSha` (gone: each op has its own code). Tables read by others: `readings` 13 other modules, `reading_refs` 7, `capture_text` 5, `reading_text_source` 1.

**Dropped.** The migrations N26, N439, R89, R92, R105 and R110 (repairs of readings the old code wrote): a reading says the reader's version, and an old one is simply read again (`vxxwb2`). Also `op=pdfstructure`'s read form, `acquireReadingOp`, the 128-byte wire charge, words tables, declared-ops tables, listeners by module order, and the first-page-only shapes. **Moved:** `suggest`, proposed connections, bearing notes, `run_pages_read` and per-run ratios (`run-productions`) go to `slice/assistant` or ties (item 196; `c3k9hv`); proposed readings alone come here.

**Split: yes.** Old lines: reading-pipeline 4,546, extraction 4,560, calibration 702, `extractrun.mjs` 429, and about 400 of run-productions' 2,239: about 10,600. Two seams, the first firm:

1. **The ladder is pure and becomes a foundation**, proposed `found/reading`: about 3,500 lines (tier choice, page-wise merges, chain composition, units and chunking, provenance and its comparison, completeness, the piecewise cursor). The old module already "holds no record, no table" and takes its store, bindings and calibration as arguments (rp Purpose, R23, R24). Give it the step-machine shape `found/html-capture` has: it says what bytes or which worker's page it needs next, and the caller answers. Then every rule of `axwkf7`, `evj2v6` and `da01nk` is testable without storage.
2. **The HTML text reader** (`reading-pipeline/html.mjs`, 661 lines) goes to `found/formats` as the HTML entry (`y8r3mz` a format is known in one place).

What stays is the store half: about 3,000 lines after the drops (inference). Calibration (702 lines, three tables) stays inside: `ptkff5`'s own text names it, and its readers are acquisition and what sits above it.

### 2.2 `slice/content` `2kkwjm` (settled; wave 3)

**Canon.** Implements `2aqnzs` whole. Its group holds `qer7m9` and `pgnakq`, which are acquisition's, so notices on those reach both. Provisional: none in its own groups. Open: `yzbt2r` first reference across scopes (Q8); `fvcb26` unpinned references (inquiry, publication and action, each when it writes its own); `0yrydr` the owners' notice (publication's); `1kn3nb`, `j2yqj6`, `cs2hcw` (inquiry's act; surfaces); `k45tzk` (an image crop on a PDF page is built since: `found/images` `cropImage`, con R32; fold); `ns3thj` (capture's and acquisition's digests).

**Offers.**
- *Pure:* `contentAddress(capture, extent, chain | null)`: SHA-256 over the canonical extent and the canonical chain (`yvq76s`), byte for byte the old `{v: 1, …}` form (con R3), since imported addresses rest on it (item 294 (g)). `citedAs` "bytes" takes no chain (`7wxjyv`).
- *Ops:*
  - `markCitable` (nature `propose`, member and assistant; `0hxwea`).
  - `transcribePart` and `attestTranscription` (authored, member); `attestText` (authored, member); all refuse a machine (`zzyyeh`), and the typist never attests their own typing (`j7dqx8`).
  - `readContent`, `attestationsOf`, `transcriptionsOf` (looks, +A).
  - `newerCaptureOf` (look, member and +A): the cross-version answer, asked on demand (`6qe22n`), graded A, B, C, not found or undetermined with its cause, and never stored (`vvqztt`).
  - `cropOf` (look): the rendition that says it is derived (`xsda2k`).
- *Typed reads and calls for packages above:* `resolveCitation` and `citationRefusals`, which make or find the row on the first reference (`rg6180`); `standingsOf` (at most 200): cap, covering attestations, and the ceiling a leg may claim (`z92465`, `ccv46r`); `passageText`; `passageAcross` for re-evaluation; `contentWhere` for find (kind, staleness, maker as §4.2 allows, cap, last step); `staleAfter`, a feed.
- *Slots filled:* the record's `registerPassageReader` (§3.2); acquisition's reading listener.
- *Kinds of work:* none. Marking is a proposal in itself; candidate passages for narrowing are inquiry's kind (`fjkdhm`).
- *Consumers:* none. Per-holder notices on a newer capture (`07z04q`) belong to who holds the reference; content supplies the computation.

**Scope and tables.** Corpus: content; transcriptions; transcription attestations; text attestations, all append-only save content's one-way stale mark, each naming its bundle. The old `content` table is read directly by about 20 other modules (map 106: 21). All of them are in other packages, and most in other scopes, so an exposure could not serve them (`egtn5n`): **reads only, no exposure.** This answers the map's "first cases to decide" (map 313) for this table.

**Old surface really used** (call sites): `contentRow` 27, `captureFor` 13, `mint` 10, `passageText` 10, `contentContextFor` 7 (acquisition's `documentFacts` now), `noticeForRow` 4, `passageNotice` 5, `cellsAt` 3, `standings` 3.

**Dropped.** The extent grammar (1,347 lines, now `found/passages`); figures for `op=stats`; `store` parameter; the testimony slot (R49: a whole-document row when an authored observation is promoted) becomes an ordinary call by the package that promotes testimony.

**Split: no.** About 2,600 old lines remain after the extent's move, most of it comment and refusal wording.

### 2.3 The three workers

The tier question (`77eh8j`) is really about the file scanner and the assistant's worker. These three hold no state, write nothing (`qjapzr`) and import foundations only, so **foundations is right for them**; propose the fold for these three alone (Q9). They are being ported now on `claude/fleet-pdf`, `-ocr` and `-sheet`, whose `contract.ts` files were still empty when read. What acquisition and analysis need of them:

| Worker | Contract needed | Differences from the old one |
|---|---|---|
| pdf-worker | Request: capture digest and a page range. Answer: per-page text and markers, total pages, its version; or a refusal by code. Never the whole document when a range is asked (R42) | Its version must travel in the answer: the chain and the per-page provenance name it (`yb20jr`, `6hh8mt`). |
| ocr-worker | One page a call (`xn4v9a`). Lines with rectangle and confidence or "none"; engine, version, model; cap with where it was measured; the frame, how far it was turned; the legible share (`vv4y3c`) | The cap "C" is fixed in the worker's code from one measurement (ocr R8). Keep it as the engine's stated measurement; a live calibration in the record overrides it on composition, as rp R5 names it. |
| sheet-worker | What `SheetEngine.recompute` takes: the workbook **and the bound inputs by cell**, and an answer per formula cell | (a) The old engine takes no inputs; its Rust wrapper exports only load and evaluate (`sheet-worker/src/contract.mjs:27`), so bound inputs are new work in `engine/src/lib.rs`, with a rebuilt, re-pinned wasm. (b) The port gives bytes where the old worker read R2 by digest. (c) `EngineIdentity.agreement` (cells 98.9%, workbooks 71%, `5fxe8g`) is a measurement to pass in, not a constant. (d) The old refusal order, volatile marks and causes carry over; analysis lists volatile cells from its own reading of the file (`analysis/src/workbooks.ts:655`). |

Common to the three: codes, never words (the old answers carry sentences); the old namespaces `bio` and `scratch` are fixed in each source and must go, since a binding names the instance (`t2p8sy`); the key a capture's bytes are stored under is built in each worker and must become one shared function (F6). None may be handed a digest whose verdict is not clear: the worker cannot tell, so its caller must (§4.1).

## 3. Slots to fill, and changes needed below

### 3.1 Foundations

| # | Change | Why |
|---|---|---|
| F1 | `found/formats`: DOCX, PPTX, ODT and ODP readers, and the text form of XLSX, ODS and delimited files as units. Old: `docx.mjs` 1,401, `pptx.mjs` 1,100, `odf.mjs` 2,903, `office-xml.mjs` 518 (part of the last two already lifted for sheets) | `cbrvsx`, `x48v7a`; the map lists them as LIFT to this package (map 599-600). Every part with its kind: footnote, header, comment, deletion, text box, note (rp R47; Bob, K4831 (7)). |
| F2 | `found/formats`: an HTML entry (text units, title, furniture set aside, tables kept) and plain text, JSON and XML read in windows | rp R32, R34, R50, R51 |
| F3 | `found/formats`: one registry over every format (detect by bytes, then declared type; name what cannot be read) | `4paph4`, `xjdx5a`, `ggpyge`. Today only the spreadsheet flavors are registered. |
| F4 | A new foundation `found/reading` for the ladder (§2.1) | purity; the size of acquisition |
| F5 | `found/passages`: admit paragraph extents in a web page. `checkExtentBounds` refuses every place kind there (`src/bounds.ts:29,89`) | `1p1nf9` refuses only "while no reader produces one". The old reader has produced `doc-para` units for HTML since T49, and a citation of one is accepted (rp R32, R33; K3392, 15 October 2026). Without this no passage of a captured web page can be cited. See Q4. |
| F6 | One function that composes the file store's key for a capture, shared by the main program and the three workers | today `${store}/captures/${sha}` is written in each |
| F7 | `found/runtime-limits`: rows for units a batch lands (1 MiB, 256 units), units a page answers, cells a range answers, pages a tick reads | old constants in `extraction/index.mjs:96-133`; the pattern of item 306 (a) |

Later, for the beta's file standard (`qxcxec`; Bob, K5435): mail and MBOX, RTF, calendar and contact files, web archives and structured text have **no old code to lift**. They are new readers in F1's shape and should be levels of their own, not part of these contracts.

### 3.2 Kernel and substrate

| # | Change | Item named |
|---|---|---|
| K1 | Each substrate owner that accepts a passage asks `readPassage` at its write, refuses where the answer is `false`, and admits `null` stated (`g89895`). A search of `packages/substrate/*/src` finds `readPassage` in norms and analysis alone; entities, ties, time, organisations, money, obligations, judgments and contracts judge the document's sight only | FOLLOW-UPS item 2; analysis' V9 fix is the model |
| K2 | `kernel/record`'s `DocumentVersion` needs a stated way to tell which held file **is** the capture (the files give path, digest and size) | `registerPassageReader`; settle with capture's bundle type (Q2) |
| K3 | `entities.resolve`, `time.recordDatedFacts` and `ties.recordFileMemberships` admit `scheduler`, as `importSourceRows` and `writeFactsFromTable` already do | §1.3 |
| K4 | A reader of a capture's **grade letter**. `CaptureRead.grade` says "as provenance grades it" (`analysis/contract.ts:178`), but `kernel/provenance`'s contract offers receipts and hops and no letter | belongs to `intake/capture` (`h8jsex`, `8399w9`); needed by content's standing and analysis |
| K5 | `kernel/store`: one test of a full-text table through `declareTable`: written, matched, purged and expunged | `sp4px8`, `2tmbhk`; see §8 |
| S1 | `substrate/ties`: a slot for a document's text ("does this capture's text hold this value"), filled by acquisition, so a shared identifier can be judged in a PDF | `ties/src/evidenced.ts:60` states the limit |

**What `slice/content` registers with the record.** `2kkwjm` says "the check, registered with `kernel/record`, that an extent resolves". The seam built for it is `registerPassageReader` (item 282 (c)); an `Edge` has no field for an extent, so a gate check could not find passages in another package's files. Recommend the passage reader **be** that check: it takes the version's capture, reads acquisition's `DocumentFacts`, asks `checkExtentBounds`, and answers `true` for inside, `false` for outside or the wrong container, and `null` for undetermined. No gate check is added (Q1).

**Composition root, from FOLLOW-UPS' table:** `SheetEngine` is an adapter over the sheet worker's binding; `CaptureReader` is capture's gated read with K4's letter, not provenance's part reader as its comment now says.

## 4. Protections

### 4.1 The gate on a scan verdict

`81qzj2`, `3mddxr`, `taa7n6`, `2kmeh7` (all later than, and superseding, K4831 (6)(a), which let reading run ahead of the scan): nothing is profiled, digested beyond identity, read, indexed, cited or published before a **clear** verdict. The old code gated only the opening of an original. Enforce it once, where bytes are obtained:

- `intake/capture` offers `openReleased(ctx, capture)`, answering a ranged source or the code `not_released` with why (awaiting, threat, not scannable). It is the only read of captured bytes offered to other packages. The PDF reader, the ladder, content's crop, analysis' tables and workbooks, and every worker call go through it.
- The workers read the bucket themselves, so the check is made by the caller on every call, a continuation included.
- **A verdict can be withdrawn.** A later scan that finds a threat (`k5rbvw` a re-scan adds a note) must take the text out of use: units leave matching, and content still resolves but its text is withheld with the reason. Nothing is deleted (`b1pq6n`, `93fa8b`). The released feed therefore needs a second kind of entry, "held again" (A's `useChangesAfter` carries it). Old behavior is absent; this follows from "out of use" (inference).
- What counts as clear for a file no scanner can judge is `h5ts2y`, capture's (survey A). Acquisition needs only one fact, released or not, and its reason.

### 4.2 Sight, and a hidden project's interest

- Captured documents are team-wide; only a **restricted** bundle (confidential source material) is withheld (items 298-300). Every read here takes the document's sight from `heldAndVisible`: units, matches, tallies, references, proposals, history, content rows, typings, attestations, crops. Over-correcting (hiding a public document because a hidden project captured it) is as wrong as leaking.
- `matchUnits` and `stateTally` apply sight inside the statement: no count, rank or "more" may include a hidden document (`dszjns`).
- **Who made a content row.** "Two members who cite the same passage get the same content" (`yvq76s`), and the row says who made it first. For a member of a hidden project, that name, the time and the row's very existence tell another member that somebody cited page 14. `fycvfs` says "The material carries no record of who cites it", and `2x4bv8` withholds "anything that would let a member infer the project from a number or a gap". So: the row keeps its maker for the audit, but reads answer only "marked by a member, by the machine, or by the system"; a list of a document's content rows leaves out rows whose only references the caller cannot see; and `contentWhere`'s "cited or not" is computed over references the caller sees. Content must ask the citing owners for that (inquiry's read, by slot), or find must join the two.
- **"For which investigation" (`2qbz34`) meets the same fence.** The document page states what was interpreted, always; it names the investigation only to a caller who may see that project, and otherwise says that it was interpreted, with no project and no count of askers.
- Proposed readings: the run and its project are shown only to who may see them. The proposal itself is about shared evidence and is labeled machine work wherever shown (`hptb16`, `0xnnfv`).
- Position cursors, unit numbers and calibration ids say nothing of hidden rows; make ids for proposals opaque, as `CALC` and `MNY` are.

### 4.3 The assistant's class, and machines

- It looks and proposes only. It may mark passages citable and propose readings. It never attests, types, chooses a mention, interprets, re-reads, records a calibration or accepts (`zzyyeh`, `qe31gt`, `kh3511`).
- It reads extracted text only, a few pages at a time; never a file's bytes, an embedded file or a macro (`g4r999`). So `cropOf`, which answers pixels, does not admit it.
- Keep-away (`hjk254`, `g5djq7`): no kernel contract carries it today. Captured material follows the team's setting (`c93069`), so the check can sit in the assistant's own seam, but the ops here still admit its class. Ask survey of `slice/assistant` for one place; do not add a second here.
- A machine-proposed reference's grade is computed: B for an identifier in the text, C for a name; a letter offered by the caller is refused by name (`ex1kd2`, ext R42). K2405's exception (a quote verified byte for byte keeps the document's own ceiling) is the canon's `2qck6y`, inquiry's rule for a passage, not for a reading's grade: `ex1kd2` says "never A" without exception, so here it is dropped.
- Published door: nothing here reaches it (`w68hrt`). Publication copies what an edition carries.

## 5. What the platform forces

Figures from the old measurements (K4838 unless said):

- **Memory.** 128 MB for a Worker (`pwc60v`), and several objects may share an isolate, so a whole file is never held: read by ranges; PDFs 100 pages or 1.3 MB of content a piece (`reading-pipeline/index.mjs:1238-1239`); text and CSV by 1 MiB windows. The OCR frame is at most 61,300,000 bytes, one page a call.
- **CPU.** 30 s by default ends an alarm; the old deployment set 300,000 ms. OCR calls were capped at 24 a request.
- **Restarts.** A finished long alarm can run again, and a deployment cuts a running one after about 300 s and restarts it on new code. Every tick must be idempotent, keyed by capture and piece.
- **Writes.** Batches of at most 1 MiB and 256 units, each its own transaction, with a turn given back between them: 10,000 rows in one write blocked the object 2.8 s. So a large reading does not land in one transaction. **`syd3dk` ("in the same transaction") cannot hold for a large document** and must be read as: the reading's row, state and first batch land together, and until the last batch the state says how far it has got (`x48v7a`, `6x5p7p`). Fold this.
- **Replacing a reading** has the same problem: the old units must stay searchable until the new ones are whole, or a re-read empties search for minutes. Write the new units under the new chain, switch the current chain in one row, then delete the old in batches (`bjba2f` holds at the switch) (inference; the old code deletes first).
- **Values.** The old store kept a reading's JSON under 1 MiB. Typed cells cost about 147 bytes each, 3 GB for a million rows of 20 columns, a third of an object's 10 GB (K4633): the measured ground for selective interpretation.
- **Attempts.** A page that kills its reader three times is stated unread alone, never the document (ext R101).
- **The sheet engine:** at most 9,000,000 bytes unzipped, 250,000 cells, 120 s of loading; a Worker cannot stop wasm partway.

**The reading architecture Bob approved is not in the canon.** On 23 October 2026 (K4831 (1), (2)) he took, as recommended, option D: long reads carried by Cloudflare Workflows, and heavy kinds (PDF, scans, Office, archives, images) read by established tools on a larger container, built in stages, with today's readers as the fallback and a capped container charge accepted. The canon keeps his details from that ruling (`gfggbf`, `m7p351`, `vv4y3c`) but not this, and `185jqm` counts five fleet members. It does not block these contracts if the ladder asks for "the text of these pages" through a port: tier 1, the PDF worker, or later a container answer it alike, and the consumer that carries a reading can later become a Workflow without a contract change. Record it (Q10).

## 6. Mode, and the old tests worth carrying

| Old module | Map's mode | Proposed | Reason |
|---|---|---|---|
| `reading-pipeline` | RESHAPE | **LIFT** to `found/reading` as a step machine, `html.mjs` to `found/formats` | Pure, and its rules are measured; only its calls outward change. |
| `extraction` | RESHAPE | **REBUILD** around the counters and batches, lifting the reference projection, the history and the term fold | A third is migrations and words; it was grown over ten fix rounds; replacement and the gate are new (§5). |
| `calibration` | DEFER, wave M | **LIFT**, inside acquisition | Small, clean, and a beta part (map 496). |
| `content` | RESHAPE | RESHAPE | The rules stand. The extent has left, and sight on makers is new. |
| `run-productions` (proposed readings) | DEFER, assistant | **REBUILD** here from `extractrun.mjs`' predicates and `ex1kd2`, item 196 | The table and grade only; the run is the assistant's. |
| `pdf-worker`, `ocr-worker` | LIFT | LIFT, answers as codes and typed shapes | |
| `sheet-worker` | LIFT | **RESHAPE** at the engine's edge | Bound inputs are new. |

Old tests: reading-pipeline 394, extraction 395, content 183, calibration 68, run-productions 68. Worth carrying, in outline:

- **Ladder:** tier choice and the page-wise merges, the ones where a character count must not promote a page (`e9yzxn`); mixed-document chains; a page with only a number; units never cut, a phrase found across a seam; pieces equal to the whole read; completeness from counters alone (a scan with pages owed is never whole); the visible text of HTML against its oracle; provenance compared, agreeing and differing.
- **Store:** a re-read keeps history, replaces units, leaves no stale reference; a killed page stated alone; a tick run twice lands once; a transient failure never written as an end; a caller's reading recorded as the caller's.
- **Content:** golden addresses (the 22 extents of item 294 plus chains, which prove imported ids do not move); the same passage cited twice is one row; stale is one-way; a typing raised only by a second member; page 3 rewritten is not "carried forward"; the five grades each with its cause.
- **Calibration:** worse raises drift and changes no grade; a signal is no probe; a version asked for is that version or nothing.
- **Workers:** every refusal in order; the committed engine's bytes pinned; the workbook corpus by cause.
- **Not carried:** migrations, words, declared ops, module-order listeners, `op=stats`, memory probes (re-measure instead).

New tests with no old counterpart: the gate (every path refused before release, and again after a threat is found); a hidden project's citation invisible in every read of §4.2; pushes retried after a cut.

## 7. Questions

**For Bob: none.** Each apparent one is answered in the record, as Q3, Q4 and Q11 show. Two things are worth a line to him rather than a question: Q10 (his architecture ruling had not reached the canon and is being recorded) and Q11's effect on an entity's page.

**Technical, for the coordinator:**

1. **Is the passage reader the check `2kkwjm` names, or is a gate check also owed?** Checked: item 271 ("registers with `kernel/record` the check that an extent resolves"), item 282 (c) (the slot), `Edge`'s fields. Recommend the reader alone, plus K1. *Cost:* the gate does not itself refuse a bundle whose file names a passage outside its document; the owner's op does.
2. **Is a new capture of an address a new document, or a new version of one bundle?** `78jct7`: a new capture of the same address is a **new document** (re-capturing the same bytes is only an observation, `047g5p`). Item 282 (c), `readPassage` and norms' `newerCaptureHolds` take "newer" from a **later version of the same bundle** (`0vn2hx`). If capture makes a new bundle, those reads always answer that nothing newer is held, which `pr6j14` forbids saying unless the history was read. Survey A's `recapture` answers "a revision when they changed", which follows the built reads and not `78jct7`. Settle it before either contract is written. Recommend a new bundle per capture (`78jct7` is the settled rule), and the record's "newer" either answered by a capture-filled reader of the address's history or stated as "not asked".
3. **What state does a document awaiting its verdict read (`0qey3p`)?** The tally's five states (`emxbh9`) have no word. Nothing in §6 or the old rulings names one, since the old code read before the scan. Recommend a sixth, "held for its safety check", with its reason, and never "not yet extracted", which reads as our delay. It states a fact already ruled, so it is not a product choice.
4. **Units the canon still calls absent.** `trjac3`, `w5j55g` ("a web page's text is searchable at document grain only"), `1p1nf9`, `ctbwte`, `3jttbw` and `bqenb8` come from September documents. Later: K3392 (15 October: a passage of a web page is cited), and Bob's K4831 (7) (23 October: every part read and searchable, each result marked with its kind) with the code that met it (rp R15, R32, R47; con R58). Under recency, fold: a sheet, a note, a footnote and a web page's paragraph are units. Recommend web pages as `doc-para` over the captured page's own text, not a new kind, because imported addresses already use it.
5. **`02qtem`, text stored twice.** Recommend storing units once and letting the full-text index refer to them (an external-content index). *Cost:* the index must be told of every delete exactly. The risk is an index that drifts, against about double the storage on the scope that outgrows its object first.
6. **`cacyfj`, no PDF worker.** Recommend the rule that holds for OCR (`6jpmbz`, `1f6hez`): tier 1's text stands, pages that needed tier 2 keep their undetermined marks and are listed for a later read, and the reading says so.
7. **`cqntre`, a calibration's letter.** Recommend recorded, not computed: scores of different probes share no scale, and the scores stay beside the letter (`hgaf6r`) for anyone to dispute.
8. **`yzbt2r`, first reference across scopes.** The address is computed, so nothing need be atomic: the citing owner first asks content to make or find the row (idempotent), then commits its reference by that address. A row left with no reference is harmless and is counted nowhere (`evbmpc`). Substrate facts keep citing a document and extent, as built; their content address can be computed on demand, which keeps `hf5a4g`'s one vocabulary without a write from meaning into the corpus. Recommend this, and no row kind for content: an edge targets the document, with the address beside it in the leg.
9. **`77eh8j` for these three workers.** Recommend foundations, settled for these three alone.
10. **Record K4831 (1) and (2) in the canon** (§5), beside `sppjdb` and `185jqm`, as Bob's ruling of 23 October 2026. Recommend a design entry; "five members" then reads as today's fleet.
11. **Does arrival resolve the names in a document?** `3gm1nk` (September) writes mentions at admission, and `9h9mg8` promises every document that concerns an ordinance. Bob's K5445 (27 October, `ekk9ac`) answers "What is interpreted": "what a member opens or cites" and "a member's deliberate 'interpret these parts for <investigation>'"; `2qbz34` counts entities as interpretation. Later governs: references are kept as they appear for every document, and resolved only when a member opens, cites or asks. An entity's page then shows two lists: documents resolved to it, and documents where the name appears but nobody has opened (acquisition's `documentsByReference`). Recommend this, so nothing is missing silently.
12. **Placement of the ladder (F4) and of the office readers.** Recommend `found/reading` new, and the readers in `found/formats` as its canon entry says, in modules per format.
13. **Legacy .doc and .xls.** `xycnc7` (September: not read, with a trigger) against Bob's K4628 (22 October), whose recorded list names them (old `build/plan/lane-reading-architecture/FOR-BOB.md:98`, "That .doc, .xls, RTF, TSV … are read (K4628 point 1 …)") and `qxcxec`. Recency favors reading them in the beta. No code exists; recommend folding, and leaving the reader to Q10's container tools.

## 8. Build risks

- **The missing readers (F1-F3) are a level of foundation work before acquisition**, about 6,500 old lines including HTML, with their own blind checks. The handoff counts the foundations' map rows as ported; this row is ported in part.
- **Replacement, batches and the gate meet in one state machine.** Reading begun, held again, read again by a member and cut by a deployment must compose. It is where the old code needed ten fix rounds. Write the state table into the contract.
- **Sight on a full-text match.** Every earlier level leaked by sight; here the leak is a count, a rank or a "more". The verifier should probe tallies, cursors, the maker of a row and the reason for an interpretation.
- **Expunging and the full-text index.** Deleting a row may leave its words in the index's own segments until they merge. `2tmbhk` requires them gone. Prove it with K5 before the design depends on it; if not provable, rebuild the index for the document's shard.
- **Expunging also reaches** history, proposed readings, typings, quotes inside proposals and text copied into change comparisons.
- **Golden addresses.** The canonical chain and the address must equal the old bytes. One changed field name orphans every imported citation. Test against old fixtures first.
- **The sheet engine's bound inputs** need Rust and a new pinned wasm, so its measured bounds and 98.9% agreement must be measured again before the figure is shown.
- **OCR on the platform**: 5,000 pages at one a call is hours. Order owed pages by what a member asked for first (`pnt2q9`), and say "about" only once measured (`gfggbf`).
- **Two packages on one transaction** (C1) is `fxd85v`'s promise, provisional and used so far only by the kernel (inference).

## 9. Not read

The bodies of `extraction/index.mjs`, `content/index.mjs` and `reading-pipeline/index.mjs` beyond their headers, exports, table definitions and the parts cited; requirements ext, rp, con and cal were read by their opening lines, truncated for long items, and rp R52 onward not at all; the workers' sources other than the sheet worker's `member.mjs`, `contract.mjs` and `limits.mjs`; `run-productions` beyond `reading.mjs` and its schema; the old tests (names and counts only); `GAP.md` beyond its stage headings; the figures of `stage0/RESULTS.md` (taken from K4838); substrate source beyond the ops' declared classes and the searches named; the canon's groups on file safety beyond the capture gate and what it never changes. K4633's storage figures are estimates its author marks as such.
