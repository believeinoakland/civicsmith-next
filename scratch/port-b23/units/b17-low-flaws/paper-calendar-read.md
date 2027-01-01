# paper-calendar.md, read blind (30 December 2026)

**READY, with the points below governing over the paper.** Its rule (part 2) is right and is the one I had written down first: a line is part of what sets the day, so it makes readings, each reading counts by its own sight, and the row rests on the lines it was counted by. Its way of finding the readings (`any`) isn't: built as written, rows 10 and 11 of its part 5 fail. Read in the code; nothing was run.

## What governs over the paper

1. **`any` is left out. Whose sight may find another calendar is asked of `organisations`, whatever the date.** `any` is read by a walk at one instant, with the whole sight, and `neighboursOf` drops a line that is `out` then (`organisations/src/neighbours.ts:83`). So it misses:
   - a line that the whole record reads as ended by an event of A, and Bo as holding still: it isn't in `any`, makes no reading, and Bo gets Ann's day (row 11);
   - lines that hold on the day by which *another* reading counts, where a letter of A moved the event itself.

   Instead, in `obligations` (new `src/lines.ts`): from the office asked, upward, all standing `part_of` lines by `linesConcerning(organisations, whole, one, ["part_of"], "from", after, 1000)` to the end of its pages, each body once. The first office is read by `officeReadAs`, as calendar's own is. Of each line: `limitedTo` of its documents and `limitsOfEvent` of its bounding events, by `lineSeenBy`. It asks no date and doesn't stop at an office with a calendar: more limits than needed cost a reading that comes to the same row, and none too few is what counts. Read once for an office in a pass.
   *Take care:* the kinds then stand in two places (`compose.ts:2984` gives calendar `part_of`). One line of comment at each.
2. **Only upward: a second fault in `governingOffice`, which this build has to settle.** The contract says that calendar walks the lines "upward" (`calendar/contract.ts:231`). `walk` goes along a relationship from both its ends, and `due.ts:139-148` never asks `hop.forward`. So a Records Desk that is part of the City is counted on the closed days of the Clerk, who is part of the City too: two steps, one up and one down. Point 1, and the paper's `any`, look only upward, so such a line, hidden or not, would move a day and make no reading. The mend and the paper's "one function" are one thing:
   - `governingOffice` climbs by `walk` of depth 1, level by level, taking only hops with `forward`, each body once, at most `DEPTH_DEFAULT` levels; it stops at the first level at which an office of the profiles is found; several different ones there: undetermined, as now. It answers `found` beside the entry: to each such office the first line path, by the order that `walk` gives within a level.
   - A walk of depth 8 with the downward paths thrown out is no substitute: a node's best path may be the mixed one, which hides the one that goes up.
   - The pull request says that days counted through a sister office change, for all.
3. **The contract's one new read is smaller:** `governingLines(calendar, ctx, ask): readonly RelationshipId[]`, `found` for that call; empty where the office's own calendar or the place's governs, where no office is asked, and on a refusal. Internal, shown to nobody.
4. **`rests.lines` holds each line with what dated it,** `{ line, dated: DatedBy[] }`, by `datedBy` of its bounding events as the reading's sight has them. Ids alone aren't enough: Bo may see the line and one attestation of its end, and not the one that governs. A call sees it where `lineSeenBy` answers one not `purged`, it sees each of its documents, and `eventSeen(…, datedBeside(one))` of each event.
5. **One place for the test, `metSeen` (`rests.ts:254`),** and not two (`triggerSeen` and `:474`): both `restsSeen` and `judge` go through it already, `judge` with the reading's sight.
6. **The lines' documents, and those of the governing attestations, join the row's `documents`** (`daysFrom`, `behind.ts:165`). The paper leaves this out. Without it an expunged letter's day stays written in the derivation (xr88q9; `expunged.ts:102` finds rows by that column alone), and `daysStand` doesn't take the row out. All to whom the row is told see these documents, so `nhsc7w00f` isn't made worse. `limitsBy` gets the documents from that column for nothing; it still needs the events.
7. **`lateStands` doesn't stay.** Past four projects a call goes by a part of its own (`isCut`), and what is late must hold for it: there `governingLines` of the call, for the row's trigger, must give the row's lines. Else that call is told a day that isn't its own.
8. **`turnsOnStale`** takes the bounding events of *every* line of point 1, not of `found` alone: a line whose event is being rebuilt reads as holding, and may be one that the rows didn't rest on.
9. **Where it is put.** `derive` of `transitions.ts` adds `lines` to `rests`, not `deriveOccurrence`: the pages derive by it too, and would climb twice. They stand in `others`, so the grouping key (`alike`) parts the rows by itself. `derivedFor` asks the trigger and `governingLines` by the sight first, and derives only for another `[trigger, lines]`. The condition at `:365` (`dating.length === 0 ? [] : limits`) stays the event's.
10. **Old rows (part 6): the rule stands, by point 1's lines.** A row without `lines` whose ask names an office is `hidden` from a call that doesn't see each of them. In `metSeen`, so that the pass judges by the same, memoised by obligation. The whole sight is `withSight(ctx, "all")` and only these ids are read by it. The ask is of the version in force as the row was recorded (as in `restsSeen`). `limitsBy` counts the same lines. *Cost, to be said:* beside a hidden line, Bo's old changes go once and his own are recorded, "overdue" a second time.

## The two questions of the paper
- **A row at every pass?** No. A row told to several readings has one set of lines, and each of these sees them. A shorter or other way to the same office that comes later leaves the last row seen, so `isChange` is false.
- **A trigger that is no event** is derived again rightly only if `derivedFor` takes `given` as it is there: `ofEvent` answers `NONE` for it, and every reading would lose its occurrence. The paper says so; it needs its case.

## Part 9: is it a fault, and here?
**Yes by the canon, and not in this build.** `n8z056`: a missing end is "not stated", never "current"; `8ghvb1`, `swbmf2`. A path says `undetermined`, "never shown as holding", and calendar doesn't ask.

But the mend proposed would do harm. `validAt` is undetermined for **every line with no end stated** (`end_unstated`), which is how an organisation chart is read. So nearly every duty of an office found through a line would turn "undetermined" for everybody and never come overdue: what is owed goes silent. `slice/norm-answers` met the same (`linesThen`): a line with no end recorded is taken to hold, unless a later one says otherwise, and that is told beside it (`still`).

What is right: count by each calendar that may govern (with the line and without); where the days are the same, that day stands; where not, both are candidates, so that it is overdue only after the later (`rctqk2`). That needs an answer of two counts and words for it, and a new row to everybody. It tells nobody of anything hidden. **A flaw notice of its own on `dueDate`**, with this and with its second half: a walk refused or cut short, and a hub, fall back to the place's calendar without a word. There too "undetermined" is right, and rare. The builder writes the notice; he builds nothing of it.

## Looked for, and found in order
- Other readers: `overdue-now.ts`, `occurrence-at.ts`, `how-far.ts`, `liveDeadlinesRead`, `plans`, `action-dates`, `counsel-packets` count by the call's own sight. `calendar`'s own scan counts at no office. `watches` counts at none.
- The rows of Ann and Bo made in one pass: one state, one instant, so the second waits a second (`WAITING`). The smallest reading is recorded first, so it is never Bo who waits. Keep that order.
- Office entries and the office read in another's place come from no document.
- No sentence is shown to a member. None is to be added.

## Out of the paper
`any`; `triggerSeen` and `judge` as two places; the mend of part 9.

## Cases to prove (new files of their own)
`calendar` (`governing-lines.cases.ts`):
1. own calendar, one line, two ways, two offices equally near: `governingLines` for the whole sight and for Bo's.
2. An office beside another under one body is **not** counted on that one's days; and an upward way is found though a mixed one is as short.
3. An ask at no office, at a venue: none.

`obligations` (`lines.cases.ts`), each for Ann, Bo and who is in B, by `transitionsOf`, `overdueNoticed`, `changeLimits`:
4. The notice's own example, for a trigger that is an event **and** for one that is a date. Each "overdue" once, on their own day.
5. That letter opened to all; the open one limited to A.
6. desk–Clerk open, Clerk–Port in B, desk–Port in A.
7. **A line that all see, whose end is attested by a letter of A alone** (row 11; it fails with `any`).
8. The line's letter expunged: the day is gone from the stored row; Bo's rows stay.
9. A row without `lines`, beside a hidden line and beside an open one.
10. The pass repeated adds nothing.

**Size:** calendar +45 -20, obligations +95 -10, tests +210. The contracts as in part 8, `governingLines` shorter.
