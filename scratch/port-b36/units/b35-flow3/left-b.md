# Left, builder B (claude/sm-b36-menus)
All five steps are built and pushed, on piece 2's ui/ai (ceb718447c) and A's branch as of b98b55ff9a. If either moves on, merge it in.

**Run once and passed:** keeper-picks.test.ts (5), left-as.test.ts (2, before piece 2's code came in under it), picks.test.ts (7). No run was needless. Types of ui/ai and its tests are green; biome ci is clean.

**To run, by the last reader:** the suites of ui/ai, edge/words and ui/assets. In ui/ai these are changed or stand on changed code: which-differ, ai, panel-says, web-looked, quotes-along, left-as, replaced-shown.

**Not looked at by eye:** the repository has no cheap way to draw the panel. What to look at once: a whole sentence as a button on a phone; the bar at each sentence (`passage`); the heading over a contract's sentences; the keyboard after "Leave it out".

**For the reader to doubt first**
1. searched.ts, `withBeneath`, `goneWith`, `stillHere`: is every line drawn exactly once, whatever was left out?
2. left-as.ts: does nothing that was left out go along but the line that guards another?
3. keeper.ts, `pick` and `#take`, for a pick while the device writes.
