# P1, the part of a rule beneath the case: what is left (branch claude/br-6b2-part)

## For P2 (same branch)
**The two contracts to use.** `ListPart {key, speaksOf, notLookedAt[]}`, `samePart`, `coversPart` of `found/rule-questions`; `null` is "all of the rule". `civicsmithSays` already says it: "On {speaksOf}: the rule was followed. Not looked at: a; b." and, of a whole list, "The rule was followed. This speaks of all that the rule asks."; the comparison is said on the part too.

**Already put in, since nothing above compiled without it (forced lines, nothing more):** `part` in the shape of a case's rule (`slice/case-document` `src/rule-shape.ts`, `outcome`), and its three texts as "other" in `WHOSE` (`slice/case-judging` `src/accusing.ts`). Everything P1 touched type-checks with them. **Not run and not made:** the suites of case-document, case-judging, case-checker, ui/published, ui/matter, ui/subjects. Their made-up `OutcomeTold`, `NormRead`, `Shows`, `DeterminationListed` and `CureShown` lack `part` and won't compile; expected sentences lack the new ones.

**To do, as §15, 4 has it:** `checkStated` holds `part` to the list's; a cure by `coversPart`; `readBefore` by `samePart`; the outcome's lines (`rule.part`, `rule.whole`), the checker's text and specification; the screens.

**Where the part stands for a screen:** `NormShown.shows.part` (where `shows` has `by`), `NormShown.had[].part`, `DeterminationListed.norms[].part`, `CureShown.part` and `ConsequenceShown.part` (the part that was broken). `null` also where nothing is stated (`reads: null`) or the norm is withheld: look at `reads` first, and say "all of the rule" only where there is an outcome. The words of `edge/words` for the five outcomes (`codes/found-rule-questions.ts`) are never shown without the part.
Port Ellery's contracts lists (§ 21, § 23) name a part ("approval"; not looked at: whether the Town Clerk kept a copy), the complaints list is whole: a page's tests get both from them.

## Known neighbours
- **br-8b** adds `noted`, `rests`, `rested` to `NormHeld` beside this branch's `part`, and touches the same return of `normsHeld` and `hadOf`: a small conflict, both are kept. Owed by 8b: "no breach" and a cure name the part (`ExitShown`); **and a norm that reads followed on another part than the one that was broken settles nothing**: `BreachRestored` `by: "determination"` asks only how the norm reads now. `OutcomeHad.part` tells which part was broken. It can only happen when a corrected list asks about another part; none is published.
- **br-6b2 (B2)** in `slice/case-facts`: this changes the contract at `OutcomeTold` and `civicsmithSays` alone, and one line of `src/rules.ts`. It stands at 95,466 bytes; B2's cuts bring it down.
- **br-6b2-d:** nothing of `stoodFor` is touched. `slice/success-records` `src/showed.ts` holds an outcome alike by `reads` alone: E, with `samePart`.
- **9b:** `slice/action-keeping` `src/judged.ts` 55 calls a statement "stands" while `reads` is the same: it must hold the part too.
- `slice/determinations` and `slice/breach-effects` have contract fields only; `slice/norm-answers` has a new column `part` in `answers_outcome_had` and `answers_noted`. No copy is installed, so no table is altered.

## Of the drafts
Drafts 4 (local emergency) and 8 (school budget) still can't come out "followed": the form can't ask of every stretch of 60 days, nor for a fixed day of the year. They are refused for that too (`one_way`). Draft 3 no longer prints the days between determination and notice, being of what isn't looked at. What each draft names as its part is to be read by its second reader and against the law.

## Notices this closes, once merged (8; none closed yet)
`ndhr0vknb`, `nhqxxxyde`, `n1m22avne`, `nrnqbbrrv`, `n1wqb8scs`, `n3ycje094`, `n77d7734j`, `n4zjp543p`.
## What ran
`pnpm check` of the seven packages: types, and the suites of rule-questions, jurisdictions, case-facts and edge/words pass. The three workers' suites timed out there under the load of five suites ("storage operation exceeded timeout", no assertion); each of their files passed alone after (../part-seq.log).
