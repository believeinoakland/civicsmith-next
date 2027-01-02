Where the calendar that a due date is counted on is found through a line between offices that a member may not see, the recorded changes and what is noticed tell that member a due date counted by it. Read in the code on 30 December 2026; nothing was run. It is so on `main`, with and without harvest map item 1265.

What goes wrong: an office with no calendar of its own is counted on that of the nearest office above it, found by walking the lines with the call's sight (`governingOffice` of `substrate/calendar`, src/due.ts). A line that was read in a document limited to a project is answered to that project alone (`lineView` of `substrate/organisations`, src/lines.ts). The consumer of `substrate/obligations` derives with the sight of the whole record, so the closed days of the office at the end of a hidden line move the due date that it records, and the change is told to who can't see that line: nothing in the change rests on it (`Rests` of src/rests.ts).

Example: a letter of Ann's confidential project says that an office is part of another, whose closed days move a due date from Friday to Monday. Bo's page counts Friday and says "Overdue" on Saturday; his recorded change says Monday, and comes on Tuesday.

What it breaks: `8vc2p7`, `m3nb22`, and `6t0dsw` by some days. The state told is wrong for him only between the two days.

What to do: `dueDate` of `substrate/calendar` first says by which lines it found the calendar. Then `substrate/obligations` counts the limits of these lines (`lineSeenBy` of `substrate/organisations`) among those that make readings, and derives each reading's due date by its own sight, as the day that sets a duty off is since item 1265.
