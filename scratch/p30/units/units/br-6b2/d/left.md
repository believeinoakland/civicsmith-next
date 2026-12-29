# br-6b2, part D: first half done, 29 December 2026
**Head:** claude/br-6b2-d, pushed at 314fcba86. No pull request: part E opens it. **It holds** origin/main at 4bead8164 (with claude/br-day) and claude/br-6b2 at 5a813b5f9. Page: docs/engineering/slices/contracts/case-held-answers.md, §7, §14, 2, §15 (newest on this branch). What was found and decided: account.md, body.md.

**Tested** (file by file, one at a time: a `pnpm check` of several packages was killed for lack of memory beside two other workers)
- slice/success-records, all six files, 32 cases, passed; act-told.test.ts is new.
- slice/norm-answers, all nine suites passed before main's day of an act came in; reading and removing again after it.
- slice/determinations: told.test.ts alone, after `determinationsOnFindings`. Its other eight not run on this branch.
- Typecheck, clean: these three, case-checks, case-preparation, case-signing, breach-effects, action-keeping, action, action-dates, litigation-holds, escalation, filings, app/plane, edge/words, ui/case, tools/world-actions.
- `canon stale --local` of the three: none.

**Left for the second half (once B2 is in): §15, 1 to 3**
1. Merge claude/br-6b2. Then `src/for-cases.ts` by `rules` (the choice) in `couldBring`, `settles`, `read`, `offices`, `movedAfter`; `notGiven`, `leftOut`, `against`; `src/moved.ts`: which determinations end a held case (`event`, `office` of `determinationsOnFindings` are there for it).
2. `src/unstated.ts`: `none`, one of the four, in the order of §15, 3, by `lacks` of `stoodFor` (there now); `why` apart. `not_stated` goes from `ruling.ts`, `stating.ts` (`isPartKept`, `rowsStated`) and `#tells`. Rows and words of a rule without a list: `other_body` and `overridden` else `held_back`.
3. `src/earlier.ts`: `otherwise` for what is no longer stated. The test of `before` and `otherwise` goes with it: it needs an edition published with determinations, which `published` of tools/world can't make yet.
4. A left-out rule is named only where `ruled` would state it, else `others` (§15, 2 as mended).
5. contract.ts, the head: "every one goes" and `not_stated` still stand; §7 has the text that takes their place. CLAUDE.md: which reason, and the choice.
6. The tests of §15, 6, row D.

**Notices D meets once merged:** nnmyv6pjf, nktkvm16s, nsn7qsa4e, nt0hsqs9n, ndkzkbjm4, n8th21ahn, n64ch4zwy, ngwpy8ghc, nzepmgfea, n2pz6jj7k, ny2tzx20h, n25qmzy15; and by this half **n92cmk0ac** (`actCalled` with its days; the table of kinds is gone from src/said.ts), **nwvwmjp1f** (`statementOf` with what may go; `outcome` is read nowhere), **nfhprpk0j** for this package (`cause` is heard; `restated` and `answered` are in the mark: account.md), nyhnppej8 (title). With the second half: n1nd7x4w1, nv2nkqc59, nn75zxmhv. No change of code asked here: nzv74fwbv (votes on a removal are elsewhere). Not D's: n0m2dvfqg and natt9wj3h (6c); on slice/norm-answers those of d738cc and m8t6ry's kinds (P1, the second half).

**E must know:** `settles` answers with the same makers as `couldBring`; a passage of which the copy covers any word gives no day, kind or name of the act, but an outcome stands while the copy still gives the days (`Walk.dated`); `act.when` can be `null` while `act.what` names a day; an outcome of a rule that only waits for a copy isn't stated and is in no notice.

**Read by nobody but its writer:** every commit from c77c6bb54 on that this branch alone has: ba6c5d126, 86eb7c121, and of this session 473f70be7 (paper), the mends in the merges 473f70be7..f6c57a10a and 73b74c539 (for-cases.ts, for-above.ts), 436fcfa9b, 314fcba86. First src/ruling.ts, src/act-told.ts, src/walked.ts, src/for-cases.ts; then src/held.ts, src/outcomes.ts (`isShownNoMore`), src/rests.ts, `stoodFor` with `lacks`.
