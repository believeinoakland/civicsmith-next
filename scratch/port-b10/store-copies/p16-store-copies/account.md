# p16-store-copies: account. Branch claude/p16-store-copies, c89e408b8, committed, not pushed. Nothing is left but to land it.

Done
- By the coordinator's later word, `complete_copy_only` isn't built. Taken out with it: `CompleteCopyOnly`, `ofCompleteCopy`, `TeamCopyKind`, their words, tests and lines in slice/export, slice/restore and app/plane. No table takes it. It waits for `qs50tj6m6`, which is still open.
- kernel/store: class `leaves_locked` (`LeavesLocked`), `LockedRow`, `OwnerLocked`. No reader of an export answers a row, a tombstone (withheld and counted) or a purge of such a table. A restoration takes no row of it, and `isNewCopy` doesn't count its rows. A derivable or full-text table made from a withheld one must state a class that withholds as much (`TableDeclaration`).
- Item 606: comments of `deletePublishedFile`, `FilesStand`, `expunge` and `PublishedFiles`, and the titles cited (`mtb4xp`, `693q64` added). No code had to change: both grounds stay.
- slice/export: such a table is stated as carried `none`, with its class. A manifest saying so is read, and a row of one is `withheld_carried`. New `carriedAs` is the one place that says how a class is carried; app/plane's `ownCivicsmith` and slice/restore ask it.
- slice/restore: such a table needs no reading and comes back as `never_leaves`. edge/words: words for the class; `rows_withheld` and `never_leaves` no longer say "never".
- Tests: kernel/store, one case for the class (rows, tombstone, purge, restoration) and its line in `tables.test.ts`; slice/export, one that a copy names such a table with no row, one that a check finds a row of it.

Checks
- `pnpm check` of the five packages: 146 tasks passed. An earlier run failed on a missed rename in `exportPurges`, mended before the commit.
- `pnpm typecheck` of every package: 158 passed. Biome is clean on the five folders; the key lists are current.
- `origin/main` has moved since (#554, ui/subjects and edge/words). It merges without conflict by `git merge-tree`; I did not merge it or test the two together.
- kernel/store's contract is 89,584 bytes (85,496 before, limit 100,000).

Contract changes and users
- kernel/store: `LeavesLocked`, `LockedRow`, `OwnerLocked` new; `ExportClass` widened; comments alone on `NeverExported`, `TableDeclaration`, `RowsWithheld`, `exportTombstones`, `exportPurges`, `isNewCopy`, `OwnerReadings` and the four of item 606.
- slice/export: `carriedAs` new; `TableStated` (so `TableExpected`) widened; comments of `takeMarkers`, `exportProgress`.
- slice/restore: comments of `NotCarried`, `beginRestoration`.
- Must act: substrate/people alone (`LeavesLocked`, `OwnerLocked`). `canon merged --dry-run` raises that one notice and no other.

Notices to close with `canon notices-done ... --by <number>`: `nth26ce81`, `n7amrn1aa`, `nmzqnvn2k`, `nr81awws3` (kernel/store), `npkpqvx27` (app/plane). The first two are met without the other class: the entries ask only that a source's tables and the link leave locked, or in a reduced copy with no rows. If Bob answers `qs50tj6m6` otherwise than option 1, a fold of `j69h1r` raises its own notice. The notices of slice/export and slice/restore on item 556 stay open, for the next unit.

Changes to the page's words
- `NeverExported`: "Such as secrets, and digests of secrets", since tables of words that may name a giver still keep `never`.
- `LeavesLocked`: "no row of it outside those parts", since the parts are in the copy.
- `RowsWithheld`, `exportTombstones`, `exportPurges`: name the two classes, there being no reader of a complete copy.

Technical decisions
- `carriedAs` stands in slice/export's contract, not kernel/store's: how a copy states a table is the export's. Tradeoff: slice/restore and app/plane use one more item of it.
- A class changed to `leaves_locked` while an export runs is told as `never` is (`uncarried`). Tradeoff: no word of its own for it.
- `never_leaves` serves both classes in slice/restore until the next unit. Tradeoff: a reader sees the class only in the manifest.

Waiting for `qs50tj6m6`, on the unit's page: tables of kernel/provenance, intake/capture, intake/review, intake/sources, intake/source-parts. No new question for Bob.
