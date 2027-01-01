# Reading of 5c (second reader)

Every finding is mended on the branch, but for 9.

1. `ToldBy.ofActs` missed a sample drawn from a table of acts: `tablesOf` read an input's `table` and a workbook's ties, never its `draw`. Mended at its source: the draw is read, its table counts; a draw that can't be read counts as one; a draw of a plain frozen set doesn't. What takes such a calculation in goes by it too, by the loop that was there. A draw of a draw can't be made (`recordDraw` takes a frozen set or a table alone). One case.
2. The list on a table's page said "x of y ... the acts that this table holds", where y is only the acts that count: a line above it says so.
3. In that list a share stood as twelve decimals, and a side with no act before the day as "0 of 0", or the whole line fell back to the second number: a percentage with both counts, and "undetermined".
4. While what counts couldn't be read, the number was gone, but the method beneath still held it, with raw ids: the method waits too.
5. A sample was still offered where it couldn't be read whether a calculation is over acts: not offered.
6. "Which endings count? Denied" above "Counts: 61 of 300" read as 61 denied: "Which endings do you ask about?". Before and after a day the numbers now have what they count beneath them.
7. "Ended in any other way than its commonest" left "Something else" out in silence: said in the button and the form.
8. Smaller words: "Can't be told: 4" says of what; canceled acts are of whatever day, unlinked ones of these days; the office "may have done more", not "all that the office did"; one of several ways is set apart by commas, not as a range.
9. For the coordinator, not of this unit: a count over a frozen set of events that a member picks by hand, with a yes or no on each, is no table of acts, so `ofActs` doesn't tell of it and the gate lets it through. No page makes one; the op does.

Gate (read in the working tree of claude/sm-b14-binds, not committed there then): case-checks, determinations and filings each ask `whatItTells(...)` and stop at `!ok || ofActs`. The mend reaches all three.

Looked at in Chromium over made-up answers, 1280 and 390: the list on a table's page, a table, comparing, before and after. The earlier pictures were cut at 1400 high, so nobody had seen the list.

Runs: `pnpm check` of the three packages once, passed. None needless. The look was started twice, the second time with a higher window, as the first cut the list off.
