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
- Technical: T1 the program that takes an export; T2 formats for people (`7bexns`); T3 renderings need the root of trust; T4 the act's rung. Recommendations are followed meanwhile.
