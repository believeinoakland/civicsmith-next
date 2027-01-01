# The daily scan tells each member of an overdue stage by the day that they read of the meeting (n370tc324)

The scan kept one day of each event that a stage is timed from, by the paper that governs in the whole record. Who can't see that paper, and reads the event's day by another, was taken to have no day of it. So they could be told that minutes are overdue, by a second meeting, though their own page said "not yet due"; or not be told though their own page said "overdue". Both are mended, for papers limited to projects and for a day that was not found in the paper cited for it.

## Decided, as rulings (sessions, under Bob's delegation of technical questions; none of it his words)
1. **The scan keeps, of an event whose day is given by a paper that not every member sees, each day that somebody else reads of it, in the order in which they govern, and each reader is judged by the first whose paper they see.** Where every member sees the paper that governs, nothing more is kept and nothing more is read. *Tradeoff:* each scan reads such an event once more for each narrower sight, one where its papers are limited to one project, and a row for it holds a day more.
2. **Where the paper cited for a day was found not to give it, whoever sees no other paper that gives the same day reads the event with no day**, in what the scan raises as in the instance. *Tradeoff:* none found.
3. **What was raised ends once a scan finds the stage timed, for that reader, from an event placed before it.** So what was wrongly raised before this change ends at the next scan, and a stage is told as overdue by one event at a time. *Tradeoff:* where a first meeting gets its day later, and the stage is overdue by that day too, it is told anew.
4. **A position given before stays good when another paper that gives an event's day is shown to its reader later**: each day they see stated counts for it. *Tradeoff:* where that paper is the first to give them a day of an event placed earlier, the position is refused, as before this change, and they read from the start.
5. **What was raised ends, too, once a scan finds the stage overdue no more as the reader reads it**: something they see was placed in it or after it, it was excused, something they saw was withdrawn, or the current version of the progression has the stage no more. Till now it went on saying "overdue" of a body whose minutes had been placed. Whoever can't see what was placed is told as before, as their own page says. *Tradeoff:* up to a day passes until the scan; and where what was placed is taken out again, the stage is told anew.

Judging by `readInstance` when the feed is read was weighed and not taken: it takes back a false notice, but whoever was never told has no row to be told by.

Nobody is told anything by a paper that they can't see: each day that came due has a row of its own, with the day on which it was found, and ids are drawn at random.

## What was kept before
No migration. A row from before is read as it was, and the next scan, within a day, adds one with every day.

## Cases
`test/day-by-sight.test.ts`, 4: four bodies read by three sights, each told what they read; a row in the old form, ended by the next scan; a day not found in its paper; a stage filled, excused, emptied again and dropped. An old case of `sight.cases.ts` held the flaw as right (a member who reads "overdue" and is told nothing), and now says that they are told.

Mends the flaw notice n370tc324. `substrate/time` is unchanged.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
