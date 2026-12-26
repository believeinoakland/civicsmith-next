# w13-case-preparation: after part 2. The code is whole; what waits is the ground

$S is /tmp/claude-0/s/053059964164/scratchpad/p18/wave13-pieces/w13-case-preparation.
Branch claude/w13-case-preparation at 18f292a86, pushed. In it: origin/main at 848 and origin/claude/w13-case-checks at 746e7b9d4 (it had not moved when this part ended).

## Waits for claude/w13-case-checks, joined (which itself waits for claude/w10-docket-family on main)
1. The mend of n0txc87x1 (`citeKey`). Without it every file of this package's tests fails: preparing, holding, signing, resting, expunging. With $S/citekey.patch applied and not committed all 16 cases pass (`pnpm check`, 94 s). NEVER commit it: `git checkout packages/slice/case-checks` before each commit. Once the mend is in, throw the patch away.
2. `startCaseChecks` in packages/app/plane/src/compose.ts, under the name `checking`: the two errors "No value exists in scope for the shorthand property 'checking'" are that and nothing else. All other errors of app/plane and edge/words are the docket's (main's files expect the family whole).
3. The vocabulary "case-checks" of edge/words: src/words/codes/slice-case-preparation.ts leads `MovedCause` there (ELSEWHERE). If its writer names it otherwise, follow.

## Then, for the next worker
- Merge origin/claude/w13-case-checks (or main, once it is in). Conflicts to expect: compose.ts, own.ts, edge/words' lists, and slice/network's other starters, if any new one starts it: `worked` asks for `preparations`.
- app/plane: which slots of slice/case-checks are filled by then? src/prepared.ts has `NO_OUTWARD_ACTS` and `NO_DETERMINATIONS` for one whose package has no code (registerOutwardActs, registerDeterminations); if the joiner of case-checks made his own, delete these. Where slice/determinations is started, its `held` is a stand-in that answers none (`heldCases` in compose.ts of claude/six-determinations): give `heldCasesOf(preparing)` by `later`, and delete the stand-in. What is unused by then goes.
- edge/words: test/bound.test.ts was never run with these words, since it needs slice/docket-signing among the dependencies. It may name types to list in test/read.ts or test/unmet-types.ts for "slice/case-preparation".
- slice/case-preparation, if case-checks mends n2w78vzyw or n9fr7r48z: `isPlaceless` (settling.ts) and `quotesExpunged` (ending.ts) go or shrink.
- Once each by `pnpm check`: app/plane, edge/words, and the other two again only if their files changed. `canon merged --dry-run` was read for slice/network and slice/case-preparation only: the docket drowns the rest.

## Tests' world
As before: `slotsOf(w).moved.outward = Number.NaN` makes a slot untold; `w.pass(SECOND)` after each change; `pause()` between long steps, for the platform's thirty seconds on a loaded machine.

## Notices to close with the pull request
On slice/case-preparation: n6h98r47s, n1ns85q53, nfthv3npe, ncq1cdkmv, nd8qpwt1t, n87qzr6va, n5gadgtdt. The others open there are for slice/case-evidence and slice/case-checks (owed/w13-names.md, "Owes"), ne8n4vd3r (in the place of nf6xb9f2p) among them: with this landing none may stay open, so whoever lands looks whether those two closed theirs.
