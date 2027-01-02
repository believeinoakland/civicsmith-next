# Left

Branch claude/sm-b18-votes, head e691e19804ac9f1c6bb05fef30e6b1e6b6c87445, on claude/br-joint-39 (9b8194ac25, not moved). origin/main was 9 commits ahead and is not merged in.

Commits: f567edda2c time and edge/words; 64f642b242 slice/norm-answers; c7b80c9022 slice/case-checks; 5a5d7c44d8 slice/determinations; 035e8c0b1c owed page; the reader's: e691e19804 8a40581790 (a merge tells; the case of case-checks). Each of the slice commits can be taken out alone.

## To run (whole suites, once, on the joint branch after joint 39 is on main)
pnpm check substrate/time slice/determinations slice/norm-answers slice/case-checks edge/words
- substrate/time: its contract, table and readings (test/readings.test.ts holds the new table to its reading).
- edge/words: the type `EventRelationChanged` in test/unmet-types.ts.
- Nothing else: the items of the contracts used elsewhere changed in their comments alone.

Passed already, by pnpm once: slice/case-checks/test/reversed.test.ts, substrate/time/test/relation-feed.test.ts, slice/determinations/test/reversals.test.ts, slice/norm-answers/test/reversals.test.ts. Types pass in time, edge/words, determinations, norm-answers, case-checks, success-records, reevaluation, following, norms.

## Old cases searched
None becomes untrue. Of the four suites only time's own cases record a relation between events, beside norm-answers' taken-back.cases.ts, which asks `stoodFor` anew and no kept outcome. No old case of determinations or case-checks takes a vote back. import.cases.ts of time looks a table up by '%event_change', which the new name, relation_change, doesn't match.

## Needless runs
One: time's new file ran once with its cases exported under a wrong name (TestObject for Cases), the writer's slip. 1 second.

## Elsewhere
- `ncxnaaaq0` raised on takenBack of substrate/norms (ids of merged events compared raw).
- Half B (nb0k0387x) is not begun.
- claude/br-joint-40 changes slice/determinations too: keep both sides.
