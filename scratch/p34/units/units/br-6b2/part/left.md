# The part of a rule: what is left (pull request 1162, branch claude/br-6b2-part)

P2 and the mends of P1 are read blind. 8b (1157) is on main and joined. Read by nobody but their writer (the joiner): 5532a06a4 (the merge of 8b: NormHeld, norm-answers src/reading.ts, for-above.ts), 22c942a20 (a cure covers every part ever broken), 0cf7c1ff4 (slice/escalation), 830bb883b (page of what is owed, one remedy), and the commit after it (escalation's test). Results: logs/ and the end of this page. Then: ci, the merge, closing the notices of body.md.

## What the join made, for whoever joins next
- `NormHeld` and `DeterminationInLine`: `wasBroken` is gone. `broken` is each part on which the norm reads or ever read as broken (none: never was). `noted` is `{reads, part}[]`, no longer `outcome[]`.
- `slice/breach-effects` `curesPart(later, {broken})`: every part ever broken, no longer the one read now. `isCleared` the same. Who must know whether a cure stands asks `cureStands`/`CureShown.stands`, never the parts.
- `slice/escalation`: `ExitShown.norms[].part`, `ShownNoBreach.part`, `changes[].part`, `cured.part`, `OpeningFacts.cures[].part`; `EscalationListed.breach` says `none_shown`, not `no_breach`; `breach_not_cleared` has no fact `reads`.

## What E does (claude/br-6b2 with claude/br-6b2-d and this)
In a trial merge with claude/br-6b2 these conflict, each only because both add in one place, so both are kept: `slice/case-document` src/content.ts (an import), src/rules.ts (`partLine` beside `calledBy` and `leftOutItem`), `slice/case-facts` src/says.ts (`onPart`, `looked` stay), `tool/case-checker` src/specification.ts (take B2's line on `none`, ours on the fields and `part`), `ui/published` src/about.ts (an import), src/rules.ts (`partSaid`), test. With br-6b2-d also `slice/norm-answers` src/for-above.ts.
- `rulesLeftOut.named[]`, and the notices `rule_reads_otherwise` and `left_out_against`, gain `part: ListPart | null`, that of the outcome they tell of. In the case the line is made by `partLine` (takes a `CaseRule`: let it take `ListPart | null` for the outcome's own part), on the page by `partSaid`; the key of `WHOSE` in case-judging src/accusing.ts gains the three texts of `rulesLeftOut.named[].part`. B2's words "though it points the other way" tell an outcome: they need the part beside them.
- `slice/success-records`: `Editions.before` (src/earlier.ts) compares only outcomes with `samePart`, and passes over one on another part, as `readBefore` now judges: a `before` on another part is refused at publication. A cure is carried only by `coversPart(cure's rule, breach's rule)`; `isStatedSo`/`showed.ts` holds an outcome alike by its part too.
- Every made-up `OutcomeTold` in tests of `slice/case-checks`, `slice/success-records` needs `part`; `part` is left out by no type.
- §10d: the choice of rules on a screen names the part too.

- **D (claude/br-6b2-d)** in the join, `slice/norm-answers` alone conflicts: `CLAUDE.md` (its list of ops: both), `src/for-above.ts` (imports of both; in `normsHeld` its `isPairHeld` in place of the inline test, with this branch's return as it stands, `part`, `broken`, `noted` with their parts, `rests`, `rested`). `documentsHad` takes the working, not the pair. Anything of D that reads `wasBroken` reads `broken.length > 0`, and anything that compares `noted` takes `one.reads` and `one.part`.
- A case's own check of a cure (`coversPart` in case-judging) sees only the parts that the case states. What the record knows besides, that another part was broken once, is held by `cureStands` alone: E carries a cure only where that says so.

## Others
- **9b:** `slice/action-keeping` src/judged.ts holds a statement as standing while `reads` is the same: it must hold the part too (a notice will say so). `gave` is told with its part.
- `edge/words` "compliant" of `slice/action` said "something found to keep the rules": an outcome without its part. It now says that the determination says for what. 9b may name the part there.
- Drafts 4 and 8 still can't come to "followed": the form can't ask of every stretch of 60 days, nor for a fixed day of the year.
- `ui/ai` (Port B) needs nothing: beneath an outcome's word it gives the whole of `says`, which has the part.
- Not touched: stale titles of canon entries in lines this unit didn't change (`x4f8n3`, `7tkt9r`, `v9cwcd`, `nw5e3w`, `t780te`, `m2h4y2`); claude/br-6b2 mends those of the case.

## Notices
The whole list that this closes, 53 of them, stands in body.md; close them with the pull request's number once merged (each asks for item 1114 alone, but `ncv5shtmw` and `nfyjffygf`, of which the rest was met on main).

## Results
pnpm check at 4a220f825: breach-effects, edge/words, escalation, determinations pass; norm-answers passed at 0cf7c1ff4; ci green on pull request 1162.

## Second reading (29 December, governs over the above)
- `broken` of `NormHeld` no longer means "ever": a part on which the rule came to read `followed` or `asked_nothing` since is out of it (28a8dbe80). Who must know whether a rule was ever broken reads `noted` and the history, never `broken.length`.
- The four suites passed at 28a8dbe80 one by one (logs/r-*.log); a run of all four at once timed out under load (second-read.log). origin/main with br-marks was merged after, types checked only: ci covers it.
- Question to Bob: `qn1ryajyy`. If he takes option 1: `readList`'s `measured` (found/rule-questions src/list.ts) goes, so that such a list is `one_way`.
