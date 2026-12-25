# The store, the record, provenance and the export readings

Branch `claude/below3-store`. Three rows of `integration-contracts-l0.md`'s table are made (not the one on ids issued again). Tests of the eight changed packages pass; every dependent of `kernel/store` type-checks; Biome is clean.

## Done
- **`kernel/store`, purges.** `lastWholePurge(store)`: when a purge of the whole store last cleared the handle's scope, or `null`. `exportPurges(exporter, scope, after, limit)`: each purge of a scope, its form, instant and the tables that lost rows. A purge promises to clear a package's tables in declared order.
- **`kernel/store`, the hold on expunging.** `askHold(store, over, work)` asks the registered check and runs the act's work with the answer. `expunge` takes that answer: under a hold, or when it cannot be told, the confidential ground is refused; the others proceed, and `Tombstone.hold` keeps what was answered.
- **`kernel/record`.** `purgedBundle(hold, id)`: `{ openToTeam }`, or `null` for an id no purge cleared. `RECORD_READINGS`.
- **`kernel/provenance`.** Route `own_browser`: received, two stated hops, with when it began, the means and whose account. Tables `givers` (with custody notes) and `directions` (both `never`); `receipts` is now `exported` and says only that such a thing is withheld. Reads put them back whole. `PROVENANCE_READINGS`.
- **Readings** in `kernel/authority`, `credentials`, `instance`. The other kernel packages declare no table.

## Tests
Runner's counts: store 152, record 178, provenance 95, authority 103, credentials 102, instance 41, organisations 85.
- Old tests: kept 0, dropped 0 for these rows. The old program never asked a hold before an expunging, kept no purge instant and had no such readings. Its tests of purge holds (`action-holds` R9) and tombstones (`record-core` R79) were ported before.
- Added, 20 cases: store 5, record 7, provenance 4, one each in authority, credentials, instance and organisations.
- Existing expunging cases now ask the hold. In a few store cases the ground became `unlawful_to_hold`, since no check is registered there and none of them tests the ground.

## Contract changes and their users
| Item | Change | Users |
|---|---|---|
| store `expunge` | a sixth argument; `hold_in_place`, `hold_unknown` | record, provenance, organisations (all changed here) |
| store `Tombstone`, `ExportedTombstone` | gain `hold` | record, provenance; `slice/export` |
| store `NamedBytes`, `HistoryEntry`, `RowNames`, `RowSays`, `TableReading`, `MarkerAccounts`, `OwnerReadings` | moved from `slice/export`, which imports `OwnerReadings` | `slice/export`; every owner of a table |
| `TableReading.read` | also given the scope | record |
| record `HistoryExpunging`, provenance `DocumentExpunging` | gain `hold`; the two refusals | none yet (`intake/capture`) |
| provenance `ReceivedSource`, `Received`, `Observation` | gain the member's own browser | none reads them exhaustively |
| organisations `expunge` | the two refusals | none |

Why the readings moved: a kernel package cannot import from a slice.

## Notices taken
- On `kernel/store`: `n0fe3qqwr` and `n767em0vf` need no code; `njt3rhq0a` and `nt3r6qpta` are the hold on expunging.
- On record and provenance: `nkpyxcmk5`, `n9g9yfarh`, `nbfjjeeb7` were taken by `claude/below2` and need nothing more here.

## Decisions (technical), each with its tradeoff
1. **The hold's answer is valid only while the work given to `askHold` runs,** in the turn the answer comes, so nothing can place a hold between. *Cost:* the caller opens its transaction inside a function.
2. **An answer covers one bundle's rows; rows of no bundle need the whole store asked.** Giving the wrong one throws. *Cost:* see question 1.
3. **The tombstone keeps what was asked and whether a hold stood, not which hold,** since the check answers yes or no. The holds' owner finds it by bundle and instant, and tells whoever placed it.
4. **`bundleHistory` does not show that a hold stood:** its reader may not see what the hold was placed on.
5. **`exportPurges` leaves out tables that never leave, uncounted,** and names no bundle.
6. **Openness is marked by the record's purge triggers,** which read the restriction and release before the purge clears them. *Cost:* it rests on the order the record declares its tables in.
7. **Custody notes are withheld with the giver,** since they often name them. *Cost:* a copy lacks them.
8. **The directing act never leaves,** the hidden project's included. *Cost:* a copy says "under standing intent" and not which sweep.
9. **A fetch in one's own browser is two hops** (the member, then the publisher on their word), as an archive's is, since a chain runs back to the origin. `fetch.md` speaks of one hop.
10. **The record's large files are captured files, and in the published scope published ones.**

## Limits
- The register cannot tell a capture held inline in the record. An export would name its file as absent, a remark and not a fault. `intake/capture` should put every capture's bytes in the captured store.
- Until the owner of holds registers its check, every confidential expunging is refused.

## Questions (technical; the recommendation is followed meanwhile)
1. `5qbxm3`: a line, claim, person fact or source link belongs to no bundle, so in `substrate/organisations` any hold in the team stops a confidential expunging of any of them. Recommend keeping it, as `6v3f9w` does for what cannot be determined. Members will meet this refusal, so Bob should be told of it.
2. `y1p6hn` with `5cnh6y`: may the directing act travel for administrators only? Recommend no.

## For others
- `slice/looks`: read `lastWholePurge` for `LogOpened.since` and `purgedBundle` for a purged document; `expungeWords` gains the two refusals.
- `slice/export`: read `exportPurges` from the position held when a table's first page was taken.
- `intake/capture`: record a `HandOver` as `own_browser`; expunge inside `askHold` on the document.
- Every package above the kernel with a table still states its readings.
- Not done, being no row here: tombstones read by table and key (`BELOW.md`).

## Fixes
From the blind check (`store-verify.md`): 8 fixed, none rejected. Where this section differs from what stands above, this section holds. Runner's counts now: store 155, record 178, provenance 95.

- **V1, fixed.** Custody notes are withheld whoever brought the material, and of a record made or obtained in person so are the member's words on the setting and their attestation; its row keeps only that a member attested it. `givers` holds them (`name` may be null; new column `attested`), for files cut from such a container too. *Cost:* a copy lacks the custody `y8kt8x` asks for; `xvmk0h` outweighs it.
- **V2, fixed.** A purge of one bundle that cleared only rows that never leave is not given; the page reads past it.
- **V3, fixed.** The store compares the rows written in the storage object before the check is asked and when it answers. Where any was, it asks again, up to five times, then takes the answer as `null`. `purge` does the same. *Cost:* a confidential expunging or a purge may be refused as `hold_unknown` while the object is written without pause. A hold kept in another storage object can still be placed there after its answer.
- **V4, fixed in the contracts.** The store's `expunge` says that word is owed, to whom, and that the package that keeps the holds gives it, reading the tombstones; the record, provenance and organisations point there. That package is not built, so no one is told yet.
- **V5, fixed.** `purgedBundle` says that whatever names a purged bundle is withheld from every member, open to the team or not. `openToTeam` stays.
- **V6, fixed.** `ExportedTombstone` leaves out `hold`, as `bundleHistory` does. *Cost:* a copy does not say that an expunging went ahead under a hold; the team's own tombstone does.
- **V7, fixed.** Both titles rewritten, and `tm1shf`'s in provenance, which `canon stale` also named.
- **V8, fixed.** The test asserts that there are tombstones and what each says.

| Contract item | Change | Used by the contract of |
|---|---|---|
| store `ExportedTombstone` | no longer has `hold` (never on `main`) | `slice/export` |
| store `askHold`, `expunge`, `HoldCheck`, `exportPurges`; record `purgedBundle`, `expungeHistory`; provenance `expungeDocument`, `PROVENANCE_READINGS`; organisations `expunge` | what they promise, in words; no type changed | none needs a change but `slice/looks`, below |

For the coordinator:
1. `slice/looks`' `registerAuthority` still says a purged document open to the team counts as seen; `arfayn` now withholds it from every member. Once that is changed, nothing needs `openToTeam`. Recommend dropping it then.
2. The package that keeps the holds reads tombstones only in its own scope. To tell of an expunging in another, it needs a reader given by the composition root. Recommend settling that when its contract is written.
