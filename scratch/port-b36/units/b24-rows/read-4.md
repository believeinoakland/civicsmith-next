# Second reading of b3d452c742: does what read-3.md says; SOUND after one commit, 5e3afd6888
Read by hand; no AI, nothing of the store. Types of ai-exchange and ai-jobs pass; beside-a-recipe.test.ts ran once after the mend and passed.
**Mended, weighs (a third reader is needed)**
1. (b) The words that "only say again" were tried before the column: "sum (of Total)" with `of` another column than the one headed "Total" passed silently, since "total" is such a word; so did "names (of Name)", "last (latest in Day)", "sum (Total Paid)" beside "Paid". Before b3d452c742 they went back. Now they do again, `take` with `of`, as either may be the wrong one. F1's own "the row with the latest day" still passes beside a column "Day".
2. (b) sort "C (largest first)" with order "up" sent back `sort` alone. An `order` given again unasked isn't taken, so the AI could only drop the remark, and the wrong way stood. Both go back, for a column, "result" and "none".
**Mended, small**
3. sort "C (the largest)" passed as a way; it may mean that one alone. A way now needs "first", "to" or "top".
4. "sum (total rows)" passed; it may mean a count. It goes back.
5. (d) `Job.unasked` said "the outermost alone", which isn't so of fields that hold answers: each is handed over. Said now.
**The questions**
- (a) For ever: no; the tries are bounded as before. For nothing: "C (Paid, largest first)", "first (the first row)" and the like still cost an asking; now in ruling 9's tradeoff. `"excluding": false` too (rare).
- (c) No check of an AI's answer is loosened against main: the commit changes only what is handed to `unasked`, which main hasn't. `isTakenBack`, `isTwofold`, `isHalf` and the findings are untouched.
- (e) Rulings 8 and 12 match the code. 9 is rewritten for 1 to 3; 12 says at which parts it goes back.
**Not mended, in ruling 12's tradeoff:** "or": {"always": [A, B]} with no `always` beside it is unwrapped, and both must hold; so on main too.
