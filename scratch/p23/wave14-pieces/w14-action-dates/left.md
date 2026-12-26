# claude/w14-action-dates: whole, waits to land (pushed at 16dfb332e; no pull request open)

The pull request's text is pr.md, beside this file. The page: docs/engineering/slices/port/owed/w14-action-dates.md. account.md is the joining's account.

MENDED at 16dfb332e: slice/network counts a week in which a member only recorded a letter, or stated or settled a date (NetworkStart.worked.actions and .dates, given by
app/plane). pnpm typecheck, and pnpm check of slice/network and app/plane, passed. If main has a new world that starts slice/network, it must give both too.

NOT MERGED AGAIN on 26 December, 17:30: it holds claude/w14-litigation-holds at f0391fb39 and origin/main at 319ee9eb5. A merge now would only be
made, and its checks run, a second time once the branches below land.

IT WAITS FOR
1. claude/w13-case-preparation, claude/w14-action, claude/w14-litigation-holds on main, in that order. None had a pull request at 17:25.
   litigation-holds waits besides for its two known faults (its own left.md).
2. PR 888 (claude/sm-22-s), if still open: it changes packages/app/plane/src/compose.ts, pnpm-lock.yaml and tools/world/src/substrate-policies.ts too.
   883 changes tools/world/src/substrate-policies.ts: that file differs here only by what litigation-holds brings, so 883 holds nothing once that is on main.

THEN
- Merge main in once. The conflicts seen today are in app/plane alone:
  - compose.ts: keep both sides. At registerDeterminations the side of litigation-holds stands (the slot filled), its import too.
  - own.ts: keep both sides: preparing, litigation, dates and pursued; casePreparationRebuild, litigationHoldsRebuild, actionDatesRebuild, projectsRebuild.
- pnpm install; pnpm typecheck (the merge has conflicts); pnpm check of app/plane, slice/action-dates, edge/words only if both sides changed them.
- canon package-keys --check --since origin/main; write what it names.
- canon merged --dry-run. Today it raises, of this unit's own: OutwardActSource on slice/escalation (right, stated). armActions, ActionStart and
  ReasonedChange on slice/action-dates come of claude/w14-action's part, and are met here. "slice/case-checks: who must act is not stated" is of
  claude/w13-case-checks' part (merged, 895): it should be gone after the merge; if not, state it.
- canon notices --below slice/action-dates,slice/action,app/plane,edge/words,ui/find. Read today, on the packages it changes (notices.txt, below.txt):
  closed by this: nzg03wq9j n3kma7qzs nk3xv3mer na19nd85d n6bf59vwn nhd415jyb, n90awym4h with the last share. Those of claude/w14-action and
  action-keeping (n5w9a03y0 nn8yq0343 nbce22kt2 nt86ycmd0) and of litigation-holds go with those. Not touched: nskt0cra0 nh596912c n6y57x91t.
  Put the ids of the rest into pr.md, where it says LIST.
- Open the pull request, unsubscribe from its notices, and stop: the workflow merges.

FOR THE COORDINATOR: does the Oakland profile's line on federal deadlines (pr.md, "Left open") get a notice on found/jurisdictions?
