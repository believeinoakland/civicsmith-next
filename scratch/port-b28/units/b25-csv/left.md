# Left of claude/sm-b25-csv (422231ec68, pushed)

Types of everything on the changed packages pass (224 and 226 tasks, 0 failed). biome: 0 errors. `canon merged --dry-run`: no notice, so no page under owed/.

## Restored text of ruling 69 (put into ../b25-last/a.md, with ruling 7 and the head's first point)
"**Wherever a page says whose it is, a day that wasn't found is nobody's**, also where a rule counts from an event whose day wasn't found: [as it was] ... A day that the team set is never so marked. On a duty's page the doubt alone stands; where it can't be told whether the words give the day, whose it is stays, with that doubt beside it."

## Not built: "a date passed" in an action's history (CODE at fault 2)
The fault is real, by the code alone; no case was run. Stopped because the mend needs a changed contract: `actionHistory` of `slice/action-dates` promises "what was done to it", and `ActionAct` says of which lines who isn't told. The package is Port's. It is one package; `slice/plan-replies` (`timeline.ts`) reads only `started` and `moved`, so nothing there changes.

**The mend that a-found.md names is too narrow.** "Only where `dueSeen(...).due !== null`" still leaks:
- Who sees the event, but not the paper that dates it, gets a `due` that isn't null: undetermined, or an older day by another paper. The line gives the instant of the hidden day.
- Once that paper is gone, or its day no longer governs, everybody reads alike. A test of "reads as the whole record does" would then show the line to who never saw the paper.

**Who may learn of a line, as I would rule:**
1. `due` is null: no line.
2. The line's `day` (kept in `deed`) is the last day that the call reads now: the line. It tells nothing new.
3. Another day: the line only where the call reads the date as the whole record does: the same `due`, and of its event the same attestations (ids) and the same `removed`. Who saw a paper that is gone is told by `removed` and keeps the line (ruling 23); who never saw it isn't, and has none.
So: who sees the day's paper reads every line; who doesn't reads none of a day they aren't told; who saw one that is gone keeps it, except that by 1 a cited passage they may not see takes the line with the day.

**Where:** a filter in `datesDone` (page.ts), before the sort and the cut, so that the page's length, `next` and its position count told lines alone. Nothing is said of a line left out: the date itself says `withheld` already where its event or passage is hidden. *Tradeoff:* who reads an older day than the record's sees "overdue" with no line "a date passed". Ruling 23 then needs "for whoever may read that day".

**The same hole beside it:** the item "a date passed" (`passedDates`, items.ts). Its key carries `last.day` and its `raised.at` is `last.at`, both of the whole record, also for who reads an earlier day. Mend: by the same test, else the call's own last day and the instant after it (`overAt`). What stays: the item comes only once the record's own day has passed, so its coming hints at that; to leave it out would leave them untold of a lateness that they can read.

**Looked at, no hole found:**
- The history's other lines (`date_stated`, `date_settled`, the action's own) are members' acts at their own instants.
- `datesChangedAfter` is internal, and is read for the activity level alone, where a passing is no member's act.
- A plan's history (`slice/plans`) keeps no line of a passing; its check `date_passed` is worked out by the call's own reading.
- The trace of a reminder is the member's own day. `takeReminder` matches by the whole record's day, so a reminder that moves from a plan to an action tells its member that the action's date falls on the plan's day. Its contract says so on purpose ("nothing tells whether they may see it"); to change that is a changed contract too.

## For Port to know
Rule 7 of `ui/published`'s CLAUDE.md (ruling 2 of pr.md) needs half a sentence on cells of a CSV file, or the signed text the same words. Not written: Port agreed to the lines named and no others.

## Needless runs: none
