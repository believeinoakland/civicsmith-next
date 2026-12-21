# Port report: `kernel/store` (level 1)

Mode REDESIGN from the old `bio-plane/src/record-core` (the accessor's store parts) and `bio-plane/src/store-place.mjs`. Branch `claude/kernel-store`.

## What was ported

- `store-place.mjs` → `src/place.ts`, nearly as is: the eleven hints, the generation grammar, `~g<n>` on the object's name only, the hint passed at every obtaining.
- From `record-core`: tables declared by their owners (now with migrations, run per scope at binding), single-scope transactions (no nesting; a second package joins by value), id allocation (the four-digit counter never cut, the sixteen-character opaque tail drawn by rejection sampling, 64 tries, a ledger no purge clears, chosen ids recorded), leases, expunging with tombstones, purge of declared tables. Written fresh to the contract under `src/`.
- Not brought (other packages' or old process): bundles, files, history and the manifest, reads of them, the write counter and bookkeeping tally, settings, the derived cache, the store gate, audit, counts and stats, `afterCommit`, mint seeding, gated prefixes, the evidence store, `perItem`.

## Tests

Old tests shown passing on the old code: `record-core.test`, `t33`, `t35` (165 of 165, with the `platform-sqlite` preload); `store-place.test` 7 of 7 (its Miniflare case run from a scratch copy beside this repo's Miniflare, its options wrapped in `convertV4MiniflareOptions` for Miniflare 5; no assertion changed).

- **Kept and ported (38 of 207):** store-place 7 (hints, hint parsing, generation grammar, stubs without and with a hint, place equality, the real binding). record-core 17: allocation never reissued after purge, opaque redraw after purge, 64 collisions, unnamed actor, lease held and named, lease term and renewal, rollback of a transaction, a table declared twice, both purge forms, append-only under every write, release (three), migrations run once and brought forward, chosen ids recorded and spent. t33 13: the 10,000th id, opaque form (also for a legacy-sequential kind), fair draws, ledger after purge, exhaustion, declaration refusals (two), purge clears only declared-clear tables, expunge and its refusals, tombstones outlive purge and page, another package's table unreachable. t35 1: an unnamed actor.
- **Dropped (169):** words, rows and checks tables (R62 sentences, R80-R82, t46-t48); the write counter (r7, r8, r9); bundles, files, history, audit, counts, stats, settings, derived cache, store gate, perItem, ops, evidence, fixtures; gated prefixes and mint seeding.
- **Assertions changed on purpose (never weakened):** a nested `transact` now throws instead of joining as a savepoint (the contract's rule; joining is `joinTransaction`). "History is never expunged" (old R29) is reversed: `2tmbhk` has expunging reach history. "A rolled-back allocation spends nothing" is no longer asserted: the contract promises neither way.
- **Added:** 85 tests (17 in Node, 68 cases in workerd in 7 files). Every contract item and every refusal code of the store is tested. Total 92 with the suite wrappers.
- **`tools/workers-test` extended:** each case is now given the Worker's bindings, `CASES` (the namespace its objects run in), so the store can obtain a real object through `obtainStorageObject`. One new runtime case; README updated.

## Contract changes (for the coordinator's notice; signatures unchanged)

1. `sql`: a table stands as a bare identifier, so `${table}_by_state` names an index or trigger of that table, distinct per scope. Reason: index names are global in SQLite, and `bindEveryScope` runs the same migration in five scopes; without this a migration naming an index fails in the second.
2. `TableAppendOnly`: also refuses a row added other than through `append`. Reason: a plain `INSERT` skips the held-key check (`cwtj5p`) and leaves `write_order` unset, and `INSERT OR REPLACE` would silently delete a held row.
3. `storagePlace`, `obtainStorageObject`: name the bindings `STORE_LOCATION`, `STORE_GENERATION` and `STORE`. Reason: the Worker's configuration and `app/plane` depend on them; the contract did not say.
4. `openStore`: the binding is a storage object's own storage (`ctx.storage`).

## Decisions taken in building (technical, for the coordinator to fold under item 208)

- Tables are kept as `<scope>__<package>__<table>`; the store's own as `store__…`. Scopes never collide in one object, and a split moves names unchanged. Cost: long names.
- Append-only is enforced by engine triggers, lifted only by a permit the store holds while it appends, expunges, purges or migrates. Every path is covered, including CTEs and upserts; cost: three triggers per table.
- An exposure is read through a view of its promised columns, made on first use and dropped before the owner's migrations; an unexposed column and a write to an exposure are told from the engine's error. No SQL parser; cost: views in the schema.
- `read` undoes and refuses a statement that writes (`statement_refused`, engine code `SQLITE_READONLY`).
- Attribution: a transaction that wrote leaves one row (component, version, actor, instant) in its scope's `store__<scope>__commits`, which purge does not clear (declared tables only). No contract item reads it yet.
- `write_order` is one more than the table's highest; after the newest rows are purged or expunged a number may recur, the order of held rows never changes.
- The ledger keeps an id's stem (prefix, year, core) unique; the counter passes over a recorded id. A rolled-back allocation is undone with its transaction.
- Leases are kept per scope and not purged; releasing one's own expired lease clears it and answers `false`.
- The scheduler's memory is the storage object's key `store:scheduler-memory`; its holder is kept for the store's life, not stored.
- Tombstones are kept per scope and listed through a project handle for that project only; a page holds at most 1,000. A position that is not a whole number of zero or more reads from the start, and a limit that is not a positive whole number reads nothing.
- Purge reports every declared table (exempt ones, and tables with no bundle column in a one-bundle purge, as 0); a table kept in every scope is reported once, summed. A hold check that throws or answers a non-boolean is `hold_unknown`.
- Stored data ahead of the declared steps is `migration_failed`. An actor of spaces only is unnamed. A bigint past the safe integers cannot be bound: `row_malformed` in `append` and `expunge`, `statement_refused` in a statement.

## Questions (technical; following the recommendation meanwhile)

1. `m86wyg`: the commit log is written but no contract item reads it. Add a reader when audit needs it, or leave attribution to `kernel/record`'s manifest and drop the log? Recommend keeping it and adding a reader with its first consumer.
2. `6zg5ny` / `f0tttn`: a lease lives in the scope of the handle that takes it, so two scopes could each lease one bundle. Recommend stating in `acquireLease`'s doc comment that a bundle is leased through a handle in its own scope (a contract change).
