# Left of br-hidden-duty
Head b6d427c8f5 on claude/br-hidden-duty, pushed; origin/main (30 December, 11:45 UTC) is in it. NO TEST WAS RUN. Whole typecheck passed at this code (tc2.log), biome and package-keys clean. No pull request opened. Read by somebody new up to 138d77ea25 (findings.md); that reader's own two commits, 3206972a55 and b6d427c8f5, are read by nobody else.

## Read first
- slice/question-reading src/duties.ts: `readers` (one project of each limit), `dutyRead`, `standsForAll`, `dutyTold`.
- slice/case-evidence src/duties.ts `endedFirst`: which refusals count as "the law ended first".
- slice/reevaluation: `moveOf` (reading.ts), `toldNow` (closed.ts), duties.ts, and that every instant of a duty's changes is a place in the lists, so a finding on a duty is always looked at by a list.

## Runs, lowest first (new and changed files by `pnpm -w once`, then the package's one `pnpm check`)
1. substrate/obligations: the check (one new read, `changesAt`, no case of its own)
2. slice/question-reading: test/duty-hidden (new), test/conditions (changed, the reader's assertion on a refusal at its end too), then the check
3. slice/reevaluation: test/duty-hidden (new, two cases), then the check
4. slice/case-evidence: the check
5. slice/case-checks: test/end-before (new), test/duty-ended and test/end-not-shown (their helper ended-duty.ts has a fourth argument), then the check
6. slice/determinations, slice/project-stances, slice/success-records: the check each (a few lines, no new case)
Joint 38's own runs cover some of these packages: run each once, for both.

## Older case changed
conditions, the duty with limits: two passes of the hourly look were put in, since what moved for some alone is told by the recorded change; and Bo is told at its end that the duty moved, since the one amount he saw was withdrawn.

## Notices
- Close n3b5fymw3 (with br-stale-sight, which mends its first half) and nh7pw2jv2 by the pull request that lands this.
- BUT nh7pw2jv2 now holds a second flaw, which this unit does NOT mend: the store keeps one open notice for each item, and added it there. Once nh7pw2jv2 is closed, raise it anew at once: `canon notice slice/case-evidence reachOf notice-other-reasons.md --kind flaw` (the file stands here). Closing without that loses it. `canon notices --below` counts it against a unit of the case's packages.

## Doubts, none a new flaw
- A cause closed in the hour before its change is recorded has no day yet: its colleagues don't see it as closed, and the closer is told once more when the day is there.
- A finding or duty that can be read only by who is in two projects at once (`readers` asks one project of each limit): where a hidden paper takes such a duty away, the letters become undetermined, as on main. Nobody else can read it, so nothing is told to anybody by it.
