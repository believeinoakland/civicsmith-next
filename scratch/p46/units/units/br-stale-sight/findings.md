# Reading of claude/br-stale-sight by somebody new, 30 December 2026
No test was run. Read: the notice, item 1280, the whole diff, `staleSince`, `standingMark`, every asker of `chainOf`, `causesOn`, `causesStanding` and `reevaluationChangedAfter`.
## Mended (9f4315a2c1, wants another reader)
1. **A leg changed where it stands told nobody any more that its calculation had gone stale.** `changeLeg` gives the leg a new `at` and keeps `stood`, "so that what became of the thing since is still told"; the branch compared by `at`. Now `compared` of a leg on a calculation holds when it was judged (`known`, a number), and `staleTold` goes by that. It also holds for a mark made between the judging and the writing. A leg from before that is kept: whatever is so where nothing was known then, else by `at`.
2. **The order of `reevaluations` told of a hidden day.** A question lay at the newest kept place not after the reader's own day, which could be the day of a paper they can't see; so one stale to them since the 20th came after one of the 10th. Questions on a calculation that may stand otherwise to another reader (`moved_calculation.differs`, `questionsApart`) are now looked at first and laid by the reader's own day, as those that wait for a look are.
3. **Somebody could be missing a question in the lists and the queue** where a paper moved it for them alone in the ten minutes between a new leg and its first look, or before a leg was changed. The places kept no longer turn on the leg's `at`.
4. A comment of `CauseClosed` over the line's width.
Cases, both in slice/reevaluation test/workers/stale-sight.cases.ts: the changed leg; the order for Bo.
## Read and found right
Ids of causes, `move`, `since`, counts, items, refusals of `recordReevaluation`; determinations (`causesStanding`, by its own date); project-stances; case-checks `late.ts`; success-records and counsel-packets, which read by the whole record, use no `stale`. The feed and the wake see every move by the mark.
(2 and 3 above were built anew by the third reading; the case of the order stands.)

# Third reading, by somebody new, 30 December 2026: b0b19af7a4 (nobody else has read it)
No test was run. 9f4315a2c1 read line by line, then the whole. Its mend 1 (`known`) is right, and its two additions to the cases hold against the code. The three doubts were flaws, all mended:
- **(c)** The order past 200 told a hidden day. The consumer now keeps as places every instant at which the calculation was ever marked (`markedStale` of substrate/analysis, new), and the end of the list; `placeFor` takes only a place that is one of the reader's OWN causes, else the end. So `questionsApart` and the column `differs` are gone, with their bound of 200. It holds for every cause, not only this one.
- **(a)** `openly` is gone. A closed cause is told to who closed it, and to who sees what it was marked by that day (`seesMark`: each project of the mark's reading and each of its papers; papers alone wouldn't do, since a hidden project's table is no paper). A calculation restored and a paper limited are so told apart; colleagues of a limited project go on seeing the closing after a restoring, which they didn't.
- **(b)** It was so before, for every feed, and it did tell: a member who sees one finding, or names a project that draws on one, saw `asOf` jump off its daily hour whenever something hidden moved. It now goes by `looked.turn`, the last look in turn, and the daily looks are scheduled by that. `looked` has a second migration step for it.
Look at first: `placeFor` and `lookedAt` (met.ts), `markedStaleRun` and `seesMark` (substrate/analysis).
Cases: a line in the order's case after a limiting (reevaluation); three lines in stale-for.cases.ts (analysis).

# Fourth reading, by somebody new, 30 December 2026: b0b19af7a4 line by line, then the whole
No test was run. One flaw, mended in d1053ff713 (one line of tables.ts, wants another reader):
- **The migration step of `looked`, for a table with rows.** It ran, but `listed` kept places of before: neither the end of the list nor the instants of each reader's own marks. `placeFor` answers the end for a finding none of whose own instants lies there, and no row lay at the end, so such a finding was in nobody's list until its next daily look; one stale to some alone wasn't there at all. The step now has every finding wait for a look (`owed`), so the lists look at up to 200 at once and the consumer at the rest, 20 a firing.

## Read and found right
- `placeFor`, `lookedAt`, `turn`: one place for each reader, never another's; a look for a hidden move changes no `turn` that wasn't due.
- `seesMark`: whatever `staleSince` tells a call is among `markedStale`; a hidden project's mark and a limited paper's aren't.
- Cost: `placeFor` makes one read by key for each place met, as before; a question has a place for each instant its calculations were marked, and one more. `markedStale` is asked only in a look of the consumer and for a closed cause.
- The new lines of both case files hold against the code. Older cases that name `reevaluations`, `asOf` or `staleSince` (telling, keeping, others): none made untrue.

## A doubt, not built
A finding resting on another team's edition with several flags: the consumer keeps only the day of the last flag. If a reader is told of an earlier one alone (the last was cleared, or closed), the finding lies at the end of their list, but at its own day while it waits for a look; so its place may shift for minutes when something moves, hidden or not. On main it shifted likewise. Nothing is missing by it, and no day is told. Mending it wants the day of each flag kept.
