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
- `row_unreadable` is reached by writing a damaged row past the store (through its permit table) in the test; nothing in the product writes one.
- `tools/workers-test` lacked nothing; it was not edited.

## Contract changes (for the coordinator to raise)
1. Added `PROVENANCE_PACKAGE: PackageDeclaration<CorpusScope>`: the composition root cannot bind provenance's tables to the store, ops and record without it (as `RECORD_PACKAGE`, `AUTHORITY_PACKAGE`).
2. `startProvenance(store, record, ops: PackageOps, clock: Clock)`, refusing also `op_not_owned` and `op_name_taken` (detail `heldBy`): `determineAuthority`'s handler can be provided only through an ops hold, and the receipt's "real instant" needs a clock.
3. `recordReceipt`'s doc comment: the depth is bounded by `found/runtime-limits`' archive depth (`boundOf("archive", "depth")`, 3), the figure the old `ARCHIVE_DEPTH_MAX` read. This closes the contract's open gap; `found/formats-container` is not a dependency.
4. Every `declare` became a binding (`export const x: <declared type> = xImpl`); no signature changed.
Both open notices (store `narswtghy`, record `ng9ck8r7e`) are met: statements through `sql`, rows only by `append`, migrations create only their own tables and indexes; checks are registered before the first call; provenance promotes nothing.

## Decisions (technical, left open by the canon)
- A home is fixed by its first row and never replaced; a row naming another document refuses, held or not. Tradeoff: a home lost by gated deletion stays undetermined until a purge.
- Parts are recorded the first time a registration names them and never replaced; a revision naming other parts writes nothing. Tradeoff: no refusal tells the caller its list was not kept.
- Binding: a direct fetch is `bound` over HTTPS, `stated` over HTTP; an archive's own hop `bound`, the publisher's `stated`; the cut from a container `bound` (read from held bytes); received, in-person and imported hops `stated`.
- Evidence is canonical JSON `{kind, …facts}` (in person: device or setting and attestation; unpacked: container and inner path), codes, never words.
- Hop `who`: the server, the archive, the address's host, the member (received, in person), the publisher; the system (the package's name as actor) for a cut and for an authority recorded at capture. Received and imported hops assert no served time (`at: null`).
- Only a direct capture with `hostAlone` and no other origins is determined (issuer `servedBy`); all else undetermined, origins de-duplicated.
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
