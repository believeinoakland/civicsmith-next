# Left of br-stale-sight
Head d1053ff713 on claude/br-stale-sight, origin/main of 30 December (1319) merged in. No test was run, no pull request opened; it lands with claude/br-ends. Whole typecheck passed at 9f4315a2c1; at b0b19af7a4 that of the two packages it changed, biome and package-keys. Read by a second, a third and a fourth session (findings.md). b0b19af7a4 is read by the fourth. The fourth's commit d1053ff713 (one line, the step 2 of `looked` in slice/reevaluation src/tables.ts) is read by nobody else yet: read it before the first run; typecheck of the package, biome and package-keys passed at it.
## Runs, lowest first (new files first, by `pnpm -w once`)
1. substrate/analysis: test/stale-for.test.ts, then the check
2. slice/question-reading: test/stale-sight.test.ts, then the check
3. slice/reevaluation: test/stale-sight.test.ts, then the check
4. slice/project-stances: the check
5. slice/determinations: the check, once, with claude/br-ai-why if that lands together
The table moved_calculation is new (no column `differs` any more); looked has a step 2 (`turn`, and every finding waits for a look).
## Older cases
Read: conditions, moving, telling, closing of the two packages, look-again of project-stances: none expected otherwise. Second reading: every older case with a calculation under a leg (conditions, strength, moving, look-again) and the cases of the lists (telling): none expected otherwise; the rest were searched, not read line by line.
