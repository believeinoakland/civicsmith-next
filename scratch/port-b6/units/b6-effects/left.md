# Left of job 2, the cut of slice/determinations (branch claude/sm-b6-effects, main with 1013 merged in)

Done: both contracts (line.md; since then `figureOnDetermination` came to determinations), the code of both, harm/cures/part of told, figures, lists, removing tests moved to breach-effects with their world. Its 27 tests pass, file by file. Of determinations only the typecheck was run; of its tests none yet (judging, standing, comparing, told, removing).

Knowledge: a transaction handed between the two is joined with `joinTransaction`. The scripts cut*.py, code*.py, tests.py here were run once: never again.

To do, in order:
1. determinations: run its five test files; look for helpers and comments that still speak of harm or cures (`grep -n "harm\|cure"` in src, CLAUDE.md), and for exports no one uses. `package.json`/`tsconfig.json`: drop dependencies its src no longer imports (found-calc?); `declare.ts` dependsOn stays by what its SQL names.
2. breach-effects: package.json devDependencies and turbo.json are copies of determinations'; trim. Write CLAUDE.md (from the parts of determinations' that speak of parts, cures, answers, pins of a piece) and take those out there; then `canon package-keys` for both, and for slice/success-records if out of date.
3. Imports: success-records (contract, src/for-cases, moved, outcomes, removed, rests; tests), escalation (contract, src/exit, opening, pursuing; tests), action* if typecheck says so. Each needs the new handle in its start (`effects: BreachEffects`) where it calls consequenceOf, cureOf, outcomeStands, breachEnded; package.json, tsconfig. `CureShown`, `FigureFrom`, `FigureRead`, `FigureRefused`, `breachStands`, `figureNow` stay in determinations. litigation-holds/src/texts.ts and docs naming the op's holder: look.
4. Whatever starts determinations must now start breach-effects too, before anything reads or writes: app/plane (compose.ts by line 2105, own.ts readings/rebuild, types, team texts, package list), tools/world-actions. The edge kind `cures` is registered by breach-effects now. The restoration of a copy: breachEffectsRebuild and BREACH_EFFECTS_READINGS.
5. edge/words: src/words/codes/slice-determinations.ts in two; new codes `effects_registered`, `DeterminationInLine`...: see test/unmet-types.ts. `DETERMINATIONS_MAX.parts` is `BREACH_EFFECTS_PARTS_MAX`; the size fact `parts` stays.
6. The canon's own record of which package holds an entry (py2pjh and others): see how earlier cuts told it.
7. merge origin/main; `pnpm check` of both, users, app/plane, edge/words, in groups; `canon package-keys --check --since origin/main`; draft pull request, worded as rulings.

To judge: what the slot `EffectsOfBreach` costs was taken so that nothing answered or told changes (one expunging op, one feed, cures on the page, the stamp).
Not the same to the letter, for the reader: reevaluate pins the harm after its own act, in the same transaction; a look leaves an act of its own (`look`) with each part, shown nowhere; an expunging of a part's words keeps its reason in breach-effects.
