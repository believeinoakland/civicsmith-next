# `tool/case-checker`: the contract round

22 December 2026, branch `claude/contract-case-checker`. Contract only. The choices, the limits a reader meets, what others must change and the questions are in `case-checker.md`; this page says what was done.

## Done

- Scaffolded `packages/tool/case-checker` as the merged packages are (`contract.ts`, `package.json`, two `tsconfig.json`, `CLAUDE.md`), the first package under `packages/tool/`, with its reference in the root `tsconfig.json` and its entry in the lockfile.
- Wrote the contract: `CHECKER_VERSIONS`, `openCaseFile`, `checkCaseFile`, `readLens`, `reweigh`, `caseFileSpecification`, `runProgram`, and their types and codes. Everything is declared; nothing is implemented, so steps 3 and 4 of the task (the code, the tests) do not apply to this round.
- Keys generated from `pwyvbf`, 10 beneath it. Every citation's title was compared with the canon's: all match. (`canon stale --local` did not run: `tools/canon` has no installed packages in this worktree.)
- Type-checked with its dependencies; Biome clean on the folder. No test was run.

## Tests

None kept, dropped or added. For the build, from the old suite (read by name and, for the battery, in part):

- **Keep:** the battery of tampered files (`battery.mjs`, about 75 cases), as cases against `openCaseFile` and `checkCaseFile`; `check`, `lens`, and `program`'s offline run and its imports.
- **Drop:** `account` (now `slice/case-document`'s), `standards` and `standards-offline` (question 2 and 3), `words`, `says`, `trace-register`, `member-basis`, `spec`'s old versions, `g47-attest` and `g50-path` (materials are keyed by digest now), the `/6` goldens.
- **Add:** one per code; a check paused before every file gives the same answer as one that never paused; a good copy beside a damaged one; two statements that each hold a grade down are both named; a photo written again with the same pixels; a document of a later version is refused and not faulted; a planted control character does not reach the terminal; the package imports only pure packages.

## Contract changes to other packages, and notices

- None made. `slice/basis` and `slice/case-document` were not edited; what they need changed is listed in `case-checker.md`. No package uses this contract yet, so no notice is needed.
- Open notices on this package: none.

## Blocking the build

1. `slice/case-document`: the form of a calculation's input and results in a case file, and what an evaluation also reads.
2. `found/signatures`: a timestamp token's digest and time.

## Decisions

The ten in `case-checker.md`, "Choices". The ones most worth a verifier's eye: a finding's own faults against the case's (choice 4, limit 1), a key not published as a difference (limit 3), and the program given its words (choice 8).

## Questions

Five in `case-checker.md`, all technical. Question 2, a copyrighted standard under a relied-on finding, is a contradiction between settled entries and deserves a line to Bob.
