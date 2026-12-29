# P1 and P2, the part of a rule: what is left (branch claude/br-6b2-part)

Built whole. P1 was read blind by the writer of P2 and mended. **The mends and all of P2 have been read by nobody but their writer** (commits in account.md). No pull request is open; body.md is its description. `pnpm check` results: end of account.md.

## Whoever lands this takes claude/br-8b in first (it conflicts, both sides are kept)
In a trial merge these conflict: `slice/determinations` contract.ts and src/beneath.ts, `slice/norm-answers` contract.ts, src/for-above.ts, test/workers/answers.cases.ts.
1. **`NormHeld`** keeps 8b's `noted`, `rests`, `rested` and ours `part`, `broken`, `wasBroken`; the return of `normsHeld` has all. `DeterminationInLine.norms` picks 8b's three and our `broken`, `part` (8b drops `wasBroken` there: fine, nothing of ours reads it there).
2. **A change to another part, not noted yet, is a change.** `slice/norm-answers` src/reading.ts, `documentsUnnoted` of 8b: filter by `outcome !== outcomeOf(working) || !samePart(one.part, partOf(working))`, as `isAlike` in src/noted.ts has it. 8b's `noted` is `(OutcomeKind | null)[]`: give each its part (`{reads, part}`), and compare both in `isUnnoted` of `slice/escalation` src/line.ts; else "no breach" is told by a history that lacks the last change.
3. **"Followed" on another part is no "no breach".** `breachEnded` (`slice/breach-effects` src/above.ts, `isCleared` of src/line.ts) says `by: "determination"` only where the rule reads followed or asked nothing on every part it ever read as broken on (`broken`, `coversPart`). 8b must ask `by`, and never `reads`, for that: `exitNow` does. `noBreachOf` in src/exit.ts looks at `reads` too, but only once `by` says so: right as it stands. `endingOf` by `settled`: right.
4. **Told with the part:** `ShownNoBreach` gains `part: ListPart | null` (from `shows.part`), and its `changes` pick `part` of `OutcomeHad` besides `outcome`; `ExitShown.norms[]` gains `part` beside `now` (from the same reading); a cure's `Pick<CureShown, "cure" | "by">` gains `part`. src/exit.ts and src/standing.ts keep and read back what is told once it ended, so the part goes in there too. Every purpose that tells `now` says: never an outcome without its part and what wasn't looked at.
Notices for 3 and 4 are raised by the merge from docs/engineering/slices/port/owed/br-6b2-part.md; if they are met in the join, take their lines out of the page.

## What E does (claude/br-6b2 with claude/br-6b2-d and this)
In a trial merge with claude/br-6b2 these conflict, each only because both add in one place, so both are kept: `slice/case-document` src/content.ts (an import), src/rules.ts (`partLine` beside `calledBy` and `leftOutItem`), `slice/case-facts` src/says.ts (`onPart`, `looked` stay), `tool/case-checker` src/specification.ts (take B2's line on `none`, ours on the fields and `part`), `ui/published` src/about.ts (an import), src/rules.ts (`partSaid`), test. With br-6b2-d also `slice/norm-answers` src/for-above.ts.
- `rulesLeftOut.named[]`, and the notices `rule_reads_otherwise` and `left_out_against`, gain `part: ListPart | null`, that of the outcome they tell of. In the case the line is made by `partLine` (takes a `CaseRule`: let it take `ListPart | null` for the outcome's own part), on the page by `partSaid`; the key of `WHOSE` in case-judging src/accusing.ts gains the three texts of `rulesLeftOut.named[].part`. B2's words "though it points the other way" tell an outcome: they need the part beside them.
- `slice/success-records`: `Editions.before` (src/earlier.ts) compares only outcomes with `samePart`, and passes over one on another part, as `readBefore` now judges: a `before` on another part is refused at publication. A cure is carried only by `coversPart(cure's rule, breach's rule)`; `isStatedSo`/`showed.ts` holds an outcome alike by its part too.
- Every made-up `OutcomeTold` in tests of `slice/case-checks`, `slice/success-records` needs `part`; `part` is left out by no type.
- §10d: the choice of rules on a screen names the part too.

## Others
- **9b:** `slice/action-keeping` src/judged.ts holds a statement as standing while `reads` is the same: it must hold the part too (a notice will say so). `gave` is told with its part.
- `edge/words` "compliant" of `slice/action` said "something found to keep the rules": an outcome without its part. It now says that the determination says for what. 9b may name the part there.
- Drafts 4 and 8 still can't come to "followed": the form can't ask of every stretch of 60 days, nor for a fixed day of the year.
- `ui/ai` (Port B) needs nothing: beneath an outcome's word it gives the whole of `says`, which has the part.
- Not touched: stale titles of canon entries in lines this unit didn't change (`x4f8n3`, `7tkt9r`, `v9cwcd`, `nw5e3w`, `t780te`, `m2h4y2`); claude/br-6b2 mends those of the case.

## Notices
The whole list that this closes, 53 of them, stands in body.md; close them with the pull request's number once merged (each asks for item 1114 alone, but `ncv5shtmw` and `nfyjffygf`, of which the rest was met on main).
