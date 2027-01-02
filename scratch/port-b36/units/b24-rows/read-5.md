# Third reading, of 5e3afd6888 and eaa66f005 alone: SOUND, after one small commit, 4dc60cc5d
By hand; no AI, nothing of the store, no test run. Types of ai-jobs and biome of the two changed files pass.
**Mended, small**
- "sum (of B)" with `of` "A" sent back `take` alone, where "sum (of Total)" sends back both: an AI is told of columns by letter, and could only drop the remark. Now `take` with `of`. No remark goes back that passed before. One new line in beside-a-recipe.test.ts.
- pr.md: the line numbers of conditions.ts (two further down since eaa66f005), and "sum (of B)" in ruling 9.
**The questions**
- Rulings 8, 9, 12, 16 match the code. The 600 holds for a "read" alone; what is shown of an answer that goes back, and a line of "can't", stay at 300.
- For ever: no. The bounds (six tries, three idle) are untouched. A right answer with a repeated remark in other words comes to nothing, as ruling 9 says. New costs: `or` around an `always` of one condition or none; a heading such as "Rows" beside "count (number of rows)". Both rare.
- Contradictions: none passes because of these two commits; each place they change sends back as much as before or more, but for the 301 to 600 signs.
- New cases walked one by one, those of beside-a-recipe (the six by heading, the two with "or", the changed ways) and of conditions (601 back, 600 kept): each gives what it expects.
- Old cases: none made untrue in ai-jobs, ai-exchange or edge/words (searched for 300/301, "or" around answers, remarks on a choice). ai-exchange has only a comment changed.
**Not mended**
- "or": [{"always": [A, B]}] in a list, or "or": {"recipe": {"always": …}}, is still unwrapped with both holding; so on main. Very rare.
- FOR ARCH, from an earlier commit and not these two: one check is looser than on main. `"not": false` in a condition or limit (the JSON false) went back on main (its conditions.ts:95) and is now dropped (ruling 4, test/nothing-dropped.test.ts). Its meaning is plain, but it isn't the limit of 600 that Arch asked for. Keep it or take it out.
**To run at the joint:** the suites as in left.md; beside-a-recipe.test.ts and conditions.test.ts haven't run since they changed.
