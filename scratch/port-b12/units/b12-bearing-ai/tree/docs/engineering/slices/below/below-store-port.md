# `kernel/store`: section U2 of `BELOW.md`

A change to a merged package, on `claude/below-store`: the blob role, export classes, a claim by key, full text. The contract is its own first commit.

## What was done

- **Files** (`src/files.ts`). `openFiles(binding, name, kind)` gives the captured or the published store, one type; `fileKey` alone composes a key, `<team>/<captured|published>/<digest>`, so the two stay apart even in one bucket, and so do two instances. `putFile` (the bucket checks the digest), `beginFile`, `putFilePart`, `completeFile`, `abandonFile` (the digest is taken over the parts and checked before the whole takes its key), `hasFile` (`null` when unknown, the record's `BytesProbe` answer), `fileSize`, `readFile` by range, `deleteFile` (captured only).
- **Export classes** (`src/tables.ts`, `src/export.ts`). `declareTable` requires `exportClass` (absent or unknown throws, as a wrong mode does) and takes `derivedFrom`. `nameExporter` gives one package `exportTables`, `exportRows` and `exportTombstones`.
- **Claims** (`src/claims.ts`). `acquireClaim`, `releaseClaim`.
- **Full text** (`src/fulltext.ts`). Measured in workerd: after a delete the word stays in the index's `_data` and `_idx`; with `secure-delete` on it stays in `_idx`, and `optimize` then does nothing. Only `rebuild` clears both every time. So the store rebuilds the package's full-text tables in the scope, once, at the end of a transaction that expunged and in a purge that cleared rows (always, in a whole-store purge).
- `tools/workers-test`: a case is given `FILES`, an R2 bucket (one line in the runtime's options, one case, README).

## Export classes stated (161 tables)

- **Never (18):** authority `invitations`, `claim`, `doors`; credentials `passwords`, `sessions`, `reset_links`, `recovery_codes`, `ai_credentials`, `attempts`, `attempt_key`; record `feed_keys`; organisations `tie_disclosure`, `tie_noticed`, `source_link`, `source_link_replaced`, and, because they mix rows, `line`, `line_withdrawal`, `person_fact`.
- **Administrators only (16):** authority `member_events`, `additions`, `endorsements`, `removal_votes`, `history`, `owner_votes`; credentials `keys`, `runs`; organisations `tie_attestation`, `check_version`, `check_switch`, `check_gate`, `check_result`, `check_count` (its own `EXPORT_CLASSES`); money `detector_result` and analysis `pattern_result` (withheld from members while unmeasured).
- **Derivable, travelling as their rule (2):** record `edges` (from `bundles`, `versions`, `texts`); time `event_when` (from `attestation`, `choice`, `dated_fact`).
- **Exported:** every other table of record, provenance, authority, instance, norms, money, time, entities, ties, organisations, contracts, obligations, analysis and judgments.

## Tests

- Old tests triaged by name and kept as behaviour (17, rewritten to the contract): `evidence-parts` 4 (one object from parts, wrong digest leaves nothing, the bucket's own refusal, already held), `evidence-range` 3, `record-core` R38, the uploads in parts of `g127f-t51` 5 (digest over all the parts, state taken up again after a loss, abandoned, already held, a part under the minimum), `corpus-export/tables` 4 (classes, derivable, pages in key order resumed alone, tombstones). They were not run on the old code.
- Dropped: refusal sentences and rows; an upload's sessions, expiry, member and size ceiling (`intake/capture`'s); the manifest, fingerprints and verifier (`slice/export`'s); the `fts5` triggers and searches (`slice/content`'s).
- Added: 37 (3 in Node for files, 2 for declarations; in workerd 11 for files, 8 for export, 7 for full text, 4 for claims, 1 for binding; 1 for the harness). Every new refusal code is tested. No assertion was changed; existing declarations in tests gained `exportClass`.

## Contract changes and their users

1. `declareTable`, `TableDeclaration`: `exportClass` required, `derivedFrom` optional. Users: the fifteen packages above, and tests of ops and dimension; all updated here.
2. `bindPackage`, `bindEveryScope`: new refusal `source_undeclared`; `migration_failed` also covers a virtual table the store cannot clear. Users: the composition root, and tests' support; none lists the codes, so none changed.
3. `expunge`, `purge`: signatures unchanged, a promise added on `TableDeclaration`.
4. New items only: files, claims, the exporter.

Notices taken: none were open.

## Decisions (technical, items 208 and 243)

1. **Rebuild, not `optimize` or `secure-delete`.** Tradeoff: each expunging costs as much as the whole index. Find or content should shard its index if it grows large.
2. **An index over another table's rows must index every row of a table of its own package and say it derives from it**, or its binding fails. Tradeoff: no partial index; without it a rebuild would add rows, or a word would outlive its row, or a withheld row would leave through its index.
3. **A claim is refused to its own holder's second run**, unlike a lease. Two firings act under one name (`c4p7nt`). Tradeoff: no renewal; a term must outlast the run.
4. **Published files are never deleted** (`files_stand`), as published tables are beyond expunging (`7jqj2r`).
5. **An upload in parts is a value its owner keeps**, not a row of the store's. Tradeoff: capture stores it (its parts' tags grow it; a 5 GB file at 5 MiB a part is about 1,000 parts), but the store holds nothing about files.
6. **A page of rows** is at most 1,000 rows and 256 KiB, the old measured bounds. Position text is bound to its table. Null keys are handled; the old pager lost their rows.
7. **A tombstone in a `never` table is withheld and counted**: a source link's key is the source and the person (`xvmk0h`).
8. The project scope's part holds every project's rows, since the store cannot tell a row's project.
9. Cursor and run tables are exported: they hold no secret, and the rule makes "exported" the rest.

## What another package must change

- **`substrate/organisations`**: keep members' declared ties (and their withdrawals) and addresses and contacts in tables of their own, so lines and person facts can be exported. Until then a full export lacks every line and person fact, which `k0cnxx` does not allow. Must be done before `slice/export`.
- **`kernel/provenance` (U6)**: a giver or unnamed sender is a source's detail; it needs a table of its own classed `never`, not a column of `receipts`.
- **Every new kernel table of this batch** (U1, U3 to U5) must state a class; sealed secrets (U4) `never`.
- **Composition root**: bind one bucket as two stores and name `slice/export` as the exporter.
- **Canon links** (for `package-keys`): `gas6th` should implement `ddhejm`, `j69h1r`, `pz0s2d`, `p3qz7g`, `c4p7nt`; not folded here.

## Questions

1. `2tmbhk` (technical). By my knowledge of the platform, not checked here, a storage object can be restored to any point of the last 30 days, so expunged rows remain recoverable by the account's holder for that time; the store cannot change it. Recommendation: state it as a platform fact beside `2tmbhk`, and have the expunging's words say so.
2. `j69h1r` (technical). The store's own tables are not declared, so the ledger of issued ids and the commit log do not travel. Recommendation: leave it; an importing copy records each id it takes with `recordId`.

A platform trait to know: a transaction that both creates a full-text table and writes to it cannot be undone; workerd fails the object. A migration should create an index in one step and never fill it in a step that may fail.

## Fixes

After the blind verification (`below-store-verify.md`). Eleven findings fixed; V9 is real and belongs to another package.

- **V1, fixed.** Binding has the engine read the index's source, the same read a rebuild makes, so a missing column or row number fails it. Indexes are now judged at every binding, not only when their own migrations ran, so a rename in the source table alone fails it too.
- **V2, fixed.** Bytes given under a digest already held are hashed and refused `digest_mismatch` when they are not its own.
- **V3, fixed in the contract.** `deleteFile` says the caller first abandons every open upload of the digest. The store keeps no list of uploads, and the bucket's binding offers none, so it cannot do this itself.
- **V4, fixed.** Column names are quoted and matched to the table's own spelling, declared key columns the table lacks are left out of the order, and the row number is read by a name no column hides. A position holds each value's type and exact text, so infinite and very large numbers end. A table whose columns hide all three row-number names fails its binding, since its rows could not be told apart.
- **V5, fixed.** Tables derived from each other, by any number of steps, are `source_undeclared`.
- **V6, fixed as far as the store can.** An empty stream's snapshot is accepted only for an upload of no parts, and no other for one. The contract says the digest's promise rests on the upload coming back unchanged. The full comparison needs the byte count, which `kernel/grammar`'s contract does not offer: a snapshot is opaque text there.
- **V7, fixed.** A claim's or a lease's term that ends after the year 9999 is `term_malformed`.
- **V8, fixed.** `exportTombstones` refuses a malformed limit, answers `next: null` when none remain, and states its bound of 1,000. `tombstones` states its bound and its end; its behaviour is unchanged.
- **V9, not fixed here.** It is real, but `organisations`' contract, `src/declare.ts` and test are outside this task, which may change only its table declarations; `never` stands there. What it must change: say that lines and person facts are withheld until their tables are split, make `EXPORT_CLASSES` and its test agree with `src/tables.ts`, and use the store's `ExportClass`.
- **V10, fixed.** A test completes an upload one of whose parts was put again with other bytes: `upload_lost`, nothing held.
- **V11, fixed.** A mismatch is told only once the upload is dropped. When the bucket fails to drop it, the answer is `files_unavailable`, and completing again tells the mismatch.
- **V12, fixed.** The comment gives the reason for the bounds alone.

Contract changes: `exportTombstones` returns an `Outcome` of the new `ExportedTombstones`, whose `next` may be `null` (no package uses it yet). `migration_failed`, `source_undeclared`, `term_malformed`, `digest_mismatch` and `upload_malformed` are described anew, as are `tombstones`, `FileUpload`, `completeFile` and `deleteFile`; no signature of theirs changed, and no package's contract uses them.

Tests: 7 cases added and 7 extended, 147 in the package. The altered-position test builds its positions from the new form and tries more of them.
