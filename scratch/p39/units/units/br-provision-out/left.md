# br-provision-out: what is left

Branch claude/br-provision-out, one commit over claude/br-rule-apart (e116f7cda): 93d5c202a, pushed, read by nobody but its writer. NO test was run. Types and biome are clean in the nine packages; types too in app/plane, ui/question, ui/ai, ui/case, substrate/law, policies, standards, judgments, analysis, slice/case-checks, determinations, success-records, contradiction, question-reading.

`canon package-keys --check` without `--since` names one stale list, found/register-files, which this branch doesn't touch; with `--since origin/main` it passes.

## Contract lines of substrate/norms that this branch CUTS (Port B: these, and no others)
- `// canon:jppjc8` above `holdPortion` (stands at lines above `declareNorm`, `recordForce` and three others)
- `// canon:5cajqx` above `knownThroughOf`
- `// canon:5cajqx` above `portionsOf` (the comment points to `portionOf`, which has it)
- `// canon:kz2nzc` above `withdrawFact` (stands above `ForceHeld`)
Not touched: `zpzwpr` and `4wr2yx` at `VersionInForce`, `zpzwpr` and `pegwa2` at `inForce`, `pegwa2` at `normHeld`.
Comments changed: `HeldPortion`, `holdPortion`, `InForceReason`, `endOn`, `withdrawFact`, `portionOf`, `portionsOf`. Size 99,937, 30 less than before. With Port B's (about 99,960 alone) about 99,930: count it after the merge.

## Where it meets Port B's
- `substrate/norms/src/inforce.ts`: `boundedAt` (5 lines after `textNotHeld`), `endedAt` (2 lines at the top), `endOn` (3 lines; mine still passes `ofEnds: true`, which Port B removes: drop it there), `versionAt`, `listsPortion` beside `holdsPortion`. The comment of `endOn` in the contract is changed by both.
- `norm-binding/src/provisions.ts`: `provisionsOf` alone. `norm-answers/src/list.ts`: `versionOn` alone.
- `ui/subjects/src/standard.ts`: 7 lines, in `askNamed`, `provisionsOn`, `whyInForce` and an import; none where proposals are drawn. All else is in `standard-provisions.ts`.

## Runs, once each, lowest first, by whoever lands it (after Port B's norms part is in, or norms runs twice)
First by `pnpm -w once <file>` in the package's folder, each new small file; then the package's one `pnpm check`:
1. substrate/norms: `test/withdrawn-portions.test.ts` (facts.cases.ts lost one line and runs with `test/workers.test.ts` in the check)
2. substrate/norm-binding: `test/withdrawn-sections.test.ts`
3. substrate/obligations: `test/withdrawn-provision.test.ts`
4. slice/inquiry: `test/withdrawn-provision.test.ts`
5. slice/following: `test/withdrawn-provision.test.ts`
6. slice/norm-answers: `test/withdrawn-provisions.test.ts`
7. edge/words: no new file, the check alone
8. ui/matter: no new file, the check alone (one line, no case: its page draws the reason by the word that ui/subjects' case tests)
9. ui/subjects: `test/withdrawn-provisions.test.ts`, then `test/provisions.test.ts` (one assertion changed, since each provision now has the same act)

## Doubtful
- The force is withdrawn with the provision's own reason. Whoever sees the force's passage but not a requirement of the provision that lies in another, limited document reads that reason.
- A project of which the provision's paper doesn't count reads "not known" for it once it is withdrawn, where before it read that it stood: norm-answers judges by the whole record. Nothing firm is made of it, and the outcome was unread there already.
- slice/success-records names no paper of a withdrawn provision among what a case's statement of a rule rests on; the case then says only that it isn't known, without why.
- substrate/analysis still computes against a threshold that names a withdrawn provision: the figure is the policy's own, only the section's name is wrong. As the paper left it.
