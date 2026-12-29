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
- **Add:** one per code; a check paused before every file gives the same answer as one that never paused; a good copy beside a damaged one; two statements that each hold a grade down are both named; a photo written again with the same pixels; a document of a later version is refused and not faulted; a finding outside the chain counts against the case; an empty chain never exits 0; a key added to the manifest; an archive with two files of one name; four statements over two grounds name a joint set; a resumed check with another file supplied is refused; a planted control character does not reach the terminal; the package imports only pure packages.

## Contract changes to other packages, and notices

- None made. `slice/basis` and `slice/case-document` were not edited; what they need changed is listed in `case-checker.md`. No package uses this contract yet, so no notice is needed.
- Open notices on this package: none.

## Blocking the build

1. `slice/case-document`: the form of a calculation's input and results in a case file, and what an evaluation also reads, and a workbook's bindings and file.
2. `found/signatures`: a timestamp token's digest and time.

## Decisions

The ten in `case-checker.md`, "Choices". The ones most worth a verifier's eye: a finding's own faults against the case's (choice 4, limit 1), a key not published (limit 3), and the program given its words (choice 8).

## Questions

Five in `case-checker.md`, all technical. Question 2, a copyrighted standard under a relied-on finding, is a contradiction between settled entries and deserves a line to Bob.

## Fixes

22 December 2026, from `case-checker-verify.md`. 24 findings: 24 fixed, 0 rejected. The package has no code yet, so no test could be written; what each needs tested is in "Tests" above. Type-checked and Biome clean; no test was run.

- **V1** fixed: a fault naming a finding with no entry is the case's; exit 0 needs a finding, and nothing of the case differing or missing.
- **V2** fixed: a signature holds, fails or is not checked; `signature_not_checked` names what it is over, not a path.
- **V3** fixed: `LensMade` answers by statement on each axis moved, each that made it alone or a set that did jointly; `LensDifference` keeps the way down only.
- **V4** fixed: `key_signs_nothing` is a difference of the case.
- **V5** fixed: an archive with two entries of one name is not read (`path_repeated`), as the archive reader refuses other ambiguity; another part's bad copy is named in `otherCopies`.
- **V6** fixed: `text_not_compared`, `stated_not_compared` and `container_not_opened` say so at the finding.
- **V7** fixed: a photo's copy is the stated exception in `file`, `file_altered` and "nothing is judged"; `photo_bytes_differ` tells the reader.
- **V8** fixed: `altered` on every refusal of the document.
- **V9** fixed here: codes and step 6 cover bindings; the data is now listed as blocking on `slice/case-document`.
- **V10** fixed here: a file past the bounds is unreadable with its reason, never the case's fault; all four bounds are in the notes, and caller's bounds are asked of `found/formats-container`.
- **V11** fixed: progress is the caller's own and only its form is judged; it is refused on other files (`given`), keys, `heldBytes` or checker version.
- **V12** fixed: `key_not_compared`, `key_revoked` and `edition_not_checked` at the finding, and `beneath` says where something below is not shown.
- **V13** fixed: `readPublishedKeys` defines the form and refuses a bad list; the program then ends 2.
- **V14** fixed: `key_not_published` moved from a signature's fault to what is missing, so "in part", provisional until past keys are listed. No fault at all would let a forged case read "Recreated" to a reader who gave the keys.
- **V15** fixed: `CalculationCheck`, one for each calculation.
- **V16** fixed: under a lens every finding is set against the bar.
- **V17** fixed: the case's `recomputed` field alone draws the line; the disclosed code carries where it parts; `stated_otherwise` covers the reverse.
- **V18** fixed: `UnusedFile` tells an unread file from one that matches nothing; `extra` gives a name's raw bytes.
- **V19** fixed: every file held whole is under `heldBytes`, tokens and signatures named.
- **V20** fixed: an altered document is judged as given, no finding recreates, and its strengths are said to be of the altered text.
- **V21** fixed: an unaltered page that differs from its facts ends 1; a refused keys or lens file ends 2 with nothing checked. `case_malformed` stays 2 while it may mean a later method version.
- **V22** fixed: one way, the shortest, with `otherWays`; an application is listed once for a finding.
- **V23** fixed: `version_not_held` no longer covers the format.
- **V24** fixed: the rule is no package that carries the store, with the packages the build adds named.

Contract changes are all to this package's own contract, which no other package's contract or `package.json` names yet, so no notice is owed.
