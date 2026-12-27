# Left of job 2 (branch claude/sm-b6-effects, pushed at ec538cd9b; draft pull request opened, text in pr.md)

All code, users, words, key lists, pages and the canon fold (cxrh3a01t, entry f2sm77) are done. NEVER fold again. No script here is run again.

Passed, file by file (`node --test`), not through `pnpm check`:
- determinations, before the last comment/export tidying (committed 679f42351): judging, standing, comparing, told, removing, findings.
- breach-effects, on the code of 679f42351: told (with the new assertion on a copy put back), figures, harm, lists. cures and removing passed for the first worker only, not since.
- Type checks (`tsc -b`) of 679f42351: determinations, breach-effects, action-keeping, action, action-dates, litigation-holds, success-records, escalation, filings, app/plane: clean. edge/words clean before DayMalformed moved.
- edge/words `bound` and `types`: all but one passed; that one (DayMalformed declared by determinations, met by nobody) was mended by moving DayMalformed to breach-effects, and NOT run again.
- `canon merged --dry-run` on 679f42351: no contract notice. Key lists in step.

To do, in order:
1. Merge origin/main (1021, 1025, 1027 have landed since). 1021 has the same `time: timeOf(w)` in filings/test/workers/family.ts: on a conflict take main's; then take ruling 11 out of the description if nothing of it is left. `pnpm install --offline`; look again for imports of moved names (`node moved.mjs` here, read-only).
2. Finished: `pnpm check` of determinations and breach-effects ran on 679f42351, result in check1.txt. Again only if the merge changes what they rest on (the cache says).
3. `pnpm check` of success-records, escalation, filings; then edge/words, app/plane; then action-keeping, action, action-dates, litigation-holds, whose worlds now start breach-effects. A package whose tests answer `Could not resolve` lacks a devDependency.
4. breach-effects/turbo.json is a copy of determinations': the check's totals say when an input is missing.
5. `biome check` of changed files, `canon package-keys --check --since origin/main`, `canon merged --dry-run`; push.
