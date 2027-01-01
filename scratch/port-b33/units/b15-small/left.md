# claude/sm-b15-small: where it stands (30 December 2026)
Pushed at c86c9f34b (0827fb687 and a page of docs), origin/main of 29 December (132cd5f67) in it. Read whole by a second worker. It now holds only nxx50srhd: substrate/money, and in substrate/obligations src/condition-read.ts, CLAUDE.md and one case. slice/question-reading is as on main: Port #34 did ny1hrh6fv on claude/small-p34-1.

**Reading:** the first version made `factIn` (src/behind.ts) name a table's document everywhere. `changeLimits` would then have let in whoever sees the document though the table's reading is hidden from them, against its contract. Mended: only `documentsOfFacts` asks for it. behind.ts, stands-on.ts, occurrence-at.ts and the contract of obligations are as on main; `OccurrenceRead.amounts` is gone.

**The failed case of question-reading:** its expectation was wrong, not the code: no letter is told of a text that no member attested, and the minutes weren't attested. That case is gone.

**Tests:** money and edge/words passed (check-1798588572328.log), money unchanged since. obligations passed whole at 0827fb687 (`pnpm check`, 309 s, .turbo/check-1798589698044.log). Nothing else needs to run here.

**Where it meets claude/sm-b15-duty-days:** in substrate/obligations only. That unit draws changes of src/matching.ts, matches.ts, rests.ts, transitions.ts, removed.ts, how-far.ts, occurrences.ts, model-uses.ts, the contract and CLAUDE.md; this one touches CLAUDE.md (the paragraph "Which events set a duty running by their amount"), src/condition-read.ts and test/workers/support.ts and condition.cases.ts. So only CLAUDE.md, and support.ts if that unit adds to it, can conflict in text. In substance: `limitsOfFacts` and `documentsOfFacts` are called by its transitions.ts, their forms unchanged.
