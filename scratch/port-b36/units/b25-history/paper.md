# Who is told that a date passed (nmkt10gvv)

(The code was written while this was worked out; the table was held against the built code, and the cases marked * ran.)

**The rule.** A call is told of a day only by what it may see, or saw as it went. So:
- **The line** "a date passed" (day D, kept in `deed`) is told where the date's day isn't kept from the call, and it may see, or saw as it went, each paper by which the event gave its day then, that of its status too where one before it had put the event off. A mark on the action tells of the same lines. The line keeps those papers (`day_by`). Nothing says that a line was left out: not the page's length, not `next`, not the number in an act's id.
- **The item** goes by the call's own reading alone: its own last day is over. It waits for no line. Its key and instant are those of the last line that it is told of, else its own last day and the instant after that.

| Case | Line | Count, next | Item: comes, key, instant | The page beside it |
|---|---|---|---|---|
| The day's paper seen * | told | counted | yes; D; the line's | the day |
| Event hidden * | none | not counted | none | no day, `withheld` |
| Event seen, its paper hidden; an older day A read * | none | not counted | yes, when A is over; A; the instant after A | day A, overdue, and NOT `withheld` |
| The same, and no other paper gives a day | none | not counted | none | undetermined, not `withheld` |
| The same day D by another paper, the record going by a hidden one | none | not counted | yes; D; the instant after D | day D, overdue |
| Paper gone, to one who saw it: older day A read * | stays | counted | yes; stays D's; the line's | day A, `removed` |
| Paper gone, to one who never saw it * | none | not counted | as before, by A | day A, nothing of a paper |
| Moved later by a paper all see, passed again | both | both | the later one | the later day |
| Moved earlier by a paper all see | stays | counted | the same item | the earlier day |
| Cited passage hidden, which gives the day * | told | counted | yes; D; the line's | the day, basis `withheld` |
| Cited passage hidden, which lacks the day or is gone * | none | not counted | none | no day, `withheld` |
| Cited passage gone, to one who saw it * | stays | counted | none: nobody can look it up | the day, marked |
| Event put off by a paper all see, on again by a hidden one * | none | not counted | none | no day, undetermined |
| The day's paper seen, its only status by a hidden one * | told | counted | yes; D; the line's | day D, overdue |
| Own day, the other side's * | told | counted | yes | the day |
| Event joined with another | by the papers kept with the line | as the line | by the day read now | the day read now |
| Event parted from its paper * (line) | the same: still none to who may not see it | as the line | by the day read now | the day read now |
| Counted on an office's calendar, whose offices the call sees otherwise | only where D is the day it reads, or it reads what the record does | as the line | by its own day | its own day |
| Paper purged | none, for anybody | not counted | by the day read now | the day read now |

## Where I left the design (b25-csv/left.md)
1. "The line's day is the last day that the call reads now: tell it" is too wide: the instant may be from before the paper that the call reads D by, so that it tells that somebody knew.
2. "The same due day, attestations and `removed`" leaks: after a purge, `removed` tells nobody of anything; and after a parting, the hidden paper is no longer the event's. Both then read alike, and the hidden day is told to who never saw it. It also takes old lines from a member as soon as anybody adds a hidden paper to the event (m3nb22). Hence the papers are kept with the line.
3. An act's id holds its number among the acts on the action's dates, so a line left out left a gap. Passings are no longer counted there.
4. "The item comes only once the record's day has passed, so its coming hints at that; leaving it out leaves them untold." Neither is needed: by 8vc2p7 it comes by the call's own day, as if the other weren't there.

## Who else reads these
- `markableActions` (a member's mark, `slice/watches`) told of every passing, with its instant, to any who see the action: it goes by the same test now.
- `slice/plan-replies` `timeline.ts`: `started` and `moved` alone. `slice/plans` keeps no such line (its check `date_passed` is its own reading) and reads `datesChangedAfter`, which is internal and has no member's sight, as does `app/plane` for the activity level.
- `ui/action` draws the lines as they come; `ui/home` and `ui/action` draw the item by its code and values. `slice/escalation` asks how the date stands, by the call's reading. None changes.
- Export: `deed` travels whole with the team's copy, with the new column. A member's calendar file reads no line.

## What a member loses
Nobody loses a lateness that they can read: the item comes by their own day, and earlier than before where the record's was later. What is lost is the line, for who reads the day by other papers than the record goes by.

## Prices
- "Overdue" with no line beneath may make a close reader guess that the record reads otherwise. An invented line would be an act that never happened.
- Of a line that the call may see, the instant can be late, where a hidden paper governed between.
- For who never was told the line, a day moved earlier makes a new item, since nothing keeps what each member read.
- An item costs a look at every open date, no longer at those that ever passed.
- A line from before the papers were kept is judged by all that the event has; there alone a parting can still mislead.
