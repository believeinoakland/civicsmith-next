On slice/filing-facts `SentenceChecked`, kind flaw. Weight 2. Read in the code of origin/main, not run. Mended on claude/br-limit-confirm (fad884d9c9), which is not on main yet.

A rule's target has a limit, and a calculation can be held to it. Whether the words cited for the limit have it is told by `targetInText` of the rule: `false`, they don't; `null`, it can't be told. A sentence of a letter is checked against what it cites, and two things pass there as the record's facts with no word of that:

1. **The day on which a duty was met** (`occurrenceTexts`, src/worked-out.ts). "The board answered by 20 February" is borne out where only a calculation held to such a limit says that the duty was met that day.
2. **What is worked out by such a limit** (`calculationTold`): its figure and its result, where the recipe reads the limit as its threshold.

So a letter can state of a government that it met a duty, or a number, on a limit that nobody found in the rule. It breaks `s9p9w3`.

Should: neither bears out a sentence of fact, as a calculation that counts an amount not found as entered doesn't. What doesn't go by the limit stands as before.
