# claude/w14-action-dates, after writer 2 of 2 (26 December 2026, 07:45 UTC)

Every item of slice/action-dates is bound; the stand-ins are gone, and the cases run over the real slice/action and slice/litigation-holds,
the one that crosses the four among them. Merged in: main at c57209ccf, w14-action-keeping 2779d651d, w14-action 087cb55e3,
w14-litigation-holds 5b7ea5d33 (with w10-docket-family). edge/words and ui/find are done.

## WAITS: app/plane's start
startActionDates takes LitigationHolds, and startLitigationHolds is in no compose.ts yet: it waits for claude/w14-action and
claude/w13-case-preparation (its left.md, 1). registerOutwardActs takes the `Checking` of startCaseChecks, which claude/w13-case-preparation
starts. Ready here, type-checked, called by nothing: src/dates.ts (`datesReaders`, four registrations) and the feed in src/holds.ts
(`holdFeeds` now asks for `dates`). Once both branches are merged in, after startLitigationHolds and before anything reads a case or a hold:
- startActionDates({...holds(ACTION_DATES_PACKAGE), ...common, record: recordOf(ACTION_DATES_PACKAGE, []), work: workOf(ACTION_DATES_PACKAGE,
  [ACTION_WORK]), items: itemsOf(ACTION_DATES_PACKAGE, ACTION_DATES_ITEMS), actions, holds: litigation, determinations: determining, steps, norms,
  calendar, entities, obligations, stances, profiles: jurisdiction}); see that `common` gives contribute, joined, owners, custody, counselMatter,
  activeMember, jurisdiction, demandKinds, whole, clock, randomness;
- `for (const register of datesReaders(...)) kept(register())`; `[ACTION_DATES_PACKAGE.name]: datesResting(dates)` in `resting`;
- own.ts: PACKAGES, READINGS, RESTING, and actionDatesRebuild in rebuildsOf after the actions;
- take away the comment over startActions that no law can be taken off an action yet;
- openRequestsFor once slice/case-signing has its slot; the feed to slice/network once `worked` has a place for it.
Then `pnpm check packages/app/plane`: NOT RUN by me, only type-checked.

## State of the checks
`pnpm check packages/slice/action-dates packages/ui/find`: 34 and 30 tests pass; edge/words: 42 pass. Each COMMAND ENDS RED on one task beneath,
slice/reevaluation#typecheck: its test world starts the docket the old way. Mended on claude/w11-reevaluation (d38c628a0). I tried that merge and
took it back: tools/world-stances/src/reevaluating.ts then lacks `signing`, which no branch had yet. So 26 tasks above it were not reached.

## Known not to work
acceptForAction of `seeks` is refused `progression_unknown`: substrate/calendar answers no flow's stages at once (left.md of w14-action, 1). No case
of it is written; add one here when that is mended. No code changes here.

## Landing
After claude/w14-litigation-holds, by itself; no pull request is open. Close with its number: nzg03wq9j, nk3xv3mer, na19nd85d, n6bf59vwn, nhd415jyb
(asks nothing), and n90awym4h once the shares of all four are in. Must act: none (`canon merged --dry-run`: slice/plan-replies uses two items whose
comments alone changed). Page: docs/engineering/slices/port/owed/w14-action-dates.md.
