# Left of br-words-gone
Head 0a4afc4301 on claude/br-words-gone, pushed, on origin/main a9aa739852. **No test was run, `once` neither.** No pull request. Typecheck (three packages with all beneath), biome and package-keys passed. 64c9c63d19 is read (findings.md); the reader's mends, 1f1d6f099c, are read too; the second reader's small mend, 0a4afc4301 (proposals.ts `isPlace`, a comment in expunging.ts), by nobody else. The first mends: slice/action-dates src/{gone,proposals,expunging}.ts and its small test file.

## Runs, lowest first (the small file by `pnpm -w once`, then the package's one check)
1. slice/action-dates: test/free-words.test.ts (three new cases)
2. slice/filings: test/free-words.test.ts (one new case)
3. ui/action: test/no-explanation.test.ts (one new test)
4. By ci: all that stands on the first two (slice/plan-replies reads `actionHistory`; it uses only "started" and "moved")

## To be read with care
- slice/action-dates src/gone.ts: who may know that a proposal's words went. `deed` has two new columns (migration step 3): `proposal`, of a machine's alone, and `aside_by`, whoever had written why it was set aside. Each machine's proposal removed by name has a line of its own now, also beside a date's; members' share one, as before. Lines from before have neither and are told as they were.
- Such lines are not counted in the ordinal of an act's id, as those of a hidden project weren't.
- A line whose proposal's own row is gone (after a restore: that table never leaves) is told only to who did it.
- `wentTo`: a proposal whose words are gone is passed over for whoever would be told them and, by the line in `deed`, for whoever named it and removed them; to any other "nothing_there", as while they stood.
- `proposalsOfGone` takes a machine's proposal only for whoever may see all that its run had read, words or none; slice/case-drafts does the same since febe5bdbfc on claude/br-case-words.
- slice/filings: `whyTold` (src/sight.ts) is the one judge. Its contract stands at 98,460 bytes of 100,000.
- docs/engineering/slices/port/owed/br-words-gone.md names `br-contra-words` without a link, since that paper lands with its own branch.

## ui/case
Untouched. docket-filed: a suggestion that is told always has its name, so some word is always told. case-suggested: mended on claude/br-case-words.

## Known, and left as it is
- One reason is given for all that one act removes, so whoever may read the line of one thing reads it though the act took an AI's words too.
- Naming an entry, or the act that wrote a date, takes what was proposed about it along, told or not, and no line tells of that: as the contract had it.
