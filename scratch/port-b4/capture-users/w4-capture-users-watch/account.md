# Account: w4-capture-users-watch (branch claude/w4-capture-users-watch, commit 10f38dfc9, not pushed, no pull request)

Rests on claude/w4-capture-starts (a0f7ee6cf). `pnpm check` of the ten packages changed: 186 tasks, 0 failed. Biome clean, key lists up to date, dependents ui/document, ui/subjects, ui/find, ui/intake and dist/installer type-check. `canon merged --dry-run`: no contract notice.

## Done
- (a) `slice/operations`, `slice/following`: `gathering`, `reviewing`, `withholding` beside `capturing` in the starts, every call given its own handle, the three packages in `dependsOn` (capture stays), refused registrations named `intake-gathering` and `intake-withholding`. Worlds start by `startCaptureFamily`; package.json, turbo.json (every test task) and test tsconfig as w4-capture-starts says. app/plane gives the handles to both.
- (b) `capture_stopped` beside `browser_stopped` in each place that tells the two apart: `foundIn` of both, `countOf` and `isAnswered` of operations' looks, a sweep's `countOf` (running.ts), how a turn goes on (`NOTHING_CAME`), following's `isAnswered`. No other reader needs it: ui/intake (came.ts, found.ts) says any code by its words. Archive worker: `Installed.ARCHIVE_WORKER`, `archives` among the fleet, its line in the report, the binding in dist/bundler, both tests in step.
- (b) Words: `capture_stopped` only. Of 400's three reworded refusals NONE is true of main: main refuses no retired copy (`not_posted`), no reason of several lines (`words_malformed`), and has no `page_unreadable`. All three stay for the landing, as the page says.
- (c) `armCapture` in intake/capture, called in intake/sources src/paid.ts after the commit.
- slice/registers and slice/import: their test worlds start operations (and following), so each got three lines there, `gathering: capturing` and so on, until their own unit takes the starter. Neither was named in the task; without them they don't compile.
- Page: docs/engineering/slices/port/owed/w4-capture-users-watch.md.

## Contract changes, with users
- intake/capture: `CaptureStopped`, `armCapture` new; `NotCaptured.why` has the new code, one sentence more. Users: edge/words, intake/gathering (in step), ui by words.
- intake/gathering: passes `CaptureStopped` on.
- slice/operations: `OperationsStart`, `startOperations` (comment), `CannotTell`. slice/following: `FollowingStart`, `startFollowing` (comment). All who start them are in step.
- app/plane: `Installed.ARCHIVE_WORKER`; dist/bundler in step.
- Must act: none.

## The test of the alarm: read this
It stands in intake/capture (test/workers/removing.cases.ts), not in intake/sources. I first wrote it in sources and ran it with the call to `armCapture` taken out: it passed all the same, since sources' own consumer already wants a wake at that instant (it reads capture's feed of changed facts, and a firing runs every consumer that is due). So a case there proves nothing. The one in capture shows that a committed cut alone leaves the alarm unset and that `armCapture` sets it. Consequently NO test fails if the call in paid.ts is lost; whoever checks should know that that line rests on reading alone.

## Notices
None closed: that needs the pull request's number. To close with a glance by `canon notices-done <ids> --by <number>`, each a reworded entry that asks nothing of this code:
- slice/operations: n3np5ve7y, nb9q994hh, n59vp8q4c.
- app/plane: n2ajsad55, npkpqvx27.
Left open: slice/following's five flaws (n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p: wave 8); intake/sources' three on item 556 (n4hm1vaqs, nrpr2h3xh, nttfhpd3y: they ask for code, wave 5); intake/capture's flaws nee07ts06, n9n5sk9q0, njh20b4hs (its new code). The requirement notices of intake/capture and intake/gathering I listed by title only and didn't judge; they are of those packages' new code.

## Technical decisions
- operations names the two own stops once (`OWN_STOPS`, `isOwnStop` in looks.ts), as 400 did, since three files ask it; following asks in one place and spells both out. Tradeoff: a third such code is added in both packages.
- `rebuilt` cases still call `captureRebuild(w.capturing)`, which stays capture's own. Tradeoff: if a rebuild of gathering matters there at the landing, that one line changes to `captureFamilyRebuilds`.
- `armCapture`'s comment is the paper's without what main lacks (`intake/captured-files`, `registerWake`).

## Slip
Early on I ran `git stash push` and `pop` for one file in this worktree. The stash is shared by all worktrees; it was popped at once, the list was empty after, and nothing was lost. I used copies from then on.

## Not done
No case where `capture_stopped` is answered: nothing answers it, and no function of a contract that judges it can be called with it. On the page for the landing.

## Questions for Bob
None.
