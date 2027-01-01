# Account of w11-beneath

Branch claude/w11-beneath, committed, not pushed, no pull request. main at 0231c8f25 is merged in (PRs 648 to 651); nothing here waits for another branch. `pnpm check` of the three packages passes after the merge (36 tasks), biome is clean, the key lists agree with the canon. Contract sizes: money 93.6 KB, obligations 97.0 KB, calendar 64.0 KB. The unit's page: docs/engineering/slices/port/owed/w11-beneath.md.

## Done
- money: `detectorNoticedBy`, from a new partial index (detector, version, found, key), 200 rows at a time. `detectorResults` and it share `versionShown` and `resultSeen`, so both show the same.
- obligations: `obligationsChangedAfter` (new table `changed`, src/feed.ts; types `ObligationPosition`, `ObligationChanged`); `overdueNow` (src/overdue-now.ts; types `OverdueNow`, `OverdueOccurrence`).
- calendar: `progressionsHolding`, by the index on the item. `readInstance` and `instancesFor` did NOT admit the scheduler's class; they do now, and both comments say so.
- Tests: one case for detectorNoticedBy; two in obligations' new now-and-since.cases.ts; one on merged uses; two in calendar's sight.cases.ts; the new index named in money's existing migration case.

## Mended on the way (obligations)
- PR 648 mended `heldUses` for merged events. The same fault stood in `usesOfPower`, `linkUse` (a use linked under a merged id could not be unlinked), the count of a power's uses, and the exploration (uses and matches): all mended by `usesSeen`. 648's own guard in `heldUsesRead` was taken out as no longer needed; its test passes.
- `reviseObligation`: another act during its wait for passages made it throw, or revise a withdrawn obligation. It now judges again as things stand. Found by reading; no test.

## Contract changes and users
Only additions, and the sentence on `readInstance` and `instancesFor`. "Must act": none, for each of the three. `canon merged --dry-run` raises nothing for them.

## Notices
- Raised: nptfga6r6 (flaw, `overdueNoticed`). The consumer records an occurrence due BEFORE its trigger only on the trigger's own day, so a notice due three days before a meeting is told overdue on the meeting's day (reproduced). Not mended here: it changes what `occurrencesOf` by default, `arisingIn` and `everyDutyMet` say too. It was there before this unit, but `canon notices --below` lists it for obligations, so whoever lands must decide on it.
- For the landing to close with the pull request's number: n7wcwehw9 (money) and n5adq6qny (obligations), both "who must act is not stated" for 648. The page answers both: comments alone, nobody must act.
- np2vnhkmn and ntwnz7hm8 were already closed by 648. nxztk9rnq (substrate/entities, vkn739) is also listed below this unit and is not this unit's.

## Technical decisions, each with its tradeoff
1. `overdueNow` rests on no index of due dates: the canon forbids storing a computed date (7934m1), and what is overdue differs by each call's sight. It goes backward from the last day whose due date may have passed and stops when the page is sure. It assumes that a later trigger is never due earlier (5 days' margin). Cost: it reads every adopted obligation once, and one with few overdue is gone through to a year before its adoption. In a scratch run in this sandbox, 1,500 events under one obligation: about 2.5 s for a page of 50, 4 to 7 s for a page of up to 500. All 1,500 came, over four pages. Much of it is `eventsConcerning` of substrate/time, whose cost seems to follow all the entity's events and not the window's (inferred from an empty window costing much the same); not raised as a notice.
2. "The latest to become so" goes by when the due date ended (`since`), not by when it was recorded. A match undone late keeps its old place.
3. Days looked in: as `occurrencesOf` by default, and two years ahead where the due date is counted from the trigger. So it answers a notice overdue before a meeting still to come, which `overdueNoticed` doesn't yet.
4. The answer carries `asOf` (4ahvgz) and `unread`, by which one may be missing (8ghvb1). A person's obligation under a benchmark is left out, as in `overdueNoticed`.
5. The feed is a table of its own, since an append-only table can't gain a column. What was done before it existed (an older copy put back too) is numbered at the consumer's next pass, up to an hour later, or at the next act told; the contract says so. Two such things done in one second come in a fixed order, which may not be the one they were done in.
6. `progressionsHolding` finds an event by the id it was PLACED by, and the contract says so: the asked signature has no context, and time answers an event's other ids only to one. Alternatives: a context as argument (another signature than asked), or a copy of the ids kept by the scan (up to a day old). The caller, slice/aspirations, asks under each of `Event.aliases`; for documents nothing changes. This narrows the paper's sentence for merged events: whoever checks should judge it.
7. `detectorNoticedBy` orders results found at one instant by their keys, descending, so that one index serves the seek; the paper fixes no order there.

## Questions for Bob
None.
