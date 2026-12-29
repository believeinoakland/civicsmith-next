# br-6b2, part D: done, 29 December 2026
**Branch:** claude/br-6b2-d, pushed; it holds claude/br-6b2 at 308baf869 (B2, B3, C3, and main with that). No pull request: E opens it. HEAD and tests: at the end.

**E must know**
1. Tests of slice/success-records: `caseOf` (test/workers/given.ts) puts every rule of each determination on its finding into the case; `chosen.rules = [...]` chooses otherwise, `chosen.also` adds a determination on another finding (a cure's). `kept`, `covers`, `hidden` say what may not go, is covered, is out of the call's sight. `stands()` gives what an edition is published with, and `published(w, about, { of, over })` of tools/world takes it: so `before` and `otherwise` are tested (choosing.cases.ts).
2. `part`: `src/earlier.ts` (`before`, `last`, `StatedLast`), `src/left-out.ts` (`keyOf`, and `LeftOut` for `RulesLeftOut.named`), `src/for-cases.ts` (`#statedNoMore`, `#pointingOtherwise`, `isOfBreach`), `src/outcomes.ts`, `src/showed.ts`.
3. The owed test of `movedAfter` is written over the real slot: "a determination made on another act ends no prepared case, and one on the act of a chosen rule does". That a held case is held by it, end to end, is E's.
4. A rule without a list keeps its code though its words can't be given; whether they are only too long is judged here (`isTooLong` of src/ruling.ts: its documents may go, and the words are more than `LIST_MAX.text`), since `ruleWords` says `null` for both. A paid text that is too long as well is so not warned of.
5. `act.when` can be `null` while `act.what` names a day; a passage of which the copy covers any word gives no day, kind or name of the act.
6. An outcome's `restsOn` with rules given goes by the rule that it is of, whichever determination of the line showed it.
7. `sees` still asks all rules of a determination, chosen or not (its signature has no rules): it can only keep a held case from more people, never from fewer.
8. §15, 3's `unstated` shows as `not_publishable` with `held` a question of which a sum's words were expunged.

**Notices D meets** (as the unit's pull request merges): nnmyv6pjf, nktkvm16s, nsn7qsa4e, nt0hsqs9n, ndkzkbjm4, n8th21ahn, n64ch4zwy, ngwpy8ghc, nzepmgfea, n2pz6jj7k, ny2tzx20h, n25qmzy15, n92cmk0ac, nwvwmjp1f, nfhprpk0j, nyhnppej8, n1nd7x4w1, nv2nkqc59, nn75zxmhv. Not D's: n0m2dvfqg, natt9wj3h (6c).

**HEAD:** b2fc4c3d2, pushed, tree clean. **Tested:** `pnpm check packages/slice/success-records` whole at HEAD (seven files), passed; slice/norm-answers all eight files and slice/determinations all but told.test.ts (it ran in the first half), file by file, before 308baf869 was merged in. Under a load above ten the suite of slice/success-records lost cases to "storage operation exceeded timeout": the tests rest (`rested` of test/workers/support.ts) between their acts now.
**Not tested:** the mend by which a cover that changes only what is missing holds an outcome back (account.md, 1), and `offices` (3).
**Read by nobody but its writer:** 7564cc627, 18bed43f9, edb271c60, a9e38b1dc, the commit on `restsOn`, and the two of tests alone. First src/left-out.ts, src/for-cases.ts (`chosenIn`, `beside`), src/ruling.ts (`whyUntold`, `ruled`), src/unstated.ts.
