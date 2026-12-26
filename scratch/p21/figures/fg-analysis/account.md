fg-analysis: done, committed on claude/fg-analysis (worktree /home/user/fg-analysis), not pushed. It stands on claude/rw-3 (785) and origin/main at 42091157c; landing waits for 785.

DONE (item 714 in substrate/analysis)
- (a) `Terms.figures` (`FiguresChosen`: resolution, combining, states, named). Given, any part may be left out: natural, nothing combined, nothing chosen. A recipe that combines otherwise than the terms say is refused (`resolution_differs`).
- (b) Judged by `statesOf` and `statesCounted`. `figures_wait` names each figure, none leading, with period, standing and source; `choice_unknown`. Creating and trying answer alike.
- (c) New look `suggestResolution`. (d) `InputRef.says` for a cited figure.
- (e) `Results.figures`, by input: counted, by standing, the days reached, the first 100, and apart those left out with why. Which rows the steps took is asked of the evaluator again over numbered rows (100,000 rows: 0.1 s, 0.6 s with a period).
- (f) Default recipes, budget against actuals and a calculation as input keep the rules; the input's own terms show (`chosen`).
- (g) Words in edge/words. ui/subjects: "worked out again" keeps the choice; nothing else there changed.
- (h) Five cases in calculations.cases.ts. Three existing cases changed, because the rule changes what they gave: two state their period in the terms (one of them had three periods in one recipe and is now three calculations), and one takes its two payments from one document.
- Checked: `pnpm check` passed for substrate/analysis, edge/words (its suite too, new codes) and ui/subjects; slice/inquiry type-checks. Biome clean.

CONTRACT: 88,779 bytes, under 90,000; claude/ds-1 adds to the same file, so whoever merges second measures again. Changed items and users are in docs/engineering/slices/port/owed/fg-analysis.md; dry run: notices to ui/subjects, slice/case-preparation and slice/inquiry alone.

NOTICES to close with the pull request's number: n1tmjnj7r n22qs9hxv n2aj3pv7k n3dra1fha n55ydjba9 n6vd69n9m n9499rgwc nctrnjjx9 ned1hek6p nkhd9k4wh nsjfrhsxx ntjh76kjx nyxsj5w4z nnzf6pbyj nbfjwbfsj n2wrjj1pq nmbp3tgwf. nttt31fzc is 785's. On ui/subjects nspvm8hev and nemnw7nyv stay open (claude/fg-money-shown), and rule 440 holds a merge for them.

TECHNICAL DECISIONS, each with its tradeoff
1. Another state of a money fact is brought in though the input doesn't name it, as money-sums does. Cost: whoever may not see that state doesn't see the calculation.
2. Two tables are states of the same by one vintage and period, or by the same column names, one whole period and different standings. Cost: two bodies' like tables of one year may ask for a choice that isn't needed; naming both settles it.
3. Two cited figures are states of one only where the words for what they measure agree, letter case and spacing apart. Cost: other words for the same thing are not recognized.
4. A calculation is seen only by who sees the document that says how settled its figures are. Cost: narrower sight where that is a restricted letter.
5. A change in how figures are judged marks it stale by a mark of its own (`judged:<id>` in the column of supersessions), asked again under the reader's sight. Cost: one more read while such a mark stands.
6. Composed totals, and given recipes that add over a table with a column of periods, are of bio-calc/2; a column named `period` with no role counts as that column. Cost: two amounts of one approximate month are now undetermined.
7. A default average is rounded as a ratio with none stated (12 places, half to even), stated in the recipe.
8. A total must come to one figure: with a month asked for over a year of rows it is refused (`sum_mixed_period`), as before.
9. A combining way is suggested from money kinds alone: flows add up, of a balance the last; none for `debt` and `other`.
10. Old calculations (terms held without `figures`) are recomputed with nothing judged, so key and results stand.
11. An adjustment goes with the amount it adjusts. money-sums holds the same rule; the page asks for one holder in substrate/money.

slice/inquiry reads a calculation's `inputs` for a leg's origins, so a table left out whole would still be listed as one: a line under "Must act" tells it.

POSSIBLE QUESTION FOR BOB (on dk2vmd; whoever lands decides whether it is his)
A member may want to set two states of one figure beside each other, as the election-night count and the certified one. Options: (1) always wait, and one choice leaves the other out: such a comparison can't be made; (2) don't wait where nothing is added up: a comparison may use an early count without anybody noticing; (3) wait, and let the member choose both by name: one more step. Built: (3), recommended. "Do you agree, Bob?"
