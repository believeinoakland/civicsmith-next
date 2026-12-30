# Left of br-ai-why
Head c029f0a50c on claude/br-ai-why, pushed. It holds origin/main up to 78f1f10375 (1319) and claude/br-stale-sight up to b0b19af7a4; whatever its reader adds after that is to be merged in. No test was run; no pull request opened. Whole typecheck (225), biome and package-keys passed at this head.
Read whole by somebody new at dd120f1d80 (findings.md); their two small mends (holds.ts `both`, action-dates proposals.ts) nobody else has read.
## Runs, lowest first (br-stale-sight's among them; the new file of each first, by `pnpm -w once`)
1. substrate/analysis (the reader of br-stale-sight changed it)
2. slice/question-reading: test/stale-sight.test.ts
3. slice/reevaluation: test/stale-sight.test.ts
4. slice/project-stances
5. slice/determinations: test/free-words.test.ts
6. slice/action-dates: test/free-words.test.ts
7. slice/filings: test/free-words.test.ts
8. ui/action: test/no-explanation.test.ts
9. ui/matter
10. app/plane (tools.ts and holds.ts alone changed): by ci. No case covers `both` in holds.ts
## Contracts, in bytes
slice/action-dates 78,438; slice/filings 98,300; slice/determinations 99,432. No comment had to be shortened, and with br-ends and br-stale-sight merged in the sizes are the same; but determinations has 568 left: whoever adds to it next splits it or shortens first.
## Doubtful, to be read with care
- The worlds of the three packages' tests give work a kernel of their own (test/workers/runs.ts, the same in each), since tools/world registers nobody who says what runs had read, and a change there would run every package that uses it again. Worlds of other packages register none, so an AI's words are hidden in them; by a search none of their cases reads such.
- slice/action-dates and slice/filings: the position of the feed of what went under a hold has a second part after "~". slice/determinations has a feed of its own for it, joined in app/plane src/holds.ts (`both`).
- app/plane src/tools.ts `isAlike`: a text of nothing and none count as the same, so that a run taken up again doesn't send a suggestion twice.
- slice/action-dates: one set aside, then taken up with another name for the date, is hidden whole from whoever may not see all, and goes whole with an expunging.
- ui/matter src/plan-suggested.ts was in no notice: why an option is suggested says "No explanation is shown." too.
- Port B's screens and slice/plan-replies were not looked at.
## In the other worktree
While the reader of br-stale-sight was at work in /home/user/br-stale-sight, its writer merged origin/main there once (local commit 8abffe00e9, nothing of the reader's lost) and ran an install and a typecheck, not knowing of them. It is pushed since, with the reader's next commit.
