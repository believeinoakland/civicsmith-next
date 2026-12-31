# Left

## To run (once, by the reader, after the findings are mended)
- `pnpm check packages/slice/assistant` (test/gone-paper.test.ts passed at its first run, by `pnpm once`)
- `pnpm once packages/app/plane/test/named.test.ts` (old cases brought up to date, not run since). The rest of app/plane, and packages/slice/case-checks, which rest on `slice/assistant`, by ci, or by `pnpm check` where the landing runs them.

Types pass: `slice/assistant`, `app/plane`. The one contract change is a comment, so nobody else's types were run. Biome, the key lists and `canon merged --dry-run` are clean.

## For the coordinator
- `n7dwgtf13` and `nbtmhyvq1` close with the landing. `flaw-seeing.md` is the draft that was asked for in their place, but nothing reaches that flaw today (its first paragraph says why), so whether it goes up is yours; if it does, name it in pr.md under "Notices".
- `app/plane` is shared: Port is to be told (`src/named.ts`, `test/named.test.ts`).
- `packages/slice/run-kinds/contract.ts`, the comment of `WordsOf`, says "each other thing the record holds". A document that was gone and limited now stands there too. Not changed here, since that package isn't this unit's and its suites and those above it would run for a comment. For the next unit that changes that contract, after "each other thing the record holds": ", or a document held no more that was limited to projects, by who could see it as it went".
- The third commit is only the package's key list, which main left behind the canon.
- origin/main (#1404) is in the branch; #1405, documents alone, isn't.
