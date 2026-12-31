# br-provision-out: what is left

Branch claude/br-provision-out, over claude/br-rule-apart (e116f7cda): 93d5c202a, read twice; 1fca50429, the first reader's mends, read by the second (reading-2.md); and the second reader's 7e76c0ef2 with the commit after it, read by nobody else. Pushed. NO test was run. Types and biome are clean in the nine packages and substrate/analysis (after the mends: norms, norm-binding, analysis, norm-answers again); types too in app/plane, ui/question, ui/ai, ui/case, substrate/law, policies, standards, judgments, analysis, slice/case-checks, determinations, success-records, contradiction, question-reading.

`canon package-keys --check` without `--since` names one stale list, found/register-files, which this branch doesn't touch; with `--since origin/main` it passes.

## Contract lines of substrate/norms that this branch CUTS (Port B: these, and no others)
- `// canon:jppjc8` above `holdPortion` (stands at lines above `declareNorm`, `recordForce` and three others)
- `// canon:5cajqx` above `knownThroughOf`
- `// canon:5cajqx` above `portionsOf` (the comment points to `portionOf`, which has it)
- `// canon:kz2nzc` above `withdrawFact` (stands above `ForceHeld`)
- `// canon:zpzwpr` above `knownThroughOf` (stands above `recordKnownThrough`; so DON'T cut that one)
- `// canon:8vc2p7` above `normsOfKinds` (stands at five others)
Not touched: `zpzwpr` and `4wr2yx` at `VersionInForce`, `zpzwpr` and `pegwa2` at `inForce`, `pegwa2` at `normHeld`.
Comments changed: `forcesOf`, `HeldPortion`, `holdPortion`, `InForceReason`, `endOn`, `withdrawFact`, `portionOf`, `portionsOf`. Size 99,702. Port B's branch (1dddd7d6d) adds 73 to its base, so the join comes to about 99,780: count it after the merge. substrate/analysis' contract is 99,938 (19 more, in the comment of a stale calculation's cause): Port B's n3d4cwks4 cuts there too.

## Where it meets Port B's
- `substrate/norms/src/inforce.ts`: `boundedAt` (5 lines after `textNotHeld`), `endedAt` (2 lines at the top), `endOn` (3 lines; mine still passes `ofEnds: true`, which Port B removes: drop it there), `versionAt`, `listsPortion` beside `holdsPortion`. The comment of `endOn` in the contract is changed by both.
- `norm-binding/src/provisions.ts`: `provisionsOf` alone. `norm-answers/src/list.ts`: the head of `aloneOn` (the withdrawn portion is answered there first) and `versionOn`.
- `ui/subjects/src/standard.ts`: 7 lines, in `askNamed`, `provisionsOn`, `whyInForce` and an import; none where proposals are drawn. All else is in `standard-provisions.ts`.

## Runs, once each, lowest first, by whoever lands it (after Port B's norms part is in, or norms runs twice)
First by `pnpm -w once <file>` in the package's folder, each new small file; then the package's one `pnpm check`:
1. substrate/norms: `test/withdrawn-portions.test.ts` (facts.cases.ts lost one line and runs with `test/workers.test.ts` in the check)
2. substrate/norm-binding: `test/withdrawn-sections.test.ts`
3. substrate/obligations: `test/withdrawn-provision.test.ts`
4. substrate/analysis: `test/limits.test.ts` (one case added, another rewritten over the same helper)
5. slice/inquiry: `test/withdrawn-provision.test.ts`
6. slice/following: `test/withdrawn-provision.test.ts`
7. slice/norm-answers: `test/withdrawn-provisions.test.ts`
8. edge/words: no new file, the check alone
9. ui/matter: no new file, the check alone (one line, no case: its page draws the reason by the word that ui/subjects' case tests)
10. ui/subjects: `test/withdrawn-provisions.test.ts`, then `test/provisions.test.ts` (one assertion changed, since each provision now has the same act)

## Doubtful
- A calculation measured against a withdrawn provision is stale only from the next hourly pass, as after an override today; and no more once the provision's passage is expunged too, for then nobody is told that it was withdrawn. Its figure and target stay the policy's own.
- Port B's n3d4cwks4: a withdrawn provision comes through `readOtherwise` (`targetOtherwise`, input `threshold`), so its reading at the read takes it with no more lines.
- Somebody who saw the force of a provision and not all that the provision names finds that force gone, with no word why.
- Which duties, links and cases name a withdrawn provision is listed nowhere (body.md, 2).
