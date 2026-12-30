# Report: the contract of `slice/export`

22 December 2026, branch `claude/contract-export`. Contract only.

## Done

- `packages/slice/export`: `contract.ts`, `CLAUDE.md` (keys generated), `package.json`, `tsconfig.json`, `test/tsconfig.json`; its reference in the root `tsconfig.json`, its entry in the lockfile.
- `docs/engineering/slices/contracts/export.md`: limits members meet, changes asked of other packages, decisions D1 to D9, questions.
- Type-checks, and Biome is clean. No test was run or written. `node --test` has nothing to find here until the builder adds tests.

## Two places the task differs from what was found

- The package did not exist (its canon entry `r8305x` did), so it was scaffolded; it had no `contract.ts` or `CLAUDE.md` to read.
- The task calls it pure. Only `readPage`, `readMarkers` and `verifyExport` are; the rest needs the store and ops, so its later tests need workerd as well as Node.

## Tests

Kept 0, dropped 0, added 0. The old suite (`bio-plane/test/m/corpus-export`, 11 files with its fixtures) was listed, not read: triage is the builder's. The old source and requirements were read.

## Contract changes and notices

No merged contract changed. No notice was open on `r8305x`. Nothing was raised on other packages; what they must add is tabled in `export.md`, for the coordinator to raise.

## Before it can be built

- `kernel/record` and `kernel/provenance` offer their readings; every other package with a table states its own.
- `substrate/organisations` and `kernel/provenance` split their mixed tables (already on the list in `integration-below.md`).
- `entities`, `time`, `money` and `organisations` offer reads that list their records, for renderings only.

## Decisions

D1 to D9 in `export.md`, with tradeoffs. Those most worth a second look: the manifest is made from what was handed over (D1); a package that states no readings stops every export (D4); renderings add four substrate dependencies (D7).

## Questions

- For Bob: B1, how a team puts its copy back. `r1vgyv` promises it, no entry designs it and no package owns it.
- Technical: T1 the program that takes an export; T2 formats for people (`7bexns`); T3 renderings need the root of trust; T4 the act's rung; T5 two canon entries against `cvdzrd`; T6 who tells teams what a captured root of trust costs. Recommendations are followed meanwhile.

## Fixes

From the blind verification (`export-verify.md`), 22 December 2026. Each finding was checked against the canon and `kernel/store`'s source. 21 fixed, 0 rejected; V8 and V12 also need `kernel/store` (tabled in `export.md`). No test was written or run: this is a contract round with no implementation, so none could fail. The package type-checks and Biome is clean.

- **V1, fixed.** `makeManifest` makes the manifest, the copy is checked against it, and `completeExport` seals exactly the one whose fingerprint it is given. A torn table is taken again alone before that.
- **V2, fixed.** `CheckGiven.expects` carries how each table is carried and its class (`TableExpected`); new findings `table_misstated`, and a remark `table_unexpected` for one the checker does not know.
- **V3, fixed.** `exportFiles` marks a file `removed` when no row taken names it any more; it is to be destroyed and leaves the manifest. `exportProgress` counts them.
- **V4, fixed.** Each table's reading states what its rows `say`, from which the order follows; the order is now advice, since mending takes tables out of it.
- **V5, fixed.** `takePage`, `makeManifest` and `completeExport` refuse `readings_unready`. A row its reader cannot read is counted in its page's entry and the counts. It is not refused: one bad row would then stop a team leaving (`k0cnxx`).
- **V6, fixed.** Every table whose rows travel is stated, one that names nothing included; `readingsUnready` (was `readingsMissing`) names each table unstated and each name the owner does not declare.
- **V7, fixed.** A scope's markers have `stale`, and are to be asked again before the manifest is made.
- **V8, fixed in the contract.** `removed` covers a purge of one bundle. It can be kept only once `kernel/store` tells the exporter of a purge.
- **V9, fixed.** Every verdict has `unchecked`: `fingerprint_unknown`, `tables_unknown`.
- **V10, fixed.** The class is in the page's entry, its body and `readPage`'s answer.
- **V11, fixed.** A rendering's part and its body name each party, place and parcel withheld, by record and code.
- **V12, fixed.** The request to `kernel/store` no longer asks for the ledger, and says what must not be told.
- **V13, fixed.** The log's entry answers the manifest's counts, which hold the absent files, and the markers taken so far.
- **V14, fixed.** New `range_out_of_order` and `position_unknown`; `total` is all that was found; reads of a copy answer `copy_lacks` or `copy_unreadable`, and the second gives no verdict; every verdict keeps its remarks.
- **V15, fixed.** A sealed manifest is answered for `MANIFEST_DAYS` after sealing, though the export has ended.
- **V16, fixed.** `readPage` states the form of each JavaScript type, negative zero included, and promises the value the store's reader gave, no more.
- **V17, fixed.** The four limits, and those these fixes add, are in `export.md`.
- **V18, fixed.** Accounted for in `export.md`, with T6 on which package says it.
- **V19, fixed.** `beginExport` cites `xtkpkf`; the tension is T5, for the coordinator.
- **V20, fixed.** The citation is gone.
- **V21, fixed.** `FILES_LISTED` and `LOG_PAGE`; a rendering's parts count from 0.

Contract changes are all in `slice/export`'s own contract, which no package's contract uses (`grep` of `packages/*/*/contract.ts`). No merged contract changed.
