# The reading of br-own-words (30 December 2026)
By somebody other than the writer. Nothing was run but the type check, biome and package-keys.

## Found and mended
1. **A table of a duty's acts said how a duty stood by a line that its later reader can't see.** `standsOn` named neither the letter that says the line nor what dates its end, though the due date was counted by it. It names both now, but for what an exception excuses (9efb4144cd; assertion in lines.cases.ts).
2. **`standsOn` kept rows from people for nothing, more often than the writer said.** An amendment of a part that states its own day in a paper limited since, or that lies in the past, was named, though whoever doesn't see it reads the same. Now a relation that is passed over is named by its event's day alone, and not where its own document gives that (79cf56e8e8; case in passed-over.cases.ts).
3. **Another version**: a norm isn't hidden by the documents it names, so a reader who doesn't see the version exists only where a policy is limited itself. A version is now named by what shuts it out alone (its start, its end, or the act that ended it), not by both bounds, its id and every act on it; of a limited one, not the papers that whoever sees it sees anyway.
4. **The same doubt was still open in two more places:** a version whose start rests on two captures (neither was named), and, with joint 39, a vote that took back the enactment on a day that a limited paper alone tells. Both are named (79cf56e8e8, e7769a3d5b). No case covers either.
5. Versions were compared by their whole instrument, so two without a key could pass for one; now by the key alone.

## What stays inexact in `standsOn`, and why it can't be exact
Its answer is a list of which all must be seen. "Whoever sees the amendment must see the paper that dates it" isn't such a list. So a row is still kept for nothing from somebody who sees neither the amendment nor the paper, where the paper is another than the amendment's own. It takes a limited amendment dated by a second limited paper. Making it exact needs an answer of conditions, and `substrate/datasets` to keep them.

## `listedBy`, the memo for one turn
- Stale: no path was found. It is filled only in `forceBehind`, called by `standsOn`, `ruleStands` and the consumer; none of them, nor what they call, writes a norm in that turn, and every op is waited for. Obligations' own writes list no norms.
- Growth: it is let go at the next microtask and keyed weakly by the call's context, so it holds at most one list for each kind of norm and context of a turn.

## Read and found right
- Lines: each reading's day by its own lines; `metSeen`, `limitsBy`, `lateStands`; live deadlines, overdue now and occurrences count anew by the caller's sight; a change told, noticed or listed goes by `changeSight`. A line withdrawn or purged. A line ended by an event dated otherwise to some.
- An AI's words: list, position, taking up and setting aside judge alike; a proposal vanishes whole; why after an own reason; forgetting an open one, one set aside, one taken up; old rows (made to the second; runs unknown read as unseen, so hidden).
- Every new case, line by line, against code, types and refusals.

## Not a fault, but known
- A recorded "pending" keeps the day it was recorded with when a line opened later moves it; it always did for a changed calendar, since only a change of state is recorded. Live reads and reminders count anew.
- A due date is still told as certain by a line not known to hold, against a government: notice-part-2.md.
- Rows from before lines were kept, whose line was withdrawn since, are told still (left.md).
- An office under lines read in more than four projects' papers fills the four that are told apart, before its source's and its amounts'.

The type check of the whole tree (225) passed at 571859d82e, after which only the owed paper changed; biome and package-keys (18 lists) passed.

# The second reading: of the first reader's own commits (30 December 2026)
Read: 79cf56e8e8, 9efb4144cd, src/force.ts in e7769a3d5b, 0337683395, the two cases. By reading alone; no test was run.

## Found and mended
1. **42dbc9f541, `takeUndoing` in the merge**: with an end (`withEnd`), a vote taken back was named only where the answer itself was unsure, though it also makes the end's last day inexact, which a recorded row shows. Named now; joint 39's 590741e1e7 does the same.
2. **42dbc9f541, a version shut out by its end**: neither the day of a move of it (an end that may have come with a move is none) nor that of a vote that took the end back was named. The second says something only once 590741e1e7 is in.
3. **42dbc9f541, a version with a stated start that rests on two captures too**: the captures may shut out a day that the start leaves open, and weren't named. Nothing refuses such a norm.
4. **42dbc9f541, rows lost for nothing**: the day of a vote that enacted the next version (that version tells, whenever the vote was); the day of a change to a source that surely wasn't in force; a change of a part, taken whole, where the whole is asked and the law states no end.
5. **de6923ca3a**: that an event sets nothing running, told by the day it would have been due, named no lines, though that day was counted by them. Named now, only where the due date bore on it.
None of these has a case of its own.

## Found and not mended, since it lies in joint 39 (substrate/norms, on no main yet)
**A vote that took another back and that a limited paper alone says was canceled.** `ofEvents` (norms/src/taken-back.ts) leaves a canceled one out, so `takenBack` never tells of it. Whoever sees the paper reads "in force" for certain; whoever doesn't reads "undetermined". Neither `forceBehind` nor `limitsBehind` (whom.ts) can name the paper, so the firm answer is kept, and recorded, for everybody. To mend: `takenBack` answers the canceled ones too, marked so, and `isTakenBack`/`signOn` pass them over; `takeUndoing` then names their day. Norms' contract has 8 bytes left in joint 39.

## Read and found right
`takeDay` (testimony, undated, put off); `howActs` where the end is stated or known through a date; `isSeenWith`; the comparison by key; the end's `wentOn`; both changed cases line by line (types, world, refusals, the days on both sides). Nothing is told of a government that isn't so: these are lists of what must be seen, and no answer changed.
