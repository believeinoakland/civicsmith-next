# Reader B: what is said of a government once an event is withdrawn (1 January 2027)
Branch claude/sm-b25-withdraw-rests, from 9bf9be138c. Head c3f87c628c, pushed, nothing uncommitted. SOUND as far as read, with the mends below.
**A third eye has to see 37573c3829** (rows 1 to 5 and 7; above all 1 in analysis, 2, and the memo of 7) **and 99858d8608** (row 6). c3f87c628c is data of one case.

## Mended
| | What was wrong | Mend |
|---|---|---|
| 1 | analysis: when the pass marked a calculation, a withdrawn event turned EVERY reader's staling into a doubt, since the whole record was asked with `beside`. Whoever never saw the event went from "overdue" to "undetermined": a change told them of it | `isByWithdrawn`: each mark is asked as those it concerns saw it. `figuresMarked` tells such readers apart, `limitsUnder` counts a withdrawn event's papers still |
| 2 | obligations `limitsOfMatches`: `concerns` of a payment leaves a withdrawn event out, so its readers were no reading of their own: whoever never saw it was told "undetermined" where they read "met" | its limits count (`concernsWithdrawn`) |
| 3 | A payment that concerns two events was dated by the second once the first was withdrawn: "met late" | no day, where the withdrawn one comes first |
| 4 | Two instalments, one day withdrawn and the other still to come: "undetermined", though surely overdue, before and after | "still to come" goes first (`matchCame`) |
| 5 | analysis: a calculation made AFTER a withdrawal stayed a doubt for good, whatever made it stale | only what was withdrawn since it was made counts |
| 6 | calendar, the measure of lateness: ONE meeting withdrawn left every late case of its instance untold, maybe a hundred of them | only something of the late stage does. A withdrawn meeting still counts for how many stood there, so that minutes that name no meeting don't come to belong to another |
| 7 | Cost: each overdue duty whose law isn't surely in force walked the law twice | once for each stretch of days between two on which the answer may turn, for each reading (`ForceReader.withdrawn`) |
`concernsWithdrawn` of money now answers the events, when each was withdrawn, and what the fact names before it. money's contract: 99,988 bytes of 100,000.

## Answers to the questions put
- **Late only because of a withdrawal?** Seen no other way: what met it, the payment's day, the law, its adoption, what displaced it, lines (the later day counts, never an earlier one), calculations, stages, scan, count. `expectedMeetings` says that no meeting is known on a day, which is no lateness.
- **Truly late, no longer told?** By ruling 4, and seen on the duty or the stage with its reason. Wider than that, left: a stage where a canceled or undated meeting placed first was withdrawn (ruling 14; take it out), and a duty whose law is unsure for another reason while something behind it was withdrawn as well.
- **Can one member hide an office's lateness?** Yes, in two ways. By withdrawing what met it, or what its law goes by: the duty says so, any member undoes it. **By withdrawing the event that set the duty off: the duty's occurrence is gone, its recorded "overdue" with it, and NOTHING on the duty says so.** Only the event's own page does, to whoever has its link. Accepted in paper-read §4 ("trigger gone, nothing runs"), and the same as an event canceled or removed; but it is the one act that leaves no trace where the lateness was told. For the coordinator: accept (my recommendation, since a meeting that didn't happen sets nothing off), or tell it on the duty, which is a unit of its own.
- **New things rested on one?** Refused everywhere I looked: matching, adoptions, proposals, lines, norms, money, uses of a power, stages, due dates. A payment may be matched whose event was withdrawn: it reads undetermined at once.
- **After bringing back?** As before. A raised stage is raised anew, as after any change.
- **Who can't see it?** 1 and 2 were the two leaks. Nothing else found.
- **Cost of an overdue duty:** none more where the law surely stands. Else the turns of the law once and `forceBehind` once for each stretch, for each reading. Each payment matched: one statement, and two for each event of it.
- **left.md 2, first half:** still a doubt where a calculation was stale by its figures before the withdrawal too (ruling 16). By the time of the mark it could be told apart, but one withdrawn, brought back and withdrawn again within an hour would then read overdue.
- **left.md 4, 5, 6, 7:** right as they are.

## Known, not changed
- Minutes withdrawn in the instance of one body don't leave untold the case of a meeting placed in another's alone.
- An event placed under two ids that were one, then withdrawn, is taken out of a stage once for each id.

## Tests
`pnpm once` on event-withdrawn.test.ts: all seven green. First run: norm-binding, organisations, datasets, calendar green; three files failed, **all three needless, by wrong data of the cases, no fault of the code**: obligations (a sight made by hand, where an act needs a caller's own), analysis ("unchecked", where an accepted calculation reads "agrees", which I copied into my own new case), norms (two norms of one citation, so versions of each other). Each was run once more after its mend.
New cases: obligations 2, analysis 1, calendar 4's last part.
They passed on the very code of c3f87c628c (run just before or beside its commits; no source changed between).
Types: pass at c3f87c628c for what changed and all that stands on it, test folders included (227 tasks, 0 failed; types-b2.log). `biome ci --changed` against the joint: no fault.
**Not run:** any whole suite; `package-keys --check`; `canon merged --dry-run`; the joint's newer head (f24e2a78ea) isn't merged.
**Not looked at:** the slices and other packages that read events by themselves (patterns, money-sums, office-acts, judgments, interest-checks, like-cases); the old cases of analysis, obligations and calendar weren't searched against rows 1 to 7; no case proves row 5, nor the memo of row 7 over several stretches of days. That `turnsFor` covers every day on which `forceBehind` changes I took from its comment, not from a proof.
Whole suites not run: left.md "To run" stands.

## For pr.md (reader A edits it)
- **Ruling 12, in its place:** "A payment dated by an event that was withdrawn has no day, and is dated neither by its accounting period nor by a later event that it concerns: the duty it met is undetermined. Where another part of the payment is surely still to come, the duty is overdue as before. *Tradeoff:* the payment has to be matched or recorded anew where nobody brings the event back."
- **Ruling 14, last two sentences, in their place:** "The measure of lateness counts no case as late in an instance that holds a withdrawn item in the late stage, for everybody alike; a withdrawn meeting leaves the others counted. *Tradeoff:* one withdrawn item of the late stage leaves every late case of that instance untold until it is taken out."
- **Ruling 16, add:** "It goes by what each reader saw: whoever never saw the event is told of the calculation as before. Only what was withdrawn since the calculation was made counts."
- **Ruling 17:** "its two users" -> "its one user, the calendar's scan, keeps by it alone".
- **New, 21:** "A duty set off by an event that was withdrawn is gone, with the changes recorded of it, until the event is brought back; the duty doesn't say so, the event's page does. *Tradeoff:* who withdraws the event takes the duty out of sight, lateness and all."
