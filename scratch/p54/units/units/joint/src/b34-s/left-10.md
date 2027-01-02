# S: the mends of arch-49.md (Port B #36's worker, 2 January 2027)

Built on 054bddebb5 (my own reading of 6a178a63d, read-10.md), head 1b087d260. A new reader reads 054bddebb5..1b087d260; I wrote it.

1. **Flaw 1,** intake/withholding redacting.ts `passOverRun`: `lookedAt` only for places that were told alone (`class === null`). After a shown kind the line comes next.
2. **Flaw 4 (c),** `lookedBy`, `lookedAt`, `flaggedTold`: a `looked_at` row holds the kind, one for each kind that was kept from the member there; the line stands while a kept flag of a kind not looked at stands there. (a), (b): as built, held by reading. The kind in the row is answered to nobody: `whole` and `placesAlone` take open rows alone, `isMarked` leaves such rows out.
3. **Flaw 2,** slice/assistant carried.ts `overSeen` no longer asks `isKnown`. kernel/work's contract says so (`RunReads.overSeen`), and names the place of a flag as the exception in its rule (flaw 10).
4. **Flaw 3,** edge/words: "These places aren't suggested again for the same kind of detail." "They" had nothing before it: the sentence stands by itself under "Pass over". Exact for a flag whose kind was shown. Of a line passed over, a run that the member may see all of may bring the same kind up whole; told in landing.md.
5. **Flaw 7:** raised on ui/document `document` (raise-area-box.md).
6. **landing.md:** every "untrue" and "missing", flaws 5, 6, 8, 4 (d), rulings 22 and 23, `b386fv`, "What goes to T".

**For Arch:** LINE_NEXT and OLD_RUNS are both True now. One sentence more for `jxjkb9`: a place told alone that was passed over is told so again where a flag of a further kind is kept from the member there. A later flag of a kind that they looked for there isn't.

**Old cases changed:** fenced.cases.ts of withholding (two named; the first got the steps for (c)); fenced.cases.ts of slice/assistant (the last step: [true, true] where the reads aren't known, and still false for `seen`). Searched, and nothing to change: slice/assistant carried, still-had, believed, gone-paper; kernel/work fenced (its `overSeen` is a stand-in's); edge/words; ui/document flagged-again.

**Ran:** withholding test/fenced.test.ts once, green, 5 cases. NOT run: slice/assistant test/fenced.test.ts, whose last case changed: it runs with the suites. Types: 232 tasks from 054bddebb up, no failure. Needless runs: none.
**To run (in the joint; nothing of S runs before, by Arch's change of order, which came after that one run):** the suites of intake/withholding, kernel/work (its contract's comments alone), slice/assistant (first test/fenced.test.ts, whose last case is changed and only traced) and edge/words; all in due.txt already.
Traced: `over(all)`: the run's row stays when ANSWER and RESTS go, `runNamed` finds it, RECORD is "seen" for ann and bo: [true, true]; "run-of-nobody": no row: [false, false]; `stands(all)`: `isKnown` false, `judge` null, so false for both.
**due.txt:** nothing new; the four packages stand in it.
