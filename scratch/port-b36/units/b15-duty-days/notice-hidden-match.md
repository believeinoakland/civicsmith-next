Whoever can't see the event that a duty was matched to is never told that the duty came overdue. Read in the code of `main`, 29 December 2026; nothing was run.

What goes wrong: the consumer records one state for each time a duty falls due, derived with a sight of every project (`recordPart` of `src/transitions.ts`, `governingMatch` of `src/occurrences.ts`). Where a member matched an event of a project that others aren't in, the state recorded is "met", which rests on that event and is told to those who see it. Nothing is recorded for the others.

Example: a report is due on 1 March. On 20 February Ann matches a letter that her confidential project holds. For Bo, who isn't in it, the duty's page says "Overdue" from 2 March, but `overdueNoticed` never gives him that change, and `transitionsOf` and `stateKnownOn` go on saying "pending".

What it breaks: `6t0dsw` (an overdue occurrence reaches members once) and `m3nb22` (creating or changing a hidden project leaves an outsider's answers unchanged).

What to do: record for those who can't see what a match names what the duty comes to without it, on the day that it comes to it, told to them alone, as the readings of a source and of an amount are (`Rests.told`). Taking a match back (notice n2j97jjcy) doesn't cause this and doesn't mend it whole: such a member is told once the match is taken back, and not before. `liveDeadlines` is mended with that unit.
