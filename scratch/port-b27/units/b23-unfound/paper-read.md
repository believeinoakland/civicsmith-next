# "unfound", read blind. This GOVERNS over paper.md

**READY TO BUILD**, once the joint (`origin/claude/br-walk-joint`) and "replies" are on main. The paper's design stands: reckoned at each read, one slot, one judge, one flag.
What isn't named here stands as the paper has it. Nothing was run. Lines are of `/home/user/sm-b22-replies`; "J" is the joint.

## A. The four points of its section 11
1. **Reckoned at each read: agreed.** Confirmed in J: `textAt`, `passageParts` (`intake/text/src/passages.ts:247`, pieces read as they are walked), `givesDay`, `matchersOf` never wait. A kept
   answer would need a migration, and an await before five acts that write inside an open transaction (`recordSentFor` runs in filings' own, `approving.ts:227`). Two corrections to its words:
   - "Rows from before are right at once" holds for a day **with a passage**. For a day by an **event**, the answer is the one `substrate/time` kept with the dated fact; from before the joint it is `null`, and such a date reads as today.
   - An expunged paper gives `null`, so the date may read `overdue` again and be told. A duty does the same (J `substrate/obligations/src/expunged.ts:283`). It stands; the description says it.
2. **The two hidden answers: the same, in every field of `ClockShown`, at every time, with three things to hold to (C1, C3, C5).** Checked: `lawSets`, `law`, `ended`, `removed`, `step`, `reminder`, `toldBy`,
   `withheld`, the place in the list (`days` null: last), the filter by `stands`, settling (`met`, team's own day), the file's `undated`, filings' "withheld" (`blanks.ts:342`), `daySeen`, plans' `due: null`.
   In the history, a date by a hidden event that passed has a line `date_passed` and an unfound one has none; no reader learns from that, since one by a hidden event may be still to come, or unfound too. What can't be helped: whoever
   read the day before the text was read sees it go. It is the lesser harm; the description says it.
3. **The reason in `closes`:** `event_unresolved` with no fills serves, as only `ui/case` (`ceremony-sign.ts:87`) reads it, and draws no reason. No new code. But the paper's `null` for a hidden one is **overruled**: C5.
4. **Duties from before the joint: agreed, not this unit's.** `due_in_text` is `NULL` there, so they read as they did, and `toldBy` may name one. It may also name, rightly, a duty whose own passage does give the day. `teller` stays for who sees the passage.

## B. Overruled: the paper's ruling 3, a date whose law ended
Unfound, and its law ended before that day: **`undetermined`, and not `pending`**. `pending` tells a member "due by" under a law that has ended, keeps it in the calendar file and the count, and contradicts the duty of the same day (J
`occurrences.ts`: `ended !== null && stands === "pending"`), and the notes (words-left 12). It takes nothing away: `undetermined` counts as running wherever that is asked (`edges.ts:95`, `blanks.ts:379`, plans `stands.ts:60`).
The item of the ended law then says "No date of this action changes by that", as it does today beside any date that can't be told; its words stay.
It is also smaller. `READS` changes in **two** places, not three:
- `met_late`: and not unfound.
- one new row **directly above `source_ended`**: `undetermined`, where `days !== null`, unfound, and (`ended`, or today is past the **first** day). `source_ended`, `overdue` and `possibly_overdue` stay as they are, as that row comes first.

`Facts.unfound` is a function, asked last in each condition. `Reading.ended` is `null` where unfound (which came first can't be told). `readingOf(…, false)` of the consumer isn't told that the law ended, and needs nothing more.
In the head's table of the contract: `met_late` "... never where its day is unfound"; `undetermined` gains "or its day wasn't found in the words cited for it, and its first day has passed, or its law ended before that".
Case 2 reads: before its day `pending` with the flag; met a day late `met`; its law ended before it `undetermined`, `ended` `null`.

## C. What changes or is added
1. **`dueSeen` asks at all times where the call may not see the cited document**, before its day too, and lazily otherwise. Order: event hidden, `due` null; document hidden and unfound, `due` null, and no flag, no `ended`, no `step`;
   else the day, with the finding asked when needed. `clockHeld` always asks, for the flag. The flag is there only where a day is told (`days !== null`), however the date stands, settled too.
2. **`step`** (`shown.ts:54`, `stepOn`): `null` where unfound, for the `kept` reading beside it too. The paper makes `holdsDay` `false`; without this the page would say that the date stands for a step's day while the step tells it itself.
3. **`passing`** (`consumer.ts:59`): days first, then `toldOf`, then how it stands, as the paper says. An unfound date that has passed is never told, so its passage is read at each wake; that is accepted.
   `isMovable` with `document !== null`: agreed.
4. **Missed by the paper: a plan's reminder puts the day in the queue as its deadline.** `slice/plans/src/items.ts:173-191`: `its.due` becomes the item's `deadline`, which the home draws as due and sorts under "due soon", however long past (`ui/home/src/item.ts:268`).
   There: `due: isByUnfound(door, held.date) ? null : certainDay(due)`. Both `values.due` and `deadline` take `null` already. The reminder itself still comes: the member asked for it. One line more in case 8.
5. **`closes`** (`readers.ts:56`). `null` means "none is stated", and the signer reads "no end". Where a date of theirs stands and its day isn't told to the call (`reading.due === null`: a hidden event, or a hidden passage), or is unfound, answer **one and the same constant**:
   `notTold({ basis: "window" } as unknown as DueAsk, { code: "event_unresolved", fills: {} })`. Always this constant, never one made from the date's own basis: the kind "commitment" always cites, so it would part the two hidden answers. `null` only where there is no such date.
   No old case asks `closes` of a hidden event (`readers.cases.ts:295` has a day). The comment at `contract.ts:1322` gains: "and undetermined where one is stated whose day can't be told to the call".
6. **What the assistant is told** (`declare.ts`, the purposes of `clocks`, `readAction` and `actions`, :271 to :297): the sentence goes to `clocks`, `read_action` and `actions`, as all three give a `ClockShown`. Keep it once, in a constant.
7. **filings `basis.ts:32` `dateSays`:** `stands` is `pending` where it is `undetermined` **and** the flag is there; an `undetermined` with no flag stays. The flag is added only where it is `true`, so no other digest moves.
8. **plans contract, exactly** (99,433 bytes with both branches merged, counted; after these two 99,532; the limit is 100,000, BUILDERS.md rule 1). The task's 99,700 isn't reached. Add nothing else there.
   - :1096: "so read a date that goes by a day which no paper gives, that of the passage it cites or of an event (`isDateUnfound` of `slice/action-dates`), and the checks ..."
   - :735: "`null` where the basis names an event withheld, or a passage withheld that was found not to give the day;"
   `slice/filings` 99,967: not touched. `slice/action-dates` 81,663 and some 2,000.
9. **plans `counted`**: `null` only where the cited document is hidden from the call **and** unfound. `NOT_SETTLED` with `undetermined`: agreed; only an unfound date is undetermined and has a certain day.
10. **Owed page, two lines more:** `ClockShown` -> `ui/matter` (`src/clocks.ts:72`, the dates of an action attached to an escalation): it draws "Undetermined" and the day, and still "a law sets it", so it wants the same line; and -> `ui/action` `text-prepare.ts:147`, which offers as the
    day to answer by any date that is `pending`: leave out one with `isDueUnfound`, or approval refuses it afterward (`answer_day_missing`). Both raised as notices on `ClockShown` if the lines don't land here.

## D. What goes out
- The `WeakMap` for `matchersOf`. `profiles.view()` makes a new object at each call where the team's own zone isn't the place's (`app/plane/src/profiles.ts:43`), so it would often keep nothing, and nobody measured a need. `Eyes` asks once for a date in a read.
- `isUnfound` in `overdue` and `possibly_overdue` (B).
- Nothing else. No column, no new code, no act and no item that says "the day wasn't found".

## E. Looked for, and settled
- **Every place that says overdue, late or met late:** action-dates (items, consumer, `replied`, page, file, history), plans (checks, and C4), filings (blank, answer day), escalation (`edges:87`, `attached:115`, `courses:55`), ui/home, ui/projects, ui/action, ui/matter: as the
  paper has it, with C4 and C10. `slice/understanding` `overdue_named` comes from `overdueNow` of obligations alone. Published pages and a case's record of actions (`outward.ts`) have no date of this kind.
- **A true lateness that goes untold:** the reader says `false` only of a text read whole, in the language, where no month, weekday, count of days or like figures stand beside (J `in-text.ts` `givesDay`), so a law's "by March 1" with no year, or a contract's "within 30 days", is `null` and stays
  told. Where it does go untold, the date stays on the action with its day and the mark, as `next` too; a reminder still comes; an edge of an escalation says that it can't be told whether the date passed. No item is put in its place.
- **A day typed with no passage:** a window, the other side's day, a rule's typed start (`anchor.at`). Nothing was cited, so nothing can be found missing. They read as today, each told as whose it is.
- **Whoever sees another day of an event than the whole record does** may read `overdue` with no item, or an item's line with `undetermined`. Each goes by the papers that they see; no change.
- **Cost:** a passage is read only for a date with `cites`: of those past their day, in a list; of each that is shown; never of the others.
- **Slots unfilled:** `null`, as today. Six test worlds start action-dates (action-dates, plans, filings, escalation, plan-replies, counsel-packets); none needs a change but the three with new cases, which fill the slot once with a function that the case can turn.

## F. Its rulings
1 agreed, with A1's two corrections. 2 agreed. 3 **overruled** (B). 4 agreed. 5 agreed, with C5. 6 agreed.

## G. Size after
Code about 125 lines (action-dates 70, plans 15, filings 10, app/plane 8, contracts, words and CLAUDE.md 22), tests about 260, owed page 15: **some 400, one branch, no split**. To run at the end: as its section 8 says.

## H. For Port alone
`slice/action-dates` and `slice/filings` are on Port's list: that this unit changes them, and that nobody else has them open then. The one line in `ui/action/src/shown.ts` `clockSaid`, with `text-prepare.ts:147`; and the like line in `ui/matter/src/clocks.ts`. If Port says no to the pages, the unit holds
without them: nothing calls such a date overdue, but until they are drawn it reads "Undetermined" with no why, and before its day it reads as any other.
