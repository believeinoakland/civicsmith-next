LANDED AS PULL REQUEST 799 (head ed059a046), opened with body.md, not merged by the worker. 798 merges this in when it lands. What follows is older.

# fg-analysis: done, waits its turn to land

Branch claude/fg-analysis, pushed, main at 8f7efb324 merged in (787, 788, 796, 797 among it). No pull request is open for it.

Held back by 798 (claude/w13-marks), which changes the same files: slice/question-reading src/origins.ts; substrate/analysis CLAUDE.md, contract.ts, test/workers/workbooks.cases.ts. A trial merge conflicts in substrate/analysis/CLAUDE.md alone (keep both sides).

Done at landing, all in the description (body.md, made by `python3 desc.py` from body-template.md and below.txt):
- how an adjustment is judged (src/states.ts: `standsOn`, `counting`, `judgeStates`), as money-sums has it; a case in figures.cases.ts;
- slice/question-reading: `calculationFrom` passes over an input left out whole, with a case; and the case "a count is marked in a published case..." mended (a law's text nobody gave: `rule`), which expected what restsOn told before 796 and would fail on main;
- edge/words: `screen.find.later-unlooked` out (nec9m2046);
- the notices read again on 25 December, about 23:30 UTC.

When 798 is merged:
1. Merge origin/main in. In src/origins.ts `calculationFrom` keeps `counting`. 798's `standingMark` (substrate/analysis): see that it moves where `judgedOtherwise` marks a calculation stale.
2. `pnpm check` of substrate/analysis and slice/question-reading; edge/words and ui/subjects only if they changed on both sides. Measure contract.ts (91,505 bytes now; the limit is 100,000, tell over 95,000).
3. `canon package-keys --check --since origin/main`; `canon merged --dry-run` (now ui/subjects and slice/case-preparation, both in "Must act"); `canon notices --below substrate/analysis,edge/words,ui/subjects,slice/question-reading > below.txt 2>&1`, and read what is new.
4. Correct "How it was checked" in body-template.md, run desc.py, open the pull request with body.md, unsubscribe, stop.

798's ci fails on that very case (share 2), since main holds it stale: whichever lands first carries the mend. If 798 mends it another way, keep 798's.
