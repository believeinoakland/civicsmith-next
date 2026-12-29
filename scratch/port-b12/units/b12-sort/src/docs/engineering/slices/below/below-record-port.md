# U1, `kernel/record`: what intake and the slices need of it

Branch `claude/below-record`. All six items of `slices/BELOW.md` U1 are made, contract first, with `substrate/norms` declaring what its own file names.

## What was done
1. **Use.** `registerUseReader`, one reader, given the document's id and its large files' digests (each once). `HeldBundle` gains `inUse` and `heldFor` (why not). `readPassage` refuses `document_not_in_use`, after sight, with `heldFor`. With no reader, or an answer of another shape, a bundle holding a large file is not in use (`uses_unreadable`).
2. **The captured original.** `Promotion.capture` states the path of a large file; later versions carry it. It shows on `DocumentVersion` (the file), `BundleView` and `Revision` (the path). `capture_unknown` refuses a path that is no large file.
3. **Per-file sight.** `registerFileReferences(hold, type, reader)`; `readFile` refuses `file_withheld` and `files_undeclared`. Norms registers for `norm.json`: passages, events, the superseded norm, the inquiry; it withholds a text kept inside the team from a non-member, and a norm whose proposal the call may not see.
4. **The projector.** `openProjector`, `projectedChanges`, `projectedBundle`.
5. **Focus.** `registerFocusReader(hold, type, reader)` and `focusOf(hold, bundle)`.
6. **Causes.** Said in the doc comments of `source_status` and `upstream_retraction`; no new cause.

## Tests
- Record: 143 pass as the runner counts them, each cases file as one: 117 kept, 26 added (21 cases in five files: `use`, `capture`, `files`, `focus`, `projector`). Two files' set-up or expected values changed for the new fields and `files_undeclared`; no assertion was weakened and none dropped.
- Norms: 133 pass, counted alike: 128 kept, 5 added (4 cases in `file.cases.ts`); its set-up registers a use reader.
- Every dependent type-checks. Their tests were not run.
- Old tests: none ported. The old code has no use reader, projector or per-file sight; its gate let reading start before the scan, which Bob's ruling of 17 December replaced.

## Contract changes and who uses the items
All are additive except where marked.
- `HeldBundle`: two fields. Used by every substrate package through `heldAndVisible`; none compares the whole value.
- `readPassage`: a new refusal and detail. Used by norms (an unread newer capture stays `null`) and analysis (**its citation of a held document is now refused `passage_unknown`**).
- `readFile`: two new refusals. **Not additive:** a file other than `bundle.md`, of a type with nothing registered, is given only through its owner's hold. Used by contracts (its own files, unaffected) and ties (captured documents' inline files: they read as not holding the value until the capturing package registers).
- `promote`: `capture_unknown`; `Promotion.capture` optional.
- `BundleView`, `Revision`, `DocumentVersion`: `capture`. `ScopesEmpty` also covers the projector.
- Tables: `versions.capture`, `feed.position`; new `roll` and `purged`; `feed_keys` and `purged` are exempt from purge.

## Owed by other packages
- **Test set-ups needing `registerUseReader(kernel, () => ({ use: "released" }))`:** analysis (its citing tests will fail in `ci` until then). Law, policies, standards, judgments and obligations hold large files too and need it once they ask `inUse`; none asserts on it today.
- **Contracts:** `registerFileReferences` for its bundle, so other packages may read its files.
- **Every owner of a team-wide type** (norms, contracts, provenance's, the slices'): `registerFocusReader`, answering `null` where its bundles name no project. Until then a hold check cannot tell, and purge is refused.
- **`intake/capture`:** always hold captured bytes as a large file, state `capture`, and register its files' references.
- **Analysis** (wave 2): a code of its own for `document_not_in_use`.
- **`kernel/store` (U2):** `write_order` is counted from the rows left, so a purge of the newest rows gives their numbers again, against its contract's promise. The feed no longer relies on it; other readers of `write_order` across a purge do. The record's two new tables also need an export class. The purge trigger relies on tables being cleared in the order declared; a test fails if that changes.

## Notices
None was open on either package.

## Decisions (technical)
- **Use is judged when `inUse` is read**, not when `heldAndVisible` returns. *Tradeoff:* a value that asks storage when read, against a further read on every sight check of every fact.
- **A citation is judged by the version cited**; a held bundle by its live version. An older released version stays citable while a new capture waits. A newer capture not released is named with `holds: null`.
- **Only a large file may be the captured original**, so inline captured bytes cannot pass as in use. *Tradeoff:* a small capture is never inline.
- **An undeclared type's files stay readable to its owner's hold.** The owner wrote them and answers for what it shows. *Tradeoff:* it rests on the owner, against breaking contracts, which reads its own files on every revision.
- **`bundle.md` is outside per-file sight**: `readBundle` answers all of it to the same callers.
- **A purge is seen by a trigger** on a one-row-per-bundle table, since the store clears tables without telling their owner. What stays is the bundle's id, its project and a number. *Tradeoff:* one more row for each bundle, against sweeping every id to find what is gone.
- **Feed positions are the record's own**, never reused after a purge. *Tradeoff:* one indexed read for each change.
- **Purges and expungings come before changes** in a page, so removed material does not wait behind a backlog.
- **The projector gives no file text**, since what a file names has a sight of its own.
- **`focusOf` takes no context**, as a purge has none; it is marked internal, as `changesForProjection` is. It answers deleted bundles too, whose history a purge clears.

## Questions (all technical; followed as recommended meanwhile)
- `aef3q8`: should the entry say that a change in a source's status covers a use withdrawn and a firmer identity, and an upstream retraction covers an edition superseded or withdrawn? Recommend yes, as decided in U1 item 6.
- `a19qth`: is a list of purged bundle ids, and the feed's key, a table an owner may declare exempt? Recommend yes: the ledger of issued ids already outlives a purge, and neither holds content.
- `pksm4g`: is one projector enough? Recommend yes while find is the only consumer; a second would need a name on each.

## Fixes
After the blind verification (`below-record-verify.md`): 11 fixed, 2 rejected here. Record's tests: 149 pass (6 cases added). Norms is unchanged and was not run again.

- **V1, fixed.** The feed's last position is a counter in `feed_keys`, which no purge clears and, having no declared key, no expunging reaches.
- **V2, fixed in the record.** The refusal `document_not_in_use` also names the newest later capture and whether it holds the passage (`newer`). It stays a refusal, so a new citation of a withdrawn version is never let through. Norms' `withNewer` must read it (below).
- **V3, fixed.** A reference carrying both a document and an id is judged by both.
- **V4, fixed.** A use reader that throws reads as `uses_unreadable`, a focus reader that throws as `focus_unknown`.
- **V5, rejected here.** Real against `BELOW.md`'s rule, but closing it in the record alone breaks every contract `substrate/contracts` reads through its own hold. The contract states the exception; see the question below.
- **V6, fixed.** A migration that names another captured original, or gives it other bytes, is refused `capture_moved`: a migration captures nothing.
- **V7, fixed.** `mechanical_conformance` knows whether the capture moved, so `judge` finds what `promote` refuses.
- **V8, fixed.** The `roll` table is gone. A purge is seen by triggers on the live record and on `removed` (the bundles a gated deletion removed), and is told only when the bundle's versions are gone too. `focusOf` answers `focus_unknown` for a bundle whose versions are held and whose type is not.
- **V9, fixed in the record.** Neither the feed's position nor the purge notice depends any longer on the order the store clears tables in, so `kernel/store` need promise none.
- **V10, fixed.** The contract states large files as the capturing package's duty, and says `readFile` does not judge use.
- **V11, rejected.** `changesForProjection` predates this work, is marked internal, and its removal is not additive. Recommended below as a change of its own.
- **V12, fixed.** Cases added for each promise named.
- **V13, fixed.** Both comments laid out again.

This replaces what is said above of the `roll` table, of `purged` holding a feed position, and of the store's clearing order.

### Contract changes of the fixes
- `promote`: `capture_moved` (`CaptureMoved`).
- `readPassage`: the refusal's detail gains `newer`.
- Doc comments only: `UseReader`, `UsesUnreadable`, `registerUseReader`, `DocumentNotInUse`, `FileReference`, `readFile`, `FocusUnknown`, `Promotion`, `BundleView`, `FeedPosition`.

No other package's `contract.ts` uses a changed item; every dependent type-checks.

### Owed by other packages
- **Norms** (`src/norms.ts`, `withNewer`): on `document_not_in_use`, read `newer` from the refusal. Until then `newerCaptureHolds` is `null` there.
- **Ties** (`src/evidenced.ts`, `captureHolds`): ask `inUse` before reading a document's inline files as captured content.
- **`kernel/store` (U2):** an export class for the record's new tables `removed` and `purged` (never), not `roll`.

### Questions (technical)
- **V5:** may an undeclared type's files stay readable through its owner's hold until `contracts` registers its reader? Recommend yes, and that the change registering it removes the exception.
- **V11:** may `changesForProjection` be retired in favour of the projector? Recommend yes, in a change of its own.
