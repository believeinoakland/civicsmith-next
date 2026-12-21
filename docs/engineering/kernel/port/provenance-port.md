# Port report: `kernel/provenance` (level 4)

Mode RESHAPE (harvest map §6 items 197, 246-248). Old module: `bio-plane/src/provenance` (index, ops, checks, register-checks, releasable, schema).

## What was ported
- The register (`registerBytes`, `homeOf`), parts (`partsHeld`), receipts (`recordReceipt`, `receiptsOf`, `receiptsAt`), the member's determination (`determineAuthority`, `awaitingDetermination`), the raised queue (`undeterminedRaised`) and `weightOf`, under `src/`, bound in `contract.ts`.
- Reshaped: the old raw tables `register` and `captured_locators` are read only through functions; the register is written by `registerBytes` in the caller's transaction, not by a promotion step; one receipt per arrival replaces the old per-address interval row; the system builds every hop from a typed observation.
- Not brought: testimony (`testify`, the authored flag), origin declarations, capture grades (intake's), the version chain, reputation, listeners, the census and repairs of old rows, `releasableBundle`, the C-18 shape arms over `data/provenance.json` (intake's document format).
- Tables (corpus, all append-only, bundle column `document`, so a purge of the home takes its rows): `register`, `parts`, `receipts`, `determinations`, `raised`.
- Checks registered in `startProvenance`: `register_one_home` (gate, so the audit too; invariant 18; corpus), `register_bytes_held` (audit, invariant 12), `published_capture_stated` (gate, invariant 18, published scope; `r6x1v0`).

## Tests
- Old: 201 tests in `test/m/provenance`. Kept 20 (behaviour seen through the contract), dropped 181 (old internals, testimony, origins, grades, version chain, listeners, ops wiring, migrations of old rows, words).
- Kept tests shown passing on the old code: `R1`, `R2`, `R4`, `R72 (R2)`, `R74`, `R75`, `R7`, `R37`, `R65` (two), `R67`, `R80`, `R62` (two), `R59` (depth), `R51`, `R63` (later fetch), `R46` (C-18.9), `R16`, `R15` — 35/35 pass with `--test-name-pattern`; the 12 files holding them pass 114/114.
- Ported with the contract's shape; two kept tests changed meaning where the canon decides otherwise: a home that cannot be resolved is refused and answered `home_unresolved`, not re-registered (`e7qaa1`); only a purged home registers afresh (`tm1shf`).
- New: 45 cases in workerd (`test/workers/`: register 12, receipts 14, authority 10, checks 9), covering every item and every refusal code: `check_unregistered`, `op_not_owned`, `op_name_taken`, `document_unknown`, `container_unregistered`, `container_too_deep`, `home_held` (holder named and not), `parts_malformed`, `home_unresolved`, `row_unreadable`, `capture_unknown`, `determine_malformed`, `capture_unseen`, and the admission fences.
- `row_unreadable` and the publication check's codes for damaged receipts are reached by appending damaged rows through provenance's own store handle to the tables `PROVENANCE_PACKAGE` declares (fix of V15); nothing in the product writes one.
- `tools/workers-test` lacked nothing; it was not edited.

## Contract changes (for the coordinator to raise)
1. Added `PROVENANCE_PACKAGE: PackageDeclaration<CorpusScope>`: the composition root cannot bind provenance's tables to the store, ops and record without it (as `RECORD_PACKAGE`, `AUTHORITY_PACKAGE`).
2. `startProvenance(store, record, ops: PackageOps, clock: Clock)`, refusing also `op_not_owned` and `op_name_taken` (detail `heldBy`): `determineAuthority`'s handler can be provided only through an ops hold, and the receipt's "real instant" needs a clock.
3. `recordReceipt`'s doc comment: the depth is bounded by `found/runtime-limits`' archive depth (`boundOf("archive", "depth")`, 3), the figure the old `ARCHIVE_DEPTH_MAX` read. This closes the contract's open gap; `found/formats-container` is not a dependency.
4. Every `declare` became a binding (`export const x: <declared type> = xImpl`); no signature changed.
Both open notices (store `narswtghy`, record `ng9ck8r7e`) are met: statements through `sql`, rows only by `append`, migrations create only their own tables and indexes; checks are registered before the first call; provenance promotes nothing.

## Decisions (technical, left open by the canon)
- A home is fixed by its first row and never replaced; a row naming another document refuses, held or not. Tradeoff: a home lost by gated deletion stays undetermined until a purge.
- Parts: each registration by the home appends its list when it differs from the last, and the last list is the one read (as the old R74); an empty list means held whole. Superseded by the fix of V9.
- Binding: a direct fetch is `bound` over HTTPS, `stated` over HTTP; an archive's own hop `bound`, the publisher's `stated`; the cut from a container `bound` (read from held bytes); received, in-person and imported hops `stated`.
- Evidence is canonical JSON `{kind, …facts}` (in person: device or setting and attestation; unpacked: container and inner path), codes, never words.
- Hop `who`: the server, the archive, the address's host, the member (received, in person), the publisher; the system (the package's name as actor) for a cut and for an authority recorded at capture. Received and imported hops assert no served time (`at: null`).
- Only a direct capture with `hostAlone`, no other origins and served by the address's own host is determined (issuer that host, lower-cased); all else undetermined, naming a different server and every other origin, de-duplicated (fix of V3).
- An unpacked capture takes its container's chain from the container's visible receipt that was fetched, then shallowest, then oldest; it is fetched when that one was; its locator is the container's address plus `#innerPath`.
- Imported editions count as fetched (the system read them from an address).
- A determination is ordered against receipts by the last receipt number before it: it ends the wait of receipts before it, and is the source authority until a later receipt.
- Corroboration: a record's content is its latest registered capture and its authority that capture's last recorded, when determined; a record lacking either is counted in `unresolved`; each record counted once.
- The audit skips a capture the bundle holds inline, and probes parts, never the whole, for one held in parts. A part over the 8 MiB bound is undetermined without a read.
- Sight: each row keeps its document's project and reads apply the record's rule (`null` seen by all; skeleton out of sight). Corpus documents are team-wide, so it is `null` today.
- `determineAuthority`: interface only, rung `reasoned` (`bw2r6f`), no target, with a dry run.

## Questions (not raised; recommendation followed meanwhile)
1. `y0cd3w`, `qxqtgv` (technical): every captured document lives in the corpus and is team-wide, so `AuthorityRaised.project` is always `null` and the task can never name a project as its focus. Recommend: the task inbox derives the focus from the projects that cite the document when it is written.
2. `e7qaa1`, `tm1shf` (technical): the old code re-registered bytes whose home was gone for any reason; the canon allows it only for a purged home. Recommend: keep refusing (as built) and treat gated deletion as not freeing bytes.
3. `mfgg9y`, `3z3f4w` (technical): a file cut from a container whose authority was determined as its host is left undetermined, as the contract states. Recommend: keep, until intake shows the case is common.
4. `9hp1m2` (technical): the contract gives `recordReceipt` no refusal for the assistant's class. Recommend: rely on intake's authored ops, which ops fences from the assistant.

## Fixes (from the blind verification, `provenance-verify.md`)
Contract changes: `recordReceipt` refuses also `observation_malformed` (V5) and `capture_unhomed` (V10), and states that the issuer is the address's host; `ContainerUnregistered` also covers a container with no receipt the caller may see (V1); `registerBytes` states that the home's last list of parts is the one read (V9); `Corroboration` leaves out the capture's own documents, content and issuer (V7). No other package's contract uses provenance (`canon uses 7fkkct`). Cases: 56 in workerd (was 49).
- V1 fixed: a container whose chain cannot be read (no receipt the caller may see) is refused `container_unregistered`, read in the transaction, so depth, `fetched` and the route never restart from nothing; case added.
- V2 fixed in part: `published_capture_stated` declares `readsAcross: ["corpus"]`; that the read goes through provenance's handle rather than the record is V4's question.
- V3 fixed: the determined issuer is the host the address names, and only when that host served the bytes; another server is named as an other origin (`3z3f4w`, `1ar7x7`); case added.
- V4 rejected for now: meeting "reads only what it is given" needs kernel/record's seam to offer an owner's tables to its checks; raised as question `qmp8t2h9b` on `ta5ckm` (technical, for the coordinator).
- V5 fixed: an empty or blank address, server, archive, other origin, publisher or inner path is refused `observation_malformed` before anything is written; case added.
- V6 fixed: the op is provided before the checks are added, so a start refused for the op leaves nothing in the catalog and a corrected start succeeds; case added.
- V7 fixed: corroboration skips the capture's own documents and any record holding its content, and does not count the capture's own issuer as another authority (`1p9veb`, `ssxhct`); the case's expectation corrected from 2 to 1 authorities, and an edge to the capture's own document added.
- V8 rejected: whether parts reassemble to the whole hash is open in the canon (`kjq2q6`), and `5e2cyt` and the contract ask only that each part be present and verified.
- V9 fixed: parts are kept as numbered lists, the last stated by the home being the one read, and the register row no longer carries a count that could disagree; case added.
- V10 fixed: a receipt is recorded only under the document the register homes the capture at, else `capture_unhomed` (`jar177`, `pspvfz`); case added.
- V11 fixed: a case shows a receipt and its raised row undone when the caller's transaction is refused after `recordReceipt` succeeded.
- V12 fixed: a case covers `hostAlone` with other origins named.
- V13 rejected: provenance's hold is in the corpus, which is team-wide (`kgdkx4`; record's `onProject`), so no caller is hidden from a corpus row and `Homed`'s `document: null` cannot arise; the holder left unnamed is tested through a home that no longer resolves.
- V14 fixed: damaged receipts (empty chain, unattested hop, authority without basis, unreadable values) are appended through provenance's handle and each code is shown on publication.
- V15 fixed: the damaged register row is appended through the store's `append` on provenance's own handle, not past the store.
- V16 fixed: the comments restating `tm1shf`, `e7qaa1`, `h8jrre` and `3z3f4w` now say only how the code meets them.
- V17 fixed: raised rows and parts are read through the checked readers in `rows.ts`, `other_origins` is written with `canonicalJson`, and `must` is defined once.
