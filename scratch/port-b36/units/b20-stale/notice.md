**A case can carry a calculation as stale for up to an hour after it reads as before again, since `whatMoved` asks after a prepared case's calculations by their mark alone.**

As a case is prepared, `rested` (`src/calculations.ts`) pins of each calculation its `standingMark` and whether it was stale (`stale`). `whatMoved` (`src/moved.ts`) then compares the mark alone, and never `stale`. The mark moves only as the hourly pass of `substrate/analysis` makes or lifts a mark.

Since the mend of `n3d4cwks4`, a member is told that a calculation is stale only while it reads otherwise to them, asked at that moment. `calculationForCase` can't go by that, and goes on by the mark: if a letter undid the staleness within the hour, the case would pin "not stale"; if another letter brought it back before the pass, the pass would let the same mark stand, `standingMark` wouldn't move, and the case would be signed over a calculation that is stale, with nobody told.

Example: a letter says that an amount is preliminary, and the pass marks the calculation. Ten minutes later another letter says that the amount is final. The calculation's page no longer calls it stale, and a case prepared now does, until the next pass.

What it breaks: nothing false about a government is published. For up to an hour a case's owner is told of a staleness that is none, and the case and the calculation's page say two things.

To mend: `whatMoved` also asks how the calculation stands to the case now (`calculationForCase`, as the case was prepared) and holds that against the pinned `stale`; where they differ, it moves `calculation_misstated` by `calculation_changed`, as for the mark. Then `calculationForCaseRun` of `substrate/analysis` (`src/for-case.ts`) can go by the reading too, and its `isMarkedFor` goes. Both in one change, `whatMoved` first. One case: marked, undone, prepared, brought back before the pass: the prepared case has moved.

Found by reading the code, not by a run.
