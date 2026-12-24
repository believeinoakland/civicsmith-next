# The docket trial: its result

24 December 2026, by Port #9 (harvest map §6 items 483, 484, 488). The builder's account is `REPORT.md`; the two blind checks `check-1.md` and `check-2.md`; each fault traced to its cause, `check-trace.md`.

| What it had to show | Result |
|---|---|
| Nobody passed 500,000 tokens or was compacted | **Met.** Highest builder 419,000, checkers 399,000 and 447,000, lead 392,000 |
| Two blind checkers find no serious fault | **Not met.** 19 findings, all real; 7 serious (the checkers said 5), 12 minor |

**Whose they are:** 13 the new code's, 5 of them serious; 6 are gaps that the contracts on `main` had already, 2 of them serious. **Roots of the 13:** the question 0, the answer 2, the code 11. Six of the 13, three of them serious, stand in what was added to contracts during the build.

**Beside other ways of building:** the five packages of item 481, checked in halves in the same way, had 34 to 55 further faults each. The packages differ, so this is a hint and no measurement.

**The contract lines that the compacted writer had changed** (pull request 315): 31 items changed in substance, 20 right; twelve findings, 4 of them serious, settled by the builder before the check (`REPORT.md`).

**What a builder's session took of the porting session:** one prompt; nine messages to it, most of them about Bob's question and the contract; four from it before the last. Its cost is in the session's own record: 61 dollars at 04:30 UTC, before its last work. Nobody compared it with a workflow's.

**What would have helped, cheaply:** the lead writes a decision beside each warning in an answer (three of the faults had been warned of); a fault mended at the join is looked for in its like; contract changes made during the build are read against the whole contract before they are coded.

**Of the 26 known faults,** 10, 14, 17 and 18 were never checked in the code; they stand in packages to be written anew.
