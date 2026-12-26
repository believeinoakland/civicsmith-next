# slice/register-imports: part 1 of 3 is written (branch claude/w9-register-imports)
Merged in once: origin/claude/w8-following-family (34f7633be). What it changed in the old slice/registers stays deleted, unopened. Merge that branch again once it has main's 806 and 807.
Run: 10 workerd cases (test/plans.test.ts, 42 s) and the walk of T1 (test/moves.test.ts) pass; package and tests type-check; biome clean. `pnpm check` is not run: the last writer's.

## Built (packages/slice/register-imports/src; the map is in CLAUDE.md)
- tables.ts: storage for ALL parts, laid out: import, import_covers, reading(+_file), asked, count(+_file), work, piece, look_owed, plan, plan_maker, alert, alert_service, service_key, work_asked, proposal, under_hold, kept. Nothing is merged, so change them freely. No table travels yet by a reading: src/readings.ts is still empty (part 3).
- moves.ts: T1 as data; `moveOf`. runs.ts: `beginRun`, `movedIn`/`moved` (every write of a run; needs the claim), `endedIn`, `begunAnewIn`, `isPartHeld`, `lookedIn`.
- reading.ts: `advance(state, ctx, run, budget, keepOn)`: to_do, arriving, aside, comparing, for readings too (`marks`: asked row, markRows, pieces "keep" set aside with `{known: n, keep: RowToKeep}`; written, never run).
- plans.ts: `askedFor` (every refusal of ImportRefused; importRegister and readImportAgain can use it), `planHeld`, `filesOf`, `planAs`. asking.ts: `asksByName`, `notWatched`, `alikeKey`, `filesFor`. settled.ts: `coversOf`, `settledRefused`, `reasonRefused` (web address refused), `betterOf`, `filesHeld`. state.ts: `sees`, `mayAct`, `running`, `importSeen`.
- start.ts: mandate, act reader, look authority, focus and release judge, registerImportsSeen, forgetter, two consumers, four ops. REGISTER_IMPORTS_BUNDLES, ALERT_KEY bound.

## Part 2 must
- Give `advance` a `keepOn` in consumers.ts for keeping, verdict, taking: `partStands` before `keepRows` too; `noteRead` in the commit that ends a reading whole; `keptOf` gives added/changed/behind. Without it a reading stops at `keeping`.
- `unchanged`: SourceBytes always asks with `unlessChanged: null` and throws on "unchanged"; the move `to_do -> unchanged` is in the table.
- Readings: run id in `reading.run`, owner the import. A paused reading waits a minute at a time (`waits`); make wake cheaper if wanted. `running` says why.
- importRegister: confirmed covers go to import_covers and run_file.confirmed with `shown` = what the plan's file said (`filesOf(plan).said`). Reason only of a file beside a better one the call sees. PlanStale: compare plan.stamp and covers. PlanCounting: `isUnderWay(plan.count)`.
- Bundles: declared (`register_import` watched/kept, `register_alert` standing/stopped); nothing is promoted yet. setWatched, last day (register-upkeep has no such step yet), takeOver, expungeRegisterWords: also clean `work.read` (`then` holds the register's name, source, address) and plans.
- A test for: a document expunged, or a kept file removed, while a run reads (forgetting.ts, never run); a register served only whole (source_whole); a period another than shown (period_unconfirmed).
## Part 3 must
- register-alerts consumer; IMPORT_ENDED for a count's end too; producers of REGISTERS_ITEMS registered in start.ts; readings, rebuild, resting (`run.document` of both kinds), standingBehind, following's side: (a) of the coordinator, an interest's source keeps the instant given to `read`.
- The tests' world (test/workers/world.ts) stands over tools/world without standing acts, following, work or items: `acts`, `following`, `work`, `items` throw when asked. A watched reading asks `fetchingPause` of `acts`. tools/world's fetch registers the unattended gate itself, so standing acts can't be started beside it: such a world is built by hand as in slice/watches' tests.

## Contract
No item changed. One gap, left and reported (owed/w9-register-imports.md): `AskedOfFile.open` needs to know which projects are hidden, and RegisterImportsStart has no such reader (2x4bv8, m3nb22). Meanwhile only the team's own imports count as open. Recommended: `hidden: HiddenReader`.
A second: `settledRefused` checks that a document named for a standing is held, not that it has the place (FileMisstated); `kernel/passages` could tell, by its readPassage, not tried. Part 2 should.

## Notices taken so far
None closed. Read: n40j35hz8, n9ka54wtx, nwahwd564, np8nd3zgk (ask nothing of the code but what the contract has), ndxc5gnx7, nsf1swrdj, ngfk4knp9 (part 1's share met; the rest is part 2's). neef2n7at met for counts.

## Decisions (tradeoff)
- Rows set aside are pieces sorted by RowKnown, read block by block and merged (one read for each piece a step; 1 GB is some 250 pieces).
- A turn reads 8 MiB, a stretch 4 MiB. A source that serves only whole is read in one go up to 32 MiB, else `source_whole` (a source with no strong entity tag and a bigger file must be captured by a member).
- An answer for one number is used only where the register has one part, since it doesn't say which part its rows are of (else the whole is read).
- A plan opens at most 3 files, 256 KB each; the rest is reckoned from them. `keeps` is always an estimate. `minutes` goes by the last 10 whole readings the call sees.
- A file of no known period is counted as all new. A count whose opened file says a period where the plan had none goes on by it.
- Prefill: whoever has a number of the register's goes first; those known by a name alone are then in `without`.
- Failures wait 1, 5, 15, 60 minutes; the fifth ends it. A claim lasts 15 minutes.
Questions for Bob: none.
