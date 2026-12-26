# Left of six-counsel-packets, for whoever checks and lands

- The code, the tests, app/plane and edge/words are written and committed on claude/six-counsel-packets (pushed). It stands on origin/claude/six-filings at 6fba6d7b and origin/main at 896.
- Landing waits for claude/six-filings (order: after it, never before). First: `git fetch origin claude/six-filings main`, merge both in.
- Type errors that are in none of this unit's code, all from origin/main (895: `SlotMoved` of slice/case-checks asks for `expunged`) meeting branches written before it. So `pnpm check` can't pass the type checks yet; the errors go with these merges:
  - packages/slice/case-preparation/src/settling.ts:62 and its tests' world: mended on main by 903.
  - packages/slice/success-records/src/moved.ts:179: mended on origin/claude/six-success-records.
  - packages/app/plane/src/compose.ts:2261 (`registerDeterminations`, `movedAfter` lacks `expunged: false`): the lander of six-filings meets it too; one word.
  - packages/app/plane/src/dates.ts:30: `outwardActs` of slice/action-dates (its `movedAfter`) lacks `expunged`: for claude/w14-action-dates, or six-filings.
  Merging main (at 903) here conflicts in app/plane compose.ts and own.ts, slice/network/contract.ts and slice/projects' tests' world; six-filings' lander has the same four, so take its resolution.
- In this unit's merge of main, app/plane/src/compose.ts and tools/world-stances/src/reevaluating.ts were in conflict; six-filings' side was kept in both.
- After the merges: `pnpm check packages/slice/counsel-packets packages/app/plane`, then `packages/edge/words`. Run here so far: the package's tests (14 pass, also through `pnpm check`), edge/words' three test files (42 pass), app/plane's names and program tests (pass).
- slice/restore's test needs no change (the unit's page says why).
- To close on landing: ny5y1n583 (this package's share), nycr84pmv (its share). Open below it: ntgfk1rjj, slice/filings'.
- No stand-in for missing code is left; no flaw was found in slice/filings.
- The canon has the package's entry (1x7a5m) and the key lists fit. Nothing to fold.
