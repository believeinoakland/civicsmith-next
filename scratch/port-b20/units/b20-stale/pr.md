# substrate/analysis: a calculation is told as stale only while it reads otherwise to whoever is told, and a duty isn't overdue by a mark just undone (n3d4cwks4)

Stacked on `claude/br-provision-out`. It merges without a conflict with `claude/br-table-gone` (87064362a8), by `git merge-tree`.

**What changes.** A mark says since when a calculation is stale, and to whom. Whether it still is, is now asked of each member's own reading as they are told: on its page, in lists and searches, in `staleSince`, and in what a duty is measured by. Before a change of a duty is recorded, the marks of the stale evidence are asked anew, so that nobody is told "Overdue" for good by a mark that a letter had just undone.

## Rulings (technical, under Bob's delegation; none of it his words)

1. **That a calculation is stale is told to a member only while it reads otherwise to them, asked as it is told.** *Tradeoff:* the figures of a calculation with a mark that concerns the reader are judged once more at each read. One that isn't marked costs nothing.
2. **A mark undone in this way, and brought back before a pass, is one run:** nobody is told anew. *Tradeoff:* whoever reads the feed between and goes on from that position isn't told again. No caller keeps a position.
3. **Before a duty is judged, the marks of its stale evidence are asked and kept anew,** the lowest input first, each kept before the one above is asked (`staleAgain`). Only evidence that can count is asked (dated, a mark standing, and not one by which the rule wasn't met), once in each part of the work. *Tradeoff:* a duty with stale evidence costs one calculation marked anew each time that it is judged, and `standingMark` may move up to an hour sooner.
4. **The scheduler's call with every project in sight goes by the marks,** since it speaks for all readings at once. *Tradeoff:* what asks with that sight may read "stale" for up to an hour more, and tells nobody by that.
5. **A calculation taken for a case goes by the mark** (`calculationForCase`). A case asks after it by `standingMark`, which a mark undone and brought back doesn't move. *Tradeoff:* a case may call a calculation stale for up to an hour too long, as before. Flaw notice on `slice/case-checks` `whatMoved` (a second report, under `n018fy9zm`).
6. **`staleSince` can be asked of one calculation.** `slice/question-reading` asks so, and no longer reads the whole feed for each leg.

## Where the code shows the paper wrong: F1 isn't built

The second reading of the paper asked that a mark made by an act alone name the papers that show the events and lines which its payments concern. It was written, then taken out before anything ran. By the code no such paper can make a mark, so naming one hides nothing, and takes a true mark from whoever it was made for:

- What events and lines do to the figures is one thing: they tell two payments apart (`#concernsApart`, substrate/money src/figures.ts). It needs an event that the one names and the other doesn't, on both sides. Seeing more events can only tell more apart, and seeing fewer only less.
- A calculation can't be made while two of its payments may be one (`figures_wait`). So whoever made it saw none left open, and whoever sees at least their events sees none either.
- So by events a reading differs only by one that it does **not** see. Limiting the paper of another event leaves it reading otherwise. The mark would then be dropped though it is true, and the member told again within the hour. The old case "one that had no part in it nothing" says that a paper with no part takes nothing.
- A payment that only the reader sees is named by its own document already.

*What stays, and is no breach:* `markedStale` goes on naming the instant at which the figures came to read otherwise to such a reading, which they still do. The lines taken out are in the account folder (`f1.patch`), should the reader find a way that this misses.

It follows that part 1 of the notice, told of an event or a line, doesn't come about in calculations whose figures were judged; and where it could by anything else, ruling 1 ends it at once. **Beside 87064362a8:** a mark names no paper that is gone, since only what the reading sees is named; `untold` of `restsOn` isn't read by any line here.

## For Arch (canon texts)

- `r2pxqg`: "That a calculation is stale is told to a member only while its figures read otherwise to them as it is told. What it was marked by before stays in its history."
- `6t0dsw`: "Before a duty is recorded as overdue, whether the calculation that it is measured by is still stale is asked anew."
- To item 1280, reading 5: a mark still stands up to an hour in the record, and is told to nobody to whom the figures read as before; a duty comes overdue by it no more.

## Notices

- Met: `n3d4cwks4`.
- Raised: the flaw on `slice/case-checks` `whatMoved` (ruling 5).

## Old cases

None changed. Searched for what this makes untrue: every use of `staleSince`, `markedStale`, `stalings` and "before the pass" in the tests of substrate/analysis, and the evidence given in those of substrate/obligations. Only the two `support.ts` change, which give the new fourth argument.

New, both passed at their first run: `substrate/analysis/test/stale-now.test.ts` (three cases) and `substrate/obligations/test/asked-anew.test.ts` (one). The paper's case of two payments told apart by an event isn't among them, since it can't be brought about (above).

## What stays as it was

- A case may call a calculation stale for up to an hour too long (the notice raised).
- An "Overdue" recorded before this is never rewritten (`ar2gpe`), nor is a mark's list of papers.
- A table's supersession that stands no more is lifted by the pass, or as a duty is judged; no case is written for that.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ek8AVt25ReHpwgwjcU
