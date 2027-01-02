# Reading 2: commit 0ac9f7b856, 31 December 2026. No test was run.
Every caller of `figureText` (answer-shown, rule, harm, figure-from) held against found/calc's `Figure`. Mended, read by nobody but me:
- A range's ends are signed strings there: "-1200" would have read "$-1,200". Now "−$1,200 – $300".
- "about 40" read as "40": now "≈ 40" (`precision: "approximate"`, or a range's `approximate`).
- The older case on a rule whose answers are withheld looked for "72000", which no page ever writes ("72,000"): it guarded nothing for the sum. It looks for "72,000" now; by the code (`readsOf`, `isWithheld`) nothing of it is drawn.
Right: the digits stay the record's; "$" is the US dollar's alone ("CA$", "EC$"); an unknown code stands as its letters. No other case expects letters after a sum.
