# fl22-d: slice/answer-check, notice nv5kt4fz5

Branch claude/sm-22-d, commits fff2c3ba8 62223ebee, in /home/user/sm-22-d. Not pushed: the task didn't say so. `pnpm check packages/slice/answer-check` and Biome pass.
Notice met: nv5kt4fz5, its three points. To be closed by whoever lands it. No contract item changed (contract.ts still 17,391 bytes); "Must act": none.

## Done
- (a) `src/lists/english-causes.ts` (new): the listed sentences that set one cause apart from another; `apart` and `alike` in `english-less.ts`, asked by `saidIn` in `borne.ts`. A denial's cue is compared by stem, so "did not cause" bears out "was not caused by".
- (b) `opening` in `english-less.ts`: "after X, Y" gives X. `GOES_ON` gained resigned, retired, died, arrived, spoke (they also serve what one who does several things did).
- (c) `breaksOff` in `english.ts` and `judge.ts`, asked of every sentence whatever it is judged as, so `resultWithout` too.
- Tests: rows in borne.test.ts and sentences.test.ts alone (one more in the list of questions that may stand). Page: docs/engineering/slices/port/owed/fl22-d.md. Package CLAUDE.md: two rules and the file.

## Like of the flaw, mended too
- From "not by the vendor but by rain" and "due to rain, not to the vendor" the cause that is given was withheld as `cause_not_sourced`; it is told now.
- "and", "or", "its", "than" and their like ended a sentence that passed.
- A quote cut at such a word ("signed the lease with the", from "... with the city") passed; it is `rests_on_nothing` now, unless points show the cut.

## A fault of 33ce251a5, mended
- `WHO` and `SINCE` (`english-less.ts`) let something untrue through: "Smith took the money." stood on "Smith, the story goes, took the money." and on "Smith, the mayor joked, ...", "The bridge was closed." on "The bridge, completed on paper in 2019, ...". An aside now ends on a listed role, and "since when" is a date alone. Cost: a role that isn't listed ("the surveyor") is withheld. No row of a test proves this mend, since the task allows rows for the three points alone; whoever lands it may want two in `fall`. It is in a commit of its own.

## Decided (technical), with the tradeoff
- "Caused by rain, not the vendor" (no second "by") and "rain caused the delay, not the closure" bear out no denial, since they may set the effect apart. Cost: the first is mostly meant of the cause, and is withheld.
- Of a source that says when or where beside the cause ("by rain in May, not by the vendor") nothing is told. Cost: a true denial is withheld.
- A proposal may deny a cause that a read source denies; the cause itself it still says only as supposed or quoted, as before. The reading: `checkProposed` judges as "one that joins others", and joining words may state no cause; a sourced denial states none. Not tested by a row (tried by hand), since the task names the tables alone. Joining words say neither, as the contract has it.
- "Before the mayor left, ..." is not told by itself (it may never have come), nor a closing "... after the mayor left". Cost: the latter is true and withheld.
- What follows "after X," must be one statement, with a verb of `GOES_ON`, and nothing in the whole may be turned. Cost: "After the mayor left, the clerk asked for help" doesn't give that he left.
- "With, by, to, of, from, into" end a sentence only in a question or what is said back with "who/what/which" before, before a list, after a verb that has them for its own ("was agreed to", a closed list), or as a source's whole sentence. Cost: "what it was made of" is withheld where no source has the sentence whole.

## For the blind checker
- Read 33ce251a5 whole too, as the notice asks. I read its diff and tried some sentences on it, which gave the fault above; that is no blind reading.
- My own trials: a2.txt, b2.txt, c2.txt, d.txt, e.txt, g.txt, kinds.ts in the scratch folder, run by `./t a2.txt`.

## Questions for Bob
None.
