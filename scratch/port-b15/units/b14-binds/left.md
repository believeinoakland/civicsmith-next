# Unit 8b: what is left (29 December 2026)
## State on 30 December 2026 (this first; it governs over what is below)
Pushed at dd9214fd1; origin/main is merged in (one conflict, two words in sight.cases.ts). Port's nine findings: mends.md. 1, 2, 3, 6, 7, 8 are mended; 4, 5 and 9 are not.
**None of the mends since 63c8b4161 has been seen to pass a test.** `pnpm check packages/substrate/norm-binding packages/slice/norm-answers packages/edge/words` was started once on dd9214fd1; its output is check-c.txt here, and it had not ended when this was written. Read that first; if it was cut off, `pnpm check` of the three takes the passes it kept. slice/determinations and slice/success-records can't be checked before case-checks compiles, so c51bc6448 and 6b97bbcb3 are only compiled.
The two patches are new (the older ones in old/): with `boundOver` for the days of the acts and `groundsMaking` for `basisWords`. They applied and compiled before main was merged in. In step 3 below, `bindingStated` is to call `boundOver`. Once it compiles: a case with `partOf`, `reliance` and `outside` in success-records and in ui/matter.

Branch claude/sm-b14-binds, stacked on claude/sm-b14-joint. **Not finished: `slice/case-checks` isn't in it,** so that package, and whatever is type-checked over it (slice/determinations' tests, slice/success-records, ui/*, app/plane), doesn't compile. It waits for claude/br-photos and material-trait: on 29 December neither was on origin/main (no branch of the second's name is on origin).

## Once both are on origin/main
1. Merge origin/main and claude/sm-b14-joint in; `pnpm install --frozen-lockfile`.
2. `git apply case-checks-src.patch` and `case-checks-contract.patch` (here). With them everything compiled, tests too, on this branch before the last merge. They do: `bound.ts` (each fact and line by its document, bodies above, `outside` is as `benchmark` in `isAnotherDays`), `said.ts` (`BINDING_NOW`: `reliance`, `partOf`, `outside`), and the head's words on the days of the acts.
3. Still to write:
   - `cited.ts` `bindingStated`: ask `binds` and `boundAs` on the days of the acts (as `slice/norm-answers` gives them, `daysOfAct`, by what counts and may go), where the finding's determinations are of that office alone; told only where the answer is the same on each day, else as of the day the case is prepared. `because` says "as of <day>". `chain.ts` calls it with `offices`: it needs the acts too. `own-matter.ts` line 17 speaks of the day.
   - `basisWords`: of `answer: "binds"` leave out `outside`; of `"benchmark"` say `outside` and `benchmark` alone (as `bindsBecause` of success-records does), so that no ground that doesn't make the answer is given.
   - norms named by `partOf`/`outside` rest on papers: `making.rests` must reach the document of each fact and line named (as adoptions' are reached now), so that one that is withheld later ends the case.
   - `pins.ts`: a new `form` (5; look at what the two branches made it), and for each of `measured` a mark over: `linesAboveMark` of each of `officesReadAlike(body)` and of each body of `bodiesAbove(.., null)`, alike, and `ownDaysOf` of the papers of those lines. `upwardMark` in slice/determinations/src/above.ts is the pattern. `by` there: `bodiesBound` now has reliances' and outside offices' bodies too.
   - `moved.ts` (at "one that was the body measured"): move the finding where that mark is another; and `bore` for a body above that was corrected.
   - `feeds.ts`: a binding change with `norms: []` (`allOf`) bears on a case that measures the office or a part of it, or that states a norm `allOf` issued or adopted.
   - cases: each ground in words; a line's paper that may not go; a line recorded after the case is prepared ends it.
4. Run: `pnpm check packages/substrate/norm-binding` (488d1a492 changed src/removed.ts and added a case; neither has ever run), and `pnpm check` of case-checks and success-records (its tests were not run: they rest on case-checks; it only compiled), then `pnpm check packages/slice/determinations packages/ui/matter packages/ui/subjects packages/edge/words`, which will take the passes already kept.
5. `canon merged --dry-run` named no open question on this branch; package-keys passed. Look again.

## What ran, and passed
norm-binding, standards, analysis, norm-answers (`pnpm check`, whole); determinations whole but its file standing.test.ts, where one new case had a fault of its own, mended, and that file then passed by `pnpm once`; ui/matter matter.test.ts; edge/words say and types.

## To look at in reading
- `slice/success-records` rests.ts: the papers of lines come by `stood.partOf`/`stood.rests` alone.
- Risk is highest in determinations' changed.ts (`linesMoved`, `opened`): nothing told by a line that the call doesn't hear of.
- ui/subjects (Port #33's) still cites m2h4y2 by its old title in standard.ts and standard-forms.ts: comments alone, not changed here.
