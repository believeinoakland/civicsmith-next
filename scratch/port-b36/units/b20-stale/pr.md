# substrate/analysis: a calculation is told as stale only while it reads otherwise to whoever is told, and a duty isn't overdue by a mark just undone (n3d4cwks4)

Stacked on `claude/br-provision-out`. It merges without a conflict with `claude/br-table-gone` (87064362a8; tried again after the reader's commit), by `git merge-tree`.

**What changes.** A mark says since when a calculation is stale, and to whom. Whether it still is, is now asked of each member's own reading as they are told: on its page, in lists and searches, in `staleSince`, and in what a duty is measured by. Before a change of a duty is recorded, the marks of the stale evidence are asked anew, so that nobody is told "Overdue" for good by a mark that a letter had just undone.

## Rulings (technical, under Bob's delegation; none of it his words)

1. **That a calculation is stale is told to a member only while it reads otherwise to them, asked as it is told.** *Tradeoff:* the figures of a calculation with a mark that concerns the reader are judged once more at each read. One that isn't marked costs nothing.
2. **A mark undone in this way, and brought back before a pass, is one run:** nobody is told anew. *Tradeoff:* whoever reads the feed between and goes on from that position isn't told again. No caller keeps a position.
3. **Before a duty is judged, the marks of its stale evidence are asked and kept anew,** the lowest input first, each kept before the one above is asked (`staleAgain`). Only evidence that can count is asked (dated, a mark standing, and not one by which the rule wasn't met), once in each part of the work. *Tradeoff:* a duty with stale evidence costs one calculation marked anew each time that it is judged, and `standingMark` may move up to an hour sooner.
4. **The scheduler's call with every project in sight goes by the marks,** since it speaks for all readings at once. *Tradeoff:* what asks with that sight may read "stale" for up to an hour more, and tells nobody by that.
5. **A calculation taken for a case goes by the mark** (`calculationForCase`). A case asks after it by `standingMark`, which a mark undone and brought back doesn't move. *Tradeoff:* a case may call a calculation stale for up to an hour too long, as before. Flaw notice on `slice/case-checks` `whatMoved` (a second report, under `n018fy9zm`).
6. **`staleSince` can be asked of one calculation.** `slice/question-reading` asks so, and no longer reads the whole feed for each leg.

7. **A mark names everything by which its reading sees what makes the figures read otherwise:** each payment that members spoke of together with the calculation's own, by the payment's own id; each paper that says how settled one of these figures is; the paper by which a table's row is read now; and, where a table reads otherwise, each paper that this table, a state of the same among the inputs, or the table that took its place was declared from, with the project that it was made in. A payment is named by its id because `substrate/money` alone knows all that one is seen by: its paper, the table and the project it was read in, and the crosswalk that says whom its row names. What a payment comes to be seen by later is so covered without a change here. Nothing is named that the reading itself doesn't see, since it would drop its own mark at once. *Tradeoff:* one of them may have had no part. If it is limited, whoever can't see it is told of the staleness no more, and anew from the next pass if their figures still read otherwise; `markedStale` then tells them the later instant alone. The pass makes no reading for an assistant that is kept from a project which members may learn of: where a table was declared in such a project and reads otherwise by a declaration made elsewhere, the assistant isn't told that the calculation is stale, and its member is. A payment read from a file that gave way is gone for everybody (`xr88q9`), though its paper is still held, so the day of a mark that names it is told to nobody any more.
8. **A calculation asked anew counts as ten derivations of the 200 that one firing makes,** since its figures are read for each reading of it, up to sixteen. The firing always goes one occurrence further and the next begins after it, so every pass ends and every duty has its turn. *Tradeoff:* a pass over many duties with stale evidence takes more firings; and one occurrence is still gone through whole, however many calculations are its evidence, as before.

## Where the code shows the paper wrong in part: the papers of events and lines aren't named (F1)

The second reading of the paper asked that a mark made by an act alone name the papers that show the events and lines which its payments concern. By the code no such paper can make a mark:

- What events and lines do to the figures is one thing: they tell two payments apart (`#concernsApart`, substrate/money src/figures.ts), where each names one that the other doesn't. Seeing more can only tell more apart.
- A calculation can't be made while two of its payments may be one (`figures_wait`), so it holds no such doubt; a reading by which there is one lacks sight of an event. What it doesn't see it can't name.
- Naming the others would take a true mark from whoever it was made for.

But what F1 was for did come about by another way, and ruling 7 mends that: two payments of $900 said to be one with a third of $900. The third was neither counted nor left out, so its paper went unnamed. Once that was limited, `markedStale` went on telling the day for good to one who can't see it (new case, `stale-now`). The same came about where the table of one input was declared again from a later paper, which made it the state that counts; where a payment said to be one with another is a table's row that names its payee through a crosswalk, and the crosswalk's paper is limited; and where a table was stated again in a project that is hidden afterwards (new cases, `stale-now`). So part 1 of the notice comes about by a payment said to be one with another or by a table stated again, and not by an event.

## For Arch (canon texts)

- `r2pxqg`: "That a calculation is stale is told to a member only while its figures read otherwise to them as it is told. What it was marked by before stays in its history."
- `6t0dsw`: "Before a duty is recorded as overdue, whether the calculation that it is measured by is still stale is asked anew."
- To item 1280, reading 5: a mark still stands up to an hour in the record, and is told to nobody to whom the figures read as before; a duty comes overdue by it no more.

## Notices

- Met: `n3d4cwks4`.
- Raised: the flaw on `slice/case-checks` `whatMoved` (ruling 5).

## Old cases

None changed. Searched for what this makes untrue: every use of `staleSince`, `markedStale`, `stalings` and "before the pass" in the tests of substrate/analysis, and the evidence given in those of substrate/obligations. Only the two `support.ts` change, which give the new fourth argument.

New, all passing: `substrate/analysis/test/stale-now.test.ts` (seven cases, four of them the readers') and `substrate/obligations/test/asked-anew.test.ts` (one). The paper's case of two payments told apart by an event isn't among them, since it can't be brought about (above).

## What stays as it was

- A case may call a calculation stale for up to an hour too long (the notice raised).
- An "Overdue" recorded before this is never rewritten (`ar2gpe`). A mark that stood before this keeps the papers it named. So where a crosswalk or a project hidden since should have been named, its day is still told.
- A table's supersession that stands no more is lifted by the pass, or as a duty is judged; no case is written for that.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emLqXA4pxo2NbwYpqX
