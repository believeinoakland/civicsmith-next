w4-interest-checks: the last section of left.md is built. Branch claude/w4-interest-checks in /home/user/w4-interest-checks; committed, not pushed, no pull request (this task gives no leave for either).

**Done**
- 8ae101843: origin/main (e5e45535c) merged in, no conflict.
- 209bcfec3, what the checker reads (`git diff 8ae101843 209bcfec3`; five files of the package and the unit's page):
  - A match's lines stand in `check_result` over as many rows as they take: column `part`, 500 chains of `paths` and of `joins` a row (`LINES_PART`), some 60 KB each. The first row alone holds `ends`, `rests` and `says`. All parts are written, and those past the last deleted, in the segment's one transaction; `judging` and the next run read them together (`heldIn`).
  - Mended with it: `kept` compared each path with every one kept, so a match with tens of thousands of chains would have cost their square in processor time and might have stopped the pass as the full row would. `Paths` now looks a path up by the choices of what it needs (six ids at most, so 64 lookups). Which paths are kept, and their order, are unchanged.
  - One new case: 23 by 22 chains (506, past one row), of which Bo sees the last alone, is told it, and finds the same `found` after a second run.
  - CLAUDE.md, the table's comment and the unit's page say so.

**Checked.** `pnpm check` passed on interest-checks, app/plane, edge/words, slice/restore and tools/world, after the merge of main. A first run failed: a type error of mine, mended, and storage timeouts in workerd while the machine stood at a load of 57, which passed when run again. Biome clean; key lists current; `canon merged --dry-run` raises no contract notice.

**Contract changes in this step:** none. Those of the unit are in its page and pr.md; nobody must act.

**Technical decisions, with tradeoffs**
- Parts of 500 chains, a constant of the module: 506 chains are cheap enough for a case, so nothing needed a parameter. Tradeoff: more rows for one very large match.
- Later parts hold `[]` for `ends`, `rests` and `says` rather than a second table. Tradeoff: three columns that say nothing in those rows, for no new table, reading or export class.

**For the coordinator to know**
- One match's chains are still read into memory together, as one entity's lines are, and written in one transaction. Judged by reading, not measured: hundreds of thousands of chains (some 500 by 500 separately sourced lines through one person) would near the 128 MB of an object. The split over rows doesn't reach that; pr.md names it under decision (2). If it is held a fault by rule 7, the mend is to keep the lines of each step apart and make the chains as a reader reads, which is another form of the table.

**Notices**
- Raised: n2hg4t53r on `defineCheck`: which text is malformed doesn't reach the caller (moved here from organisations, whose nv3n4x2k5 no longer covers it). It can't be mended before claude/p16-refusal-facts is on main.
- To be closed by the pull request: nb4vpjd8x n27xhk4ty n5aydz0y5 n5st2dqj4 n9a3w85qn nazrznpts nej92tr68 nfcwxcynw ngmkenz6e nk8ng871p nkk8hcqxb nm137bbve nm4jzdcz2 nr47v0j2q nt0mpfpkd. pr.md's list is current as of this step.

**Left, to land** (left.md): 554 merged while this ran, sharing no file with this branch: merge origin/main in once more, `pnpm check` edge/words and app/plane, push, open the pull request with pr.md, merge once `ci` passes, close the notices. The open pull requests that touch the same files are the held ones alone.

**Owed.** The canon's `b62mnn`: drop "and where a run did not read everything" at the next fold.

**Possible questions for Bob:** none.
