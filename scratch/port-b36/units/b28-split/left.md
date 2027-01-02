# Left of b28-split (head fad3a48c8, pushed)

1. Arch folds entry.md. Then `canon package-keys packages/substrate/event-forms`, biome, commit. Before that `package-keys --check` is red: "no package entry is titled for packages/substrate/event-forms".
2. `canon merged --dry-run` names four "who must act is not stated" (slice/action-dates, slice/plans, slice/steps, substrate/time). By tools/canon/cli/stated.mjs the one cause is the line for `substrate/event-forms` in docs/engineering/slices/port/owed/sm-b28-split.md: a package without an entry can't be read, and such a line is counted against every contract changed. It should go with the fold; run the dry run once more then.
3. origin/main is 2 commits ahead of this branch; not taken in.

## To run (none was run)
- packages/edge/words (test/read.ts and a dependency changed; its suite reads every contract)
- packages/app/plane test/names.test.ts
- packages/substrate/time (its contract's text changed)
