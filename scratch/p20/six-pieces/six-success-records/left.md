# six-success-records: left by the writer of part 1 of 2 (the records)

Branch claude/six-success-records, worktree /home/user/six-success-records, begun from claude/six-determinations at 5d56b2a25 (nothing merged in since). Package: packages/slice/success-records. The unit's page: docs/engineering/slices/port/owed/six-success-records.md. How it is built: the package's CLAUDE.md, and the two tables in the head of src/state.ts (states; who answers each fact), for both parts.

**Built and bound:** SUCCESS_RECORDS_PACKAGE, _TYPES, _TEAM_TEXTS, _MAX, SUCCESS_ID, startSuccessRecords, recordSuccess, successRecords, readSuccess, successOf, registerOwnActs, carryOutcome, withdrawCarried, outcomesCarried, expungeFromSuccessRecords.
**Still declared, part 2's:** SUCCESS_RECORDS_READINGS, successRecordsRebuild, outcomesPublished, successesExpungedUnderHold, determinationsForCases.

**Files:** tables (all tables of both parts), state (State, OUTCOME_MOVES, HAPPENED, `tell` the feed, `placeAfter`, page positions), package, declare (ops), start, eyes (`readsProject`, `mayAct`, `Showing`), words, bundles, own-acts (`answerNow`, `ownActsOf` waits, `showsOtherwise` at once), evidence, successes, outcomes, expunging, values.

**For part 2**
- `outcomesPublished`: for each act `carriedHeld`, check project and case, `isPublished`, then `moveOutcome(state, tx, one, { stated: as })` in one transaction. The table has it: withdrawn -> published; published -> no change. The walk of the table by a test is yours.
- `movedAfter`: the feed `FEED` tells, by project, what happened (HAPPENED; `case_id` for an outcome, `what` the success or the carrying act). It leaves with no copy. Which cases a success concerns is found through CARRIED. `outcomeRefused` needs `outcomesGathered` (a promise) for a success; for a case use `outcomeStands` as it answers: where it is `null` the outcome waits, and never call `outcomeRefused`'s way for held findings (`standsOnHeld` is for members alone).
- `successesExpungedUnderHold`: UNDER_HOLD (position, act, over) joined with EXPUNGING (project, ground JSON, by_actor, at, hold "in_place"/"unknown").
- Rebuild: places in both feeds are made of the clock (`placeAfter`), so nothing has to be made again; no table is derived (`tables: []`). Readings: every table but FEED, UNDER_HOLD, KEPT travels and says nothing (SAYS_NOTHING, as tools/template/src/readings.ts).
- An outcome's day and evidence for a call: `outcomeSeen` in outcomes.ts (not exported yet).
- start has `norms`, `bindings`, `entities` unused so far: they are for `read`.
- Tests: test/workers/world.ts (slice/determinations real over tools/world-stances; `preparedOf`, `ownActsOf` stand in; `aboveOf` of world-stances opens a project); support.ts has `breach` (with `asked`, `determined`, `kept`), `harm`, `putRight`, `cured`, `carrying`. slice/case-checks' slot has to be stood in for. One file each: successes, outcomes, removing (15 to 60 s each on a loaded machine).
- For edge/words: acts record_success, success_records, read_success, carry_outcome, withdraw_carried, outcomes_carried, expunge_from_success_records; field facts as codes: says, sequence, cause, why, label, on, shown_by, figures, reason; facts size and bound as values; the record check's code not_from_its_acts is a defect and met by nobody.
- Merge origin/claude/six-determinations in first, as it then stands.

**Checked:** the three test files and the type check (package, test, test/workers) pass on what is pushed; biome clean; key list right. `pnpm check` not run: the last writer's.

**Contract changes:** none; items bound only. No code missing beneath, nothing waited for. kernel/provenance is a new dependency (what begins with a web address).

**Gap in the contract, left as it is and reported (BUILDERS 9):** `OutcomeCarried` has no `withheld`, against the head's rule "what is withheld" (98qhc1): what shows an outcome is left out for a reader who may not see it, and nothing says so. Recommended: `withheld: boolean` as on `SuccessShown` (`Showing.withheld` has it ready in `carriedShown`). Technical; users: none but edge/words. For the coordinator, before the landing.

**Notices** (they stand on slice/determinations): met here nxkdzv5js, na7x9y2ym (upper half), nep6pe2ba (focus of a success), njqy49t7d (classes of the tables; the readings are part 2's). nvw7c5mk3 is part 2's (`movedAfter`, `read`).

**Decisions, each with its tradeoff (all on the page):** only supporting legs show anything; a leg on our own published finding is judged by that question's answer now, untold where it has none; another team's finding is never our own act; a calculation, rule or occurrence is asked about by its own id; replacing a success cascades source_status to what cites it and settles the replaced one's flag; a harm carried on an earlier statement holds no more and the new statement may be carried beside it; whoever can't read the case's project is told that nothing waits; a cure is shown by what shows the later act.
Also: an answer that changed while it was being read refuses with own_acts_unreadable (the member asks again) rather than going round; a success's statement expunged doesn't stop it from being carried, since an outcome has words of its own.

**Questions for Bob:** none. **Faults found beneath:** none.
**What I read outside my package:** test/workers/world.ts and support.ts of slice/determinations, as the task has our world start as theirs, with a few of its cases for how they call; its source and contract file were not opened.
