# Second read of "unfound" (after df2018cc66, with claude/sm-b22-money merged in)

## The question: who may not see a passage or an event, can they learn that a day wasn't found, whose passage, or its id?
One way was found and mended; no other.
- **Mended, 40031008ca (slice/filings).** An event with two papers: the first governs, is hidden from the reader and doesn't give its day; the reader sees the second, with its own day. Their date had a day and no mark, yet approval refused with `answer_day_missing`, since `answerDayStands` took the mark of the whole record wherever the reader is told a day. Now that refusal goes by the mark the reader is told; else the file says that something in it is withheld, and prints no day.
- **372e71bebf is right.** `openRequestsFor` gives what `clockHeld` shows. The same raw day elsewhere: `slice/action-dates` items use only the rule's printed citation and the kind of basis; `actionDeadlines` leaves out every date whose document is hidden; plans' `dateShown` takes the citation out, and `waits` keeps none and reads the date as it stands for the call; filings' blank answers "withheld" first, and for an event with a hidden paper "not for all".
- Hidden passage and hidden event are alike in lists, order, `next`, counts, file, settling (the team's own day), `toldBy`, `step`, checks, reminders, comparing, line of time, escalation (by `stands`, in the call's own context), basis moved.
- eee86654be and df2018cc66: right; each shows the mark only where the call is told a day.

## The first reader's two points
1. **A step beside such a date that was met: mended, 1ca1944a64 (slice/action-dates).** It did say "overdue" by that day, and the unit brought it: before, a met date kept the step silent. Now `holdsDay` and `ClockShown.step` hold the day again once the date is met. Before that the step tells its own day, which a member set for it: that stands.
2. **A plan's `OptionDate` and `waits` with no mark: the notice stands.** Nothing there says overdue. Its words corrected (the full sentence, and the like ones of a law, a report, a contract).

## Runs
Types of all that depends on the changed packages: passed. The two small files with the new assertions by `pnpm once`, then left.md's "To run" once: passed at the first run. No needless run.
