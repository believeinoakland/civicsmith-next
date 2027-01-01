# fl22-h: a court's order reaches nothing published

Committed on claude/sm-22-h (40be7376) in /home/user/sm-22-h. Not pushed, and no pull request opened.

## Done
- kernel/store: in the published scope `expunge` is reached on `unlawful_to_hold` alone (a plain comparison; `REACHES_EDITIONS` is gone). Any other ground, a court's order too, answers `table_unreachable`.
- kernel/store: `deletePublishedFile` takes `UnlawfulToHold` alone.
- kernel/record: the same comparison in `expungeableUnseen` (`DELETES_EDITIONS` is gone); any other ground answers `editions_stand`.
- Every citation of `mtb4xp` in packages/ and tools/ is out. `693q64` and `7jqj2r` stay.
- Kept as they were: `ExpungeGround`, `CourtOrder`, removal from the team's own record on an order, and how tombstones are written and read, so one of the published scope written before still reads (seen by reading the code; no case shows it).
- packages/kernel/store/CLAUDE.md says the one ground. Page: docs/engineering/slices/port/owed/fl22-h.md.

## Users, seen by grep
- No package calls `expunge` or `expungeHistory` in the published scope (slice/public-docket, slice/public-read, slice/publication).
- slice/publication alone calls `deletePublishedFile` (src/deletion.ts, src/dropping.ts), with `DeletionGround`, which is `unlawful_to_hold` alone. Nothing to mend there.

## Contract changes
- kernel/store `deletePublishedFile`: the ground's type and the comment. `expunge`, `FilesStand`, `deleteUnnamedFile`: comments alone.
- kernel/record-forms `EditionsStand`: the comment alone.
- kernel/record: its contract named nothing of this and is unchanged.
- `deleteUnnamedFile` was not among the items the task names. Its "deleted or not" spoke of an edition deleted whole, the like of the flaw; it now says "destroyed in it or not".
- Must act: none for each. `canon merged --dry-run`: no contract notice would be raised.
- Sizes: store 93597, record 66,237 (same), record-forms 35,579.

## Notices taken
n2qfkhbnv, ne7nsrbde, ntzaj0qr3, ndmq0sjcq, nm7pws44q, ne47fm3ct, nfgc61zfm. Still open: whoever lands the unit closes them with `canon notices-done <id> --by <pr>`.

## Technical decisions
1. `deletePublishedFile` still returns `GroundIncomplete`, and refuses with it any ground but the one, as a ground read back from a row and cast could be. slice/publication compares that code by name, so taking it out would not compile there and would make a fourth package change. Tradeoff: the code's own comment speaks of an order or demand left unnamed, so for this function it says less than exactly what is wrong; the function's comment says it. No typed caller can meet it.
2. `groundComplete` is private to src/expunge.ts now, since files.ts no longer asks it.

## Tests
- Three cases changed and renamed, none new: store expunge.cases.ts and files.cases.ts, record expunge.cases.ts.
- Taken out: record's published case no longer asks a blank order for `ground_incomplete`, as an order is now refused before that; two other record cases still show that code. The store's files case likewise asks a named order, refused.
- `pnpm check` on the three packages: 10 tasks passed, 0 failed. After it only two comments of kernel/store/contract.ts were rewrapped and the page reworded, so it was not run again; ci will run kernel/store for the changed file.
- slice/publication and slice/public-docket type-check (after the rewrap). Biome is clean.

## Left, not a fault
- OWED.md's row asking for a stated type on `FILE_PART_MIN` "with each package's next change" is not taken: this task changes only the items it names.

## Questions for Bob
None.
