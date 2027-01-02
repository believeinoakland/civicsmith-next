# dt-1: left (lander, 26 December 2026, main at 851)

Pushed at e62b4b4f7. No pull request, by the task: claude/six-success-records lands with this branch in it, after claude/six-determinations. origin/main was merged before 847 and not again: do it once, at the landing.

## What holds it back
1. claude/six-determinations is not on main (it waits for claude/w12-project-stances, claude/w11-reevaluation and claude/w10-docket-family). Pull request 850, open, also changes packages/app/plane and packages/edge/words. 407 and 410 are open on purpose.
2. Three known faults, caused beneath (481, 525):
   - `n6bmcr5dn`: its mend is pull request 852, not merged when last looked. Once it is on main, put `officeActsMark(state.given.organisations, office as EntityId)` in DeterminationMark, and see to the pin of a norm (a breach live again with no look, e2accy), which 852's page doesn't name. The office is the one the determination names, not what officeNow answers.
   - `n0cd7hk4d` (slice/import) and `nehfdky7q` (substrate/norm-binding): no branch or pull request seen that mends them. Not taken here: neither package is one this unit changes, and each wants its own blind check.
3. Commit e62b4b4f7 was read by no blind checker.

## At the landing
- In claude/six-success-records: merge this branch, then origin/main; `pnpm check` on what both sides changed (app/plane, edge/words, slice/determinations and slice/success-records if touched).
- The description is six-pieces/six-success-records/pr.md: this unit's part is in, `nscep1k0p` is named as met, and the three faults above are named as faults; [LANDER: ...] marks what to fill in.
- six-determinations' own left.md names `n10tfk990` as a known fault: with this branch, a breach put off and set back no longer reads live. The scheduler is still not woken at once.
- Close: `canon notices-done nscep1k0p --by <pr>`, with nvw7c5mk3, nxkdzv5js, and na7x9y2ym, njqy49t7d, nep6pe2ba if six-determinations hasn't.
- `notices --below` on 26 December: 105 open, in below.txt; most are met by the branches beneath or belong to 850's packages. Only those read in full are in own.txt.
- `canon merged --dry-run` raised nothing (the builder's run, on this commit).
