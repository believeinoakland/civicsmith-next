# What the second reader leaves (31 December 2026, 23:38 UTC). Branch claude/br-case at df2798c909. NO test run

## 1. A connection "this event met that duty" and a hidden paper on the event (`connectionBehind`): not mended, needs a form
Today (slice/case-evidence src/connections.ts `ofDuty`, slice/case-checks src/cited.ts `connectionStated`, `derivedMark`):
- any hidden paper on the event, also one that gives the very same day, makes `withheld` true for an owner who doesn't see it, so no case of theirs can be stated; who sees it brings a paper into the case that may not go. So nobody can prepare it.
- a prepared case is void by `finding_moved`, since `derivedMark` asks over the whole record. Both betray the paper.
- `eventSaid` tells the event's day by the preparer's own sight, not the project's.
What it takes, about 90 lines and two test cases:
1. `connectionBehind(evidencing, ctx, project, target)`: the duty's and the event's documents by the project's own sight where that has both and the call sees all the project does; `withheld` only by these. Callers: cited.ts twice, copied.ts, reach.ts, two cases of reach.cases.ts.
2. `eventSaid` and `derivedMark` by the same sight for a connection.
3. The part that isn't small: once the case can be prepared, a hidden paper that gives the event ANOTHER day, or calls it off, must be stated as a conflict with a record not shown (w6sevv), else the case says something that the record contradicts and tells nobody. `endsApart` can carry it (a key of its own, "duty event"), `dutyApart`'s third yes-or-no tells it later. But the words of `EndToldOtherwise` ("whether this duty was owed, or when") don't fit "whether this event met it": one more form and sentence in slice/case-check-forms, edge/words and ui/case.
Steps 1 and 2 without 3 would turn a betrayal into a false silence, so nothing of it was built.

## 2. The timeline says nothing of a hidden other day: not mended, the same form is missing
src/timeline.ts reads events by the preparer's call. If they see the other project and its paper governs, the event drops out (no paper of the case dates it) and counts in `leftOut.events`; if they don't, it stands by the project's day, with no word that a record not shown disagrees. So the case differs by who prepares it. Nothing hidden is published.
Reading it by the project's own sight alone isn't safe: I didn't settle whether a case may carry a paper that is limited to another project of the owner's (`maySeeAll` reads as if it may), whose event would then drop out. What it takes: own sight for the governing day, the call's for the rest; `actToldApart` for each event stated (it judges by event already); and a conflict whose side stands at a timeline item (`CarriedSide.at` is a `Cite`; `{ to: "timeline", lane, item }` exists), with a sentence of its own. About 70 lines, and the pins `actsStood` with it. Best built with 1.

## 3. New: a hidden closed day that moves only a cited duty's DUE day
`dutyIn` calls it told otherwise (`isApart` by the due day), so a case prepared afterwards states the conflict. But none of the three things that `dutyApart` asks tells it, so a case prepared BEFORE isn't sent to be looked at, and a conflict stated for it alone stays when the paper opens, until the case is judged again (signing does: `contradiction_undisclosed`). The same of an occurrence that a trigger source starts. An OPEN closed day is told by nothing either, on main too. A due day can only be read by an op that waits, so it needs a mark in substrate/calendar or substrate/obligations (no room in its contract). By reading only.

## 4. Small, left
- `dutyApart` goes by `stateKnownOn` for "met in time", which the hourly run records: a case prepared within that hour, of a duty whose law a hidden paper ended early, is told once to look again.
- An occurrence beside sets of reasons that rest on laws alone: a hidden line may turn "no origin shared" into "can't be told"; only judging the case again finds it, as signing does.
- `canon package-keys --check --since origin/main` names slice/assistant alone: not of this branch's readers; run it again after main is merged in.

## The runs change so
- slice/case-preparation is opened by a test of its own now (holding), slice/case-checks also legs and form-before, substrate/analysis has a change of src and contract (99,994 bytes of 100,000).
- By `once` first: case-checks legs, form-before; case-preparation holding.
- "Must act" has one line more: `standingMark` -> none (in owed/br-hidden-record.md).
