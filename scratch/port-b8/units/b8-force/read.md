# Blind reading of claude/sm-b8-force (fc8031278), 27 December 2026. Findings first.
Weight: H loses or tells something; M wrong in a corner; L small.
1. H. A recorded change is withheld from whoever reads the source otherwise than the consumer and may not see all behind that (`forceSeen`), though the state doesn't turn on it. "Overdue" then never reaches them by `overdueNoticed`, their transitions or watches, and `liveDeadlines` (which asks that the change be seen) drops the deadline. Main told them.
2. H. `liveDeadlines` takes the last recorded change of whoever's sight. Where a document that a call may not see ends the source, the last is a `discharged` hidden from the call: the deadline goes from their list, though their own read still has the occurrence. They lose it, and may learn by it.
3. M. An event with no day known, under a duty with a stated due date, is judged by the due date alone. The event may have come before the source ended: it isn't known that nothing is owed, yet the occurrence is dropped.
4. M. What was taken back and comes back is recorded anew in the same state. Who may not see the taking back sees the same state twice, and "Noticed" twice.
5. L. After a taking back, one that returns as `discharged` by an exception is not recorded, the state's word being the same; the last change then says for good that nothing was owed.
6. L. `overdueNow` says "could not be read" for what is no occurrence; `deriveAll` and `startedBy` don't.
7. L. `isNotOwed` counts a due date for each live deadline of duties whose source is never asked (practice, clauses).
8. L. `forceSeen` asks the source anew for every recorded change of a page: once per day and duty is enough.
9. M. The tests' norms were given a period, which hides that days not known go on as before. To be put back.

All nine mended (27 December 2026). Checked and found right: the day for a date, a recurrence, a source's item, an imprecise day and a due date that comes first; an end after that day; told onward once; matches kept in `notOwed`; per call one read of the source for each distinct day.
