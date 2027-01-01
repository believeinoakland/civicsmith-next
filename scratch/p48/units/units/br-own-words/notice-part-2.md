A due date is told as certain where the way to its calendar isn't. It was the second part of `nsb2171rz`, whose first part (whom such a day may be told to) is met by item 1292. Read in the code on 30 December 2026; nothing was run.

What goes wrong, in `governingOffice` of `substrate/calendar` (src/due.ts), by which an office with no calendar of its own is counted on that of the nearest office above it:

1. A line of which it isn't known whether it holds on the day counts as holding. `neighboursOf` of `substrate/organisations` answers lines "holding or undetermined at the moment", and the walk says so of each (`Hop.undetermined`, `Path.undetermined`: "never shown as holding"). Calendar doesn't ask. So a line whose end nobody knows moves a due date for certain.
2. A walk that is refused, cut short (`truncated`) or that meets a body with too many lines (`hubs`) falls back to the place's calendar, and nothing says so.

Example: an organisation chart of 2019 says that the Records Desk is part of the Port, closed on Fridays, and nothing says since whether it still is. The desk's answer, due on a Friday, reads as due on Monday, without a word that it may be Friday.

What it breaks: `n8z056` (a missing end is "not stated", never "current"), `8ghvb1` and `swbmf2`.

What to do: not to call every such date undetermined. Every line with no end stated is undetermined by `validAt`, and that is how an organisation chart is read: nearly every duty of an office found through a line would never come overdue, and what is owed would go silent. Instead, count by each calendar that may govern, with such a line and without it. Where the days are the same, that day stands. Where not, both are candidates, so that it is overdue only after the later (`rctqk2`), and the answer says why. For the second, which is rare, "undetermined" is right.

What it takes: an answer of `dueDate` made of two counts, with a reason and words for it (`edge/words`); `governingLines` answering the lines of every way that was counted, since `substrate/obligations` keeps with each recorded change by which lines its day was counted (`src/lines.ts`); and the packages that show a due date's trace. It moves what is recorded for everybody whose office's calendar is found through a line with no end stated and differs from the place's: such a duty comes overdue on the later day. So it is a unit of its own, on paper first.
