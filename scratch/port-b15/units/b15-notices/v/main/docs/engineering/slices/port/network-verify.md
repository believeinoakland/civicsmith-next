# `slice/network`: the blind verification

22 December 2026, on `cc5ab52`. Paths are under `packages/slice/network/`. The package's own tests were not run. "Probed" means a case of my own run in workerd through a copy of `test/workers/support.ts`; the rest was found by reading. No week was found sealed twice, and no salt, root or closed line was found answered.

## Defects

**V1. A record whose focus is said late, after a stop, is left out of the seal and nobody is told.** `src/seal.ts:180, 190-194, 207-208`
- *Wrong:* after the three days each project is sealed in a commit of its own, and the week is closed in a later one. A run stopped between them starts again at `askFocus`, which asks the unsaid record again. If its owner now names a project already sealed, the line is given to that project, which is no longer owed a seal. The line is dropped at `close`. No row has `project IS NULL` any more, so `left_out` is not set.
- *Probed:* one question of unknown focus and one note; three days on, the run was stopped after the project's commit and the focus then said. After the next run `weeksToOpen` gives no week for the question, and `sealHealth().leftOut` is `null`.
- *Breaks:* contract, `startNetwork` ("the week is sealed without that record, and `sealHealth` says so"); `t6kyg6`.

**V2. One piece's failure hides another's progress, so the consumer is held with work left and no alarm.** `src/consumer.ts:36-39`
- *Wrong:* `runOnce` throws the first failure and loses `endedRows`. When sealing stopped for its budget and its wake (the week's end) did not advance, the scheduler reads the run as stuck.
- *Probed,* with `BUDGET` set to 1 in a copy: two weeks of work, a timestamp asking that throws. The third firing reports `held: ["weekly-seal"]` and `next: null`; the alarm is gone and 2026-W51 stays unsealed until something else arms it. Without the throw all is sealed in eight firings. As built it takes a backlog of over 20,000 items; the throw is what `timestampMade` gives today, being unbound.
- *Breaks:* contract, `startNetwork` ("A run that stops with work left reports that it ended rows"); `gcrkad`; the comment on `runOnce` ("so that the others are not held with it").

**V3. In a copy made from an export, sealed weeks are told as unsealed.** `src/health.ts:17-22`, `src/seal.ts:151-159`
- *Wrong:* the feeds' positions do not travel, so `oldestUngathered` finds the changes of weeks long closed, and neither place compares them with `kernel.closed()`.
- *Probed:* a week sealed and timestamped, twenty days later the derived tables emptied and network started again. Before its first run `sealHealth` gives `unsealed: { week: "2026-W50" }`, and `sealsBehind` tells the administrator `{ lacks: "seal", why: null }`. It lasts for as many firings as the reading again takes. By reading alone: with the projects unread, a closed week with a team-wide change is kept in the wait as the week in the way.
- *Breaks:* contract, `SealHealth` ("the oldest ended week not sealed") and `SealLate`.

**V4. `weeksToOpen` shows that something the caller can't see is holding a week.** `src/reads.ts:81-86`
- *Wrong:* while one week waits for the focus of an unseen record, no later week is gathered. The later week is then found through the caller's own changes and said to wait, though it waits for the unseen record alone.
- *Probed:* three weeks with a note of Ana's in each, the copy first run after the third. With a record restricted to the hidden project, its focus unsaid, she is told `through: "2026-W51"`; without it, `"2026-W52"`. The port's report names this under Limits. It needs a copy that was off for some days.
- *Breaks:* `m3nb22` ("creating or changing a hidden project leaves an outsider's answers unchanged"); contract, `weeksToOpen` ("A week that waits only for a record the context does not see is not said to wait").

**V5. A record purged before its week is read still gets a line, and the line opens.** `src/gather.ts:61, 40-43`
- *Wrong:* `gather` passes over the projector's `purged` events, and `linesOf` takes the ids a citing version names without asking whether they are purged. A later version still citing one gives a new line each week.
- *Probed:* a paper cited by a note and purged in the same week; the week was sealed with `cited` for the purged paper, and an edition naming it opened that line. The port's report names this under Limits.
- *Breaks:* contract, `NETWORK_PACKAGE` ("A purge of a record clears the lines that name it, which then can never be opened"); `0c6kn6`. If the limit is meant, the contract should say it.

**V6. `weeksToOpen` says a week is sealed while no team is recorded.** `src/reads.ts:75-87, 104`
- *Wrong:* only an ungathered change or an unsaid focus counts as waiting. A week gathered and stopped by `team_unrecorded` is counted whole.
- *Probed:* with the team `null`, `sealHealth` gives `team_unrecorded` for 2026-W50, and Ana is told `{ weeks: ["2026-W50"], through: "2026-W50" }`. Small: nothing can be published without a slug.
- *Breaks:* contract, `WeeksToOpen` ("the weeks sealed so far"; a later week "waits to be sealed").

## Gaps

**V7. A leftover wait of the sealing can leave the wake in the past.** `src/seal.ts:153`, `218-220`
- *Wrong:* with the projects unread and every ended week closed, `sealWeeks` returns without ending an expired wait, and `sealWake` goes on answering its instant.
- *Probed* with the wait's row put in by hand, as a sealing that threw leaves it: the second firing gives `held: ["weekly-seal"]`, `next: null`.
- *Breaks:* contract, `startNetwork` ("its wake is never left in the past"); `gcrkad`.

**V8. `sealsBehind` lets the week be worked out.** `src/health.ts:60-66`; contract, `SealLate`
- *Wrong:* `late` turns from `null` at the instant the oldest week is 14 days past its end. An administrator who asks daily learns which week that was, and so that someone worked in it. Where only a hidden project did, that is when it was worked on. It needs the timestamp services to fail for two weeks. The code does what the contract says; the contract's own aim ("not the week either") is not met. For the coordinator, not a fix here.
- *Source:* `nvzqqy`, `m3nb22`.

**V9. The real asking for a timestamp is never run.** `src/stamp.ts:23-26`, `src/start.ts:14`
- Every case that stamps goes through `startWith`; the two that call `startNetwork` never fire. So nothing shows that the statement reaches `timestampMade` with fetch's handle. Known, since `intake/fetch` binds nothing yet; it stays owed.
- *Source:* `2nzkzj`, `t3ek38`; contract, `NetworkStart.fetching`.

**V10. No test shows a run that stops for its budget, nor its ten askings.** `src/consumer.ts:16`, `src/stamp.ts:31`
- No case has more than 20,000 items or ten weeks untimestamped at once, so the promise that such a run "reports that it ended rows", and that the next goes on, is unproved. V2 hides there. A budget the test can set, as `startWith` sets the asking, would do.

**V11. No test shows that one piece's failure leaves the others working.** `src/consumer.ts:30-37`
- The only failure tested is the randomness stopping the sealing, with nothing else to do. Untested: an asking that throws while an edition waits, or the reverse, and the delay after it.
- *Source:* contract, `startNetwork` (three things, each its own step); `t6kyg6`.

**V12. `leftOut` for a week left with nothing to seal is untested.** `test/workers/seal.cases.ts:206, 249`
- Both cases have other work in the week. The contract's other half, "or left with nothing to seal", has none.

**V13. The test of a wake's cost does not show what its name says.** `test/workers/seal.cases.ts:363-401`
- It counts statements, not rows, and asserts only that a settled wake is under a third of an idle one. A wake reading 500 rows of each feed would pass. The cost once a later week has ended since, which the contract states apart, is not tested.
- *Source:* `aqe6nw`; contract, "What it costs a team".

## Standards

**V14. Comments tell of work still to come.** `src/stamp.ts:22` ("that package's contract binds nothing yet"); `test/workers/support.ts:3` ("whose package binds nothing yet")
- Both go false when fetch is built. *Breaks:* `253mer`.

**V15. A citation sits where nothing answers to it.** `src/consumer.ts:20`
- `n8zqgv` is cited on `runOnce`, which always seals first and gives the openings what budget is left, however long an edition has waited. The oldest-first order is in `oldestUngathered`, `oldestUnstamped` and `openEditions`, which do not cite it. *Breaks:* `jjnbmj`, `n51h7f`.

## Looked at and sound

What counts and what a line says; week order across a year's end; positions kept with their lines; a tree's shape and draws; the timestamp's claim and its late return; openings against `readOpening` and `checkOpening`; each opening once for each edition; pages; clock and randomness passed in; no state in modules; citation titles all current; no old id, `TODO` or SQL outside the handle. A project's 20,000 lines take about 3 seconds to seal in plain Node, in one step.
