What goes wrong: a recorded change is written for two readings of a source's end only, the whole record's and everybody's. A member who sees a part of what tells of it may read a third. While neither line gives a change that their own reading gives, none is recorded for them. Shown by a run: one project's document gives a deadline back, another project's ends it again, and then the due day passes. The member who sees the first document alone reads the occurrence as overdue, but the recorded changes still say pending, their live deadline stays, and `overdueNoticed` never tells them. That misses `6t0dsw`, and the difference between the two hints that something they may not see ended the source.

The same where the two lines part: whoever doesn't see all behind the first is told the other's change, though by a document they do see it reads otherwise.

Also: whether such a member is told a change is judged at each read by what they read then. Once their source is corrected, a change they were told may go from their list, and a position of `overdueNoticed` or `transitionsOf` that names it is refused (`position_malformed`). No package reads `overdueNoticed` today.

Where: `src/transitions.ts` (`recordPart`, the two lines `seers` and `others`) and `src/rests.ts` (`leadsTo`). Older than claude/sm-b11-small, which keeps what was told last and says so in the comment of `transitionsOf`.

What would mend it: a line for each reading that the documents behind the end give, by whom they are limited to, in place of two; and what was told kept with it, so that a read doesn't judge it anew.

Who must act: `substrate/obligations` alone.

How sure: the first was run by the reader of claude/sm-b11-small on 29 December 2026; the others are read in the code.
