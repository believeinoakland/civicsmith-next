# Left, builder B (claude/sm-b36-menus)
All five steps are built and pushed, with claude/sm-b36-flow as of 838b0d1ebb taken in by the first reader (ee955036d5). If either moves on, merge it in.

**Run once and passed:** keeper-picks.test.ts (5), left-as.test.ts (2, before piece 2's code came in under it), picks.test.ts (7), picks-stay.test.ts (4, the first reader's). picks, keeper-picks and left-as stand on code that the reader changed since (walked by hand: still true), so they run again with the suite. No run was needless. Types of ui/ai and its tests are green; biome ci is clean.

**To run, by the last reader:** the suites of ui/ai, edge/words and ui/assets. In ui/ai these are changed or stand on changed code: which-differ, ai, panel-says, web-looked, quotes-along, left-as, picks, keeper-picks, keeper, replaced-shown. found/ai-jobs came in from piece 2: its suite is on piece 2's list.

**Not looked at by eye:** the repository has no cheap way to draw the panel. What to look at once: a whole sentence as a button on a phone; the bar at each sentence (`passage`); the heading over a contract's sentences; the keyboard after "Leave it out" (the way in the page is proved by picks-stay, a real browser isn't).

**The three places to doubt: read, see read-1.md**
1. searched.ts, `withBeneath`, `goneWith`, `stillHere`: is every line drawn exactly once, whatever was left out?
2. left-as.ts: does nothing that was left out go along but the line that guards another?
3. keeper.ts, `pick` and `#take`, for a pick while the device writes.
