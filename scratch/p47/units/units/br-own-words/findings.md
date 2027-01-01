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

# The third reading: of de6923ca3a and 42dbc9f541, and of the whole list (30 December 2026)
By reading alone; no test was run. Both commits hold in what they name; what they, and those before them, left out is below. Mended in 5bbf67a202, cases in 817c712630, which nobody else has read.

## Everything that can move the answer, and where it is named
fB = `forceBehind`, sO = `standsOnRead`. "New" = missing till 5bbf67a202.

| What moves it | Asked by | Named in |
|---|---|---|
| Versions of the instrument that cover the day, or may | `inForce` (`answersAt`, `amongVersions`) by `answerFor` | fB `norms`, by the answers' version and reason |
| A version's start, end | `boundedAt`: `readBound` | fB `takeNorm`: `startOf`, `endOf` |
| Its two captures (their retrieval days) | `captureDays` | fB `startOf` |
| A version shut out by its dates or an act | `versionInForce` in `takeShutOut` | there |
| An entry without text that another version replaced | `competingOf` | **new**: `takeShutOut`, `supersededBy` |
| Repeal, amendment, move: act, paper, day | `relationsAt`; `relationEnds`, `endingOf` | fB `howActs`, `takeAct`, `takeDayOf` |
| Known-through record | `knownThroughOf` | fB, by the answer's reason; all of a norm that leads |
| Current-through date, with a later version | `versionInForce().laterVersions` | fB; **new** for the version that answers, where it isn't the one the duty names |
| A vote taken back: paper, day, the next version | `takenBack` | fB `takeUndoing`; one that was canceled: not (joint 39, second reading) |
| The portion that the duty names, in each version | `holdsPortion` inside `inForce`, `overridesAt` | **new**: fB `portions`, `portionsIn` |
| An override: paper, norm, event that ends it | `overridesAt` | fB, the loop over `norms` |
| The overriding portion's own bounds | the same (`own`) | fB `leading` |
| The revision that ended an override | the same (`ends`, `laterThan`) | the revision: fB `leading`; when the overriding norm itself began: **new** |
| A revision that is no later one, of an override that stands | the same | **new**: fB, `revised` |
| Whether the overriding norm binds whoever owes: adoptions, impositions, reliances, records as outside, lines, votes, laws | `binds`; `bindingTurnsOn` by `bindingBehind` | fB, from `binding` |
| The section by which a law imposes or an act adopts; what displaces it | `provisionsOf`; `overridesAt` | fB `binding.provisions`; the papers of that section: **new** |
| The days asked between two | `turnsFor`, `inForceTurns` | nothing to name: each day's answer is |
| That the source had ended: versions, what superseded them, later acts | `endReader` (`endingNorms`, `wentOn`) | fB `withEnd` |
| The same of the versions of another instrument that superseded it | `endReader`: `answerOf` | **new**: `endedBy` |
| That its last day is exact: overrides on that day | `endReader`: `exact` | **new**: sO asks fB of the last day |
| That the source had **not** ended, of a duty that stands | `endReader` answering null | **new**: `mayReadEnded`, then `withEnd` |
| The event, its day, its status | `eventOf` | sO `takeDated` |
| Amounts of the event, limits of the condition | `liesOf` | sO `takeFacts` |
| The item of a trigger source | `itemOf` | sO `triggerFrom` |
| The lines by which the office's calendar is found | `linesFound` | sO `takeLines` |
| A line passed over, whose end a paper dates | `governingOffice` in calendar | **new**: `linesPassed` |
| The match, its day, its payment; one taken back over another | `governingMatch`, `matchDate`, `matchCame` | sO |
| The calculation that counted | `countedOf` | sO `counted` |
| **A calculation left out since it is stale to the call** | `evidenceFor` (`current`) | **nowhere** (below) |
| A contract's period | `periodOf` | sO `answerFrom` |
| The profiles' rules, holidays and offices | `dueDate` | the same to everybody |

## Not mended, and why
1. **A stale calculation.** Whoever sees what makes it stale is told "overdue"; whoever doesn't reads "met", and is still given the row. What makes it stale has an id that is held opaque and may name what the call can't see (`stalings`, obligation-forms' contract), and nothing above can tell who sees it. A list of ids can't say it.
2. **The canceled vote**: as the second reading says, in joint 39.
3. **Named for nothing**: a line passed over is named too where the office has a calendar of its own, since calendar doesn't tell that; a source that had ended by itself names every version of its instrument, limited ones too, for a duty that stands.
4. de6923ca3a's own case (a due date before its event, counted by lines) has none: it needs a rule that counts back at an office, which the test jurisdiction lacks. It was also too narrow: lines were left out where the due day fell on the event's own day. They count now wherever the due day may come no later than the event.
5. The captures of a version with a stated start have no case: the test world gives its captures no retrieval days.

## One place that could judge it
The list by hand is whole now but for 1 and 2, and isn't simple: three readers each found more, and each new rule in norms, binding or calendar can add a row that nobody notices.
**It could be judged by the answer itself.** Recorded changes do so already: `deriveOccurrence().by` works out the state once for each reading (`readingsBy`, `limitsBehind`, at most four projects told apart), and `Rests.told` keeps which readings a change is told to. `standsOn` would answer the same: whom the row is told to, being those readings whose own answer is the one told, in place of `on`.
- It mends 1 (the readings have a key for each thing that makes a calculation stale), "kept for nothing" of the first reading, and most of what was mended here. `limitsBehind` must still name every limited paper, but more than is needed does no harm there.
- Cost: `standsOn`'s contract changes (65 bytes are left: something must be shortened or split), and `substrate/datasets` keeps a `told` beside each row instead of ids, asks `isToldTo` as it shows one, and keeps old rows by `on`; what goes with an expunged paper needs `Told.on` as now. Up to 16 readings of an act in place of one, where limited papers bear on it, and one where none does; a table has up to 5,000 acts.
- A cheaper half: keep `on`, and as a table is made ask for each reading that sees all of `on` whether its answer is the same; if not, name the papers of its projects. It closes every gap in `on` with no change of a contract, but keeps more from people for nothing. Same number of readings.
Neither is built.

# The fourth reading: of 5bbf67a202 and 817c712630 alone (30 December 2026)
By reading alone; no test was run. Decided before it: the list by hand stays, `nrjqw7mwz` stays open, item 1297 makes the one place. So no further unnamed paper was looked for.

## Found and mended (4e2171b31e, read by nobody else)
1. **Lines passed over** were named past the office whose calendar counts, though nothing above it can move the day: a row lost for nothing. Only lines that start nearer than that office are named now. Where no line finds a calendar, all are, as before (an office with its own calendar can't be told from one with none).
2. **The source's last day**: `standsOn` asked the whole answer again of that day, for whether it is `exact`. Neither its contract nor any table tells that, so rows were lost for nothing and the work was done twice. Taken out; its case still holds, by `takeUndoing` with the end.
3. **`mayReadEnded`** took a law that was moved, or whose vote was taken back, though nothing states an end of it: nobody can read such a one as ended. It asks for an end now.
4. **"The source hadn't ended"** counted for three states. A duty that is undetermined says it too (`by` in occurrences.ts; `coveredOf` in datasets shows "yes" or "ended" of any state). It counts now of all but one met in time.

## Read and found right
- No answer changed: every change but the lists is a helper moved. What is told of a government is as before.
- Portions; versions of another instrument; the start of what displaced and of its revision; later versions of a current-through copy; an entry without text: each named only where whoever doesn't see it reads otherwise. The named ones are read with the call's own sight, so nothing it can't see is given away.
- `forceBehind` as changes are recorded: a change that nothing is owed goes with more documents once one is expunged, and is worked out anew. That is right, since they said so too. The portions aren't kept there, as before.
- Cost for each act: one more look over the versions held for the turn, and the walk up the lines.
- Both cases and the changed ones, line by line: types, kinds and layers, refusals beneath, what Ann and Bo each read, and the days.

## For item 1297, not mended
- A duty pending past its source's stated end names all that tells of that end, though nobody can read it as ended yet: `standsOn` isn't told as of when it was read.
- A portion at the same path of the norm that displaces is named too, though the answer doesn't go by it.
