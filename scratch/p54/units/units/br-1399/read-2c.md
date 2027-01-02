# Item 1399, half b: third reading (quotations, typed blanks, small counts), 1 January 2027
Read: 2ab134686a, 4f969790c2, 8e4e8a73a6, db05f5f453, e044c9c0d3, e85f452e4b, 8c45716d56, merge 314b332a03 (no hand-made change in it). Read by running nothing but the two files below.

## Ways a small count gets in (my table, drawn before account-c.md)
| Way | What happens |
|---|---|
| Case: calculation over a table of acts | refused whole (`acts_table`), as before |
| Case: over a declared list, by heading, join, calculation taken in, workbook's tied cells | owner asked; once called material and not public, refused (`people_list`) |
| Case: typed words, titles | owner's word only |
| Letter: cites a held finding; its legs, hunches, questions beneath | number judged |
| Letter: cites a determination: held findings beneath, a harm's amount | number judged |
| Letter: cites a determination whose ROW sets a calculation beside the rule (`did: {calculation}`, always with what it is out of) | NOT seen before; now judged |
| Letter: the amounts in a share of a FIELD (numerator, denominator; in no other step) | NOT seen before; now judged |
| Letter: a calculation or question beneath, kept from the approver, under a hunch or a second question | went out unread by whoever didn't see it; now `text_withheld`, as for a direct leg. Whoever sees it approves |
| Letter: record-filled blanks | no held finding's claim fills one (`yours_to_fill`); typed action words as any sentence |
| Letter: no cite; quoted; exhibit; "12 of 14"; groups by week or fiscal year; workbook tied to no table | not found; the contract says each (the last two added) |
| Packet: own words, claims of its findings | NOT judged, though Arch wrote that they go by the letter's rule |
Against account-c.md: it lacks the determination's row and the share of a field, and says of the hidden calculation "withheld by the finding's own check", which held for a direct leg that is no hunch alone.

## Mended
- Weight 1: the three ways above (filing-facts src/evidence.ts, src/small-counts.ts; contract).
- Weight 2: a number that counts something else was refused with no way on that fits it: the refusal's words now give one (edge/words refusals.ts).
- Weight 2/3: `countsSaid` took the later ones of "wards 2, 4 and 6", "sections 8 and 9", "#4" and "aged 5 to 7" for counts. After ONE thing ("ward 2 and 3 Black applicants") the next number is still a count.

## Left
- Weight 3: "public" is asked of every paper behind a calculation, as drawn: so a workbook over a public list is refused, since its own file is never public, and a threshold's paper counts too. In a case a member can say where anybody can get it; in a letter the way is a recipe instead of a workbook. Nothing leaks.
- Weight 3: a day without a year before a count with no comma ("In May 4 Black applicants") reads as a day, so that count isn't seen. "children under 5" and "a 5 to 4 vote" read as counts: refused only where the calculation has that very number.
- Weight 4: two dates of an action written in one act would be asked about by their days too (`ofRecord` counts acts). I didn't look whether any act writes two.
- Quotations in two documents, typed blanks, `declared`, the case's refusal and the new cases: nothing of weight found. Whole answers of `ToldBy` by deepEqual: like-cases alone, already turned.
- No case of its own, by reading alone: the determination's row, and what is kept from the approver.

## Questions for Arch
1. A packet's own words: you wrote that they go by the letter's rule; they aren't judged (they cite nothing by sentence). Recommended: a small unit behind 1399, holding the packet's reason, theories, remedy and briefing to the numbers beneath the matters it is about; until then the fold says the packet owes it (folds.md has the row).
2. A workbook over a public list, in a letter: refused, as its own file isn't public. Recommended: leave it, since what a cell holds can't be told to come from the list alone.

## Checks
Types clean: case-judging, filing-facts, filings, edge/words, counsel-packets, plans, app/plane, case-checks; ui/action its known errors alone. No exported type changed. biome clean. origin/main not taken in: it has documents alone since.
Runs, each a file I changed, once by `pnpm -w once`, green the first time: case-judging `counts-said` (two rows more), filing-facts `people-counts` (a share of a field). Avoidable: none. Kept: run-read-2c-*.txt.
Due again with their packages, as what they rest on changed: filings (all, by filing-facts), edge/words. The suites are the lander's.
For claude/br-1399-u: merge this head; no op, code or type changed, only the words of `sentence_small_count`.
