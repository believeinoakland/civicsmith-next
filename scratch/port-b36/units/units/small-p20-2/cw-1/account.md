cw-1: finished and committed on claude/cw-1 (226938fad, one commit on 1a241e7c3). Not pushed, no pull request. Worktree /home/user/cw-1.

DONE
- substrate/datasets: `standingGiven` (src/said.ts) refuses a source's words that hold what `contactFinder` finds: `phone_in_text` or `street_address_in_text`, field `words`. `declareTable`, `stateTableData` and `takeUpTable` all pass through it. `isTableSaid` has no jurisdiction and goes on without it; its comment says so.
- substrate/analysis: new src/contacts.ts. `figuresRefused` judges `measures` and the standing's words of cited figures, naming the field and the input; `judgeCalculation` and `trialRun` ask it right after `askedOf`, so an accepted recipe is judged and `askedAgain` isn't. `contactRefused` judges a proposed structure's standing words in `judged`, before anything is held. `suggestResolution` is as it was.
- The three texts for a model in src/model-uses.ts say to leave out a telephone number or a street address.
- edge/words: words for `measures` and `words` in `analysis`. test/read.ts needed no change.
- found/jurisdictions is a dependency of both packages (package.json, tsconfig.json, CLAUDE.md, pnpm-lock.yaml).
- Page: docs/engineering/slices/port/owed/cw-1.md.

CONTRACT CHANGES, with their users
- datasets: `TableSaid`, `isTableSaid` (comments alone); `declareTable`, `stateTableData`, `takeUpTable` gain `ContactInText` of substrate/money. 72,508 bytes.
- analysis: `FigureSaid` (comment alone); `RefusedPart` gains `measures` and `words`; `createCalculation`, `trialEvaluation`, `proposeToAnalysis`, `acceptAnalysisProposal` gain `ContactInText`. 92,980 bytes.
- Users: edge/words (in step here), ui/subjects, ui/find (declares a table in src/recording.ts), slice/question-reading (its tests alone). None must act: the screens show a refusal by its code. `canon merged --dry-run`: "The merge would raise no contract notice."

CHECKS
- `pnpm check` of the three packages: 168 tasks passed, 0 failed. Biome is clean on the three folders. ui/subjects, ui/find and slice/question-reading type-check. After the check only the unit's page was written.
- Tests added, all within standing cases: tables.cases.ts, calculations.cases.ts, proposals.cases.ts.

NOTICES
- For this pull request to close: nppw6xk5n, n610djqsb (neither closed yet).
- ntrh36ef9 (cells of a declared table) stays open, as the task says. `canon notices --below` still lists it on substrate/datasets, with others on packages this unit doesn't change; whoever lands it will see them.

TECHNICAL DECISIONS
- The key lists in the two CLAUDE.md are unchanged: `canon package-keys` writes them from the canon's `implements` links, not from citations, and substrate/money's, people's and organisations' lists don't hold vkn739 either. It is cited where the words are judged, which the citation index takes up. Tradeoff: `canon keys` doesn't show it for these packages; a fold could link it.
- Where a figure has several faults, the first is told, `measures` before `words`, input by input. Tradeoff: a second one is told only at the next try.
- A proposal held before this rule with such words is still listed, but refused if taken up as proposed; the member can edit it or set it aside. None exists, since nothing is installed.
- Found by shape, as in substrate/money: "100 Broadway" is missed, and a few look-alikes are refused.

FOR THE NEXT WORKER
- claude/nt-1 also changes edge/words: whoever merges second merges the other in.

QUESTIONS FOR BOB: none.
