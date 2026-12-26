# w12-projects: written, merged with main; for its blind check (26 December, Port #22)

Branch claude/w12-projects, pushed. In it since c45df1b5: the merge of main with 847, 850, 853, 859 and 860 (d98a6ed9e); 5ef9a0d05, an amount outside a need's bounds and the two cases that waited for main; and ddfc1667f, step 4b, **which the blind check reads too**: `NotBrought.stayed` (flaw `n7frxafb7`), in slice/project-stances (`contract.ts`, `src/joined.ts`), slice/project-journal (`contract.ts`, `src/bringing.ts`), slice/projects (`startFrom`, `src/begin.ts`) and edge/words. The unit's page (docs/engineering/slices/port/owed/w12-projects.md) is up to date.

## After the first fixer (a24ea1beb)
H1 whole and H2-1 are fixed (account.md says how); H2-4, H2-7 and H2-A1 with them, and H2-5 for the money facts, not for the legs of an evidence need (src/progress.ts, `evidenceRead`, `from`). The next fixer has H2-2, H2-3, the rest of H2-5, H2-6, H2-8 to H2-15.
Know: `sourcesNamed` takes the sights by which an amount is judged; an act on a life has `ends` and `landed` in place of `lifecycle`; `lifeTold` says what the history tells (for H2-10: which closing stands). Notice raised: n3nxbtj6b on substrate/calendar, which stays open.

## Checked, before that
The type checks of the five packages pass. `pnpm check` of slice/projects, slice/project-stances, slice/project-journal, edge/words and app/plane ran once, at a load of 26: 23 test files failed, 22 by "storage operation exceeded timeout" and edge/words' `bound` for `StayedBehind`, which wasn't listed yet (now in its test/read.ts). Each of the 23 then passed alone. Since those passes ran outside `pnpm check`, its cache doesn't hold the five whole suites as passed.

## Still owed, by others; none of it blocks the landing
1. By the journal: the rest of owed/st-1.md, "Owed by others" (acts on a question that the caller may not be told of are still told by its flags, and one look still clears the whole flag).
2. By slice/question-keeping (owed/st-1.md): what an act on a question was on. Then `askWorkWords` (src/texts.ts) also finds a look whose `flagLookSeen` is `nobody` by the purged document.

## Landing
- Notices to close by the pull request: n7frxafb7 (step 4b), nwzv1bjhs, n2xjgvr41, nbp0kcj25, nyj7mze7j, najj84ra6, n54cfz117, nx4d5j91g, nxwawgvxg, njcqem18t, nmy3fmpgq, ne8490zra, nvm6dcc9k, nn956x4st (this package's share), and with no word changed n8h18r1bq, ncy91n66e, nds5cd6yc, nkdx0yz21, nnvjhraev, npf1yjmjx, npmcvxdwk, nqpje641a, nr3qv5asf, nrh2fjn0w, nt0kjwbmh, ny34jjad7, nz7h51e02. The rest listed on slice/projects are the other two pieces' (owed/w12-names.md).
- The merge raises a notice on slice/projects for `FlagStands`, `lookAtStanceFlag` (st-1's page names it): met here, close it.

## Not shown by a case
- A need that stays behind at a start (`stayed`, `need`), for the reason of the third line below.
- The order of work past five projects due (`inOrderOfWork`).
- A question named already by a condition and dismissed since: the team can't dismiss one that a project cites (the flaw that w12-project-journal raised on setQuestionAside).

## Tests
`t.sh test/<file>` runs one. The machine was at a load of 20 to 38: "storage operation exceeded timeout" is that, and passes alone. `stopAt(w, n)` of world.ts cuts this package's nth act off; `stakesOf(w)` declares a stake; `workOf` of support.ts is the project's document.
