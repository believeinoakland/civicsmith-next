# LANDED AS PULL REQUEST 887 (a84d03b13), for the workflow to merge

- Main at 319ee9eb5 merged in; `nx4d5j91g` was not met and is mended (`InstanceRead` `apart`). slice/projects, edge/words, app/plane pass whole by `pnpm check`. The notices to close, `nvmkc26c1` among them, are in the pull request's description.
- **A fault of the lander's, to repair:** about 16:01 to 16:03 UTC, 26 December, `canon sync-cites --help` was run here, and it ignores `--help`: it sent this unmerged branch's whole citations and uses to the canon. This branch's own packages come right when 887 merges (ci sends them). `slice/answer-check` was probably put back to before pull request 881. To repair it, from a clean checkout of main with no ci run sending: `canon sync-cites --since 319ee9eb5`. If 887 doesn't merge soon, `canon sync-cites` whole, from main. Not done here, since it is ci's to write.

# w12-projects: written, merged with main; for its blind check (26 December, Port #22)

Branch claude/w12-projects, pushed. In it since c45df1b5: the merge of main with 847, 850, 853, 859 and 860 (d98a6ed9e); 5ef9a0d05, an amount outside a need's bounds and the two cases that waited for main; and ddfc1667f, step 4b, **which the blind check reads too**: `NotBrought.stayed` (flaw `n7frxafb7`), in slice/project-stances (`contract.ts`, `src/joined.ts`), slice/project-journal (`contract.ts`, `src/bringing.ts`), slice/projects (`startFrom`, `src/begin.ts`) and edge/words. The unit's page (docs/engineering/slices/port/owed/w12-projects.md) is up to date.

## After both fixers
H1 and H2 whole are fixed (account.md, and the second fixer's account). Notice raised: n3nxbtj6b on substrate/calendar, which stays open.

## Checked, before that
The type checks of the five packages pass. `pnpm check` of slice/projects, slice/project-stances, slice/project-journal, edge/words and app/plane ran once, at a load of 26: 23 test files failed, 22 by "storage operation exceeded timeout" and edge/words' `bound` for `StayedBehind`, which wasn't listed yet (now in its test/read.ts). Each of the 23 then passed alone. Since those passes ran outside `pnpm check`, its cache doesn't hold the five whole suites as passed.

## Still owed, by others; none of it blocks the landing
1. By the journal: the rest of owed/st-1.md, "Owed by others" (acts on a question that the caller may not be told of are still told by its flags, and one look still clears the whole flag).

## Landing
- Notices to close by the pull request: n7frxafb7 (step 4b), nwzv1bjhs, n2xjgvr41, nbp0kcj25, nyj7mze7j, najj84ra6, n54cfz117, nx4d5j91g, nxwawgvxg, njcqem18t, nmy3fmpgq, ne8490zra, nvm6dcc9k, nn956x4st (this package's share), and with no word changed n8h18r1bq, ncy91n66e, nds5cd6yc, nkdx0yz21, nnvjhraev, npf1yjmjx, npmcvxdwk, nqpje641a, nr3qv5asf, nrh2fjn0w, nt0kjwbmh, ny34jjad7, nz7h51e02. And np0pkbn1t, naxd8gcr2, neq4s5kca, nz0kstk0h, each once read as met. The rest listed on slice/projects are the other two pieces' (owed/w12-names.md).
- The merge raises a notice on slice/projects for `FlagStands`, `lookAtStanceFlag` (st-1's page names it): met here, close it.

## Not shown by a case
- A need that stays behind at a start (`stayed`, `need`), for the reason of the third line below.
- More than 500 changes of stances in a report (H2-13); more than 1,000 instances (H2-7).
- The order of work past five projects due (`inOrderOfWork`).
- A question named already by a condition and dismissed since: the team can't dismiss one that a project cites (the flaw that w12-project-journal raised on setQuestionAside).

## Tests
`t.sh test/<file>` runs one. The machine was at a load of 20 to 38: "storage operation exceeded timeout" is that, and passes alone. `stopAt(w, n)` of world.ts cuts this package's nth act off; `stakesOf(w)` declares a stake; `workOf` of support.ts is the project's document.
