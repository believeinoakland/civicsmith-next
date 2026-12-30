# Slices survey A: `intake/capture`, with the worker `fleet/file-scanner`

Written 22 December 2026 to prepare the contracts of the capture half of intake (harvest map §6 items 200-202). Read-only on the canon. Sources: the canon by key; `docs/specs/02-…` ("spec 02"); `docs/harvest/HARVEST-MAP.md` ("map", line or §6 item); the built contracts (`packages/*/*/contract.ts`) and, where a contract left a doubt, their code; `FOLLOW-UPS.md`; the old repository's `bio-plane/src` ("old", file:line), its requirements (`<module> Rn`), `build/rulings.md` (`Kn`) and `docs/development/DECISIONS.md` (`DEC-n`). No test was run. "(inference)" marks a reading of mine that no source states.

**In short.**
- One package of about 20,400 old lines should be five: `intake/fetch`, `intake/attestation`, `intake/capture`, `intake/file-safety`, `intake/sources` (§2.0).
- **`intake/file-safety` states "released for use"**, computed from notes, never a stored flag, and revocable. `kernel/record` carries that answer to everything below through one slot, and bytes leave the family only through one released-only read (§1.3).
- Today nothing below obeys the gate: eight substrate packages judge a cited document by `heldAndVisible`, which has no notion of it.
- Eleven changes are needed below, five of them blocking (§3.2). Two questions go to Bob (§7).

## 1. Dependencies

### 1.1 What each proposed package must depend on

| Package | Same tier | Kernel | Substrate, foundations, fleet | Evidence |
|---|---|---|---|---|
| `intake/fetch` | none | grammar, store, ops, credentials (sealed secrets, K4) | `html-capture` (`normalizeAddress`), `runtime-limits`, `jurisdictions` (render locale) | `zgte89` governor; `f79d4s` public https only; `m3nvka`; `drdgpk`; old `capture-sources` R1-R72, `host-governor` R1-R30 |
| `intake/attestation` | fetch | grammar, store, ops, provenance | `signatures` (`timestampRequest`, `parseTimestampResponse`, `TSA_ENDPOINTS`, `ARCHIVE_SAVE_BASE`) | `q08nmn`; `9s2frx` the team signs its receipt; `9xhdps` every outbound fetch is paced, which the old module did not do for its own calls (old `attestation/index.mjs` imports no governor) |
| `intake/capture` | fetch, attestation | grammar, store, ops, record, provenance, scheduler, credentials (`keyStanding`, for a member's signed account) | `html-capture`, `formats-container` (`listArchive`, `streamMember`), `signatures` (`captureAccountStatement`), `runtime-limits`; substrate `ties` (`linksTo`) | `tkead5`, `he108p`, `jar177`, `5amcbs`, `dm07e0`; `ties/contract.ts:247`: "the slice that captures a document writes" the `links_to` edges |
| `intake/file-safety` | capture, fetch | grammar, store, ops, record, provenance (receipts, for the threat grade), scheduler, credentials (K4) | `formats-container` (VBA, relations), `formats-pdf`, `formats`, `runtime-limits`; `fleet/file-scanner` (its contract's types) | `3evf5q`; `ggtd9f` grade from receipts; `yb6yrq`; old `file-safety/index.mjs:20-45` |
| `intake/sources` | capture | grammar, store, ops, provenance, scheduler, credentials (K4, for the key a knocker's secret is digested under) | `runtime-limits` | `r7q3qj`, `pq4twv`; old `sources/index.mjs:39` imports `doorbell`; old `doorbell/index.mjs:18-22` imports `acquisition` and `capture` |
| `intake/routes` (after the beta) | none | provenance, record | none | item 82; most of it is already `provenance`'s `Hop`, `weightOf` (§2.6) |

None imports `kernel/authority`: sight and `administers` travel in the context (as survey B found). Two exceptions want a reader the composition root gives: "is the founder" (`6xms4q`: only the founder changes an appetite; `authority/contract.ts:347` holds the fact) and `ContributeReader`.

**Who will import these (for the coordinator's join).** `intake/acquisition` → file-safety, capture. `slice/content` → file-safety, capture (image as its own document, `1vxe1w`). `slice/find` → capture's feeds. `slice/inquiry` → capture (what waits on a held document). `slice/understanding` → sources' feed, file-safety's feed. `slice/publication` → sources, attestation, capture, file-safety. `slice/operations` (monitoring, sweeps, following) → capture, fetch. `slice/assistant` (capture requests) → capture, fetch. `slice/action` → sources (inbox kinds), attestation. `slice/network` → attestation, fetch.

### 1.2 Cycles the old division carried, and the cuts

| # | Old cycle | Evidence | Cut (proposed) |
|---|---|---|---|
| A | capture ⇄ acquisition (the fetch act), broken by handing the store in as `cap` | old `capture/index.mjs:62-63`; `acquisition/index.mjs` head: "reached ONLY through the store handed in" | Same package: `intake/capture`. The outbound half moves down to `intake/fetch`, which keeps no evidence and returns bytes and facts. |
| B | file-safety → capture → (now) the verdict | map 401; the gate `81qzj2` makes capture need the verdict for its own derived work and its held list | file-safety depends on capture. Capture declares `registerUseReader`; file-safety fills it. **One slot type serves capture and the record (K1).** |
| C | capture ⇄ capture-requests | old capture R83, R94: "a later module may register the reader of the questions a document was captured for" | Capture declares `registerAskedFor`, filled by the owner of the request (`slice/assistant`) and by `slice/inquiry`. It answers under the call's sight (§4). |
| D | capture ⇄ ratification / contradiction | old capture R78 "batch-release examination"; `g4rm4t` a contested document is never batch-released | Capture owns release of a captured document (`8cxadx` lies in its group, though map 734 sends all of `ratification` to publication). It declares `registerContested`, filled by `slice/understanding`. |
| E | doorbell → litigation holds | old doorbell R3 `registerReader`; `84qp3v`, `rtryvj` | sources declares `registerHoldCheck` of `kernel/store`'s own type `HoldCheck`; the composition root gives the same function to both. `null` means clear nothing. |
| F | organisations → sources (`rungOf`) | old `people/index.mjs:23,158` | Already cut: `organisations.registerSourceReader` (§3.1). |
| G | sources → publication and re-evaluation | old sources R10 listeners, R20 `sourceChangesSince` | A feed, `sourceChangesAfter`, and a read, `withdrawalsWaiting`. Nothing calls up. |
| H | the inbox ⇄ the docket, review copies, action replies | item 69; `9e8382` | sources declares `registerInboxKind`; each higher owner registers its kind and the act that resolves it (§2.5). |
| I | capture → the task queue (`task_queue`) | old capture R15, R44, R45 | Dropped: `provenance.undeterminedRaised` is that queue, already built. |
| J | capture ⇄ monitoring (validators, reachability) | old capture R8, R43, R59 | Reachability is fetch's own state; monitoring reads `reachabilityOf` and calls `captureAddress`. |

### 1.3 The capture boundary: who states "released for use", and how each reader obeys

**The rule, dated.** Bob, 17 December 2026 (item 7; `1a42tc`, `81qzj2`, `3mddxr`, `b1pq6n`): captured at once; not read, searched, cited or published until a clear verdict. The old rule ("Reading does not wait for the scan", file-safety R53; K4831 (6)(a), 23 October, for the alpha) is superseded. `K4831 (6)(c)` still agrees with it: "a found threat's text leaves search".

**Who states it.** `intake/file-safety`, by one function:

`useOf(captures) → { use: "released", since, note } | { use: "held", why }`, where `why` is a closed list: awaiting a scan; no scanner; signatures missing or stale; a threat found; encrypted; unscannable, with the limit named; over the scan bound; undetermined.

It is computed from the notes and holds, never stored on the capture (`93fa8b`), as the threat grade is (`ecs5mn`). It is not provenance's: a verdict is no fact about how the copy was obtained, and `sg8dbs` says no file safety act changes provenance. It is **revocable**: a weekly re-scan may find a threat in a file long in use (`2g5qmf`, `psrxfs`). So nobody copies it; readers ask at the time of use, and a feed, `useChangesAfter`, tells those who keep derived text.

**A released file goes stale without being withdrawn (inference).** `a6888d` wants a clean scan no older than a week to open an *original*. The gate asks only for a clear verdict. If a scanner is down for eight days, opening waits; use does not. Otherwise an outage would empty the whole record.

**The five places it is enforced.**

| Where | How | Catches |
|---|---|---|
| 1. Bytes | The composition root gives the blob store's write and raw read (K2) to `intake/capture` alone, plus provenance's `PartReader` and the record's `BytesProbe`, which answer presence only. Every other package gets bytes from file-safety's `readForUse(ctx, capture, range)`, which refuses `not_released`. | acquisition, content, analysis, publication, the PDF, OCR and sheet workers (they receive a digest only from a caller that asked) |
| 2. Citations | `kernel/record` learns it (K1): `heldAndVisible` answers it on a held bundle, and `readPassage` refuses. | every substrate dimension, inquiry's legs |
| 3. The gate | file-safety registers a check on edges whose kind cites and whose target is an information document: `target_not_released`. | bundles citing a held document; the audit finds those whose release was later withdrawn (a warning there, never an error: the citation was true when made) |
| 4. Publication | file-safety registers a check in the published scope over each file's digest, beside provenance's `published_capture_stated` (`provenance/src/checks.ts`). | a case carrying a held file |
| 5. Search and text | acquisition consumes `useChangesAfter`: reads on release, and takes text out of the index when a threat is found. | search, content, find |

**Why place 2 is needed.** Of the substrate's packages, only `analysis` and `norms` call `readPassage`. `contracts`, `money`, `norms`, `obligations`, `organisations`, `ties`, `time` and `analysis` test a cited document with `heldAndVisible`, which answers held and seen, nothing about use. And `analysis/src/compute.ts:456` accepts `holds !== false`, so a passage reader that answered `null` for a held document would let it through. A distinct refusal is required, not `null`.

**What may touch bytes before a verdict.** `2kmeh7` (provisional, 19 December) says nothing captured is digested beyond its identity hash or read. Yet settled entries require a page's supporting files at capture (`kkz2bh`, `dm07e0`) and archives opened "automatically on capture" (`w55c14`), each cut file scanned as its own (`xxbrrr`). Reading (inference): **completing the transfer is not use.** Three things run before the verdict, in bounded code, and give out no content:
- `html-capture`'s `scanPage`, for the addresses of a page's parts (a wait would lose them: they are what the source served that day);
- `formats-container`'s `listArchive` and `streamMember`, to cut an archive's files;
- file safety's own structure check.

Everything else waits: the stable digest, the profile, the title, the render companion, the outbound links as record facts. Consequence: "has the source changed" (`0khz0t`) is answered on raw bytes at once and on the stable digest after the verdict (T3).

## 2. Per package

### 2.0 Should it be split? Yes

| Proposed | Old modules | Old lines | Scope |
|---|---|---|---|
| `intake/fetch` | `host-governor` 464; `capture-sources` 2,909 with `render`, `browserrender`, `cdx`, `drive`; the arms of `acquisition` (about 1,200, estimated) | about 4,600 | corpus |
| `intake/attestation` | `attestation` 603 (`tsa` is already `found/signatures`) | 603 | corpus |
| `intake/capture` | the rest of `acquisition` (about 3,300, `unpack` 1,056 in it); `capture` 5,027 | about 8,300 | corpus |
| `intake/file-safety` | `file-safety` 3,411 | 3,411 | corpus |
| `intake/sources` | `doorbell` 1,206; `sources` 1,095 | 2,301 | corpus (T8) |
| later | `provenance-routes` 1,233 | 1,233 | corpus |

- **Size.** 20,433 old lines. The largest built packages hold about 7,600 lines, contract included (`time`, `analysis`). One package would be more than twice that before the gate, sealed logins and member identification are added. The map asks for a budget "with the split made when it is reached" (map 464).
- **Isolation.** The most dangerous tables a team holds (`zy2aav`, `xvmk0h`) should not share a handle with code that parses hostile HTML. The public door (`k08zk3`) likewise.
- **Users.** `slice/network` and `slice/action` need a signature or a paced fetch, not capture.
- **Waves.** Fetch, attestation, capture and file-safety are wave 2; the doorbell M; source disclosure 6 (item 82).
- **The canon.** `ybn987` (provisional) says "one package family with one published contract and two parts". The family stays; "one published contract" becomes one contract per package, which `pg6v0z` requires anyway. A fold, not a question for Bob: he "can see them packaged together" (item 42, a leaning).
- **Alternative rejected:** splitting capture from its held list and release. Both write the one bundle type, and one owner writes a type.

Levels: 0 `fetch`; 1 `attestation`; 2 `capture`; 3 `file-safety`, `sources`; then `acquisition`.

Every table is keyed by the capture, the host or the knock, never by a project (`kgdkx4`; SPLIT-DESIGN §1).

### 2.1 `intake/fetch`
- **Canon.** Implements `zgte89`, `kt9tqa`, `pjbs0x`, `q9qeww`. Open: `qpt20g` (fetch from the member's own browser), `6d4f1e` provisional.
- **Offers.**
  - `fetchPublic(ctx, presenting, address, bounds)` → a stream with what was observed: requested and final address, server, status, headers, instant; or a refusal: `governed` with the wait, `source_refused`, `needs_login`, `not_public`, `own_host`, `failed`. It writes no evidence.
  - Archive lookup and replay through Memento (`cevn43`, `d06ah1`, `wy1a64`); Drive export (`8qphvx`); the visitor-rendered page.
  - `askHost` (no booking, `z6eks0`); `reachabilityOf(address)`; `fallbackDue(address)` (three failures, or two with the first 14 days old, governed refusals apart: `g578c6`).
  - `refusalExplained`: the code, what was tried, and the next steps in order (`sm9h8n`, `4bcd76`). Codes only; the words are the edge's.
- **Ops.** `host_holds` (look; interface, assistant, operator; `6xms4q`, `gs8532`). `set_host_appetite` (authored; interface; founder). `supply_source_login`, `withdraw_source_login` (authored; interface). `source_logins` (look; interface; never the secret).
- **State.** Appetite, bucket and cool-off per host (purge exempt, `pn1b6y`); reachability; the archive's index records; the day's render allowance and slots; logins; each member's last read browser identification.
- **Consumers:** none. **Change feed:** look outcomes, for monitoring.
- **Kept open.** The contract reserves an arm for bytes handed over by a member's device (`qpt20g`) and does not design it.

### 2.2 `intake/attestation`
- **Offers.** `requestTimestamp(capture)` only over bytes a receipt shows the system took in (`yx50q3`); `requestCoArchive(capture)`; `attestationsOf(ctx, capture)`, attempts and failures included (`cx8aw6`); `coAttested(ctx, capture)`; `signReceipt` (`9s2frx`); `signStatement(kind, bytes)` for later packages (old R5); `instanceKeys`.
- **Op.** `attest_again` (authored, reasoned; interface): late attestation, stated as proving existence "by <date>, not at capture" (`a91wgz`; old capture R68).
- **Consumer.** `attest-captures`: asks after the capture answers, from provenance's receipts, so a slow authority delays nothing (old R20: "waited for no set time").
- **Tables.** Attempts and tokens (append-only); instance keys (public half, exempt); signed receipts. The private key is a binding the composition root gives, never a row.

### 2.3 `intake/capture`
- **Canon.** Implements `ah1kjt` except File safety, Received material, and what goes to fetch and attestation; `ybn987`, `1a42tc`, `5mwm51`, `d9hd76`. Open in it: `5kyz6b`, `1ad2pz`, `gp2mba`, `nyat3n`, `rvc2st`, `mz5naw`, `kjq2q6`, `tya5zb`, `43a06a`, `xq84nv`, `y4nzyn`, `k94ggf`, `08pw87`. None blocks the contract (§7).
- **Registers with `kernel/record`.** The **information document** bundle type, states collected → verified → retired one way (`d44hbf`), both transitions binding; source status (`e395cv`) and set-aside as fields beside the state (`32mpwv`, `y9eaj0`). The mechanical operations "captured", "source status". Checks from the old C-2.7 grammar (`capture/grammar.mjs`): classification, criticality, dataset hash (`rwrmga`, `djfzcv`); a received capture's letter within its ceiling (`hdyjxk`); release needs B or better (`dv0gxq`), a review reason, and verified co-attestations when crucial or contested (`e74h97`).
- **One transaction per capture.** In the corpus: `promote` the document at collected, `provenance.registerBytes`, `provenance.recordReceipt`, its own rows. The bytes are stored in R2 first, so a crash leaves an unreferenced object, never a row naming absent bytes. Captured bytes are **always** a large file, never inline, or `readFile` would serve them past the gate.
- **Ops (interface only unless said).**

| Op | Nature | Notes |
|---|---|---|
| `capture_address` | authored, reversible | a member's named address (`rrsk3k`); answers at once, large work continues on the alarm |
| `begin_upload`, `upload_part`, `finish_upload`, `abandon_upload` | authored | statement of origin required (`170x29`); in person with custody (`y8kt8x`) |
| `continue_capture`, `open_captures` | authored; look | an unfinished page or large fetch |
| `release_documents` | authored, attested; item by item | acknowledgment and sample kept for a batch (`jxh2ye`); crucial or contested never batched |
| `set_aside`, `restore` | authored, reasoned | `46dfe4`, `bav9kq` |
| `retire_document` | authored | |
| `add_capture_account` | authored, attested | the capturing member's signed account (`mxjzg3`) |
| `declare_origin` | authored | the document's origin system (`hwj2wk`); fills ties' reader (§3.1) |
| `corroborate_copy` | authored | item 248's edge, held to posted copy |
| `held_captures`, `held_at`, `grade_of`, `archive_entries`, `page_parts`, `links_of` | look; interface, assistant (own sight), operator | |
| `expunge_capture` | authored, irreversible | blocked on K7 |

- **Functions for slices.** `captureAddress(ctx, order)`, where the order names its standing intent (a member's request, a ratified sweep, a watch) and is **read from its owner's record by that owner**, never a caller's parameter (`rsmtt6`); `admitReceived(tx, …)` for a pulled knock; `recapture`, which answers an observation when bytes are the same (`047g5p`) and a revision when they changed (`tm1shf`, `vxq35y`); `capturesAfter`, the feed of new captures.
- **Grade.** `gradeOf(ctx, capture)` belongs here (inference): `provenance` gives facts on no scale and has no letter, while `analysis/contract.ts:178` expects "its capture grade as provenance grades it". Direct and rendered B; archive C; received the member's letter under the ceiling; unpacked the archive's own (`5amcbs`); the strongest over receipts (`h8jsex`); never A (`rvc2st`, `gz47p3`).
- **Declares slots.** `registerUseReader` (B), `registerAskedFor` (C), `registerContested` (D).
- **Consumers.** `capture-continue` (parts of a page, large fetches, archives still to open; old R100, R105, R116); `capture-derive` (after release for use: stable digest, companion, links, `links_to` edges).
- **Tables.** Captures' facts (addresses asked and fetched, for whom, under what); a page's parts; links (raw and normalized, partition, furniture); link verdicts, appended (`59fezs`); archive entries; observations (`wb1a0r`); open sessions; set-aside acts; observed platform ceilings. About 12 against the old 26.
- **Old surface others used.** `captureOf` from 21 modules, but chiefly `heldCaptures`, `gradeNoteOf`, `sourceReachability`, `evidenceAbsent` and raw joins on `links` and `source_reachability` (old R57, R59). All become reads or feeds; no exposure proposed.
- **Dropped.** Task queue (I); site assets counted per document beyond what `reuseDecision` needs; member-facing sentences; `declared-ops`; render as a member's wait; keyed citation lookup (`acquisition` R36, R37 → `slice/find` or judgments' reader, for the coordinator).

### 2.4 `intake/file-safety`, and the worker
- **Canon.** Implements `3evf5q` (six groups, about 50 entries), `fp0r7m`, `1a42tc`, `5mwm51`, `d9hd76`. Open: `h5ts2y`, `57ccjg`, `1s31s9`, `hdw49z`, `mnm1vy` (§7).
- **Offers.** `useOf`, `readForUse`, `useChangesAfter` (§1.3); `threatOf` computed (`ecs5mn`); `notesOf`; `holdsAfter` for the one notice that names no one (`ms6qtr`).
- **Ops.** `safe_view`, `file_safety_of` (look; interface). `open_original` with its two confirmations (`a6888d`), a look that **writes nothing about who** (`dzsrsj`): the confirmations are judged and forgotten. `ask_deeper_check`, `ask_safe_copy` (authored, ground observation; the row keeps no member). `release_scan_hold` (authored, attested; `a7gg5j`). Administrators: `security_tools`, `add_security_tool`, `test_security_tool`, `remove_security_tool`, `scan_state`, `fetch_signatures`.
- **Consumers.** `file-scan` (first scans and the weekly re-scan), `file-render`, `file-deeper`, `file-reputation`, `file-forward`: the old five, with the figures of old R21 (7 days, 5 minutes, 6 hours).
- **Queue.** From `capture.capturesAfter`, each cut file as its own. A capture's commit arms the alarm at once.
- **Address reputation.** Looked up here after the receipt, not handed into the fetch as the old code did (old acquisition R44): the capture is made either way (`zwx918`).
- **Tables.** Notes (append-only), holds and their releases, queue, deeper checks, safe views and copies (derived blobs under a separate prefix, `3yfz11`), tools and their use, counts by hour. No column names a member except a hold's release and a tool's administration.
- **`fleet/file-scanner`** (`kwe75w`; 3,049 old lines; LIFT, being ported on `claude/fleet-scanner`). Its contract should offer the wire types and codes (scan, render, sandbox, rebuild, address lookup, forward, state), the catalog as data (offered, refused, held back, each with its data handling), `differentEngine`, `onOwnServers`, and its bounds from `found/runtime-limits`. It takes a store, digests, a tool spec with credentials for that call, and answers codes. No member, file name or address reaches it (`tn6g84`; an address only for a lookup that hashes it, `b9ywkf`).
- **Its tier (`77eh8j`).** Recommend: a worker's **contract** is a foundation (pure types and data, importing foundations only), and its **program** is a deployment beside the main one, which no package imports. Tiers govern imports, not run-time state; the signature mirror is not the record (`qjapzr`). The port the composition root binds is the pattern `analysis`' `SheetEngine` set.

### 2.5 `intake/sources`
- **Canon.** Implements `pq4twv`, `r7q3qj` less uploads (`nrp3hh` is capture's). Open: `m99y27`, `eamk94`.
- **The inbox as one mechanism.** Item 69 and `9e8382` put more than knocks in it: consent and withdrawal, docket responses, review comments. So: a row with a kind, its bytes' digest, note, contact, instant and status; `registerInboxKind({ kind, limits, resolvedBy })`. Knock, consent and withdrawal are its own kinds. It is not the task inbox (`ta4bwf`).
- **Ops.** `knock`, `consent_by_secret` (stranger; every failure of the second answers alike, `e7sb3z`; both counted against the same bound). `inbox`, `inbox_item`, `knocks_of_pseudonym` (look; **interface only**). `pull_knock`, `discard`, `return_to_new` (authored, reasoned). `record_disclosure`, `link_sources`, `record_consent`, `record_withdrawal` (authored). `read_detail` (look, but writes its read log in the same call, `zy2aav`). `detail_read_log` (the named readers and administrators). `mark_paid_result` (authored; only the capturer).
- **Reads.** `sourceOf(ctx, capture)`; `ladderOf`; `publishableAt(source, audience, at)` (`yt47r5`); `withdrawalsWaiting(sources)` for publication's hold (`jp8djv`); `gradeCapOf(capture)` (`pv4be6`); `sourceChangesAfter`. `sourceReader(sources)` fills organisations' slot.
- **Purge and export.** Disclosures, details, log and marks are exempt (`xvmk0h`) and exported never (T9). It offers `EXPORT_CLASSES`, as organisations does (FOLLOW-UPS 8).
- **Consumer.** `inbox-clear`: discarded items, on the short schedule (one week, K1019), only when the hold check answers a clear no.
- **Bounds.** 5 per caller, 10 in all, in 10 minutes, two-bucket window, in the write's own transaction (`wphg6m`, `by3gze`); 8 MiB a knock (old `doorbell/door.mjs`). The caller is `CallContext`'s `CallerSource`, already an opaque keyed digest: the old fingerprint and `knock_key` go.
- **Pulling.** Sources reads the knock, then `capture.admitReceived` runs in one corpus transaction with the inbox row (both corpus; joined by value). The bytes then queue for scanning like any capture; a knock's bytes are never opened in the inbox except as a safe view.

### 2.6 `intake/routes`, after the beta
`provenance` already builds the chain and forbids a caller's hop (`dxxr73`). What is left of `provenance-routes` is a member's standing mark that a route can or cannot be shown, and find's route marker. Recommend deciding then whether that is a small addition to capture instead. Do not write its contract now.

### 2.7 How `kernel/provenance` divides from capture

| Provenance (built) | Capture |
|---|---|
| Which document is a byte sequence's home; refuses a second | Chooses the document: new, revision or observation |
| Receipts; builds hops from what was observed | Observes, and says only that |
| Content authority, determined or not, and the queue of undetermined ones | Never sets it. A member's own assertion goes through `determineAuthority` |
| Presence of parts, given a reader | Stores the parts and the whole |
| Weight, as facts side by side | The capture **letter** |
| Nothing about scans, release, links, origin system or on whose behalf | Those (the last needs K3) |

## 3. Slots to fill, and what is missing below

### 3.1 Slots and ports waiting for these packages

| Slot or port | Filled by | Exact type |
|---|---|---|
| `organisations.registerSourceReader` | `intake/sources`, `sourceReader(sources)` | `(ctx: CallContext, source: Id<string>) => boolean`; false for the assistant's class and for an id not held |
| `AnalysisStart.captures: CaptureReader` | file-safety's `captureReader(fileSafety)` | `(ctx, capture: Sha256Hex, maxBytes) => Promise<Outcome<{ bytes, document, grade }, ForeignCode>>`. Its comment says provenance's part reader and the record's sight; **that would bypass the gate** |
| `TiesStart.origin: OriginReader` | capture's `originReader(capture, jurisdiction)` | `(ctx, document) => { origin: string } \| { origin: null }`; the declaration is held nowhere today, though the comment names provenance |
| `ties.linksTo` | capture writes the edges | `EdgeKind` |
| `provenance.partsHeld`'s `PartReader`, the record's `BytesProbe` | composition root, over K2 | as declared |
| `record.registerPassageReader` | `slice/content`, not here | must not answer for a held document (K1) |

### 3.2 Changes needed below

Blocking the family's contracts: K1, K2, K3, K4, K5.

| # | Package | Change | Why |
|---|---|---|---|
| K1 | `kernel/record` | `registerUseReader(record, (document, digests) => released \| held)`; `HeldBundle` gains `inUse`; `readPassage` refuses `document_not_in_use`, checked after sight, so a hidden document still reads `passage_unknown`. Until it is filled, a document holding large files answers not in use (fail closed). Then the eight substrate packages refuse a new citation where `inUse` is false: one line at each `heldAndVisible` site, notices to all. | §1.3. Reads of existing facts keep answering and may show it; only new use is refused. |
| K2 | `kernel/store` | The **blob role**: put by digest (single and multipart), has, read a range, delete for expunging. `ddhejm` names three roles, "Level 1 implements the first two"; the contract offers only the record. | Every byte in the product. Held by the composition root, given to capture alone. |
| K3 | `kernel/provenance` | Additive: (a) `Receipt.onBehalfOf: Actor \| null` and the standing intent it was fetched under (`dn5xhj`, `y1p6hn`): today an unattended fetch records only the scheduler; (b) `retrievedFrom`, the address actually fetched, beside the document's (`vxq35y`; an archive's replay or Drive's export address is lost today); (c) `Received.source`: the giver as stated, or "an unnamed knocker" with the knock's receipt (`5ybmez`, `hpw9ba`). Today `chain.ts` builds a received capture's only hop with `who: caller`, the capturing member; (d) `signedInAs: "member" \| "team" \| null`, not reproducible by the public (`drdgpk`); (e) later, a `derived` route for a redacted copy (`8rmqvz`). | (a) must be withheld as §4 says. |
| K4 | `kernel/credentials` | **Sealed outside secrets**: keep a secret encrypted under a key the composition root binds; list without it; open it only to the package that owns its purpose; destroy on withdrawal. The package holds secrets "only as a digest" today (its contract, line 2). | A source's login (`drdgpk`), file safety tools (`4w69tv`), and later AI accounts. One mechanism, not three. |
| K5 | `kernel/ops` | The door reads the request's browser identification and carries it on the context for the interface class only, as it derives `CallerSource` from the address. As an op's argument it could be composed, which `m3nvka` forbids. | `dn5xhj`. Fetch keeps each member's latest, for a sweep's or a request's later fetch. |
| K6 | `substrate/ties` | `evidenced.ts:70-77` looks for an identifier only in a document's **inline** files. Captured bytes are large, so every real capture answers `value_not_captured`. It needs a port for a document's text, filled by acquisition or content. | A defect that will show at the first real capture. |
| K7 | `kernel/provenance`, `kernel/record` | An expunge of the register's and receipts' rows, and of a document's versions in history, joined to the caller's transaction. Only `kernel/store` offers `expunge`, on a package's own tables. | `9vk4q9`, `etn4a5`. Not needed for the first contract; the op waits. |
| K8 | `kernel/record` | Cascade causes `use_withdrawn` and `source_identified`, or a ruling that `source_status` covers both. | A threat found in a cited file; `vgf406`. |
| K9 | `kernel/store` | A lease keyed by something other than a bundle (the note at `g5-dimension-work-scheduler.md:125` foresaw it). | `c4p7nt`: two firings opening one archive. A claim row in capture's own table does meanwhile. |
| K10 | `found/runtime-limits` | Rows for the knock, the upload part (8 MiB), the door's bound, the scan batch, the most parts of a page. | Old constants held in code. |
| K11 | canon | `ybn987` (five packages), `2kmeh7` (§1.3), `77eh8j`; move the release entries' package links as §2.0. | Folds for the coordinator. |

## 4. Protections: who may see or do what, and where

Every level of the substrate leaked by sight. These are the places here.

1. **A hidden project's interest.** The evidence is shared; that the project looked is not: "the attribution, the project's references and anything that would let a member infer the project from a number or a gap" (`2x4bv8`, `fycvfs`). So:
   - no corpus row holds a project's or question's id (the old `captured_for`, `seen_in` did). The askers' own packages hold them; capture asks through `registerAskedFor` under the call's sight.
   - the sweep on a receipt (`y1p6hn`) names a project as its focus (`c68ta4`). The receipt keeps the sweep's id; reads show it only to a caller who sees the sweep, else "under standing intent".
   - `held_captures` per project answers only for a project in the caller's sight, and withholds a question whole: no title, asker or count (`ceh9dm`). Its totals count only what is listed.
   - "already in the record" (`xpn043`) says held, never who asked first.
   - **To verify blind:** `receiptsOf` answers `by` to every caller who sees the document. A member's handle beside a capture made for a hidden project is attribution. Recommend showing who captured, which `a91wgz` requires, and never for which project.
2. **Second homes.** `home_held` names the holder only to one who may see it. Built; the op must not add the id to its own detail.
3. **The assistant's class.** No capture, upload, release, set-aside, pull or origin (`9hp1m2`; ops' fence refuses authored ops). It may look at held lists under the sight it carries. **It reaches no inbox, contact, source, ladder or detail op at all** (inference from `zefg95`, `zy2aav`, `gd690k`): interface only. A team credential sees team-wide records, so sources' reads test the class, not only sight.
4. **The published door.** Only `knock` and `consent_by_secret` admit a stranger. Neither writes record state (item 53); neither says whether a secret, pseudonym or digest is known. A limit's refusal is told; a store that does not answer is silence (`3w96wr`).
5. **A source.** Contact never leaves the inbox (`jgsbj4`): not in the capture's bundle, a log, a feed or an error. A detail's value reaches only its named readers, each read logged; others see that it is withheld. An administrator reads the log, not the value, unless named (inference from `zy2aav`: "read by those members and by administrators" is said of the log). `SourceReader` answers held and seen, no more. Source ids are opaque.
6. **The person linked to a source** is organisations' (`3jyfzs`); sources never holds or hints at that link.
7. **File safety.** No row, count or log names a member beside a file (`dzsrsj`). A hold's notice names no one. A capture the caller may not see answers exactly as an absent one (old R2). A file whose document cannot be found fails closed (old R51). Tool credentials and catalog acts: administrators only.
8. **Restricted documents.** The record can restrict a team-wide bundle to projects, and provenance carries it. Every table of these packages keyed by a digest must join to the document's sight at read, not copy it: links, parts, notes, observations, attestations.
9. **A login.** Used only in the act of the member who asks, on their own or the team's credential, never by the scheduler's class (item 289): `fetchPublic` refuses a credential in any context but the interface's. Listed to its member, and a team's to those who may use it. Never sent to another host, redirects included.
10. **Own hosts and private networks.** No fetch reaches the team's own hosts or a non-public address, at every redirect and every request a rendered page makes (old acquisition R42, capture-sources R64, R65).
11. **Captured text is data** (`gvzy32`): a page's title, a knock's note and a file's name are quoted, never read as instruction.
12. **The co-archive** publishes the team's interest (`a91wgz`). It follows the team's setting, on by default, with the member's choice at the act (old acquisition R43). Unattended fetches follow the setting.

**Private platforms (items 288-291), as contract terms.** Two routes, both a member's act: a saved page or file uploaded with its address, a statement, and `signedInAs`; or a retry under a supplied login. No order from a sweep, watch or request may name either. No notice about a platform's terms is shown, none is stored, and what a member searched for is never recorded (`pv4be6`). How the assistant works "within the member's session" is a browser matter for `slice/assistant`; capture only refuses its class.

## 5. What the platform limits force

- **128 MB a Worker** (`pwc60v`). A body streams through the hash into 8 MiB parts, never held whole; an archive's member streams the same way; a page over 8 MiB is not walked for parts. Verify in workerd with a body several times the memory.
- **One store, one request at a time, 10 GB** (`wn9m3w`). Fetching, hashing and R2 writes run outside any transaction; the commit is a few rows. Bytes never enter SQLite.
- **The door's bound.** The old door answered in 25 s; co-attestation alone took 9.6 s and more (old `acquisition/index.mjs:386, 577`). A large or slow capture is owed work: the op answers with its session and the alarm finishes it (old R105, R116).
- **CPU.** About 30 s by default (item 240). Hashing 500 MB cannot fit one call: a resumable digest and part-by-part continuation are needed (old capture R114).
- **Outbound request ceiling.** Learned from being refused, never declared (old capture R23); `html-capture`'s plan takes the observed figure and resumes.
- **Uploads through the main program are capped by the plan** (`wn9m3w`); hence the four upload ops for files up to 500 MB (`w55c14`).
- **Browser time and containers are metered.** The old defaults: 20 minutes of rendering a day, 10 at once. A scan waits up to 8 s in a firing and is then left to answer later (old file-safety R55), so one large file does not hold the shared budget.
- **Rows written cost first.** `not_scanned` is recorded once per file and reason (old R47), or a scanner outage writes a row per file per firing.

## 6. Mode, and the old tests worth carrying

| Old module | Map | Proposed | Reason | Tests to carry, in outline |
|---|---|---|---|---|
| `host-governor` | LIFT | LIFT | Pure pacing over two tables; the figures are canon (`9ycse2`). "Unreachable governor never blocks" becomes moot inside one object. | cool-off growth and cap; jitter bounds; peek books nothing |
| `capture-sources` | RESHAPE | LIFT the pure readers (CDX, Memento, Drive, render facts, own hosts); RESHAPE logins (item 289) and the browser driver | The readers are measured against real services | every fixture of `cdx`, `memento`, `drive`; own-host and redirect cases |
| `attestation` | RESHAPE | LIFT | 603 lines, pure parts already ported; add pacing | the instance key; refusal over unread bytes |
| `acquisition` | REBUILD | REBUILD; LIFT `unpack` | Rounds of repair (R95-R124) around waiting inside a request. `unpack.mjs` is sound and hard-won | archive suites whole: ambiguous, nested, link, over limit; multipart memory; interrupted fetch |
| `capture` | REBUILD | REBUILD | 24 tables; grammar and link partitions carry | held list with hidden questions; second sighting; link classification |
| `file-safety` | RESHAPE | RESHAPE | Notes, holds, tools, deeper checks carry. The gate, `useOf` and R53's reversal are new | `fail-closed`, `grade`, `open`, `deeper`, `scan`, `tools`, `r55-bounded`. **Drop** `r53-reading`; it asserts the old rule |
| `sources` | RESHAPE | LIFT, two changes (inbox seam, item 289's team account) | Small, append-only, canon-exact | `secret`, `consent`, `ladder`, `keyed`, `invariants` |
| `doorbell` | DEFER M | RESHAPE at M; contract now | The inbox becomes general; a withdrawal waiting there gates publication | rate window; identical failures; contact reaches nothing |
| `provenance-routes` | DEFER | DEFER; perhaps nothing left | §2.6 | none now |
| `file-scanner` | LIFT | LIFT | Self-contained | `adapters`, `contract`, `mirror`, `scanner-states` |

`screens-intake` (UI) needs these ops, which §2 covers: capture, upload in parts, open captures, archive list, held list, set aside and restore, held-at, grade note, logins, inbox and pull, source disclosure, consent, ladder and person link, safe view, open original, deeper check, hold release, scan state. Its capture-request ops (`capturerequest`, retry) are `slice/assistant`'s.

## 7. Questions

### Technical (the coordinator decides)

- **T1. Split into five packages** (§2.0). Recommend yes, folding `ybn987`.
- **T2. Who states "released for use"** (§1.3). Recommend `intake/file-safety`, with K1. Alternative: a flag in provenance; rejected, since it would be a stored copy of a revocable fact and a file safety act changing provenance.
- **T3. What runs before a verdict** (`2kmeh7` against `kkz2bh`, `w55c14`). Recommend §1.3's reading: completing the transfer is not use. `2kmeh7` is provisional and a day later than two of them (19 against 18 December), but `w55c14` is later still (21 December).
- **T4. What counts as a verdict (`h5ts2y`).** The canon answers: "Only a clear verdict releases" (`3mddxr`); encrypted and unscannable "are never read as clean" (`1qw1cd`); no verdict stays out of use and "the member is told why" (`b1pq6n`). So they are lasting held states, each with its next step: an unlocked copy, an outside scanner, a records request. For passwords Bob agreed the same for the beta: "stated 'needs a password', no typed password" (BOB's record of K4831 (6)). The part the canon does not answer is B2.
- **T5. What releasing a scan hold does (`57ccjg`, first half).** Recommend: a release under `a7gg5j` (two members, or a second engine where allowed) clears the findings it names, for use as for opening. The hold is what kept the file out; released for opening but never usable would make the act pointless. The release is shown beside the document. An unverdicted file has no hold, so nothing to release. Tell Bob in a line.
- **T6. A safe view before a verdict (`1s31s9`).** Answered by the shape Bob agreed on 17 December (map 371-401): with no verdict "the original opens only in safe view, as now". Recommend: yes, to anyone who may see the document, marked as not yet checked. It is an inert picture, cannot be cited (`3yfz11`), and is not reading into the record.
- **T7. The wait for a scan (`hdw49z`).** Recommend: capture arms the alarm at its commit; no promised time, as Bob took it for reading (K4831 (5)(a)); the document says "waiting for its check" with its age. File safety's own figure of overdue scans is administrators'.
- **T8. Where the inbox and sources live.** Neither the spec nor SPLIT-DESIGN places them. Recommend corpus: a pull is one transaction with the capture, and `p832q6` forbids two scopes.
- **T9. Export of a source's records (`m99y27`).** Recommend never. The old requirement says so (sources R19: `export: "never"`), and it is the protective reading. The `xvmk0h` rule already holds for the link.
- **T10. A paid result's cap (`eamk94`).** Recommend one rank below the letter of a public capture of the same page, D unchanged (sources R17): the smallest cap that satisfies the settled `pv4be6`. It applies to paid services on the member's or team's account (item 289), not to every signed-in page.
- **T11. Release authority (`08pw87`).** Settled by construction: release is an attested op, and ops admits only a person's own session to one.
- **T12. A page's parts and the one-home rule.** Each part is "its own capture under its own digest" (`dm07e0`), and the same stylesheet serves many pages. The register check (`provenance/src/checks.ts`, `register_one_home`) **refuses** a second document listing a file homed elsewhere. Recommend: parts are blobs in capture's own table, scanned, listed by the page, not files of its bundle and not registered; one becomes a document of its own when a member cites it (`1vxe1w`). Capture then registers its own audit check that parts' bytes are held.
- **T13. Does a deactivated member's sweep still present as them?** `wsngq2` keeps a sweep running after its ratifier stops being an *owner*. For one who has *left the team*, `dn5xhj` has no living member to present. Recommend fetch refuses `member_inactive`, and operations shows the sweep as needing an owner to ratify it again. For the operations survey to carry.
- **T14. One catalog for AI providers and security tools (`mnm1vy`).** Bob: "if appropriate". Recommend no shared contract now: share K4's secrets and the *shape* of the data-handling statement; file safety's kinds, private-mode check and test probe do not fit an AI provider. Revisit when the assistant's contract is written.
- **T15. Fleet tier (`77eh8j`)**: §2.4's recommendation.
- **T16. Redaction.** The canon puts it in Intake; no old module does it, and K3 (e) is missing. Recommend leaving it out of the first contract and saying so there.
- **T17. The restricted tier (`xq84nv`).** Recommend no new tier. `8rmqvz` already keeps an unredacted original off the store with its hash in it, until a tier exists.

### For Bob

- **B1. May a member who receives material in confidence keep the material itself, not only who gave it, from the rest of the team until publication?**
  - *What the record says.* Your ruling on off-the-record sources (DEC-119, 2 October) lets the material travel, with only the identity withheld. The canon says evidence is shared across the team, and also that "a project or a source's holder may choose otherwise" (`1kjdx3`, 19 December, written by a session) and that a policy "captured from confidential material (a hidden project, a source's material) keeps that material's sight" (`jppjc8`, from your K1740). No entry says who a "source's holder" is, or how such material is fenced. Checked: canon, §6 items 32 and 69, DEC-78, 112, 119 (102 only where they cite it), K509, K1489, K1740.
  - *Options.* (a) No: received material is seen by every member like any document; only the source's identity is protected. Simple, and a document can give its source away. (b) Yes, for material handed to a member or uploaded by one, never for what was fetched from the public: they may limit it to the members of named projects when bringing it in, and an owner of one of those projects can open it to the team later, never the reverse.
  - *Recommendation:* (b). The machinery exists: `kernel/record` can restrict a document to projects and release it. A knock would still be seen by all members in the inbox before it is pulled.
- **B2. When no scanner can ever clear a file, may two members decide to use it anyway?**
  - *Context.* A file with a password, or too tangled to scan, never gets a clean result. Your 17 December ruling keeps it as evidence, unused, with the reason shown. You allow two members to release a file in which a scanner *found* something, so a file with a finding can be freed while one with no result cannot.
  - *Options.* (a) No: it stays out until some scanner clears it or a readable copy is obtained. (b) Yes: two members, each with a reason, shown wherever the file is used. In a team of one, neither path has a second person; there only a second scanner can release.
  - *Recommendation:* (a) for the beta. It is your rule as written, a locked file could not be read anyway, and a team can add a second scanner. The contract can add (b) later without breaking anything. If the coordinator reads your ruling as already deciding this, a line telling you is enough.

## 8. Build risks

1. **K1 is a kernel change with notices to eight packages.** Do it before any contract here is written, or the gate will be a rule that nothing keeps.
2. **The gate must fail closed at three layers independently** (bytes, citation, search). One forgotten raw read defeats it. Give the raw blob handle to one package and let the compiler hold the rest.
3. **Withdrawal after use** is new: no old code or test takes text out of search. Acquisition, content, find and publication must each handle it; the coordinator should put it in all four surveys.
4. **Interrupted capture.** Most of old `acquisition` R95-R124 are repairs to half-finished fetches, renders and uploads. Design the job row first, and test by stopping at every step.
5. **Hostile input before the verdict.** HTML scanning and archive listing run on unscanned bytes inside the main program. Both foundations were hardened by blind checks (item 308); capture must add no parser of its own.
6. **Presenting as the member.** Sending a browser's identification from a server changes what sites answer. Compressed encodings, cookies and conditional headers must stay honest: no other browser header is invented to match (`dn5xhj`).
7. **`FetchedDirect.servedBy` against the host.** `chain.ts` marks authority undetermined unless the server *is* the host. If capture passes a CDN's name or a `Server` header, every ordinary page becomes undetermined and raises a task. Pass the final address's host.
8. **The scanner is a container.** Workerd tests can only stub it. Plan one real end-to-end check outside the package suite.
9. **Estimates.** The fetch and capture shares of `acquisition` were judged from its requirements and file list, not by reading all 4,485 lines.

## 9. What was not read

- `acquisition/index.mjs`, `capture/index.mjs` and `file-safety/index.mjs` beyond their heads, imports and cited lines; `browserrender.mjs`, `render.mjs`; `screens-intake`'s layout (only its op names).
- The old requirements in full: their numbered lines were read cut short (about 170 to 360 characters each), doorbell's R13-R18 in full.
- The old tests: only their names and sizes. The scanner's adapters: only its requirements and `limits.mjs`.
- Spec 02's numbered rules (lines 67-306), taken from the canon entries folded from them; its other parts were read except lines 1-66 and 307-324.
- The §6 items were read by number (284-308) and by search on this subject, many cut short.
- Sizes of built packages are line counts of `contract.ts` and `src/*.ts`.
