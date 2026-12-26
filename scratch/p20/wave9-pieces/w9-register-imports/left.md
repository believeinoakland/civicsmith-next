# slice/register-imports: parts 1 and 2 of 3 are written (branch claude/w9-register-imports)
Merged in once: origin/claude/w8-following-family (34f7633be). What it changed in the old slice/registers stays deleted, unopened. Merge that branch again once it has main's 806 and 807.
Run: 26 tests pass (test/plans, imports, moves; about 1 min); package and tests type-check; biome clean; the key list is as the canon says. `pnpm check` is not run: the last writer's.

## Built (packages/slice/register-imports/src; the map is in CLAUDE.md)
Part 1: tables, moves, runs, reading, plans, asking, settled, source, aside, state, start. Part 2:
- keeping.ts: `keeps` (one kept file a step, `run.kept` numbers them), `verdictOn`, `judged`. imports.ts: every act on an import; `readingIn` begins a reading, whoever begins it; `confirmedFor`; `dayRefused` (askForAlert can use it). told.ts: `importAs`, `readingAs`, the pages. watching.ts: `forbids`, `forbidden`, `watchedNow`, `turnOf`, `unwatchedIn`, `endWatching` (upkeep). bundles.ts: `begunIn`, `changedIn`, for alerts too. words.ts: expunging and its feed.
- reading.ts: `before` says when a source may be asked "unchanged"; `Turn` is exported.
- tables.ts: reading/count `kept`; run_file `served`, `unchanged`; work `waits`; words_expunged (exported), under_hold (never) names an act of it.

## Part 3 must
- `registerInterestTurns` fills `state.turns` (slot exists; until then a watched import says `{ next: null, runs: true }`).
- `interestSource`: standing = watched imports with `watchedNow` null; `read` begins by `readingIn(... because: "watched", confirmed: confirmedFor(...), stated and reasons empty)`, then `advance` with a budget of one stretch; keep `counted` with the reading it begins (needs a column) and answer an ended one alike under it (coordinator's (a)); `unchanged` where every file of the run has `unchanged`. A paused run has `WORK.waits` ("runs", "browser", "verdict") and is due a day later at the latest.
- The mandate for the kind `follow`: following names an interest in the order; ours asks as `register`, act the import.
- setStandingEnd and takeOverStanding have the alert's branch already, never run: they read the table `alert` (`state` = 'standing') and change its bundle, which askForAlert must create with `begunIn(ALERT_BUNDLE, to "standing")`. The upkeep ends imports alone: alerts whose last day passed are part 3's.
- register-alerts; IMPORT_ENDED for a count's end too; producers of REGISTERS_ITEMS in start.ts; resting (`run.document` of both kinds); standingBehind.
- Rebuild: a reading under way needs a row in `work` again (register read by registerRead; none: cut `register_changed`), its file begun anew where `CAN_BEGIN_ANEW`; one that was `keeping` has lost what was set aside: move it by `stale`'s way or cut it. `run.kept` travels. under_hold positions go on past the last given.
- readings.ts: words_expunged, import, import_covers, reading(+_file), asked, alert, alert_service travel.
- The tests' world has standing acts now, over its own fetch, sign-ins and attestations; `following`, `work`, `items` still throw. tools/world-following goes on top: calendar, norms and obligations must not start tools/world's own capture.

## Contract
No item changed. Gaps, left and reported (owed/w9-register-imports.md): `AskedOfFile.open` needs `hidden: HiddenReader` in the start (meanwhile only a team's import counts as open). `readImportAgain` has no `PeriodUnconfirmed`: where the register gained a part since, the reading is cut `period_unconfirmed` once its file is opened, before any row. A watched reading leaves out such a part where neither its name nor address says a period, since "never cut so" and "taken to cover what it says" leave no other way.

## Notices
None closed. Met with parts 1 and 2: n40j35hz8, n9ka54wtx, nwahwd564, np8nd3zgk, ndxc5gnx7, ngfk4knp9, neef2n7at, n5xgxk5p4, Unwatchable of ndq3mkvfv. nsf1swrdj: the acts of parts 1 and 2; the alerts and proposals are part 3's.

## Decisions (tradeoff)
Part 1's, still so: rows set aside are pieces by RowKnown; a turn reads 8 MiB; a source that serves only whole is read up to 32 MiB (a run says `source_whole` at once by the size stated); a plan opens at most 3 files; answers for one number only where the register has one part; failures wait 1, 5, 15, 60 minutes; a claim lasts 15.
- A reading is cut `held_from_use` only by causes that last; with a scanner that doesn't answer it waits (it may wait long, and says `awaiting_verdict`).
- A source is asked "unchanged" only where no other reading brought in or moved a row of the part since; never where headings have an address of their own (a full read more, now and then).
- Whether an import is watched is judged afresh and written by a daily upkeep, so between the two a cause that goes again within a day leaves it watched.
- Taking the watch off stops a reading that the watch began. Setting it on again when it is on changes nothing.
- A run at which the program throws waits an hour, and the others go on.
- Two readings of one import never begin at one instant (1 ms is added).
- A second import of what stands, while its reading is under way, leaves what was confirmed as it was, and says so by `covers`.
- The kept files' bound counts what is set aside, which is larger than the file, so files are somewhat smaller than they might be.
Questions for Bob: none.
